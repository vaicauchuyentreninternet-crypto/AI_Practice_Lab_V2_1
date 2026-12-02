import {mix} from './core.js';

export const sourceRevision = '85b785b43800d32e0b04e257ea95eef5e330142b';
export const sourceUrl = 'https://raw.githubusercontent.com/hieubui2409/ai20k-exam-prep/' + sourceRevision + '/index.html';
const letters = 'ABCD';
const types = ['mcq', 'numeric', 'output', 'essay', 'code'];
const nonempty = value => typeof value === 'string' && value.trim() !== '';
const close = (a, b, tolerance = 1e-8) => Math.abs(a - b) <= tolerance;
export const isWritten = q => q.type === 'essay' || q.type === 'code';

export function parseExams(html) {
  const start = /\bconst\s+EXAMS\s*=\s*(\[)/.exec(html);
  if (!start) throw Error('Không đọc được dữ liệu EXAMS của AI20K.');
  const from = start.index + start[0].length - 1;
  let depth = 0, quoted = false, escaped = false;
  for (let i = from; i < html.length; i++) {
    const char = html[i];
    if (quoted) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === '"') quoted = false;
    } else if (char === '"') quoted = true;
    else if (char === '[') depth++;
    else if (char === ']' && --depth === 0) return validateExams(JSON.parse(html.slice(from, i + 1)));
  }
  throw Error('Dữ liệu EXAMS của AI20K bị thiếu.');
}

function validQuestion(q) {
  if (!nonempty(q.id) || !nonempty(q.prompt) || !types.includes(q.type) ||
      !Number.isFinite(q.points) || q.points <= 0 || !nonempty(q.explanation)) return false;
  if (q.type === 'mcq') return Array.isArray(q.options) && q.options.length === 4 &&
    q.options.every(o => o && typeof o.key === 'string' && o.key.length === 1 && letters.includes(o.key) && nonempty(o.text)) &&
    new Set(q.options.map(o => o.key)).size === 4 && /^[A-D]$/.test(q.answer);
  if (q.type === 'numeric') return Number.isFinite(q.value) && Number.isFinite(q.tol) && q.tol >= 0;
  if (q.type === 'output') return typeof q.value === 'string' &&
    Array.isArray(q.accept) && q.accept.every(item => typeof item === 'string');
  return nonempty(q.model_answer) && Array.isArray(q.rubric) && q.rubric.length > 0 &&
    q.rubric.every(row => nonempty(row.criterion) && Number.isFinite(row.points) && row.points > 0) &&
    close(q.rubric.reduce((sum, row) => sum + row.points, 0), q.points);
}

export function validateExams(exams) {
  const questionIds = new Set();
  const ids = new Set();
  if (!Array.isArray(exams) || !exams.length || !exams.every(exam => {
    if (!exam || !/^[A-Z0-9-]+$/.test(exam.id) || ids.has(exam.id) ||
        !nonempty(exam.code) || !nonempty(exam.title) || !['full', 'topic'].includes(exam.kind) ||
        !Number.isInteger(exam.duration_minutes) || exam.duration_minutes < 1 || exam.duration_minutes > 180 ||
        !Array.isArray(exam.questions) || !exam.questions.length || !Number.isFinite(exam.total_points)) return false;
    ids.add(exam.id);
    return exam.questions.every(q => {
      if (!q || !validQuestion(q) || questionIds.has(q.id)) return false;
      questionIds.add(q.id);
      return true;
    }) && close(exam.questions.reduce((sum, q) => sum + q.points, 0), exam.total_points);
  })) throw Error('Cấu trúc đề, mã câu hoặc thang điểm AI20K không hợp lệ.');
  return exams;
}

let source;
export function loadSource() {
  source ??= fetch(sourceUrl, {credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(20_000)})
    .then(response => {
      if (!response.ok) throw Error('GitHub trả mã ' + response.status + ' khi tải bộ đề.');
      return response.text();
    }).then(parseExams).catch(error => { source = null; throw error; });
  return source;
}

function numberCandidates(input) {
  let value = input.replace(/−/g, '-').replace(/\s/g, '');
  const percent = value.endsWith('%');
  if (percent) value = value.slice(0, -1);
  if (value.includes(',') && value.includes('.')) {
    value = value.lastIndexOf(',') > value.lastIndexOf('.') ?
      value.replaceAll('.', '').replace(',', '.') : value.replaceAll(',', '');
  } else if (/^-?\d{1,3}(\.\d{3}){2,}$/.test(value)) value = value.replaceAll('.', '');
  else value = value.replaceAll(',', '.');
  const parts = value.split('/');
  const token = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?$/i;
  if (parts.length > 2 || !parts.every(part => token.test(part))) return [];
  const result = parts.length === 2 ? Number(parts[0]) / Number(parts[1]) : Number(parts[0]);
  return Number.isFinite(result) ? (percent ? [result, result / 100] : [result]) : [];
}

function normalizeOutput(value, ignoreCase) {
  const plain = value.split(/\r?\n/).map(line => line.trim()).join('\n').trim();
  return ignoreCase ? plain.toLowerCase() : plain;
}

export function matches(q, answer) {
  if (typeof answer !== 'string') return false;
  if (q.type === 'mcq') return q.answer === answer;
  if (q.type === 'numeric') return numberCandidates(answer)
    .some(value => close(value, q.value, q.tol + 1e-9 * Math.max(1, Math.abs(q.value))));
  if (q.type === 'output') return [q.value, ...q.accept].some(value =>
    normalizeOutput(value, q.ignore_case) === normalizeOutput(answer, q.ignore_case));
  return false;
}

export function newAttempt(exam, now, random = Math.random) {
  const groups = new Map();
  for (const q of exam.questions) {
    if (!groups.has(q.module)) groups.set(q.module, []);
    groups.get(q.module).push(q);
  }
  const questions = [...groups.values()].flatMap(group => mix(group, random));
  return {examId: exam.id, started: now, deadline: now + exam.duration_minutes * 60_000,
    order: questions.map(q => q.id),
    options: Object.fromEntries(questions.filter(q => q.type === 'mcq').map(q => [q.id, mix([...letters], random)])),
    answers: {}, rubric: {}, index: 0, submitted: null};
}

export function sourceScore(exam, attempt) {
  let automatic = 0, reviewed = 0, pending = 0;
  for (const q of exam.questions) {
    if (isWritten(q)) {
      if (!Object.hasOwn(attempt.rubric, q.id)) pending += q.points;
      else reviewed += q.rubric.reduce((sum, criterion, i) => sum + (attempt.rubric[q.id].includes(i) ? criterion.points : 0), 0);
    } else if (matches(q, attempt.answers[q.id])) automatic += q.points;
  }
  return {automatic, reviewed, pending, total: automatic + reviewed};
}
