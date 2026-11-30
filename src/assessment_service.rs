//! In-process assessment pilot. No HTTP route, JWT verifier or persistent storage.
//! Only a trusted server adapter may construct Caller or AssessmentForm; never
//! map a request body directly into either, or treat this pilot as official scoring.

use crate::domain_adapter::build_exam;
use practice_domain::{assessment::{Draft, Exam, Score, Sessions}, Error};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::BTreeMap;

#[derive(Clone, Copy, PartialEq, Eq)]
pub(crate) enum Role { Learner, Reviewer }

pub struct Caller {
    pub(crate) subject: String,
    role: Role,
}

impl Caller {
    pub fn learner(verified_subject: &str) -> Result<Self, Error> {
        Self::new(verified_subject, Role::Learner)
    }

    pub fn reviewer(verified_subject: &str) -> Result<Self, Error> {
        Self::new(verified_subject, Role::Reviewer)
    }

    fn new(subject: &str, role: Role) -> Result<Self, Error> {
        check_id(subject)?;
        Ok(Self { subject: subject.to_owned(), role })
    }

    pub(crate) fn require(&self, role: Role) -> Result<(), Error> {
        if self.role != role { return Err(Error::Missing); }
        Ok(())
    }
}

pub(crate) fn check_id(value: &str) -> Result<(), Error> {
    if value.is_empty() || value.len() > 128 || value.trim() != value || value.chars().any(char::is_control) {
        return Err(Error::Invalid);
    }
    Ok(())
}

pub struct ExamPolicy {
    pub order: Vec<String>,
    pub weights: BTreeMap<char, u8>,
    pub duration_seconds: u64,
    pub essay_prompt: String,
    pub rubric_size: usize,
}

pub struct AssessmentForm {
    exam: Exam,
    duration_seconds: u64,
    questions: Vec<PublicQuestion>,
    essay_prompt: String,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct PublicOption {
    pub id: String,
    pub text: String,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PublicQuestion {
    pub id: String,
    pub module: char,
    pub prompt: String,
    pub multiple_selection: bool,
    pub options: Vec<PublicOption>,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Paper {
    pub session_id: String,
    pub revision: u32,
    pub deadline: u64,
    pub objective_share: u8,
    pub essay_prompt: String,
    pub questions: Vec<PublicQuestion>,
}

#[derive(Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ResumeView {
    pub paper: Paper,
    pub version: u64,
    pub answers: BTreeMap<String, Vec<String>>,
    pub essay: String,
    pub submitted: bool,
}

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize)]
pub struct ResultView {
    pub objective: f64,
    pub essay: Option<f64>,
    pub total: Option<f64>,
}

impl From<Score> for ResultView {
    fn from(value: Score) -> Self {
        Self { objective: value.objective, essay: value.essay, total: value.official() }
    }
}

impl AssessmentForm {
    pub(crate) fn pin(&self, id: &str, now: u64) -> Result<(Exam, Paper), Error> {
        let mut exam = self.exam.clone();
        exam.deadline = now.checked_add(self.duration_seconds).ok_or(Error::Invalid)?;
        let paper = Paper {
            session_id: id.to_owned(), revision: exam.revision, deadline: exam.deadline,
            objective_share: exam.share, essay_prompt: self.essay_prompt.clone(),
            questions: self.questions.clone(),
        };
        Ok((exam, paper))
    }

    pub fn new(official_pack: &Value, policy: ExamPolicy) -> Result<Self, Error> {
        if policy.duration_seconds == 0 || policy.essay_prompt.trim().is_empty() {
            return Err(Error::Invalid);
        }
        // The policy supplies the ordered question IDs, never the learner.
        let exam = build_exam(
            official_pack, &policy.order, &policy.order, policy.weights,
            1, 90, policy.rubric_size,
        )?;
        let rows: BTreeMap<_, _> = official_pack["questions"].as_array().ok_or(Error::Invalid)?
            .iter().filter_map(|q| q["id"].as_str().map(|id| (id, q))).collect();
        let mut questions = Vec::with_capacity(exam.order.len());
        for id in &exam.order {
            let row = rows.get(id.as_str()).ok_or(Error::Missing)?;
            let spec = exam.items.get(id).ok_or(Error::Missing)?;
            let public_text = |v: &Value| v.as_str()
                .filter(|s| !s.trim().is_empty()).map(str::to_owned).ok_or(Error::Invalid);
            let options = row["options"].as_array().ok_or(Error::Invalid)?
                .iter().zip(&spec.option_ids).map(|(option, id)| {
                    Ok(PublicOption { id: id.clone(), text: public_text(&option["text"])? })
                }).collect::<Result<Vec<_>, Error>>()?;
            questions.push(PublicQuestion {
                id: id.clone(), module: spec.module, prompt: public_text(&row["prompt"])?,
                multiple_selection: row["type"].as_str() == Some("Chọn nhiều"),
                options,
            });
        }
        Ok(Self { exam, duration_seconds: policy.duration_seconds, questions, essay_prompt: policy.essay_prompt })
    }
}

