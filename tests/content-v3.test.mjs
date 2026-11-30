import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validatePack,exactSet} from '../site/personal-pack.js';
import {extraObjectives} from '../site/extra-objectives.js';
const read=async path=>JSON.parse(await readFile(new URL('../'+path,import.meta.url),'utf8'));
const fixture=await read('skills/learning-compiler/example.json');
test('personal contract and exact-set',()=>{
  assert.equal(validatePack(fixture),fixture);
  for(const edit of [p=>p.official=true,p=>p.questions[0].correctOptionIds=['missing'],p=>p.questions.push(p.questions[0]),p=>p.questions[0].options[1].optionId='a']){
    const pack=structuredClone(fixture);edit(pack);assert.throws(()=>validatePack(pack));
  }
  assert.ok(exactSet(['a','b'],['b','a']));
  for(const picked of [[],['a'],['a','a'],['a','b','c']])assert.equal(exactSet(picked,['a','b']),false);
});
test('every canonical Rev5 item round-trips all source fields and key types',async()=>{
  const pack=await read('content/official/intern-rev5.json');
  const originals=(await Promise.all([...'ABCD'].map(m=>read('site/data/'+m+'.json')))).flat().concat(extraObjectives);
  assert.equal(originals.length,802);
  const restored=pack.questions.map(({options,correctOptionIds,legacyKeyType,difficulty,revision,editorialState,...source})=>{
    const indexes=correctOptionIds.map(id=>options.findIndex(o=>o.optionId===id));
    return {...source, options:options.map(o=>o.text),reasons:options.map(o=>o.explanation),
      level:difficulty,key:legacyKeyType==='number'?indexes[0]:indexes.join(',')};
  });
  assert.deepEqual(restored,originals);
});
