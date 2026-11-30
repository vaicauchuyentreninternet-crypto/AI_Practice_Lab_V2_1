import {bank, data, el, esc, title, button} from './core.js';
import {termDefinitions} from './study-guide.js';

export async function glossaryPage() {
 const [questions, lessons, labs] = await Promise.all([bank(), data('lessons'), data('labs')]);
 const terms = new Map();
 for (const item of [...questions, ...lessons, ...labs]) {
  for (const term of item.teaching?.terms || item.terms || []) {
   const key = term.term.trim().toLocaleLowerCase('vi');
   if (!terms.has(key)) terms.set(key, {...term, topic: item.topic || item.track || '', questionId: item.module ? item.id : null});
  }
 }
 const all = [...terms.values()].sort((a,b) => a.term.localeCompare(b.term, 'vi'));
 el('main').innerHTML = title('Tra cứu khi học', 'Thuật ngữ dễ hiểu', 'Tìm bằng tên tiếng Việt, tên tiếng Anh hoặc nội dung giải thích. Mỗi câu hỏi cũng có phần thuật ngữ riêng trong lời giải.') +
  '<section class="section"><label>Tìm thuật ngữ<input id="glossary-query" type="search" placeholder="Ví dụ: trung bình, enumerate, chỉ báo thiếu"></label>' +
  '<p id="glossary-count" role="status"></p><div id="glossary-items"></div><div class="actions"><button id="glossary-more">Xem thêm thuật ngữ</button></div></section>';
 let shown = 30;
 function render() {
  const query = el('glossary-query').value.trim().toLocaleLowerCase('vi');
  const filtered = all.filter(t => (t.term + ' ' + t.definition + ' ' + t.topic).toLocaleLowerCase('vi').includes(query));
  el('glossary-count').textContent = filtered.length ? 'Hiển thị ' + Math.min(shown, filtered.length) + ' / ' + filtered.length + ' thuật ngữ.' : 'Chưa tìm thấy. Thử một từ ngắn hơn hoặc tên tiếng Anh.';
  el('glossary-items').innerHTML = filtered.slice(0, shown).map(t => '<article class="glossary-card">' + termDefinitions([t]) +
   (t.questionId ? button('bank/' + t.questionId, 'Xem câu minh họa · ' + t.questionId) : '<small>' + esc(t.topic) + '</small>') + '</article>').join('');
  el('glossary-more').hidden = shown >= filtered.length;
 }
 el('glossary-query').oninput = () => {shown = 30; render()};
 el('glossary-more').onclick = () => {shown += 30; render()};
 render();
}
