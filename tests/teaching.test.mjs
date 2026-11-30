/** Teaching content, safe rendering, answer order and immutable bank revisions. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {extraObjectives} from '../site/extra-objectives.js';
import {studyGuide, teachingGuide, termDefinitions} from '../site/study-guide.js';
import {questionCode, questionSearchText} from '../site/question-view.js';
import {explain} from '../site/exam.js';
import {examBank, LIVE_BANK_REVISION} from '../site/bank-revisions.js';
import {esc} from '../site/core.js';

const bytes = name => readFileSync(new URL('../site/data/' + name, import.meta.url));
const read = name => JSON.parse(bytes(name + '.json'));
const core = [...'ABCD'].flatMap(read);
const all = core.concat(extraObjectives);

test('all 800 core and 2 supplemental questions have individual steps and defined terms', () => {
  assert.equal(core.length, 800);
  assert.equal(all.length, 802);
  assert.equal(new Set(all.map(q => q.id)).size, 802);
  for (const q of all) {
    const t = q.teaching;
    assert.ok(t, q.id + ': missing teaching');
    for (const field of ['prerequisite', 'concept', 'workedExample', 'commonMistake']) {
      assert.equal(typeof t[field], 'string', q.id + ': ' + field);
      assert.ok(t[field].trim().length > 12, q.id + ': empty ' + field);
    }
    assert.ok(Array.isArray(t.steps) && t.steps.length >= 3, q.id + ': not enough solved steps');
    assert.equal(new Set(t.steps).size, t.steps.length, q.id + ': repeated steps');
    assert.ok(Array.isArray(t.terms) && t.terms.length, q.id + ': no terminology');
    for (const term of t.terms) {
      assert.ok(typeof term.term === 'string' && term.term.trim(), q.id + ': term name');
      assert.ok(typeof term.definition === 'string' && term.definition.trim().length > 12, q.id + ': undefined term');
    }
    assert.equal(q.options.length, 4, q.id);
    assert.equal(q.reasons.length, 4, q.id);
    assert.ok(q.reasons.every(r => typeof r === 'string' && r.trim()), q.id);
    const html = studyGuide(q);
    const norm = value => String(value || '').replace(/\s+/g, ' ').trim().toLocaleLowerCase('vi');
    const conceptRepeatsAnswer = q.reasons.some(reason => norm(reason) === norm(t.concept));
    if (conceptRepeatsAnswer) assert.ok(!html.includes(esc(t.concept)), q.id + ': repeated concept should not be shown twice');
    else assert.ok(html.includes(esc(t.concept)), q.id + ': own concept not rendered');
    const exampleRepeatsTerm = t.terms.some(term => term.example && norm(term.example) === norm(t.workedExample));
    if (exampleRepeatsTerm) assert.ok(!html.includes('<h3>5. Ví dụ áp dụng</h3>'), q.id + ': duplicate worked example should be hidden');
    else assert.ok(html.includes(esc(t.workedExample)), q.id + ': missing worked example');
    assert.ok(html.includes('class="prerequisite" open'), q.id + ': beginner prerequisite must be open');
    for (const step of t.steps) assert.ok(html.includes(esc(step)), q.id + ': missing solved step');
    assert.ok(!html.includes('undefined'), q.id + ': undefined content');
  }
});

test('displayed Python code is separate from the question and every reference question has a code block', () => {
  const refs = readFileSync(new URL('./code_questions.json', import.meta.url), 'utf8');
  const ids = Object.keys(JSON.parse(refs));
  assert.equal(ids.length, 216);
  for (const id of ids) {
    const q = all.find(q => q.id === id);
    assert.ok(q.code && q.code.trim(), id);
    const html = questionCode(q);
    assert.ok(html.includes('<pre') && html.includes('<code>'), id);
    assert.ok(html.includes(esc(q.code)), id);
    assert.ok(!q.prompt.includes('\n\n'), id + ': program block must not be appended to the question heading');
    assert.ok(!/nhập (?:giá trị|kết quả)/iu.test(q.prompt), id + ': obsolete written-answer instruction');
  }
  assert.equal(questionCode({prompt: 'No program'}), '');
});

test('code and instructional text are escaped instead of being interpreted as markup', () => {
  const unsafe = '<img src=x onerror=alert(1)> & "tag"';
  for (const html of [questionCode({code: unsafe}), termDefinitions([{term: unsafe, definition: unsafe, example: unsafe}]),
    teachingGuide({concept: unsafe, terms: [], prerequisite: unsafe, steps: [unsafe], workedExample: unsafe, commonMistake: unsafe})]) {
    assert.ok(!html.includes('<img'), 'HTML from content must not become an element');
    assert.ok(html.includes('&lt;img'), 'visible code/text must be escaped');
    assert.ok(html.includes('&amp;'), 'ampersand must remain text');
  }
});

test('practice explanations label choices in the same shuffled order shown during the question', () => {
  const q = all.find(q => q.id === 'B039');
  const order = [3, 2, 0, 1];
  const html = explain(q, order[0], order);
  const headings = [...html.matchAll(/<p><b>([A-D])\. ([\s\S]*?)<\/b>/g)].map(m => [m[1], m[2]]);
  assert.deepEqual(headings, order.map((i, position) => [String.fromCharCode(65 + position), esc(q.options[i])]));
  for (const i of order) assert.ok(html.includes(esc(q.reasons[i])), 'each displayed choice needs its own reason');
  assert.ok(html.includes('Cần ôn lại'));
});

test('search matches a question identifier, its Python operation and its defined technical terms', () => {
  const enumerate = all.find(q => q.id === 'B039');
  const maximum = all.find(q => q.id === 'B191');
  assert.ok(questionSearchText(enumerate).includes('b039'));
  assert.ok(questionSearchText(enumerate).includes('enumerate'));
  assert.ok(questionSearchText(enumerate).includes('start=3'));
  assert.ok(questionSearchText(maximum).includes('nhãn hàng'));
  assert.ok(questionSearchText(maximum).includes('idxmax'));
});

test('revision 2, 3 and 4 snapshots still match their saved SHA-256 manifests', () => {
  for (const revision of [2, 3, 4]) {
    const manifest = read('revisions/' + revision + '/manifest');
    for (const [name, expected] of Object.entries(manifest.files)) {
      const actual = createHash('sha256').update(bytes('revisions/' + revision + '/' + name)).digest('hex');
      assert.equal(actual, typeof expected === 'string' ? expected : expected.sha256, revision + '/' + name);
    }
    const questions = [...'ABCD'].flatMap(m => read('revisions/' + revision + '/' + m));
    assert.equal(questions.length, 800);
    assert.equal(new Set(questions.map(q => q.id)).size, 800);
  }
});

test('bank resolution keeps written revision-2 answers, old revision-3 options and current teaching distinct', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async input => {
    const path = String(input);
    assert.ok(/^\.\/data\/[A-Za-z0-9/.-]+\.json$/.test(path), 'Unexpected bank resource: ' + path);
    return {ok: true, json: async () => JSON.parse(bytes(path.slice('./data/'.length)))};
  };
  try {
    assert.equal(LIVE_BANK_REVISION, 5);
    for (const revision of [undefined, 1, 2, 3, 4, 5]) {
      const loaded = await examBank(revision);
      assert.equal(loaded.length, 802);
      const q = loaded.find(q => q.id === 'B039');
      if (revision === 5) {
        assert.deepEqual(q, all.find(q => q.id === 'B039'));
        assert.equal(q.options[q.key], '4');
        assert.ok(q.teaching);
      } else if (revision === 4) {
        assert.deepEqual(q, read('revisions/4/B').find(q => q.id === 'B039'));
        assert.equal(q.options[q.key], '4');
        assert.equal(q.editorialRevision, 4);
      } else if (revision === 3) {
        assert.deepEqual(q, read('revisions/3/B').find(q => q.id === 'B039'));
        assert.equal(q.key, 2);
        assert.deepEqual(q.options, ['3', '5', '4', '1']);
        assert.equal(q.teaching, undefined);
      } else {
        assert.deepEqual(q, read('revisions/2/B').find(q => q.id === 'B039'));
        assert.deepEqual(q.options, []);
        assert.equal(q.key, '4');
      }
    }
    const oldBank = await examBank(4);
    const oldC001 = oldBank.find(q => q.id === 'C001');
    assert.deepEqual(oldC001, read('revisions/4/C').find(q => q.id === 'C001'));
    assert.equal(oldBank.find(q => q.id === 'C-M01').editorialRevision, 4);
    const liveC001 = all.find(q => q.id === 'C001');
    assert.notDeepEqual(liveC001.options, oldC001.options, 'revision 5 editorial fix must not rewrite revision 4 history');
    await assert.rejects(examBank(99), /Chưa hỗ trợ phiên bản/);
    const legacy = read('legacy-options');
    assert.equal(legacy.B001.options.length, 3, 'revision-1 three-choice history must remain three-choice');
    assert.equal(legacy.B001.key, 2);
  } finally {
    globalThis.fetch = original;
  }
});


test('C001 distinguishes accuracy, precision, recall and specificity without duplicate metrics', () => {
  const q = all.find(q => q.id === 'C001');
  assert.equal(q.options.length, 4);
  assert.match(q.options[0], /accuracy/i);
  assert.match(q.options[1], /precision/i);
  assert.match(q.options[2], /recall/i);
  assert.match(q.options[3], /specificity/i);
  assert.match(q.reasons[3], /990\/990 = 100%/);
  assert.match(q.reasons[2], /0\/10 = 0%/);
});
