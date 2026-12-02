import assert from 'node:assert/strict';
import {test} from 'node:test';
import {dailyId, dailyPaper, dailySchedule, dateFromDailyId, readiness, selectedStudyDay} from '../site/ai20k-daily.js';
import {newAttempt, sourceScore} from '../site/ai20k-catalog.js';

const item = id => ({id, type: 'mcq', module: 'A', answer: 'A', points: 5});
const short = (id, kind = 'topic') => ({id, kind, duration_minutes: kind === 'topic' ? 45 : 90,
  total_points: 100, questions: Array.from({length: 20}, (_, i) => item(id + '-' + i))});
const clock = date => Date.parse(date + 'T10:00:00+07:00');

test('the schedule has 70 dated days and assigns every one of the 18 source papers once', () => {
  const plan = dailySchedule();
  assert.equal(plan.length, 70);
  assert.equal(plan[0].date, '2026-12-02');
  assert.equal(plan.at(-1).date, '2027-02-09');
  assert.equal(new Set(plan.map(day => day.date)).size, 70);
  const assigned = plan.filter(day => day.examId).map(day => day.examId).sort();
  const ids = (prefix, count) => Array.from({length: count}, (_, i) => prefix + String(i + 1).padStart(2, '0'));
  assert.deepEqual(assigned, [...ids('E', 6), ...ids('T', 12)]);
  assert.equal(plan.find(day => day.examId === 'E01').minutes, 145);
  assert.equal(plan.find(day => day.examId === 'T12').minutes, 105);
  assert(plan.every(day => day.minutes === day.tasks.reduce((n, task) => n + task[0], 0)));
  assert.equal(selectedStudyDay('2026-12-01'), '2026-12-02');
  assert.equal(selectedStudyDay('2027-02-10'), '2027-02-09');
  assert.equal(dateFromDailyId(dailyId('2027-02-09')), '2027-02-09');
  assert.equal(dateFromDailyId('D20270230'), null);
});

test('daily practice avoids untouched finals, prioritizes due mistakes and restores pinned questions', () => {
  const papers = [short('T01'), short('T02'), short('E05', 'full'), short('E06', 'full')];
  const source = papers[0];
  const attempt = newAttempt(source, clock('2026-12-04'), () => 0.5);
  for (const q of source.questions) attempt.answers[q.id] = q.answer;
  attempt.answers[source.questions[0].id] = 'D';
  attempt.submitted = clock('2026-12-04');
  const progress = {history: [attempt]};
  const paper = dailyPaper(papers, progress, '2026-12-05', '2026-12-05');
  assert.equal(paper.questions.length, 8);
  assert.equal(paper.questions[0].id, source.questions[0].id);
  assert(paper.questions.every(q => q.id.startsWith('T01')));
  assert.equal(paper.total_points, 40);
  const saved = newAttempt(paper, clock('2026-12-05'), () => 0.2);
  assert.equal(saved.deadline - saved.started, 20 * 60_000);
  assert.deepEqual(dailyPaper(papers, {history: []}, '2026-12-05', '2027-02-09', saved).questions.map(q => q.id), saved.order);
  assert.equal(sourceScore(paper, {...saved, answers: {[saved.order[0]]: 'A'}}).total, 5);
  const fallback = dailyPaper(papers, {history: []}, '2026-12-03', '2026-12-03');
  assert(fallback.questions.every(q => q.id.startsWith('T01')));
});

test('readiness uses the first fully reviewed distinct finals before the Vietnam cutoff', () => {
  const e5 = short('E05', 'full');
  const e6 = short('E06', 'full');
  e6.questions.pop();
  e6.questions.push({id: 'essay', type: 'essay', points: 5, rubric: [{criterion: 'Mẫu', points: 5}]});
  const make = (paper, date, count) => {
    const attempt = newAttempt(paper, clock(date));
    for (const q of paper.questions.slice(0, count)) attempt.answers[q.id] = 'A';
    attempt.submitted = clock(date) + 60_000;
    return attempt;
  };
  const a = make(e5, '2027-02-04', 19), b = make(e6, '2027-02-08', 19);
  assert.deepEqual(readiness([e5, e6], [b, a]).map(x => [x.state, x.score]), [['met', 95], ['pending', 95]]);
  b.rubric.essay = [0];
  assert.deepEqual(readiness([e5, e6], [b, a]).map(x => [x.state, x.score]), [['met', 95], ['met', 100]]);
  const early = make(e5, '2027-02-01', 20);
  const late = make(e6, '2027-02-10', 20);
  assert.deepEqual(readiness([e5, e6], [a, early, late]).map(x => x.state), ['early', 'late']);
  const below = make(e5, '2027-02-04', 18);
  const later = make(e5, '2027-02-05', 20);
  assert.equal(readiness([e5, e6], [later, below])[0].state, 'below');
});
