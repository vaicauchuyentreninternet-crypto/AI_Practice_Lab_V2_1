use crate::{progress::{mastered,Attempt},Error};
use std::collections::{BTreeMap,BTreeSet};

pub struct Policy{pub questions:usize,pub lab_percent:u8,pub exam_min:u8,pub gap_seconds:u64}
pub struct Curriculum{pub questions:BTreeMap<String,u32>,pub critical:BTreeSet<String>,pub transfer_tasks:BTreeMap<String,BTreeSet<String>>,pub lessons:BTreeSet<String>,pub labs:BTreeSet<String>}
#[derive(Debug)]
pub struct Eligibility{pub mastered:usize,pub lessons:usize,pub labs:usize,pub exam_passed:bool,pub eligible:bool}

/// Caller provides only verified official completion sets and a fully reviewed final score.
pub fn eligibility(policy:&Policy,c:&Curriculum,events:&[&Attempt],lessons:&BTreeSet<String>,labs:&BTreeSet<String>,final_score:Option<f64>)->Result<Eligibility,Error>{
    if c.questions.len()!=policy.questions || policy.questions==0 || c.lessons.is_empty() || c.labs.is_empty() ||
        policy.lab_percent>100 || policy.exam_min>100 || policy.gap_seconds==0 ||
        c.questions.values().any(|r|*r==0) || c.questions.keys().any(|id|id.trim().is_empty()) || c.critical.iter().any(|id|!c.questions.contains_key(id)) || c.critical.iter().any(|id|c.transfer_tasks.get(id).map_or(true,|tasks|tasks.is_empty())) || c.transfer_tasks.iter().any(|(id,tasks)|!c.critical.contains(id) || tasks.iter().any(|task|task.trim().is_empty() || task==id)) || c.lessons.iter().any(|id|id.trim().is_empty()) || c.labs.iter().any(|id|id.trim().is_empty()) ||
        final_score.is_some_and(|v|!(0.0..=100.0).contains(&v)){return Err(Error::Invalid);}
    let mut by_item:BTreeMap<&str,Vec<&Attempt>>=BTreeMap::new();
    for &event in events{by_item.entry(&event.item).or_default().push(event);}
    let mastered=c.questions.iter().filter(|(id,r)|by_item.get(id.as_str()).is_some_and(|events|
        mastered(events,id,**r,policy.gap_seconds,c.transfer_tasks.get(id.as_str())))).count();
    let lessons=lessons.intersection(&c.lessons).count();
    let labs=labs.intersection(&c.labs).count();
    let exam_passed=final_score.is_some_and(|v|v>=f64::from(policy.exam_min));
    let eligible=mastered==policy.questions && lessons==c.lessons.len() && exam_passed &&
        (labs as u128)*100>=(c.labs.len() as u128)*u128::from(policy.lab_percent);
    Ok(Eligibility{mastered,lessons,labs,exam_passed,eligible})
}
