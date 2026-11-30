use crate::Error;
use std::collections::{BTreeMap,BTreeSet};

#[derive(Debug,Clone,PartialEq,Eq)]
pub struct Attempt{
    pub item:String,pub revision:u32,pub session:String,pub at:u64,
    pub correct:bool,pub hint:bool,pub official:bool,
    /// ID of a distinct, curriculum-approved transfer task, when this attempt is transfer evidence.
    pub transfer_task:Option<String>
}
#[derive(Default)]
pub struct Progress{events:BTreeMap<(String,String),Attempt>}
impl Progress{
    pub fn record(&mut self,owner:&str,id:&str,event:Attempt)->Result<bool,Error>{
        if owner.trim().is_empty() || id.trim().is_empty() || event.item.trim().is_empty() || event.session.trim().is_empty() || event.revision==0 || event.transfer_task.as_ref().is_some_and(|id|id.trim().is_empty() || id==&event.item){return Err(Error::Invalid);}
        let key=(owner.into(),id.into());
        if let Some(prior)=self.events.get(&key){return if prior==&event{Ok(false)}else{Err(Error::Conflict)};}
        self.events.insert(key,event);Ok(true)
    }
    pub fn events(&self,owner:&str)->Vec<&Attempt>{
        self.events.range((owner.to_string(),String::new())..)
            .take_while(|((user,_),_)|user==owner).map(|(_,event)|event).collect()
    }
}
pub fn mastered(events:&[&Attempt],item:&str,revision:u32,gap:u64,required_transfer_tasks:Option<&BTreeSet<String>>)->bool{
    if item.trim().is_empty() || revision==0 || gap==0 { return false; }
    let matched:Vec<_>=events.iter().copied().filter(|a|a.official && a.correct && a.item==item && a.revision==revision).collect();
    if let Some(required)=required_transfer_tasks {
        if required.is_empty() || !matched.iter().any(|a|a.transfer_task.as_ref().is_some_and(|task|!a.hint && required.contains(task))) { return false; }
    }
    let direct:Vec<_>=matched.into_iter().filter(|a|a.transfer_task.is_none()).collect();
    direct.iter().any(|a|!a.hint && direct.iter().any(|b|a.session!=b.session && a.at.abs_diff(b.at)>=gap))
}
