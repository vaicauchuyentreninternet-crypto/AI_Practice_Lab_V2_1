use crate::{scoring::exact_set, Error};
use std::collections::{BTreeMap, BTreeSet};

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Score { pub objective: f64, pub essay: Option<f64> }
impl Score {
    pub fn official(self) -> Option<f64> { self.essay.map(|e|self.objective+e) }
}

pub fn breakdown(percent:f64, share:u8, rubric:Option<&[u8]>) -> Result<Score,Error> {
    if !(0.0..=100.0).contains(&percent) || share>100 { return Err(Error::Invalid); }
    let essay=match rubric {
        Some(points) if points.is_empty() || points.iter().any(|&p|p>2) => return Err(Error::Invalid),
        Some(points) => Some(f64::from(100-share)*points.iter().map(|p|f64::from(*p)).sum::<f64>()/(2.*points.len() as f64)),
        None => None,
    };
    Ok(Score{objective:percent*f64::from(share)/100., essay})
}

pub fn allocate(count:u32, weights:[u8;5]) -> Result<[u32;5],Error> {
    if count==0 || weights.iter().map(|&w|u16::from(w)).sum::<u16>()!=100 {return Err(Error::Invalid);}
    let quotas=weights.map(|w|u64::from(count)*u64::from(w));
    let mut slots=quotas.map(|q|(q/100) as u32);
    let mut order=[0,1,2,3,4];
    order.sort_by_key(|&i|std::cmp::Reverse(quotas[i]%100));
    let remaining=count-slots.iter().sum::<u32>();
    for i in order.into_iter().take(remaining as usize){slots[i]+=1;}
    Ok(slots)
}

/// Caller supplies a shuffled, snapshot-pinned pool. Selection itself is deterministic.
pub fn select(pool:&[(String,u8)], count:u32, weights:[u8;5]) -> Result<Vec<String>,Error>{
    let mut slots=allocate(count,weights)?;
    let mut seen=BTreeSet::new();
    let mut ids=Vec::new();
    for (id,level) in pool{
        if id.trim().is_empty() || !(1..=5).contains(level) || !seen.insert(id){return Err(Error::Invalid);}
        let n=&mut slots[usize::from(*level)-1];
        if *n>0{ids.push(id.clone());*n-=1;}
    }
    if slots!=[0;5]{return Err(Error::Shortage);}
    Ok(ids)
}

