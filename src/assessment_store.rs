//! PostgreSQL assessment pilot. Deliberately not registered with the HTTP router.
//! Use a dedicated least-privilege database role before any deployment.
use crate::assessment_service::{check_id, AssessmentForm, Caller, Paper, ResultView, ResumeView, Role};
use practice_domain::{assessment::{Draft, Exam, Item}, Error};
use serde::{de::DeserializeOwned, Deserialize, Serialize};
use serde_json::Value;
use sqlx::{postgres::PgRow, PgConnection, PgPool, Row};
use std::collections::{BTreeMap, BTreeSet};

#[derive(Debug)]
pub enum StoreError {
    Domain(Error),
    Database(sqlx::Error),
    Corrupt,
}

impl From<Error> for StoreError {
    fn from(value: Error) -> Self { Self::Domain(value) }
}
impl From<sqlx::Error> for StoreError {
    fn from(value: sqlx::Error) -> Self { Self::Database(value) }
}

type StoreResult<T> = Result<T, StoreError>;

#[derive(Serialize, Deserialize)]
struct Marking {
    schema: u8,
    rubric_size: usize,
    weights: BTreeMap<char, u8>,
    keys: BTreeMap<String, BTreeSet<String>>,
}

impl Marking {
    fn from_exam(exam: &Exam) -> Self {
        Self {
            schema: 1, rubric_size: exam.rubric_size, weights: exam.weights.clone(),
            keys: exam.items.iter().map(|(id, item)| (id.clone(), item.key.clone())).collect(),
        }
    }

    fn exam(self, paper: &Paper) -> StoreResult<Exam> {
        if self.schema != 1 || self.keys.len() != paper.questions.len() {
            return Err(StoreError::Corrupt);
        }
        let mut items = BTreeMap::new();
        for q in &paper.questions {
            let key = self.keys.get(&q.id).ok_or(StoreError::Corrupt)?.clone();
            if items.insert(q.id.clone(), Item {
                module: q.module, option_ids: q.options.iter().map(|o| o.id.clone()).collect(), key,
            }).is_some() {
                return Err(StoreError::Corrupt);
            }
        }
        let exam = Exam {
            revision: paper.revision, deadline: paper.deadline, share: paper.objective_share,
            rubric_size: self.rubric_size, order: paper.questions.iter().map(|q| q.id.clone()).collect(),
            items, weights: self.weights,
        };
        exam.validate().map_err(|_| StoreError::Corrupt)?;
        Ok(exam)
    }
}

#[derive(Serialize, Deserialize)]
struct DraftRecord {
    answers: BTreeMap<String, Vec<String>>,
    essay: String,
}
impl From<Draft> for DraftRecord {
    fn from(value: Draft) -> Self { Self { answers: value.answers, essay: value.essay } }
}
impl From<DraftRecord> for Draft {
    fn from(value: DraftRecord) -> Self { Self { answers: value.answers, essay: value.essay } }
}

fn encode<T: Serialize>(data: T) -> StoreResult<Value> {
    serde_json::to_value(data).map_err(|_| StoreError::Corrupt)
}
fn decode<T: DeserializeOwned>(data: Value) -> StoreResult<T> {
    serde_json::from_value(data).map_err(|_| StoreError::Corrupt)
}
fn optional<T: DeserializeOwned>(row: &PgRow, name: &str) -> StoreResult<Option<T>> {
    row.try_get::<Option<Value>, _>(name)?.map(decode).transpose()
}
fn paper(row: &PgRow, id: &str) -> StoreResult<Paper> {
    let paper: Paper = decode(row.try_get("paper")?)?;
    if paper.session_id != id { return Err(StoreError::Corrupt); }
    Ok(paper)
}
fn draft(row: &PgRow) -> StoreResult<Draft> {
    Ok(decode::<DraftRecord>(row.try_get("draft")?)?.into())
}
fn version(row: &PgRow) -> StoreResult<u64> {
    u64::try_from(row.try_get::<i64, _>("version")?).map_err(|_| StoreError::Corrupt)
}
async fn db_now(conn: &mut PgConnection) -> StoreResult<u64> {
    let now: i64 = sqlx::query_scalar("SELECT floor(extract(epoch FROM clock_timestamp()))::bigint")
        .fetch_one(conn).await?;
    u64::try_from(now).map_err(|_| StoreError::Corrupt)
}

