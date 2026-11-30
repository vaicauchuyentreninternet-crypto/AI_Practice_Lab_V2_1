use practice_domain::{assessment::*,progress::*,knowledge::*,career::*,Error};
use std::collections::{BTreeMap,BTreeSet};
fn set(items:&[&str])->BTreeSet<String>{items.iter().map(|s|s.to_string()).collect()}
fn attempt(session:&str,at:u64)->Attempt{
    Attempt{item:"A001".into(),revision:5,session:session.into(),at,correct:true,hint:false,official:true,transfer_task:None}
}
#[test]
fn exam_retry_expiry_and_pending_review(){
    let mut repo=Sessions::default();
    let spec=Exam{revision:5,deadline:100,share:90,rubric_size:2,
        order:vec!["A001".into()],items:BTreeMap::from([("A001".into(),Item{module:'A',option_ids:vec!["a".into(),"b".into(),"c".into(),"d".into()],key:set(&["a"])})]),
        weights:BTreeMap::from([('A',100)])};
    repo.start("u","s",spec.clone(),1).unwrap();
    let draft=Draft{answers:BTreeMap::from([("A001".into(),vec!["a".into()])]),essay:"text".into()};
    assert_eq!(repo.save("u","s",0,draft.clone(),99),Ok(1));
    assert_eq!(repo.save("u","s",0,draft.clone(),99),Ok(1));
    assert_eq!(repo.save("u","s",0,Draft::default(),99),Err(Error::Conflict));
    assert_eq!(repo.save("u","s",1,Draft::default(),100),Err(Error::Expired));
    assert_eq!(repo.resume("other","s").err(),Some(Error::Missing));
    let score=repo.submit("u","s").unwrap();
    assert_eq!((score.objective,score.official()),(90.,None));
    assert_eq!(repo.submit("u","s"),Ok(score));
    assert_eq!(repo.resume("u","s").unwrap().1.essay,"text");
    assert_eq!(repo.grade("u","s",&[0,0]),Ok(Score{objective:90.,essay:Some(0.)}));
    assert_eq!(repo.grade("u","s",&[2,2]),Err(Error::Conflict));
}
#[test]
fn progress_retry_scope_and_mastery_boundary(){
    let mut repo=Progress::default();
    let first=attempt("s1",0);
    assert_eq!(repo.record("u","e1",first.clone()),Ok(true));
    assert_eq!(repo.record("u","e1",first),Ok(false));
    assert_eq!(repo.record("u","e1",attempt("s1",1)),Err(Error::Conflict));
    repo.record("u","e2",attempt("s2",86399)).unwrap();
    assert!(!mastered(&repo.events("u"),"A001",5,86400,None));
    repo.record("u","e3",attempt("s2",86400)).unwrap();
    assert!(mastered(&repo.events("u"),"A001",5,86400,None));
    assert!(!mastered(&repo.events("v"),"A001",5,86400,None));
    assert!(!mastered(&repo.events("u"),"A001",5,86400,Some(&set(&["T-A001"]))));
}
#[test]
fn graph_and_career_boundaries(){
    let nodes=set(&["math","rates"]);
    assert!(validate_graph(&nodes,&[("rates","math")]).is_ok());
    assert!(validate_graph(&nodes,&[("rates","math"),("math","rates")]).is_err());
    assert!(validate_graph(&nodes,&[("rates","absent")]).is_err());
    let p=Policy{questions:2,lab_percent:80,exam_min:80,gap_seconds:86400};
    let required=Curriculum{questions:BTreeMap::from([("a".into(),5),("b".into(),5)]),critical:set(&[]),transfer_tasks:BTreeMap::new(),lessons:set(&["l"]),labs:set(&["1","2","3","4","5"])};
    let mut attempts=Vec::new();
    for id in ["a","b"]{for (s,t) in [("1",0),("2",86400)]{
        let mut a=attempt(s,t);a.item=id.into();attempts.push(a);
    }}
    let evidence:Vec<_>=attempts.iter().collect();
    let evaluate=|exam| eligibility(&p,&required,&evidence,&set(&["l"]),&set(&["1","2","3","4"]),exam).unwrap();
    assert!(!evaluate(None).eligible);
    assert!(evaluate(Some(80.)).eligible);
    assert!(!evaluate(Some(79.99)).eligible);
}

