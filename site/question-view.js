import {esc} from './core.js';

// Code is data: escape it and keep its whitespace instead of putting it in a heading.
export function questionCode(q) {
  return q.code ? '<pre class="question-code" aria-label="Đoạn mã của câu hỏi"><code>' + esc(q.code) + '</code></pre>' : '';
}

export function questionSearchText(q) {
  return [q.id, q.prompt, q.code || '', q.topic, ...(q.teaching?.terms || []).map(t => t.term)]
    .join(' ').toLocaleLowerCase('vi');
}