pub struct PgAssessmentStore { pool: PgPool }

impl PgAssessmentStore {
    pub fn new(pool: PgPool) -> Self { Self { pool } }

    pub(crate) async fn start_generated(&self, caller: &Caller, request_id: &str,
        form: &AssessmentForm) -> StoreResult<Paper> {
        caller.require(Role::Learner)?;
        check_id(request_id)?;
        let id: String = sqlx::query_scalar("SELECT gen_random_uuid()::text")
            .fetch_one(&self.pool).await?;
        self.start(caller, request_id, &id, form).await
    }

    pub async fn start(&self, caller: &Caller, request_id: &str, server_id: &str,
        form: &AssessmentForm) -> StoreResult<Paper> {
        caller.require(Role::Learner)?;
        check_id(request_id)?;
        let mut tx = self.pool.begin().await?;
        sqlx::query("SET TRANSACTION ISOLATION LEVEL READ COMMITTED").execute(&mut *tx).await?;
        let lookup = "SELECT id, paper FROM assessment_pilot.session WHERE owner_id=$1 AND start_key=$2";
        let first = sqlx::query(lookup).bind(&caller.subject).bind(request_id)
            .fetch_optional(&mut *tx).await?;
        if let Some(row) = first {
            let actual_id: String = row.try_get("id")?;
            let existing = paper(&row, &actual_id)?;
            tx.commit().await?;
            return Ok(existing);
        }
        check_id(server_id)?;
        let now = db_now(&mut tx).await?;
        let (exam, started) = form.pin(server_id, now)?;
        // A duplicate request may arrive concurrently in another process.
        // PostgreSQL serializes the unique-key insert; query again in a fresh statement.
        sqlx::query("INSERT INTO assessment_pilot.session(id,owner_id,start_key,paper,marking)
                     VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING")
            .bind(server_id).bind(&caller.subject).bind(request_id)
            .bind(encode(&started)?).bind(encode(Marking::from_exam(&exam))?)
            .execute(&mut *tx).await?;
        let row = sqlx::query(lookup).bind(&caller.subject).bind(request_id)
            .fetch_optional(&mut *tx).await?.ok_or(Error::Conflict)?;
        let actual_id: String = row.try_get("id")?;
        let existing = paper(&row, &actual_id)?;
        tx.commit().await?;
        Ok(existing)
    }

    pub async fn resume(&self, caller: &Caller, id: &str) -> StoreResult<ResumeView> {
        caller.require(Role::Learner)?;
        let row = sqlx::query("SELECT paper, version, draft, receipt IS NOT NULL AS submitted
                               FROM assessment_pilot.session WHERE id=$1 AND owner_id=$2")
            .bind(id).bind(&caller.subject).fetch_optional(&self.pool).await?.ok_or(Error::Missing)?;
        let stored = draft(&row)?;
        Ok(ResumeView { paper: paper(&row, id)?, version: version(&row)?, answers: stored.answers,
            essay: stored.essay, submitted: row.try_get("submitted")? })
    }

    pub async fn result(&self, caller: &Caller, id: &str) -> StoreResult<Option<ResultView>> {
        caller.require(Role::Learner)?;
        let row = sqlx::query("SELECT COALESCE(reviewed_result, receipt) AS result
                               FROM assessment_pilot.session WHERE id=$1 AND owner_id=$2")
            .bind(id).bind(&caller.subject).fetch_optional(&self.pool).await?.ok_or(Error::Missing)?;
        optional(&row, "result")
    }

    pub async fn save(&self, caller: &Caller, id: &str, expected: u64,
        next: Draft) -> StoreResult<u64> {
        caller.require(Role::Learner)?;
        let mut tx = self.pool.begin().await?;
        let row = own_for_update(&mut tx, &caller.subject, id).await?;
        let current = version(&row)?;
        if expected.checked_add(1) == Some(current) && draft(&row)? == next {
            tx.commit().await?;
            return Ok(current); // A lost reply is not another write.
        }
        if optional::<ResultView>(&row, "receipt")?.is_some() { return Err(Error::Closed.into()); }
        let stored_paper = paper(&row, id)?;
        // Read time AFTER acquiring the row lock. A queued write can expire while it waits.
        if db_now(&mut tx).await? >= stored_paper.deadline { return Err(Error::Expired.into()); }
        if expected != current { return Err(Error::Conflict.into()); }
        let exam = decode::<Marking>(row.try_get("marking")?)?.exam(&stored_paper)?;
        exam.validate_draft(&next)?;
        let updated = i64::try_from(current.checked_add(1).ok_or(Error::Conflict)?)
            .map_err(|_| Error::Conflict)?;
        sqlx::query("UPDATE assessment_pilot.session SET version=$3, draft=$4 WHERE id=$1 AND owner_id=$2")
            .bind(id).bind(&caller.subject).bind(updated).bind(encode(DraftRecord::from(next))?)
            .execute(&mut *tx).await?;
        tx.commit().await?;
        Ok(updated as u64)
    }

    pub async fn submit(&self, caller: &Caller, id: &str) -> StoreResult<ResultView> {
        caller.require(Role::Learner)?;
        let mut tx = self.pool.begin().await?;
        let row = own_for_update(&mut tx, &caller.subject, id).await?;
        if let Some(receipt) = optional(&row, "receipt")? {
            tx.commit().await?;
            return Ok(receipt);
        }
        let exam = decode::<Marking>(row.try_get("marking")?)?.exam(&paper(&row, id)?)?;
        let receipt = ResultView::from(exam.score_draft(&draft(&row)?, None)?);
        sqlx::query("UPDATE assessment_pilot.session SET receipt=$3 WHERE id=$1 AND owner_id=$2")
            .bind(id).bind(&caller.subject).bind(encode(receipt)?).execute(&mut *tx).await?;
        tx.commit().await?;
        Ok(receipt)
    }

    /// Assignments are managed separately by approved back-office tooling.
    /// No reviewer may supply a client-claimed owner or self-review.
    pub async fn review(&self, caller: &Caller, id: &str, rubric: &[u8]) -> StoreResult<ResultView> {
        caller.require(Role::Reviewer)?;
        let mut tx = self.pool.begin().await?;
        let row = sqlx::query("SELECT s.paper,s.marking,s.draft,s.receipt,s.rubric,s.reviewed_result
            FROM assessment_pilot.session s JOIN assessment_pilot.reviewer_assignment a ON s.id=a.session_id
            WHERE s.id=$1 AND a.reviewer_id=$2 AND s.owner_id<>$2 FOR UPDATE OF s,a")
            .bind(id).bind(&caller.subject).fetch_optional(&mut *tx).await?.ok_or(Error::Missing)?;
        if let Some(old) = optional::<Vec<u8>>(&row, "rubric")? {
            if old.as_slice() != rubric { return Err(Error::Conflict.into()); }
            let result = optional(&row, "reviewed_result")?.ok_or(StoreError::Corrupt)?;
            tx.commit().await?;
            return Ok(result);
        }
        let receipt = optional::<ResultView>(&row, "receipt")?.ok_or(Error::Invalid)?;
        let exam = decode::<Marking>(row.try_get("marking")?)?.exam(&paper(&row, id)?)?;
        let scored = exam.score_draft(&draft(&row)?, Some(rubric))?;
        // Keep the awarded objective component even after reviewers or app versions change.
        let essay = scored.essay.ok_or(StoreError::Corrupt)?;
        let result = ResultView { objective: receipt.objective, essay: Some(essay), total: Some(receipt.objective + essay) };
        sqlx::query("UPDATE assessment_pilot.session SET rubric=$2, reviewed_result=$3,
                     reviewed_by=$4, reviewed_at=clock_timestamp() WHERE id=$1")
            .bind(id).bind(encode(rubric)?).bind(encode(result)?).bind(&caller.subject)
            .execute(&mut *tx).await?;
        tx.commit().await?;
        Ok(result)
    }
}

async fn own_for_update(conn: &mut PgConnection, owner: &str, id: &str) -> StoreResult<PgRow> {
    sqlx::query("SELECT paper, marking, version, draft, receipt FROM assessment_pilot.session
                 WHERE id=$1 AND owner_id=$2 FOR UPDATE")
        .bind(id).bind(owner).fetch_optional(conn).await?.ok_or_else(|| Error::Missing.into())
}
