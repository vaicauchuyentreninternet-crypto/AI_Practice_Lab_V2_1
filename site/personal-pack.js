// Personal question packs are inert text. Only approved fields enter the renderer.
export const MAX_BYTES = 2 * 1024 * 1024;
import schema from './pack-schema.js';

function check(ok,path){
  if(!ok) throw Error('Dữ liệu không hợp lệ tại '+path);
}

// Implements only keywords used by the bundled question contract.
function validate(node,value,path){
  if(node.enum) check(node.enum.includes(value),path);
  if('const' in node)check(value===node.const,path);
  if(node.type==='object'){
    check(value && typeof value==='object' && !Array.isArray(value),path);
    for(const k of node.required)check(Object.hasOwn(value,k),path+'.'+k);
    for(const [k,v] of Object.entries(value)){
      check(Object.hasOwn(node.properties,k),path+'.'+k);
      validate(node.properties[k],v,path+'.'+k);
    }
  }else if(node.type==='array'){
    check(Array.isArray(value) && value.length>=(node.minItems??0) && value.length<=(node.maxItems??Infinity),path);
    if(node.uniqueItems)check(new Set(value).size===value.length,path);
    value.forEach((v,i)=>validate(node.items,v,path+'['+i+']'));
  }else if(node.type==='string'){
    check(typeof value==='string' && [...value].length>=(node.minLength??0) && [...value].length<=(node.maxLength??Infinity),path);
    if(node.pattern)check(new RegExp(node.pattern).test(value),path);
    check(!/<\/?(?:script|iframe)\b/i.test(value),path);
  }else if(node.type==='integer'){
    check(Number.isSafeInteger(value) && value>=(node.minimum??0) && value<=(node.maximum??Infinity),path);
  }
}

export function practiceView(q){
  const {id,prompt,options,correctOptionIds,revision,difficulty,teaching,code}=q;
  return {id,prompt,options,correctOptionIds,revision,difficulty,teaching,
    kind:correctOptionIds.length===1?'single':'multiple',...(code?{code,...(q.type==='Đọc code'?{optionComparison:'case_sensitive'}:{})}:{})};
}

function unique(values,path){
  check(new Set(values).size===values.length,path);
  return new Set(values);
}
export function validatePack(pack){
  check(Array.isArray(pack?.questions) && pack.questions.length<=200,'questions');
  validate(schema,pack,'pack');
  const lookup={};
  for(const key of ['sources','concepts','competencies','misconceptions','lessons','essays','questions']){
    lookup[key]=unique((pack[key]??[]).map(row=>row.id),key+'.id');
  }
  for(const q of pack.questions){
    const ids=unique(q.options.map(o=>o.optionId),q.id+'.options');
    check(q.optionComparison!=='case_sensitive' || Boolean(q.code),q.id+'.optionComparison');
    unique(q.options.map(o=>q.optionComparison==='case_sensitive'?o.text:o.text.normalize('NFC').trim().toLocaleLowerCase('vi')),q.id+'.options.text');
    check(q.correctOptionIds.every(id=>ids.has(id)),q.id+'.correctOptionIds');
    if(q.kind)check(q.kind===(q.correctOptionIds.length===1?'single':'multiple'),q.id+'.kind');
    for(const [field,table] of Object.entries({sourceRefs:'sources',conceptIds:'concepts',prerequisiteIds:'concepts',competencyIds:'competencies'})){
      check((q[field]??[]).every(id=>lookup[table].has(id)),q.id+'.'+field);
    }
    for(const o of q.options)check((o.misconceptionIds??[]).every(id=>lookup.misconceptions.has(id)),q.id+'.'+o.optionId);
  }
  return pack;
}
export function exactSet(picked,correct) {
  return correct.length>0 && picked.length===correct.length && new Set(picked).size===picked.length && picked.every(id=>correct.includes(id));
}
