import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import schema from '../site/pack-schema.js';
import {decideVersion} from '../site/personal-library.js';
import {practiceView,validatePack} from '../site/personal-pack.js';
const load=async path=>JSON.parse(await readFile(new URL('../'+path,import.meta.url)));
const sample=await load('skills/learning-compiler/example.json');
test('schema is identical on the web and in the compiler',async()=>{
 for(const path of ['schemas/personal-questions-v1.json','site/compiler/schema.json'])assert.deepEqual(await load(path),schema);
});
test('immutable version decisions',()=>{
 assert.equal(decideVersion(null,'a'),'insert');assert.equal(decideVersion({hash:'a'},'a'),'unchanged');
 assert.throws(()=>decideVersion({hash:'a'},'b'));
});
test('lint rejects malformed refs, duplicate labels and inconsistent choice count',()=>{
 for(const edit of [q=>q.sourceRefs=['bogus'],q=>q.options[1].text=q.options[0].text,q=>q.kind='multiple',q=>q.difficulty=6]){
  const pack=structuredClone(sample);edit(pack.questions[0]);assert.throws(()=>validatePack(pack));
 }
});
test('all 802 official practice projections validate without altering code output',async()=>{
 const official=await load('content/official/intern-rev5.json');
 for(const q of official.questions)validatePack({...sample,questions:[practiceView(q)]});
 for(const id of ['B048','B205']){
   const q=practiceView(official.questions.find(q=>q.id===id));
   assert.equal(q.optionComparison,'case_sensitive');
   assert.equal(validatePack({...sample,questions:[q]}).questions[0],q);
   assert.throws(()=>validatePack({...sample,questions:[{...q,optionComparison:'text'}]}),/options.text$/);
   const copy=structuredClone(q);copy.options[1].text=copy.options[0].text;
   assert.throws(()=>validatePack({...sample,questions:[copy]}),/options.text$/);
 }
});
test('literal comparison requires code and preserves exact output',()=>{
 const pack=structuredClone(sample);const q=pack.questions[0];
 q.optionComparison='case_sensitive';assert.throws(()=>validatePack(pack),/optionComparison$/);
 q.code='print("AI")';q.options[0].text='AI';q.options[1].text='ai';
 assert.equal(validatePack(pack),pack);
 q.options[1].text='AI';assert.throws(()=>validatePack(pack),/options.text$/);
});
