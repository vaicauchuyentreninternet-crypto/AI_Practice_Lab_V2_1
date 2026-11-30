import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {breakdown} from '../site/assessment.js';
import {allocateDifficulty} from '../site/difficulty.js';
const lines=file=>readFileSync(new URL('../domain/fixtures/'+file,import.meta.url),'utf8').trim().split('\n').filter(r=>!r.startsWith('#'));
for(const row of lines('scores.tsv')){
 test('Rev5 score '+row,()=>{
  const [percent,weight,rubric,...score]=row.split(' ');
  const actual=breakdown(+percent,{total:100,objectivePercent:+weight},rubric==='-'?null:rubric.split(',').map(Number));
  assert.deepEqual([actual.objective,actual.essay,actual.official],score.map(v=>v==='-'?null:+v));
 });
}
for(const row of lines('allocation.tsv')){
 test('Rev5 allocation '+row,()=>{
  const [count,weights,out]=row.split(' ');
  assert.deepEqual(allocateDifficulty(+count,weights.split(',').map(Number)),out.split(',').map(Number));
 });
}
import {rate,state} from '../site/core.js';
for(const row of lines('review.tsv')){
 test('review due day '+row,()=>{
   const [old,ok,seconds,run,today,due]=row.split(' ').map(Number);
   const epochDay=n=>new Date(n*86400000).toISOString().slice(0,10);
   const saved=Date.now;
   try{
     Date.now=()=>seconds*1000;
     state.reviews.fixture={ok:0,miss:0,run:old};
     rate('fixture',!!ok);
     assert.equal(state.reviews.fixture.run,run);
     assert.equal(state.reviews.fixture.last,epochDay(today));
     assert.equal(state.reviews.fixture.due,epochDay(due));
   }finally{Date.now=saved;delete state.reviews.fixture;}
 });
}
