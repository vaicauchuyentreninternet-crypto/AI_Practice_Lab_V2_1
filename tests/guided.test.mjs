import {test} from 'node:test';
import assert from 'node:assert/strict';
import {stages,demoCases} from '../site/guided-content.js';
import {counts,metrics,questionId,respond,validGuided} from '../site/guided-engine.js';
import {blank,validateImport} from '../site/core.js';

test('five stages have ten unique questions, four options and per-option feedback',()=>{
  assert.equal(stages.length,5);
  const ids=new Set();
  assert.equal(stages.reduce((count,stage)=>count+stage.example.length,0),12);
  assert.ok(stages[0].example.join(" ").includes("12 khách"));
  for(const stage of stages)for(const [i,q] of stage.questions.entries()){
    const id=questionId(stage,i);assert.ok(!ids.has(id));ids.add(id);
    assert.equal(new Set(q.options).size,4);assert.equal(q.notes.length,4);
    assert.ok(q.notes.every(n=>typeof n==='string'&&n.trim()));
    assert.ok(Number.isInteger(q.key)&&q.key>=0&&q.key<4);
  }
  assert.equal(ids.size,10);
});

test('threshold example recomputes both percentages and misses; empty denominator stays unknown',()=>{
  assert.deepEqual(metrics(demoCases.low),{alerts:20,missed:8,precision:60,recall:60});
  assert.deepEqual(metrics(demoCases.high),{alerts:10,missed:12,precision:80,recall:40});
  assert.deepEqual(metrics({totalLate:8,found:0,falseAlerts:0}),{alerts:0,missed:8,precision:null,recall:0});
});

test('retry does not rewrite first answer or erase an already solved question',()=>{
  const first=respond({},'groups-1',0);
  assert.equal(first.correct,false);assert.match(first.note,/75%.*không phải cảnh báo/);
  assert.equal(respond(first.progress,'groups-99',0),null);
  assert.equal(respond(first.progress,'groups-1',4),null);
  const second=respond(first.progress,'groups-1',1),third=respond(second.progress,'groups-1',0);
  assert.deepEqual(counts(third.progress),{attempted:1,first:0,solved:1,total:10});
  assert.deepEqual(first.progress['groups-1'],{first:0,last:0,solved:false});
});

test('previous backups still import, valid new practice persists, malformed rows are rejected',()=>{
  const old=blank();delete old.guidedV1;
  const validate=profile=>validateImport(profile,new Set(),new Set(),18);
  assert.ok(validate(old));
  assert.ok(validate({...old,guidedV1:respond({},'groups-1',1).progress}));
  assert.ok(!validate({...old,guidedV1:{'groups-1':{first:1,last:0,solved:false}}}));
  assert.ok(!validGuided({'__unknown__':{first:0,last:0,solved:true}}));
});