#[test]
fn excluded_evidence_and_transfer(){
    let base=attempt("a",0);
    let mut last=attempt("b",86400);
    for mutation in ["personal","hint","revision","session","wrong"]{
        let mut a=base.clone();let mut b=last.clone();
        match mutation{
            "personal"=>b.official=false,"hint"=>{a.hint=true;b.hint=true;},
            "revision"=>b.revision=4,"session"=>b.session=a.session.clone(),_=>b.correct=false,
        }
        assert!(!mastered(&[&a,&b],"A001",5,86400,None));
    }
    let mut transfer=attempt("transfer",86401);transfer.transfer_task=Some("T-A001".into());
    assert!(mastered(&[&base,&last,&transfer],"A001",5,86400,Some(&set(&["T-A001"]))));
    assert!(!mastered(&[&base,&last,&transfer],"A001",5,86400,Some(&set(&["T-OTHER"]))));
    last.correct=false;
    assert!(!mastered(&[&base,&last,&transfer],"A001",5,86400,Some(&set(&["T-A001"]))));
}

#[test]
fn followup_requires_reviewed_wrong_option_same_revision(){
    let links=vec![ReviewedLink{question:"A001".into(),revision:5,wrong_option:"o0".into(),
        hypothesis:"denominator".into(),lesson:"rates".into(),followup:"A017".into()}];
    assert_eq!(hypotheses(&links,"A001",5,&set(&["o0"]))[0].followup,"A017");
    assert!(hypotheses(&links,"A001",4,&set(&["o0"])).is_empty());
    assert!(hypotheses(&links,"A001",5,&set(&["o1"])).is_empty());
}

#[test]
fn allocation_reports_shortage_and_invalid_policy(){
    assert_eq!(allocate(3,[10;5]),Err(Error::Invalid));
    assert_eq!(select(&[("A001".into(),2)],1,[100,0,0,0,0]),Err(Error::Shortage));
    assert_eq!(breakdown(50.,90,Some(&[3])),Err(Error::Invalid));
}

#[test]
fn mock_weights_follow_modules_not_question_count(){
    let item=|module|Item{module,option_ids:vec!["a".into(),"b".into(),"c".into(),"d".into()],key:set(&["a"])};
    let mut repo=Sessions::default();
    let spec=Exam{revision:5,deadline:100,share:90,rubric_size:1,
        order:vec!["A2".into(),"B1".into(),"A1".into()],
        items:BTreeMap::from([("A1".into(),item('A')),("A2".into(),item('A')),("B1".into(),item('B'))]),
        weights:BTreeMap::from([('A',20),('B',80)])};
    repo.start("u","s",spec,0).unwrap();
    repo.save("u","s",0,Draft{answers:BTreeMap::from([("B1".into(),vec!["a".into()])]),essay:String::new()},1).unwrap();
    assert_eq!(repo.submit("u","s").unwrap().objective,72.);
}


#[test]
fn exam_requires_four_distinct_nonempty_options_and_valid_key(){
    let mut repo=Sessions::default();
    let invalid=Exam{revision:5,deadline:100,share:90,rubric_size:1,order:vec!["A001".into()],
        items:BTreeMap::from([("A001".into(),Item{module:'A',option_ids:vec!["a".into(),"b".into(),"c".into()],key:set(&["a"])})]),
        weights:BTreeMap::from([('A',100)])};
    assert_eq!(repo.start("u","bad",invalid,0),Err(Error::Invalid));
    let invalid_key=Exam{revision:5,deadline:100,share:90,rubric_size:1,order:vec!["A001".into()],
        items:BTreeMap::from([("A001".into(),Item{module:'A',option_ids:vec!["a".into(),"b".into(),"c".into(),"d".into()],key:set(&["missing"])})]),
        weights:BTreeMap::from([('A',100)])};
    assert_eq!(repo.start("u","bad-key",invalid_key,0),Err(Error::Invalid));
}

