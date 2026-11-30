import {readFile, writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {extraObjectives} from '../site/extra-objectives.js';

const core = (await Promise.all([... 'ABCD'].map(m =>
  readFile(new URL('../site/data/'+m+'.json',import.meta.url),'utf8').then(JSON.parse)))) .flat();
const questions = [...core,...extraObjectives].map(q => {
  const {options,reasons,key,level,...metadata} = q;
  assert.equal(options.length,reasons.length,q.id);
  const choices = options.map((text,i)=>({optionId:'o'+i,text,explanation:reasons[i]}));
  const correctOptionIds = String(key).split(',').map(i=>choices[Number(i)].optionId);
  assert.deepEqual(correctOptionIds.map(id=>options[Number(id.slice(1))]),String(key).split(',').map(i=>options[i]));
  return {...metadata,difficulty:level,revision:5,options:choices,correctOptionIds,
    editorialState:'needs_review',legacyKeyType:typeof key};
});
assert.equal(new Set(questions.map(q=>q.id)).size,802);
const pack = {schemaVersion:1,packId:'intern-rev5',version:'5.0.0',title:'Ngân hàng luyện tập Intern',
  language:'vi',careerLevel:'intern',questions};
await writeFile(new URL('../content/official/intern-rev5.json',import.meta.url),JSON.stringify(pack)+'\n');
