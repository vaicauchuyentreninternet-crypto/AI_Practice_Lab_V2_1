import assert from 'node:assert/strict';
import test from 'node:test';
import {ai20kPracticeCard, AI20K_URL, drills, phases} from '../site/ai20k-practice.js';

test('external source is a safe, static outbound link and not an embedded exam',()=>{
  const html=ai20kPracticeCard();
  assert.equal(AI20K_URL,'https://hieubui2409.github.io/ai20k-exam-prep/');
  assert.match(html,/<a[^>]+target="_blank" rel="noopener noreferrer"/);
  assert.doesNotMatch(html,/<(?:iframe|script)\b|\b(?:src|action)\s*=/i);
  assert.match(html,/không phải đề thi thật/);
  assert.match(html,/không đồng bộ với AI Practice Lab/);
});

test('12 original questions, balanced modules and advanced items, all with delayed answers',()=>{
  assert.equal(new Set(drills.map(q=>q.id)).size,12);
  for(const m of 'ABCD'){
    const items=drills.filter(q=>q.id.startsWith(m+'-'));
    assert.equal(items.length,3);
    assert.equal(items.filter(q=>q.advanced).length,1);
  }
  for(const q of drills){
    assert.equal(new Set(q.options).size,4);
    assert.ok(Number.isInteger(q.key)&&q.key>=0&&q.key<4);
    assert.ok(q.explain.length>30);
  }
  const html=ai20kPracticeCard();
  assert.equal([...html.matchAll(/<article\b/g)].length,12);
  assert.equal([...html.matchAll(/<details><summary>Xem đáp án và giải thích/g)].length,12);
  assert.equal(phases.length,5);
  assert.match(html,/6 ngày × 3 tiếng/);
  assert.match(html,/90\/100, ít nhất 85%/);
  assert.match(html,/14\/02\/2027 \(mốc giả định\)/);
});

test('recalculate the constrained threshold answer from first principles',()=>{
  const q=drills.find(x=>x.id==='A-03');
  const score=(tp,fpr)=>{
    const fp=9900*fpr;
    return {alerts:tp+fp,cost:(100-tp)*20+fp};
  };
  const a=score(80,.02),b=score(95,.05);
  assert.deepEqual(a,{alerts:278,cost:598});
  assert.deepEqual(b,{alerts:590,cost:595});
  assert.ok(a.alerts<=350 && b.alerts>350 && a.cost>b.cost);
  assert.equal(q.options[q.key],'A, chi phí '+a.cost);
});