#[test]
fn multiple_choice_requires_exact_set_and_rejects_unknown_answers(){
    let mut repo=Sessions::default();
    let spec=Exam{revision:5,deadline:100,share:90,rubric_size:1,order:vec!["A001".into()],
        items:BTreeMap::from([("A001".into(),Item{module:'A',option_ids:vec!["a".into(),"b".into(),"c".into(),"d".into()],key:set(&["a","c"])})]),
        weights:BTreeMap::from([('A',100)])};
    repo.start("u","multi",spec,0).unwrap();
    let missing=Draft{answers:BTreeMap::from([("A001".into(),vec!["a".into()])]),essay:String::new()};
    assert_eq!(repo.save("u","multi",0,missing,1),Ok(1));
    assert_eq!(repo.submit("u","multi").unwrap().objective,0.);
    let mut repo=Sessions::default();
    let spec=Exam{revision:5,deadline:100,share:90,rubric_size:1,order:vec!["A001".into()],
        items:BTreeMap::from([("A001".into(),Item{module:'A',option_ids:vec!["a".into(),"b".into(),"c".into(),"d".into()],key:set(&["a","c"])})]),
        weights:BTreeMap::from([('A',100)])};
    repo.start("u","multi-extra",spec,0).unwrap();
    let extra=Draft{answers:BTreeMap::from([("A001".into(),vec!["a".into(),"c".into(),"d".into()])]),essay:String::new()};
    assert_eq!(repo.save("u","multi-extra",0,extra,1),Ok(1));
    assert_eq!(repo.submit("u","multi-extra").unwrap().objective,0.);
    let mut repo=Sessions::default();
    let spec=Exam{revision:5,deadline:100,share:90,rubric_size:1,order:vec!["A001".into()],
        items:BTreeMap::from([("A001".into(),Item{module:'A',option_ids:vec!["a".into(),"b".into(),"c".into(),"d".into()],key:set(&["a","c"])})]),
        weights:BTreeMap::from([('A',100)])};
    repo.start("u","multi-valid",spec,0).unwrap();
    let exact=Draft{answers:BTreeMap::from([("A001".into(),vec!["a".into(),"c".into()])]),essay:String::new()};
    assert_eq!(repo.save("u","multi-valid",0,exact,1),Ok(1));
    assert_eq!(repo.submit("u","multi-valid").unwrap().objective,90.);
}

#[test]
fn critical_mastery_requires_a_named_approved_transfer_task(){
    let p=Policy{questions:1,lab_percent:80,exam_min:80,gap_seconds:86400};
    let required=Curriculum{questions:BTreeMap::from([("A001".into(),5)]),critical:set(&["A001"]),
        transfer_tasks:BTreeMap::from([("A001".into(),set(&["T-A001"]))]),lessons:set(&["L1"]),labs:set(&["P1"]) };
    let mut direct_a=attempt("s1",1);direct_a.item="A001".into();
    let mut direct_b=attempt("s2",86401);direct_b.item="A001".into();
    let mut wrong_transfer=attempt("s3",90000);wrong_transfer.item="A001".into();wrong_transfer.transfer_task=Some("T-OTHER".into());
    let events=vec![direct_a.clone(),direct_b.clone(),wrong_transfer];
    let refs=events.iter().collect::<Vec<_>>();
    assert!(!eligibility(&p,&required,&refs,&set(&["L1"]),&set(&["P1"]),Some(90.)).unwrap().eligible);
    let mut approved=attempt("s4",90001);approved.item="A001".into();approved.transfer_task=Some("T-A001".into());
    let events=vec![direct_a,direct_b,approved];
    let refs=events.iter().collect::<Vec<_>>();
    assert!(eligibility(&p,&required,&refs,&set(&["L1"]),&set(&["P1"]),Some(90.)).unwrap().eligible);
}

#[test]
fn reviewed_hypotheses_are_deduplicated(){
    let link=ReviewedLink{question:"A001".into(),revision:5,wrong_option:"o0".into(),hypothesis:"denominator".into(),lesson:"rates".into(),followup:"A017".into()};
    let links=vec![link.clone(),link];
    assert_eq!(hypotheses(&links,"A001",5,&set(&["o0"])).len(),1);
}

#[test]
fn review_schedule_rejects_overflowing_timestamp_and_streak(){
    use practice_domain::knowledge::review_due;
    assert_eq!(review_due(0,true,u64::MAX),Err(Error::Invalid));
    assert_eq!(review_due(u64::MAX,true,1_800_000_000),Err(Error::Invalid));
}


#[test]
fn progress_rejects_transfer_task_aliasing_the_source_question(){
    let mut repo=Progress::default();
    let mut event=attempt("s1",1);
    event.transfer_task=Some("A001".into());
    assert_eq!(repo.record("u","e1",event),Err(Error::Invalid));
}


#[test]
fn progress_rejects_whitespace_identity_and_session_fields(){
    let mut repo=Progress::default();
    assert_eq!(repo.record(" ","e1",attempt("s1",1)),Err(Error::Invalid));
    assert_eq!(repo.record("u"," ",attempt("s1",1)),Err(Error::Invalid));
    let mut blank=attempt("s1",1);blank.item=" ".into();
    assert_eq!(repo.record("u","e2",blank),Err(Error::Invalid));
    let mut blank=attempt("s1",1);blank.session=" ".into();
    assert_eq!(repo.record("u","e3",blank),Err(Error::Invalid));
}


#[test]
fn mastery_rejects_zero_gap_and_invalid_target_revision(){
    let a=attempt("s1",1);let b=attempt("s2",2);
    assert!(!mastered(&[&a,&b],"A001",5,0,None));
    assert!(!mastered(&[&a,&b],"A001",0,1,None));
    assert!(!mastered(&[&a,&b]," ",5,1,None));
}
