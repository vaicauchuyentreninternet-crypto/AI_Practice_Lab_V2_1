use crate::Error;
use std::collections::{BTreeMap,BTreeSet,VecDeque};

/// Edges point from a dependent concept to a prerequisite.
pub fn validate_graph(nodes:&BTreeSet<String>,edges:&[(&str,&str)])->Result<(),Error>{
    let mut degrees:BTreeMap<&str,usize>=nodes.iter().map(|s|(s.as_str(),0)).collect();
    let mut children:BTreeMap<&str,BTreeSet<&str>>=BTreeMap::new();
    for &(node,parent) in edges{
        if !nodes.contains(parent) || !nodes.contains(node){return Err(Error::Missing);}
        if !children.entry(parent).or_default().insert(node){return Err(Error::Invalid);}
        *degrees.get_mut(node).ok_or(Error::Missing)?+=1;
    }
    let mut queue:VecDeque<_>=degrees.iter().filter(|(_,d)|**d==0).map(|(&n,_)|n).collect();
    let mut visited=0;
    while let Some(parent)=queue.pop_front(){
        visited+=1;
        for &child in children.get(parent).into_iter().flatten(){
            let d=degrees.get_mut(child).ok_or(Error::Missing)?;
            *d-=1;if *d==0{queue.push_back(child);}
        }
    }
    if visited==nodes.len(){Ok(())}else{Err(Error::Cycle)}
}

#[derive(Clone)]
pub struct ReviewedLink{
    pub question:String,pub revision:u32,pub wrong_option:String,pub hypothesis:String,
    pub lesson:String,pub followup:String
}
/// Only mappings for selected, reviewed distractors of this exact revision participate.
pub fn hypotheses<'a>(links:&'a [ReviewedLink],question:&str,revision:u32,wrong_selected:&BTreeSet<String>)->Vec<&'a ReviewedLink>{
    let mut seen=BTreeSet::new();
    links.iter().filter(|l| l.question==question && l.revision==revision && wrong_selected.contains(&l.wrong_option)
        && l.followup!=question && !l.followup.is_empty() && !l.lesson.is_empty() && !l.hypothesis.is_empty()
        && seen.insert((l.wrong_option.as_str(),l.hypothesis.as_str(),l.lesson.as_str(),l.followup.as_str()))).collect()
}

/// Days since 1970-01-01 in contemporary Asia/Ho_Chi_Minh. Review streaks are
/// independent of the stricter evidence required to unlock a career level.
pub fn review_due(previous_run:u64,correct:bool,utc_seconds:u64)->Result<(u64,u64,u64),Error>{
    // Policy covers application-era timestamps (2000 onward).
    if utc_seconds < 946684800 { return Err(Error::Invalid); }
    let local_day=utc_seconds.checked_add(7*3600).ok_or(Error::Invalid)?/86400;
    if !correct{return Ok((0,local_day,local_day));}
    let run=previous_run.checked_add(1).ok_or(Error::Invalid)?;
    let delay=[1,3,7,14,30][previous_run.min(4) as usize];
    let due=local_day.checked_add(delay).ok_or(Error::Invalid)?;
    Ok((run,local_day,due))
}
