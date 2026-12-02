import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {isWritten, matches, newAttempt, parseExams, sourceScore} from '../site/ai20k-catalog.js';

const q = (id, type, data) => ({id, type, module: 'A', points: 1, prompt: 'Câu ' + id, explanation: 'Giải thích', ...data});
const mcq = q('q1', 'mcq', {options: [...'ABCD'].map(key => ({key, text: 'Phương án ' + key})), answer: 'C'});
const numeric = q('q2', 'numeric', {value: 0.125, tol: 0.001});
const output = q('q3', 'output', {value: 'Alpha\nBeta', accept: ['A B'], ignore_case: true});
const open = id => q(id, id === 'q4' ? 'essay' : 'code', {model_answer: 'Mẫu', rubric: [
  {criterion: 'Ý 1', points: 0.25}, {criterion: 'Ý 2', points: 0.75},
]});
const exam = {id: 'E01', kind: 'full', title: 'Mẫu kiểm thử', code: 'E01', duration_minutes: 90,
  total_points: 5, questions: [mcq, numeric, output, open('q4'), open('q5')]};
const source = rows => '<script>const EXAMS=' + JSON.stringify(rows) + ';throw Error("Run me")</script>';

test('extracts inert JSON and rejects missing data, invalid points and duplicate questions', () => {
  const withBrackets = {...exam, title: 'Tên có ] và " và \\ '};
  assert.deepEqual(parseExams(source([withBrackets])), [withBrackets]);
  assert.throws(() => parseExams('<script>const EXAMS=[</script>'));
  assert.throws(() => parseExams(source([{...exam, total_points: 100}])));
  assert.throws(() => parseExams(source([exam, {...exam, id: 'E02'}])));
});

test('preserves five source types and stable choices with source rubric weights', () => {
  const state = newAttempt(exam, 10, () => 0);
  assert.equal(state.deadline, 10 + 90 * 60_000);
  assert.notDeepEqual(state.options.q1, [...'ABCD']);
  state.answers = {q1: 'C', q2: '12,5%', q3: 'alpha\r\n beta'};
  assert.deepEqual(sourceScore(exam, state), {automatic: 3, reviewed: 0, pending: 2, total: 3});
  state.rubric = {q4: [], q5: [1]};
  assert.deepEqual(sourceScore(exam, state), {automatic: 3, reviewed: 0.75, pending: 0, total: 3.75});
  assert(matches(numeric, '1/8'));
  assert(!matches(numeric, '1/0'));
  assert(!matches(numeric, '0,13'));
  assert(matches(output, 'a b'));
  assert(!matches({...output, ignore_case: false}, 'a b'));
});

test('optional upstream snapshot preserves all 18 papers, 720 IDs and maximum points', {
  skip: !process.env.AI20K_SOURCE_HTML,
}, () => {
  const all = parseExams(readFileSync(process.env.AI20K_SOURCE_HTML, 'utf8'));
  assert.equal(all.filter(e => e.kind === 'full').length, 6);
  assert.equal(all.filter(e => e.kind === 'topic').length, 12);
  assert.equal(all.reduce((sum, paper) => sum + paper.questions.length, 0), 720);
  for (const paper of all) {
    const state = newAttempt(paper, 42);
    for (const q of paper.questions) {
      if (isWritten(q)) state.rubric[q.id] = q.rubric.map((_, i) => i);
      else state.answers[q.id] = String(q.answer ?? q.value);
    }
    assert(Math.abs(sourceScore(paper, state).total - paper.total_points) < 1e-8, paper.id);
  }
});
