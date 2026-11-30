import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const domain=JSON.parse(readFileSync(new URL('../domain/career-levels.json',import.meta.url),'utf8'));
const site=JSON.parse(readFileSync(new URL('../site/data/career-levels.json',import.meta.url),'utf8'));

test('Career Path browser policy is byte-equivalent to Rust domain policy',()=>{
  assert.deepEqual(site,domain);
  assert.equal(readFileSync(new URL('../site/data/career-levels.json',import.meta.url),'utf8'),
    readFileSync(new URL('../domain/career-levels.json',import.meta.url),'utf8'));
});

test('Career Path defines the five stable level identifiers in order',()=>{
  assert.deepEqual(domain.levels.map(level=>level.id),[
    'intern','engineer-core','junior','middle','senior'
  ]);
});

test('Only Intern is currently marked as an available curriculum',()=>{
  assert.deepEqual(domain.levels.filter(level=>level.curriculum==='available').map(level=>level.id),['intern']);
  assert.deepEqual(domain.levels.filter(level=>level.curriculum==='planned').map(level=>level.id),[
    'engineer-core','junior','middle','senior'
  ]);
});

test('Every level has competencies, outcomes and explicit scale targets',()=>{
  for(const level of domain.levels){
    assert.ok(level.competencies.length>=3,level.id);
    assert.ok(level.outcomes.length>=2,level.id);
    for(const field of ['questions','lessons','labs','projects'])
      assert.ok(Number.isInteger(level.targets[field])&&level.targets[field]>0,`${level.id}.${field}`);
  }
});

test('Long-term question target is 10,000 without claiming it is already published',()=>{
  assert.equal(domain.levels.reduce((sum,level)=>sum+level.targets.questions,0),10000);
  assert.equal(domain.levels.filter(level=>level.curriculum==='available').length,1);
});

test('AI Engineer Core gate preserves the 800-question, 18-lesson and 80-percent lab policy',()=>{
  assert.deepEqual(domain.engineerCore,{
    questions:800,lessons:18,labs:100,labPercent:80,examMin:80,gapSeconds:86400
  });
});

test('Rust API and frontend expose the same Career Path contract',()=>{
  const main=readFileSync(new URL('../src/main.rs',import.meta.url),'utf8');
  const app=readFileSync(new URL('../site/app.js',import.meta.url),'utf8');
  const page=readFileSync(new URL('../site/career.js',import.meta.url),'utf8');
  assert.match(main,/include_str!\("\.\.\/domain\/career-levels\.json"\)/);
  assert.match(main,/\/api\/v1\/career\/levels/);
  assert.match(app,/career:careerPage/);
  assert.match(page,/api\/v1\/career\/levels/);
  assert.match(page,/data\('career-levels'\)/);
});


test('Rust application adapter builds domain snapshots from stable question and option IDs',()=>{
  const adapter=readFileSync(new URL('../src/domain_adapter.rs',import.meta.url),'utf8');
  const library=readFileSync(new URL('../src/lib.rs',import.meta.url),'utf8');
  const main=readFileSync(new URL('../src/main.rs',import.meta.url),'utf8');
  assert.match(library,/pub mod domain_adapter/);
  assert.match(adapter,/pub fn build_exam/);
  assert.match(adapter,/optionId/);
  assert.match(adapter,/correctOptionIds/);
  assert.match(adapter,/exam\.validate\(\)/);
  assert.match(main,/\/api\/v1\/exams\/preview/);
  assert.match(main,/previewOnly":true/);
  assert.match(main,/"official":false/);
});
