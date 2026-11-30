import {test} from 'node:test';
import assert from 'node:assert/strict';
import {summarizePractice,latestMock,mockLabel} from '../site/local-progress.js';

test('practice summary counts each answered current question once, without rewriting history',()=>{
  const profile={history:[{rows:[{id:'A1',blank:false},{id:'A2',blank:true},{id:'OLD',blank:false}]},{rows:[{id:'A1',blank:false}]}],
    done:{0:0,1:1,77:8},labs:{a:0,old:8}};
  const original=structuredClone(profile);
  const view=summarizePractice(profile,[{id:'A1'},{id:'A2'}],[{}],[{id:'a'}]);
  assert.equal(view.answeredQuestions,1);
  assert.equal(view.rows.length,3);
  assert.equal(view.completedLessons,1);
  assert.equal(view.completedLabs,1);
  assert.deepEqual(profile,original);
});

test('use the latest mock by timestamp, not file order or latest fully marked score',()=>{
  const entries=[
    {mode:'mock',at:4,score:35,policy:{total:50},essay:{review:null}},
    {mode:'practice',at:8,score:100,official:true},
    {mode:'mock',at:2,score:92,policy:{total:100},essay:{review:[2]}},
  ];
  assert.equal(mockLabel(latestMock(entries)),'35.0/50 · Chờ chấm tự luận');
  assert.equal(mockLabel(latestMock(entries.slice(1))),'92.0/100');
});

test('legacy mock without an essay keeps original 100-point scale; invalid records do not become a grade',()=>{
  const legacy={mode:'mock',at:1,score:0};
  assert.equal(mockLabel(latestMock([legacy,{mode:'mock',at:2,score:90,policy:{total:35}}])),'0.0/100');
  assert.equal(mockLabel(latestMock([{mode:'mock',at:1,score:NaN}])),'Chưa làm');
});
