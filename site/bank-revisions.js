import {bank, data} from './core.js';
import {extraObjectives as revision2Extras} from './data/revisions/2/extra-objectives.js';
import {extraObjectives as revision3Extras} from './data/revisions/3/extra-objectives.js';
import {extraObjectives as revision4Extras} from './data/revisions/4/extra-objectives.js';

export const LIVE_BANK_REVISION = 5;

// Each exam session is pinned to the exact bank revision it started with.
// New editorial releases must never rewrite the wording or grading of an old attempt.
export async function examBank(revision) {
  if (revision === LIVE_BANK_REVISION) return bank();
  if (revision !== undefined && revision !== null && ![1, 2, 3, 4].includes(revision)) {
    throw new Error('Chưa hỗ trợ phiên bản học liệu của bài này. Hãy giữ bản sao tiến độ và mở bằng phiên bản ứng dụng tương ứng.');
  }
  const number = revision === 4 ? 4 : revision === 3 ? 3 : 2;
  const modules = await Promise.all(Array.from('ABCD', m => data('revisions/' + number + '/' + m)));
  const extras = number === 4 ? revision4Extras : number === 3 ? revision3Extras : revision2Extras;
  return modules.flat().concat(extras);
}
