import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {blank, validateImport} from '../site/core.js';
import {blankVinuni, restoreVinuniDraft, validatePilot, validVinuni} from '../site/vinuni-contract.js';
import {finishPilot, focusedReview, pilotGaps, pilotScore, startPilot} from '../site/vinuni-engine.js';

const read = name => JSON.parse(readFileSync(new URL('../site/data/' + name + '.json', import.meta.url), 'utf8'));
const pack = read('vinuni-pilot-v1');
const plan = read('vinuni-plan-v1');
const pilot = validatePilot(pack, plan);
const now = Date.UTC(2027, 1, 1);
const begin = (id = 'test-id') => startPilot(pilot, now, id, () => 0);
const normalize = prompt => prompt.normalize('NFC').toLocaleLowerCase('vi').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

test('reload restores the latest tab draft without reviving another or a submitted attempt', () => {
  const saved = {active: begin(), history: []};
  const draft = structuredClone(saved.active);
  const q = pack.questions[0];
  draft.answers[q.id] = q.correctOptionIds[0];
  assert.equal(restoreVinuniDraft(saved, draft).active.answers[q.id], q.correctOptionIds[0]);
  assert.strictEqual(restoreVinuniDraft(saved, {...draft, id: 'other'}), saved);
  const submitted = finishPilot(saved, now + 60_000);
  assert.strictEqual(restoreVinuniDraft(submitted, draft), submitted);
  assert.strictEqual(restoreVinuniDraft(saved, {...draft, deadline: draft.deadline + 1}), saved);
});

test('pilot follows the separate versioned blueprint and keeps the 800-item bank out of the pack', () => {
  const core = [...'ABCD'].flatMap(read);
  const prompts = new Set(core.map(q => normalize(q.prompt)));
  const ids = new Set(core.map(q => q.id));
  assert.equal(core.length, 800);
  assert.deepEqual(plan.modules, {A: 7, B: 9, C: 10, D: 4});
  assert.equal(plan.planned.reduce((n, exam) => n + exam.questions, 0), 540);
  assert.deepEqual(plan.baseline.questionTypes, {mcq: 54, essay: 4, code: 2});
  assert.deepEqual(plan.fullBlueprint.modules, plan.baseline.modules);
  for (const q of [...pack.questions, ...pack.essays]) {
    assert(!ids.has(q.id), q.id);
    assert(!prompts.has(normalize(q.prompt)), q.id);
    ids.add(q.id);
    prompts.add(normalize(q.prompt));
  }
  const corrupt = structuredClone(plan);
  delete corrupt.extensions[pack.questions[0].id];
  assert.throws(() => validatePilot(pack, corrupt));
});

test('shuffle uses stable option IDs; 90/10 policy distinguishes pending essays from a zero', () => {
  const attempt = begin();
  assert.equal(attempt.deadline - attempt.start, 45 * 60_000);
  for (const q of pack.questions) {
    assert.notDeepEqual(attempt.orders[q.id], q.options.map(o => o.optionId));
    assert.equal(new Set(attempt.orders[q.id]).size, 4);
    attempt.answers[q.id] = q.correctOptionIds[0];
  }
  const profile = finishPilot({active: attempt, history: []}, attempt.deadline + 10_000);
  const result = profile.history[0];
  assert.equal(result.submitted, attempt.deadline);
  assert.equal(profile.active, null);
  assert.strictEqual(finishPilot(profile, attempt.deadline), profile);
  assert.deepEqual(pilotScore(pilot, result), {
    objective: 90, objectiveMax: 90, essayMax: 10, essay: null, confirmed: 90, official: null, correct: 27, count: 27,
  });
  result.review = Array(9).fill(0);
  assert.equal(pilotScore(pilot, result).official, 90);
  result.review = Array(9).fill(2);
  assert.equal(pilotScore(pilot, result).official, 100);
  assert(validVinuni(profile));
});

test('pilot gaps keep tracked time, wrong-option patterns and due date separate from correctness', () => {
  const q = pack.questions[0];
  const wrong = q.options.find(o => !q.correctOptionIds.includes(o.optionId));
  const attempts = ['test-1', 'test-2'].map(id => {
    const active = begin(id);
    active.answers[q.id] = wrong.optionId;
    active.seconds[q.id] = 39.5;
    return finishPilot({active, history: []}, now + 60_000).history[0];
  });
  const all = pilotGaps(pilot, attempts, now + 3 * 86400_000);
  assert.deepEqual(all[0].repeated, wrong.misconceptionIds);
  assert.equal(all[0].attempts, 2);
  assert.equal(all[0].correct, 0);
  assert.equal(all[0].seconds, 79);
  assert.equal(all[0].overdue, true);
  assert.deepEqual(all[1].repeated, []);
  assert.equal(focusedReview(all)[0].question.id, q.id);
  assert.equal(focusedReview(all).length, 6);
  assert.equal(focusedReview([]).length, 0);
  assert.equal(pilotGaps(pilot, [], now)[0].unseen, true);
});

test('the pilot score matches the Rust domain scoring fixtures', () => {
  const fixture = new URL('../domain/fixtures/vinuni-scoring.tsv', import.meta.url);
  for (const line of readFileSync(fixture, 'utf8').trim().split(/\r?\n/)) {
    const [right, rubric, objective, essay, overall] = line.split('\t');
    const active = begin();
    for (const q of pack.questions.slice(0, Number(right))) active.answers[q.id] = q.correctOptionIds[0];
    const result = finishPilot({active, history: []}, now + 60_000).history[0];
    result.review = rubric === '-' ? null : rubric.split(',').map(Number);
    const score = pilotScore(pilot, result);
    for (const [actual, expected] of [[score.objective, objective], [score.essay, essay], [score.official, overall]]) {
      if (expected === '-') assert.equal(actual, null);
      else assert(actual !== null && Math.abs(actual - Number(expected)) < 1e-10);
    }
  }
});

test('backup validation accepts old profiles and rejects corrupt pilot schedules and option IDs', () => {
  const old = blank();
  delete old.vinuniV1;
  assert(validateImport(old, new Set(), new Set(), 18));
  const valid = {...old, vinuniV1: {...blankVinuni(), active: begin()}};
  assert(validateImport(valid, new Set(), new Set(), 18));
  valid.vinuniV1.active.answers['VAP-A01'] = 'VAP-A02-a';
  assert(!validateImport(valid, new Set(), new Set(), 18));
  delete valid.vinuniV1.active.answers['VAP-A01'];
  const a = valid.vinuniV1.active;
  a.orders['VAP-A99'] = a.orders['VAP-A01'].map(o => o.replace('A01', 'A99'));
  delete a.orders['VAP-A01'];
  assert(!validVinuni(valid.vinuniV1));
});
