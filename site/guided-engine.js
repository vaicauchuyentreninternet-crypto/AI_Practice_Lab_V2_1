import {stages} from './guided-content.js';
const ids=new Map(stages.flatMap(stage=>stage.questions.map((q,i)=>[stage.id+'-'+(i+1),q])));
export const questionId=(stage,index)=>stage.id+'-'+(index+1);
const option=(n,q)=>Number.isInteger(n)&&n>=0&&n<q.options.length;
export function validGuided(value){
  return Boolean(value&&typeof value==='object'&&!Array.isArray(value)&&
    Object.entries(value).every(([id,entry])=>{
      const q=ids.get(id);
      return q&&entry&&Object.keys(entry).length===3&&option(entry.first,q)&&option(entry.last,q)&&
        typeof entry.solved==='boolean'&&(entry.solved||entry.first!==q.key)&&(entry.solved||entry.last!==q.key);
    }));
}
export function respond(progress,id,choice){
  const q=ids.get(id);
  if(!q||!option(choice,q))return null;
  const old=progress[id], correct=choice===q.key;
  return {correct,note:q.notes[choice],progress:{...progress,[id]:{
    first:old?.first??choice,last:choice,solved:Boolean(old?.solved||correct)
  }}};
}
export function counts(progress,stage=null){
  const selected=stage?stage.questions.map((q,i)=>[questionId(stage,i),q]):[...ids];
  return {total:selected.length, attempted:selected.filter(([id])=>progress[id]).length,
    first:selected.filter(([id,q])=>progress[id]?.first===q.key).length,
    solved:selected.filter(([id])=>progress[id]?.solved).length};
}
export function metrics({totalLate,found,falseAlerts}){
  const alerts=found+falseAlerts;
  return {alerts,missed:totalLate-found,precision:alerts?Math.round(found/alerts*100):null,
    recall:totalLate?Math.round(found/totalLate*100):null};
}
