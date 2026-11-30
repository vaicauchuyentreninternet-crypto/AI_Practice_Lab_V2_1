//! Opt-in: disposable database with migration 009 applied. Never run against production.
use practice_domain::{assessment::Draft, Error};
use practice_lab::{
    assessment_service::{AssessmentForm, Caller, ExamPolicy},
    assessment_store::{PgAssessmentStore, StoreError},
};
use serde_json::json;
use sqlx::PgPool;
use std::{collections::BTreeMap, time::{SystemTime, UNIX_EPOCH}};

#[tokio::test]
#[ignore = "requires a disposable migrated PostgreSQL database"]
async fn retry_race_restart_and_reviewer_assignment() -> Result<(), Box<dyn std::error::Error>> {
    let url = std::env::var("APL_TEST_DB_URL")?;
    let first_pool = PgPool::connect(&url).await?;
    let second_pool = PgPool::connect(&url).await?;
    // Require an intentionally disposable database even if the URL is accidentally wrong.
    let name: String = sqlx::query_scalar("SELECT current_database()").fetch_one(&first_pool).await?;
    assert!(name.starts_with("apl_test_"), "requires an apl_test_ database");
    let a = PgAssessmentStore::new(first_pool.clone());
    let b = PgAssessmentStore::new(second_pool);
    let unique = SystemTime::now().duration_since(UNIX_EPOCH)?.as_nanos();
    let owner = Caller::learner(&format!("learner-{unique}")).unwrap();
    let other = Caller::learner(&format!("other-{unique}")).unwrap();
    let assigned = format!("reviewer-{unique}");
    let reviewer = Caller::reviewer(&assigned).unwrap();
    let stranger = Caller::reviewer(&format!("stranger-{unique}")).unwrap();
    let f = AssessmentForm::new(&json!({
      "schemaVersion":1, "packId":"test", "title":"Test", "version":"5.0.0",
      "questions":[{"id":"A001","module":"A","type":"Chọn một","prompt":"Choose two.",
        "correctOptionIds":["o2"],"options":[{"optionId":"o0","text":"0"},{"optionId":"o1","text":"1"},
        {"optionId":"o2","text":"2"},{"optionId":"o3","text":"3"}]}]
    }), ExamPolicy { order:vec!["A001".into()], weights:BTreeMap::from([('A',100)]),
        duration_seconds:120, essay_prompt:"Explain".into(), rubric_size:2 }).unwrap();
    let id_a = format!("id-a-{unique}");
    let id_b = format!("id-b-{unique}");
    let (paper_a, paper_b) = tokio::join!(a.start(&owner,"retry",&id_a,&f),b.start(&owner,"retry",&id_b,&f));
    let paper = paper_a.unwrap();
    assert_eq!(paper, paper_b.unwrap());
    let id = &paper.session_id;
    assert!(matches!(b.resume(&other,id).await, Err(StoreError::Domain(Error::Missing))));
    assert!(b.result(&owner,id).await.unwrap().is_none());
    let one = Draft { answers:BTreeMap::from([("A001".into(),vec!["o2".into()])]), essay:"a".into() };
    let mut two = one.clone(); two.essay = "b".into();
    let (x,y) = tokio::join!(a.save(&owner,id,0,one.clone()), b.save(&owner,id,0,two.clone()));
    let (accepted, rejected, loser) = if x.is_ok() { (x,y,two) } else { (y,x,one) };
    assert_eq!(accepted.unwrap(),1);
    assert!(matches!(rejected,Err(StoreError::Domain(Error::Conflict))));
    let restored = PgAssessmentStore::new(PgPool::connect(&url).await?);
    assert_eq!(restored.resume(&owner,id).await.unwrap().version,1);
    assert_ne!(restored.resume(&owner,id).await.unwrap().essay,loser.essay);
    assert!(matches!(restored.save(&other,id,1,Draft::default()).await,Err(StoreError::Domain(Error::Missing))));
    let (x,y) = tokio::join!(a.submit(&owner,id),b.submit(&owner,id));
    let original = x.unwrap(); assert_eq!(original,y.unwrap()); assert_eq!(original.objective,90.);
    assert!(original.total.is_none());
    assert!(matches!(a.review(&reviewer,id,&[2,2]).await,Err(StoreError::Domain(Error::Missing))));
    sqlx::query("INSERT INTO assessment_pilot.reviewer_assignment(session_id,reviewer_id) VALUES($1,$2)")
      .bind(id).bind(&assigned).execute(&first_pool).await?;
    assert!(matches!(a.review(&stranger,id,&[2,2]).await,Err(StoreError::Domain(Error::Missing))));
    assert_eq!(a.review(&reviewer,id,&[2,2]).await.unwrap().total,Some(100.));
    assert_eq!(restored.submit(&owner,id).await.unwrap(),original);
    assert_eq!(restored.result(&owner,id).await.unwrap().unwrap().total,Some(100.));
    // Put a real SQL lease ahead of a save; the request must check expiry after waiting.
    let expiry_id = format!("expiry-{unique}");
    a.start(&owner,"expiry",&expiry_id,&f).await.unwrap();
    let mut lease = first_pool.begin().await?;
    sqlx::query("UPDATE assessment_pilot.session
        SET paper=jsonb_set(paper,'{deadline}',to_jsonb(floor(extract(epoch FROM clock_timestamp()))::bigint+1))
        WHERE id=$1").bind(&expiry_id).execute(&mut *lease).await?;
    let (_, late) = tokio::join!(async {
        sqlx::query("SELECT pg_sleep(2)").execute(&mut *lease).await.unwrap();
        lease.commit().await.unwrap();
    }, b.save(&owner,&expiry_id,0,Draft::default()));
    assert!(matches!(late,Err(StoreError::Domain(Error::Expired))));
    assert_eq!(b.resume(&owner,&expiry_id).await.unwrap().version,0);
    sqlx::query("DELETE FROM assessment_pilot.session WHERE id=$1").bind(expiry_id).execute(&first_pool).await?;
    sqlx::query("DELETE FROM assessment_pilot.session WHERE id=$1").bind(id).execute(&first_pool).await?;
    Ok(())
}