#[derive(Debug,Clone,PartialEq,Eq)]
pub struct Item{pub module:char,pub option_ids:Vec<String>,pub key:BTreeSet<String>}
#[derive(Debug,Clone,PartialEq,Eq)]
pub struct Exam{
    pub revision:u32,pub deadline:u64,pub share:u8,pub rubric_size:usize,
    pub order:Vec<String>,pub items:BTreeMap<String,Item>,pub weights:BTreeMap<char,u8>
}
impl Exam{
    pub fn validate(&self)->Result<(),Error>{
        if self.revision==0 || self.items.is_empty() || self.share>100 || self.rubric_size==0 ||
            self.weights.values().map(|&v|u32::from(v)).sum::<u32>()!=100{return Err(Error::Invalid);}
        let modules:BTreeSet<_>=self.items.values().map(|i|i.module).collect();
        if modules!=self.weights.keys().copied().collect(){return Err(Error::Invalid);}
        if self.order.len()!=self.items.len() || self.order.iter().collect::<BTreeSet<_>>()!=self.items.keys().collect(){
            return Err(Error::Invalid);
        }
        for (id,item) in &self.items{
            if id.trim().is_empty() || !matches!(item.module, 'A'..='D') || item.option_ids.len()!=4 || item.key.is_empty() || item.key.len()>4 || item.option_ids.iter().any(|id|id.trim().is_empty()) || item.option_ids.iter().collect::<BTreeSet<_>>().len()!=4 || item.key.iter().any(|k|!item.option_ids.contains(k)){return Err(Error::Invalid);}
        }
        Ok(())
    }
    /// Shared by memory and durable storage. Rejects answers outside the pinned paper.
    pub fn validate_draft(&self,draft:&Draft)->Result<(),Error>{
        if draft.essay.chars().count()>12000{return Err(Error::Invalid);}
        for (id,picked) in &draft.answers{
            let item=self.items.get(id).ok_or(Error::Invalid)?;
            if picked.len()>4 || picked.iter().any(|c|!item.option_ids.contains(c)) || picked.iter().collect::<BTreeSet<_>>().len()!=picked.len(){return Err(Error::Invalid);}
        }
        Ok(())
    }
    /// Used by storage adapters to grade only the accepted, pinned draft.
    pub fn score_draft(&self,draft:&Draft,rubric:Option<&[u8]>)->Result<Score,Error>{
        self.validate_draft(draft)?;
        if rubric.is_some_and(|points|points.len()!=self.rubric_size){return Err(Error::Invalid);}
        self.score(draft,rubric)
    }
    fn score(&self,draft:&Draft,rubric:Option<&[u8]>)->Result<Score,Error>{
        let mut percent=0.;
        for (module,weight) in &self.weights{
            let mut right=0;
            let mut total=0;
            for (id,item) in self.items.iter().filter(|(_,i)|i.module==*module){
                total+=1;
                if let Some(answer)=draft.answers.get(id){
                    let key:Vec<_>=item.key.iter().cloned().collect();
                    if exact_set(answer,&key){right+=1;}
                }
            }
            percent+=f64::from(*weight)*f64::from(right)/f64::from(total);
        }
        breakdown(percent.min(100.),self.share,rubric)
    }
}
#[derive(Debug,Clone,Default,PartialEq,Eq)]
pub struct Draft{pub answers:BTreeMap<String,Vec<String>>,pub essay:String}
struct Session{exam:Exam,draft:Draft,version:u64,score:Option<Score>,rubric:Option<Vec<u8>>}
#[derive(Default)]
pub struct Sessions{rows:BTreeMap<(String,String),Session>}
impl Sessions{
    pub fn start(&mut self,owner:&str,id:&str,exam:Exam,now:u64)->Result<(),Error>{
        let key=(owner.to_owned(),id.to_owned());
        if let Some(row)=self.rows.get(&key){return if row.exam==exam{Ok(())}else{Err(Error::Conflict)};}
        if owner.trim().is_empty() || id.trim().is_empty(){return Err(Error::Invalid);}
        if now>=exam.deadline{return Err(Error::Expired);}
        exam.validate()?;
        self.rows.insert(key,Session{exam,draft:Draft::default(),version:0,score:None,rubric:None});
        Ok(())
    }
    fn row(&mut self,owner:&str,id:&str)->Result<&mut Session,Error>{
        self.rows.get_mut(&(owner.into(),id.into())).ok_or(Error::Missing)
    }
    pub fn resume(&self,owner:&str,id:&str)->Result<(u64,&Draft),Error>{
        let row=self.rows.get(&(owner.into(),id.into())).ok_or(Error::Missing)?;
        Ok((row.version,&row.draft))
    }
    pub fn save(&mut self,owner:&str,id:&str,expected:u64,draft:Draft,now:u64)->Result<u64,Error>{
        let row=self.row(owner,id)?;
        if row.version>0 && expected.checked_add(1)==Some(row.version) && draft==row.draft{return Ok(row.version);}
        if row.score.is_some(){return Err(Error::Closed);}
        if now>=row.exam.deadline{return Err(Error::Expired);}
        if expected!=row.version{return Err(Error::Conflict);}
        row.exam.validate_draft(&draft)?;
        let version=row.version.checked_add(1).ok_or(Error::Conflict)?;
        row.version=version;row.draft=draft;Ok(version)
    }
    /// May run after expiry; only the last accepted draft is graded.
    pub fn submit(&mut self,owner:&str,id:&str)->Result<Score,Error>{
        let row=self.row(owner,id)?;
        if let Some(score)=row.score{return Ok(score);}
        let score=row.exam.score(&row.draft,None)?;
        row.score=Some(score);Ok(score)
    }
    /// Trusted reviewer port; authorization belongs to the calling adapter.
    pub fn grade(&mut self,owner:&str,id:&str,rubric:&[u8])->Result<Score,Error>{
        let row=self.row(owner,id)?;
        if row.score.is_none(){return Err(Error::Invalid);}
        if row.rubric.as_deref().is_some_and(|old|old!=rubric){return Err(Error::Conflict);}
        if rubric.len()!=row.exam.rubric_size{return Err(Error::Invalid);}
        let score=row.exam.score(&row.draft,Some(rubric))?;
        row.score=Some(score);row.rubric=Some(rubric.to_vec());Ok(score)
    }
}
