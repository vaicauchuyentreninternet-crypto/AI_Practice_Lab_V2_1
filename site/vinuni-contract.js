import {validatePack} from './personal-pack.js';

export const maximumEssay = 3500;
const paperId = 'pilot-140-v1';
const modules = ['A', 'B', 'C', 'D'];
const empty = {active: null, history: []};
const object = value => value && typeof value === 'object' && !Array.isArray(value);
const time = value => Number.isSafeInteger(value) && value >= 0 && value <= 8.64e15;
const questionIds = new Set([6, 8, 9, 4].flatMap((count, i) =>
  Array.from({length: count}, (_, n) => 'VAP-' + modules[i] + String(n + 1).padStart(2, '0'))));
const essayIds = new Set(['VAP-A-E01', 'VAP-B-E01', 'VAP-C-E01']);
const questionId = key => questionIds.has(key);
const essayId = key => essayIds.has(key);
const optionId = (key, value) => typeof value === 'string' && ['a', 'b', 'c', 'd'].some(letter => value === key + '-' + letter);

export const blankVinuni = () => ({...empty, history: []});

export function restoreVinuniDraft(profile, draft) {
  const saved = profile?.active;
  if (!saved || !validWork(draft) || draft.id !== saved.id ||
      draft.start !== saved.start || draft.deadline !== saved.deadline) return profile;
  return {...profile, active: draft};
}

function validWork(value) {
  if (!object(value) || value.paperId !== paperId || typeof value.id !== 'string' ||
      !/^[a-z\d-]{1,70}$/.test(value.id) || !time(value.start) || !time(value.deadline) ||
      value.deadline <= value.start || value.deadline - value.start > 90 * 60_000 ||
      !['orders', 'answers', 'essays', 'seconds'].every(key => object(value[key]))) return false;
  if (Object.keys(value.orders).length !== 27 || !Object.entries(value.orders).every(([id, order]) =>
    questionId(id) && Array.isArray(order) && order.length === 4 && new Set(order).size === 4 &&
    order.every(option => optionId(id, option)))) return false;
  return Object.entries(value.answers).every(([id, answer]) => Object.hasOwn(value.orders, id) && optionId(id, answer)) &&
    Object.entries(value.essays).length <= 3 && Object.entries(value.essays).every(([id, essay]) =>
      essayId(id) && typeof essay === 'string' && essay.length <= maximumEssay) &&
    Object.entries(value.seconds).every(([id, seconds]) => Object.hasOwn(value.orders, id) &&
      Number.isFinite(seconds) && seconds >= 0 && seconds <= 90 * 60) &&
    (value.lastId === null || Object.hasOwn(value.orders, value.lastId) || essayId(value.lastId));
}

export function validVinuni(value) {
  if (!object(value) || !(value.active === null || validWork(value.active)) ||
      !Array.isArray(value.history)) return false;
  const ids = value.history.map(result => result?.id);
  if (new Set(ids).size !== ids.length || (value.active && ids.includes(value.active.id))) return false;
  return value.history.every(result => validWork(result) && time(result.submitted) &&
    result.submitted >= result.start && result.submitted <= result.deadline &&
    (result.review === null || (Array.isArray(result.review) && result.review.length === 9 &&
      result.review.every(point => [0, 1, 2].includes(point)))));
}

export function validatePilot(pack, plan) {
  validatePack(pack);
  const essays = pack.essays ?? [];
  const entries = [...pack.questions, ...essays];
  if (plan?.schemaVersion !== 1 || plan.paperId !== paperId || plan.packId !== pack.packId ||
      plan.packVersion !== pack.version || !Number.isInteger(plan.minutes) ||
      plan.minutes < 1 || plan.minutes > 90 || plan.scoring?.total !== 100 ||
      plan.scoring.objectivePercent !== 90 || pack.questions.length !== 27 ||
      essays.length !== 3 || plan.objective !== pack.questions.length || plan.essay !== essays.length ||
      !modules.every(module => entries.filter(q => q.id[4] === module).length === plan.modules?.[module]) ||
      !pack.questions.every(q => questionId(q.id) && q.kind === 'single' && q.correctOptionIds.length === 1 &&
        q.options.every(o => optionId(q.id, o.optionId)) && q.teaching?.steps.length >= 2 &&
        q.teaching?.terms.length && q.teaching?.applications.length && plan.extensions?.[q.id]?.task &&
        plan.extensions?.[q.id]?.answer) ||
      !essays.every(q => essayId(q.id) && q.rubric.length === 3 && plan.sampleAnswers?.[q.id]) ||
      !entries.every(q => {
        const ratings = plan.designReviews?.[q.id];
        return Array.isArray(ratings) && ratings.length === 5 && ratings.every((n, i) =>
          !q.options && i === 4 ? n === null : Number.isInteger(n) && n >= 1 && n <= 5);
      })) {
    throw Error('Cấu hình đề luyện VinUni không khớp học liệu.');
  }
  return {pack, plan};
}