struct Entry {
    owner: String,
    paper: Paper,
    submission: Option<ResultView>,
    latest_result: Option<ResultView>,
}

#[derive(Default)]
pub struct AssessmentService {
    sessions: Sessions,
    entries: BTreeMap<String, Entry>,
    starts: BTreeMap<(String, String), String>,
}

impl AssessmentService {
    /// One active pilot form is selected by the server. Repeated starts return
    /// its original pin even if the active form has changed in the meantime.
    pub fn start(&mut self, caller: &Caller, request_id: &str, server_id: &str,
        form: &AssessmentForm, now: u64) -> Result<Paper, Error> {
        caller.require(Role::Learner)?;
        check_id(request_id)?;
        let start_key = (caller.subject.clone(), request_id.to_owned());
        if let Some(id) = self.starts.get(&start_key) {
            return Ok(self.entry(&caller.subject, id)?.paper.clone());
        }
        check_id(server_id)?;
        if self.entries.contains_key(server_id) { return Err(Error::Conflict); }
        let (exam, paper) = form.pin(server_id, now)?;
        self.sessions.start(&caller.subject, server_id, exam, now)?;
        self.entries.insert(server_id.to_owned(), Entry {
            owner: caller.subject.clone(), paper: paper.clone(), submission: None, latest_result: None,
        });
        self.starts.insert(start_key, server_id.to_owned());
        Ok(paper)
    }

    fn entry(&self, owner: &str, id: &str) -> Result<&Entry, Error> {
        self.entries.get(id).filter(|row| row.owner == owner).ok_or(Error::Missing)
    }

    pub fn resume(&self, caller: &Caller, id: &str) -> Result<ResumeView, Error> {
        caller.require(Role::Learner)?;
        let entry = self.entry(&caller.subject, id)?;
        let (version, draft) = self.sessions.resume(&caller.subject, id)?;
        Ok(ResumeView {
            paper: entry.paper.clone(), version, answers: draft.answers.clone(),
            essay: draft.essay.clone(), submitted: entry.submission.is_some(),
        })
    }

    pub fn save(&mut self, caller: &Caller, id: &str, expected_version: u64,
        draft: Draft, now: u64) -> Result<u64, Error> {
        caller.require(Role::Learner)?;
        self.entry(&caller.subject, id)?;
        self.sessions.save(&caller.subject, id, expected_version, draft, now)
    }

    pub fn submit(&mut self, caller: &Caller, id: &str) -> Result<ResultView, Error> {
        caller.require(Role::Learner)?;
        if let Some(receipt) = self.entry(&caller.subject, id)?.submission {
            return Ok(receipt);
        }
        let score = ResultView::from(self.sessions.submit(&caller.subject, id)?);
        let row = self.entries.get_mut(id).ok_or(Error::Missing)?;
        row.submission = Some(score);
        row.latest_result = Some(score);
        Ok(score)
    }

    pub fn result(&self, caller: &Caller, id: &str) -> Result<Option<ResultView>, Error> {
        caller.require(Role::Learner)?;
        Ok(self.entry(&caller.subject, id)?.latest_result)
    }

    /// Trusted reviewer dispatch only. Assignment, audit and identity
    /// verification must be enforced before making this reachable from HTTP.
    pub fn review(&mut self, caller: &Caller, owner: &str, id: &str,
        rubric: &[u8]) -> Result<ResultView, Error> {
        caller.require(Role::Reviewer)?;
        self.entry(owner, id)?;
        let result = ResultView::from(self.sessions.grade(owner, id, rubric)?);
        self.entries.get_mut(id).ok_or(Error::Missing)?.latest_result = Some(result);
        Ok(result)
    }
}
