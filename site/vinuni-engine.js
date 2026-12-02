import {breakdown} from './assessment.js';
import {mix} from './core.js';
import {exactSet} from './personal-pack.js';

export function startPilot(pilot, now, id, random = Math.random) {
  return {id, paperId: pilot.plan.paperId, start: now, deadline: now + pilot.plan.minutes * 60_000,
    orders: Object.fromEntries(pilot.pack.questions.map(q => [q.id, mix(q.options.map(o => o.optionId), random)])),
    answers: {}, essays: {}, seconds: {}, lastId: null};
}

export function finishPilot(profile, now) {
  if (!profile.active) return profile;
  const result = {...profile.active, submitted: Math.min(now, profile.active.deadline), review: null};
  return {active: null, history: [result, ...profile.history]};
}

export function pilotRows(pilot, result) {
  return pilot.pack.questions.map(question => {
    const picked = question.options.find(option => option.optionId === result.answers[question.id]);
    return {question, picked, correct: exactSet(picked ? [picked.optionId] : [], question.correctOptionIds),
      seconds: result.seconds[question.id] ?? 0};
  });
}

export function pilotScore(pilot, result) {
  const rows = pilotRows(pilot, result);
  const correct = rows.filter(row => row.correct).length;
  return {...breakdown(correct / rows.length * 100, pilot.plan.scoring, result.review), correct, count: rows.length};
}

export function pilotGaps(pilot, history, now) {
  const questions = new Map(pilot.pack.questions.map(q => [q.id, {
    question: q, attempts: 0, correct: 0, seconds: 0, patterns: new Map(), latest: null, due: null,
  }]));
  for (const result of [...history].reverse()) {
    for (const row of pilotRows(pilot, result)) {
      const stat = questions.get(row.question.id);
      stat.attempts++;
      stat.correct += Number(row.correct);
      stat.seconds += row.seconds;
      stat.latest = row.correct;
      stat.due = row.correct ? null : result.submitted + 2 * 24 * 60 * 60_000;
      const reasons = row.correct ? [] : row.picked?.misconceptionIds ?? [];
      for (const reason of reasons) stat.patterns.set(reason, (stat.patterns.get(reason) ?? 0) + 1);
    }
  }
  return [...questions.values()].map(stat => ({...stat, unseen: stat.attempts === 0,
    overdue: stat.due !== null && stat.due <= now,
    repeated: [...stat.patterns].filter(([, count]) => count >= 2).map(([reason]) => reason)}));
}

export function focusedReview(stats, count = 6) {
  return stats.filter(row => row.latest === false).sort((a, b) =>
    Number(b.overdue) - Number(a.overdue) ||
    b.repeated.length - a.repeated.length ||
    (a.correct / a.attempts) - (b.correct / b.attempts)).slice(0, count);
}
