import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {newAttempt, sourceScore} from '../site/ai20k-catalog.js';
import {topicPapers} from '../site/vinuni-topics.js';

const load = name => JSON.parse(readFileSync(new URL('../site/data/' + name + '.json', import.meta.url), 'utf8'));
const papers = topicPapers(load('vinuni-pilot-v1'), load('vinuni-plan-v1'), load('vinuni-topics-v1'));
const label = id => {
  const q = papers.flatMap(paper => paper.questions).find(item => item.id === id);
  return q.options.find(item => item.key === q.answer).text;
};

test('four distinct VinUni topic papers retain 120 unique prompts and independent 90/10 scoring', () => {
  assert.deepEqual(papers.map(p => p.id), ['VTA', 'VTB', 'VTC', 'VTD']);
  const all = papers.flatMap(p => p.questions);
  assert.equal(new Set(all.map(q => q.id)).size, 120);
  assert.equal(new Set(all.map(q => q.prompt.normalize('NFC').trim().toLocaleLowerCase('vi'))).size, 120);
  for (const paper of papers) {
    const objective = paper.questions.filter(q => q.type === 'mcq');
    const open = paper.questions.find(q => q.type === 'essay');
    assert.equal(paper.questions.length, 30);
    assert.equal(objective.length, 29);
    for (const q of objective) {
      assert.equal(q.options.length, 4);
      assert.equal(Object.keys(q.distractors).length, 3);
      assert(q.explanation.trim());
    }
    const attempt = newAttempt(paper, 100, () => 0);
    assert.equal(attempt.deadline - attempt.started, 45 * 60_000);
    attempt.answers = Object.fromEntries(objective.map(q => [q.id, q.answer]));
    const pending = sourceScore(paper, attempt);
    assert(Math.abs(pending.automatic - 90) < 1e-8);
    assert.equal(pending.pending, 10);
    attempt.rubric[open.id] = open.rubric.map((_, i) => i);
    assert(Math.abs(sourceScore(paper, attempt).total - 100) < 1e-8);
  }
});

test('selected quantitative answers agree with independent calculations', () => {
  const u = [2, -1, 2], v = [1, 2, 2];
  const dot = u.reduce((sum, n, i) => sum + n * v[i], 0);
  assert.equal(label('VT-A01'), dot + '/' + Math.hypot(...v));
  assert.equal(Number(label('VT-A03')), 2 ** 2);
  assert.equal(Number(label('VT-A04')), 20 / 0.1);
  assert.equal(Number(label('VT-A10').replace(',', '.')).toFixed(3), (3 * 0.2 * 0.8 ** 2).toFixed(3));
  assert.equal(Number(label('VT-A12')), 4 + 9 - 2 * -1);
  assert.equal(Number(label('VT-A13')), (12 / 1.5) ** 2);
  assert.equal(Number(label('VT-B08')), [4, -3].reduce((a, b) => a + b));
  assert.equal(Number(label('VT-C01').replace(',', '.')), (72 + 8 / 2) / 100);
  assert.equal(Number(label('VT-C07')), Math.floor((10 + 2 - 3) / 2) + 1);
  assert.equal(label('VT-C19'), (150 * 8 - 500) / 500 * 100 + '%');
});
