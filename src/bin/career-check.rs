//! Offline contract runner. Reads synthetic golden cases only; no accounts or writes.
use practice_domain::{career::{eligibility, Curriculum, Policy}, progress::Attempt};
use serde::Deserialize;
use std::collections::BTreeSet;

#[derive(Deserialize)]
#[serde(rename_all="camelCase")]
struct Thresholds {questions:usize,lab_percent:u8,exam_min:u8,gap_seconds:u64}
#[derive(Deserialize)]
#[serde(rename_all="camelCase")]
struct Config {version:u32,engineer_core:Thresholds}
#[derive(Deserialize)]
struct Case {case:String,mastered:usize,lessons:usize,labs:usize,#[serde(rename="final")]score:Option<f64>,eligible:bool}
fn ids(prefix:&str,n:usize)->BTreeSet<String>{(1..=n).map(|i|format!("{prefix}{i}")).collect()}

fn main()->Result<(),Box<dyn std::error::Error>>{
    let config:Config=serde_json::from_str(include_str!("../../domain/career-levels.json"))?;
    assert_eq!(config.version,1);
    let t=config.engineer_core;
    let policy=Policy{questions:t.questions,lab_percent:t.lab_percent,exam_min:t.exam_min,gap_seconds:t.gap_seconds};
    let required=Curriculum{questions:ids("Q",t.questions).into_iter().map(|q|(q,5)).collect(),
        critical:BTreeSet::new(),transfer_tasks:Default::default(),lessons:ids("L",18),labs:ids("P",100)};
    let cases:Vec<Case>=serde_json::from_str(include_str!("../../domain/fixtures/career-cases.json"))?;
    for case in cases{
        let mut events=Vec::new();
        for item in ids("Q",case.mastered){
            for (session,at) in [("s1",0),("s2",t.gap_seconds)]{
                events.push(Attempt{item:item.clone(),revision:5,session:session.into(),at,official:true,
                    hint:false,correct:true,transfer_task:None});
            }
        }
        let progress=events.iter().collect::<Vec<_>>();
        let decision=eligibility(&policy,&required,&progress,&ids("L",case.lessons),&ids("P",case.labs),case.score)
            .map_err(|_|"invalid fixture")?;
        assert_eq!(decision.eligible,case.eligible,"{}",case.case);
        println!("{}: {}",case.case,decision.eligible);
    }
    Ok(())
}
