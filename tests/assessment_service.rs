use practice_domain::{assessment::Draft, Error};
use practice_lab::assessment_service::{AssessmentForm, AssessmentService, Caller, ExamPolicy};
use serde_json::{json, Value};
use std::collections::BTreeMap;

fn form(prompt: &str) -> AssessmentForm {
    let pack = json!({
        "schemaVersion": 1, "packId": "official-intern", "title": "Intern", "version": "5.0.0",
        "questions": [
            {"id":"A001","module":"A","type":"Chọn một","prompt":prompt,"correctOptionIds":["o2"],
                "teaching":{"answer":"SECRET_TEACHING"}, "options":[
                {"optionId":"o0","text":"zero","explanation":"SECRET_EXPLANATION"},
                {"optionId":"o1","text":"one"}, {"optionId":"o2","text":"two"},
                {"optionId":"o3","text":"three"}]}
        ]
    });
    AssessmentForm::new(
        &pack,
        ExamPolicy {
            order: vec!["A001".into()],
            weights: BTreeMap::from([('A', 100)]),
            duration_seconds: 45 * 60,
            essay_prompt: "Giải thích cách bạn chọn đáp án.".into(),
            rubric_size: 2,
        },
    ).unwrap()
}

fn draft() -> Draft {
    Draft {
        answers: BTreeMap::from([("A001".into(), vec!["o2".into()])]),
        essay: "A worked example.".into(),
    }
}

#[test]
fn start_pins_public_view_without_shipping_source_answers() {
    let mut service = AssessmentService::default();
    let learner = Caller::learner("learner-a").unwrap();
    let first = service.start(&learner, "client-retry", "server-id", &form("Original"), 100).unwrap();
    let duplicate = service.start(&learner, "client-retry", "unused-id", &form("Replacement"), 200).unwrap();
    assert_eq!(first, duplicate);
    let public = serde_json::to_value(first).unwrap();
    assert_eq!(public["sessionId"], "server-id");
    assert_eq!(public["deadline"], 2800);
    assert_eq!(public["revision"], 5);
    assert_eq!(public["questions"][0]["prompt"], "Original");
    assert_eq!(public["questions"][0]["options"][2], json!({"id":"o2","text":"two"}));
    let raw = public.to_string();
    for absent in ["correctOptionIds", "SECRET_TEACHING", "SECRET_EXPLANATION", "rubric", "owner"] {
        assert!(!raw.contains(absent), "{absent}");
    }
}

#[test]
fn resume_save_submit_review_and_result_reuse_the_same_draft() {
    let mut service = AssessmentService::default();
    let learner = Caller::learner("learner-a").unwrap();
    let reviewer = Caller::reviewer("reviewer-a").unwrap();
    service.start(&learner, "retry", "id", &form("Original"), 100).unwrap();
    assert_eq!(serde_json::to_value(service.result(&learner, "id").unwrap()).unwrap(), Value::Null);
    assert_eq!(service.save(&learner, "id", 0, draft(), 2799), Ok(1));
    assert_eq!(service.save(&learner, "id", 0, draft(), 2801), Ok(1)); // retry, not a new write
    assert_eq!(service.save(&learner, "id", 1, Draft::default(), 2800), Err(Error::Expired));
    let resumed = service.resume(&learner, "id").unwrap();
    assert_eq!((resumed.version, resumed.essay.as_str()), (1, "A worked example."));
    let submission = service.submit(&learner, "id").unwrap();
    assert_eq!((submission.objective, submission.total), (90., None));
    assert_eq!(service.save(&learner, "id", 1, Draft::default(), 200), Err(Error::Closed));
    assert_eq!(service.review(&learner, "learner-a", "id", &[2, 2]), Err(Error::Missing));
    assert_eq!(service.review(&reviewer, "learner-a", "id", &[2, 2]).unwrap().total, Some(100.));
    assert_eq!(service.review(&reviewer, "learner-a", "id", &[2, 2]).unwrap().total, Some(100.));
    assert_eq!(service.review(&reviewer, "learner-a", "id", &[2, 1]), Err(Error::Conflict));
    assert_eq!(service.result(&learner, "id").unwrap().unwrap().total, Some(100.));
    assert_eq!(service.submit(&learner, "id").unwrap(), submission); // original receipt
}

#[test]
fn separate_users_cannot_read_or_change_the_same_session() {
    let mut service = AssessmentService::default();
    let a = Caller::learner("a").unwrap();
    let b = Caller::learner("b").unwrap();
    service.start(&a, "retry", "server-a", &form("A"), 10).unwrap();
    assert_eq!(service.resume(&b, "server-a").err(), Some(Error::Missing));
    assert_eq!(service.save(&b, "server-a", 0, draft(), 11), Err(Error::Missing));
    assert_eq!(service.submit(&b, "server-a"), Err(Error::Missing));
    assert_eq!(service.result(&b, "server-a"), Err(Error::Missing));
    assert_eq!(service.start(&b, "retry", "server-a", &form("B"), 10).err(), Some(Error::Conflict));
    service.start(&b, "retry", "server-b", &form("B"), 10).unwrap();
    assert_eq!(service.resume(&b, "server-b").unwrap().paper.questions[0].prompt, "B");
    assert_eq!(service.resume(&a, "server-a").unwrap().version, 0);
}

#[test]
fn wrong_option_and_stale_save_do_not_overwrite_last_draft() {
    let mut service = AssessmentService::default();
    let a = Caller::learner("a").unwrap();
    service.start(&a, "retry", "id", &form("A"), 10).unwrap();
    let mut wrong = draft();
    wrong.answers.get_mut("A001").unwrap().push("outside".into());
    assert_eq!(service.save(&a, "id", 0, wrong, 13), Err(Error::Invalid));
    assert_eq!(service.save(&a, "id", 0, draft(), 13), Ok(1));
    assert_eq!(service.save(&a, "id", 0, Draft::default(), 14), Err(Error::Conflict));
    assert_eq!(service.submit(&a, "id").unwrap().objective, 90.);
}
