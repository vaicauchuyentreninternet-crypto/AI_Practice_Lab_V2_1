import {button, data, day, el, esc, names, notify, save, state, title} from './core.js';
import {teachingGuide} from './study-guide.js';
import {blankVinuni, maximumEssay, validatePilot, validVinuni} from './vinuni-contract.js';
import {finishPilot, focusedReview, pilotGaps, pilotRows, pilotScore, startPilot} from './vinuni-engine.js';

let clock;
let flushTime;
let loaded;
const moduleName = item => names[item.id[4]];
const format = n => n.toLocaleString('vi-VN', {maximumFractionDigits: 2});
const external = (url, label) => '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + '</a>';

export function stopVinuni() {
  clearInterval(clock);
  flushTime?.();
  flushTime = null;
}

function profile() {
  state.vinuniV1 ??= blankVinuni();
  if (!validVinuni(state.vinuniV1)) throw Error('Dữ liệu tiến độ VinUni có phiên bản không tương thích.');
  return state.vinuniV1;
}

function center(pilot, progress) {
  const {plan} = pilot;
  const summary = plan.fullBlueprint;
  return title('Ôn tập đến tháng 2/2027', 'VinUni Advanced Exam Center',
    'Bộ luyện độc lập của AI Practice Lab. Chi tiết kỳ thi và tỷ trọng tháng 2/2027 chưa được VinUni xác nhận trong nguồn công khai đã đối chiếu.') +
    '<section class="panel section stack"><h2>Pilot 140% · 30 câu</h2><p>' +
    '27 câu trắc nghiệm, 3 câu tự luận ngắn, ' + plan.minutes +
    ' phút. Thang 90/10. Lời giải mở sau khi nộp; tự luận tự đối chiếu rubric.</p>' +
    '<form id="vinuni-start"><button type="submit" class="primary">' +
    (progress.active ? 'Tiếp tục pilot' : 'Bắt đầu pilot') + '</button></form>' +
    '<p>Chỉ số 140% là mục tiêu biên soạn so với mốc ĐGNL-01, chưa hiệu chuẩn bằng kết quả người học.</p></section>' +
    '<section class="section stack"><h2>Lịch sử pilot</h2>' +
    (progress.history.map(result => {
      const score = pilotScore(pilot, result);
      return '<p>' + button('vinuni/result/' + result.id, day(result.submitted) + ' · ' + format(score.objective) + '/90 trắc nghiệm') +
        (score.essay === null ? ' · Chờ tự đánh giá' : ' · Tự đánh giá: ' + format(score.essay) + '/10') + '</p>';
    }).join('') || '<p>Chưa có lượt nộp.</p>') +
    (progress.history.length ? button('vinuni/review', 'Xem điểm yếu và bài vận dụng') : '') + '</section>' +
    '<section class="section stack"><h2>Nguồn và ma trận ôn tập</h2><p>' +
    external(plan.vinuniUrl, 'Thông tin tuyển sinh VinUni') + ' xác nhận ở mức nhóm: logic, lập trình và dữ liệu cơ bản, xử lý tình huống thực tiễn. ' +
    external(plan.baseline.url, 'ĐGNL-01 của AI20K') + ' là mốc 100% nội bộ từ đề mentor soạn (54 trắc nghiệm, 4 tự luận, 2 viết mã).</p>' +
    Object.entries(plan.matrix).map(([module, topics]) => '<details><summary>' + module + ' · ' + esc(names[module]) +
      '</summary><ul>' + topics.map(topic => '<li>' + esc(topic) + '</li>').join('') + '</ul></details>').join('') + '</section>' +
    '<section class="section stack"><h2>Bốn đề chuyên đề · 120 câu</h2><p>Mỗi đề 30 câu, 45 phút, thang luyện 90/10.</p><p>' +
    button('vinuni-topics', 'Làm chuyên đề VinUni', true) + '</p></section>' +
    '<section class="section stack"><h2>Kế hoạch đề tổng hợp</h2><p>Mỗi đề tổng hợp ' + summary.minutes +
    ' phút, phân bố ' + Object.entries(summary.modules).map(([module, n]) => module + ' ' + n).join(' · ') +
    '. Thiết kế nội bộ gồm ' + summary.objective + ' trắc nghiệm và ' + summary.essay + ' tự luận. Các đề dưới đây đang chờ biên soạn.</p>' +
    '<ul>' + plan.planned.filter(paper => paper.title.startsWith('Advanced ')).map(paper => '<li>' + esc(paper.title) + ' · ' + paper.questions + ' câu · mục tiêu ' + paper.index +
      '%</li>').join('') + '</ul></section>';
}

function begin(pilot, progress) {
  el('vinuni-start').onsubmit = async event => {
    event.preventDefault();
    if (!progress.active) {
      const id = crypto.randomUUID();
      progress.active = startPilot(pilot, Date.now(), id);
      await save();
    }
    location.hash = 'vinuni/pilot';
  };
}

async function submit(progress) {
  if (!progress.active || state.vinuniV1 !== progress) return;
  const id = progress.active.id;
  stopVinuni();
  state.vinuniV1 = finishPilot(progress, Date.now());
  await save();
  location.replace('#vinuni/result/' + id);
}

function exam(pilot, progress) {
  const attempt = progress.active;
  if (!attempt) { location.replace('#vinuni'); return; }
  if (Date.now() >= attempt.deadline) return submit(progress);

  const items = [...pilot.pack.questions, ...pilot.pack.essays].sort((a, b) => a.id[4].localeCompare(b.id[4]));
  const findIndex = () => Math.max(0, items.findIndex(item => item.id === attempt.lastId));
  const main = el('main');
  main.innerHTML = title('Đề luyện pilot', 'VinUni Advanced 140%') +
    '<p><strong id="vinuni-time" aria-label="Thời gian còn lại"></strong> · <span id="vinuni-count"></span></p>' +
    '<div class="palette section" id="vinuni-nav" aria-label="Chọn câu hỏi"></div>' +
    '<section class="panel stack" id="vinuni-question"></section>' +
    '<div class="actions"><button id="vinuni-prev">Câu trước</button><button id="vinuni-next">Câu sau</button>' +
    '<button class="primary" id="vinuni-submit">Nộp bài</button></div>' +
    '<section class="note" id="vinuni-confirm" hidden><p>Nộp bài để khóa câu trả lời và xem lời giải.</p>' +
    '<button type="button" id="vinuni-finish">Xác nhận nộp</button> <button type="button" id="vinuni-cancel">Tiếp tục làm</button></section>';
  let index = findIndex();
  let opened = Date.now();
  flushTime = () => {
    const q = items[index];
    if (!q.options) return;
    const end = Math.min(Date.now(), attempt.deadline);
    const elapsed = Math.max(0, end - opened);
    opened = end;
    if (!elapsed) return;
    attempt.seconds[q.id] = Math.min(pilot.plan.minutes * 60, (attempt.seconds[q.id] ?? 0) + elapsed / 1000);
    void save();
  };
  const updateNav = () => {
    const answered = items.filter(q => (attempt.answers[q.id] ?? attempt.essays[q.id] ?? '').trim());
    const done = new Set(answered.map(q => q.id));
    el('vinuni-count').textContent = answered.length + '/' + items.length + ' câu đã trả lời';
    el('vinuni-nav').innerHTML = items.map((q, i) => '<button type="button" data-index="' + i +
      '" aria-label="Câu ' + (i + 1) + (done.has(q.id) ? ', đã trả lời' : ', chưa trả lời') +
      '" aria-current="' + (i === index ? 'step' : 'false') + '">' + (i + 1) + '</button>').join('');
  };
  const show = focus => {
    const q = items[index];
    attempt.lastId = q.id;
    opened = Date.now();
    const question = el('vinuni-question');
    const prompt = '<h2 id="vinuni-prompt" tabindex="-1">Câu ' + (index + 1) + ' · ' + esc(moduleName(q)) + '</h2><p>' +
      esc(q.prompt) + '</p>' + (q.code ? '<pre><code>' + esc(q.code) + '</code></pre>' : '');
    if (q.options) {
      const options = new Map(q.options.map(option => [option.optionId, option.text]));
      question.innerHTML = prompt + '<div role="group" aria-label="Chọn một đáp án">' + attempt.orders[q.id].map((id, n) =>
        '<button type="button" class="option" data-vinuni-option="' + esc(id) + '" aria-pressed="' +
        (attempt.answers[q.id] === id) + '"><span>' + 'ABCD'[n] + '</span><strong>' + esc(options.get(id)) + '</strong></button>').join('') + '</div>';
      question.onclick = event => {
        const choice = event.target.closest('[data-vinuni-option]');
        if (!choice || Date.now() >= attempt.deadline) return;
        attempt.answers[q.id] = choice.dataset.vinuniOption;
        question.querySelectorAll('[data-vinuni-option]').forEach(button => {
          button.setAttribute('aria-pressed', String(button === choice));
        });
        updateNav();
        void save();
      };
    } else {
      question.onclick = null;
      question.innerHTML = prompt + '<label>Bài làm tự luận<textarea id="vinuni-essay" rows="6" maxlength="' +
        maximumEssay + '">' + esc(attempt.essays[q.id]) + '</textarea></label>';
      el('vinuni-essay').oninput = event => {
        if (Date.now() >= attempt.deadline) return;
        attempt.essays[q.id] = event.target.value;
        updateNav();
        void save();
      };
    }
    updateNav();
    el('vinuni-prev').disabled = index === 0;
    el('vinuni-next').disabled = index === items.length - 1;
    if (focus) el('vinuni-prompt').focus();
  };
  const jump = next => {
    if (!Number.isInteger(next) || next < 0 || next >= items.length || next === index) return;
    flushTime();
    index = next;
    show(true);
    void save();
  };
  el('vinuni-nav').onclick = event => jump(Number(event.target.closest('[data-index]')?.dataset.index));
  el('vinuni-prev').onclick = () => jump(index - 1);
  el('vinuni-next').onclick = () => jump(index + 1);
  const confirm = el('vinuni-confirm');
  el('vinuni-submit').onclick = () => { confirm.hidden = false; el('vinuni-finish').focus(); };
  el('vinuni-cancel').onclick = () => { confirm.hidden = true; el('vinuni-submit').focus(); };
  el('vinuni-finish').onclick = () => submit(progress);
  show(false);
  const updateClock = () => {
    const left = Math.ceil((attempt.deadline - Date.now()) / 1000);
    if (!el('vinuni-time')) { stopVinuni(); return; }
    if (left <= 0) { void submit(progress); return; }
    el('vinuni-time').textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
  };
  clock = setInterval(updateClock, 1000);
  updateClock();
}

function transfer(plan, question) {
  const item = plan.extensions[question.id];
  return '<section class="stack"><h3>Bài vận dụng</h3><p>' + esc(item.task) +
    '</p><details><summary>Đối chiếu sau khi tự giải</summary><p>' + esc(item.answer) + '</p></details></section>';
}

function corrections(pilot, result) {
  return pilotRows(pilot, result).map(({question, picked, correct}) => {
    const options = new Map(question.options.map(option => [option.optionId, option]));
    const explanations = result.orders[question.id].map((id, index) => {
      const option = options.get(id);
      return '<li>' + 'ABCD'[index] + '. ' + esc(option.text) +
        (question.correctOptionIds.includes(id) ? ' · Đáp án đúng' : '') + '<p>' + esc(option.explanation) + '</p></li>';
    }).join('');
    return '<details class="panel"><summary>' + esc(question.id) + ' · ' +
      (correct ? 'Đúng' : picked ? 'Sai' : 'Bỏ trống') + '</summary><p>' + esc(question.prompt) + '</p>' +
      (question.code ? '<pre><code>' + esc(question.code) + '</code></pre>' : '') +
      '<p>Bạn chọn: ' + esc(picked?.text ?? 'Bỏ trống') + '</p><ol>' + explanations + '</ol>' +
      teachingGuide(question.teaching) + question.teaching.applications.map(a => '<p><strong>Ứng dụng:</strong> ' +
        esc(a.example) + '. ' + esc(a.condition) + ' ' + esc(a.limitation) + '</p>').join('') +
      transfer(pilot.plan, question) + '</details>';
  }).join('');
}

function results(pilot, progress, id) {
  const result = progress.history.find(row => row.id === id);
  if (!result) { location.replace('#vinuni'); return; }
  const score = pilotScore(pilot, result);
  let offset = 0;
  el('main').innerHTML = title('Lời giải và tự đánh giá', 'Kết quả pilot VinUni') +
    '<p><strong>Trắc nghiệm: ' + format(score.objective) + '/90 · ' + score.correct + '/' + score.count + ' câu đúng.</strong></p>' +
    '<p id="vinuni-score">' + (score.essay === null ? 'Tự luận: chờ tự đánh giá /10.' :
      'Tự luận tự đánh giá: ' + format(score.essay) + '/10 · Tổng luyện tập ' + format(score.official) + '/100.') + '</p>' +
    '<div class="actions">' + button('vinuni', 'Về trung tâm') + button('vinuni/review', 'Xem điểm yếu và bài vận dụng') + '</div>' +
    '<section class="section stack"><h2>Tự luận</h2><p>Mỗi tiêu chí: 0 = chưa đạt, 1 = đạt một phần, 2 = đạt đầy đủ.</p>' +
    '<form id="vinuni-review" class="stack">' + pilot.pack.essays.map(q => '<details class="panel stack"><summary>' +
      esc(q.id) + ' · ' + esc(moduleName(q)) + '</summary><p>' + esc(q.prompt) + '</p><p>Bài làm: ' +
      esc(result.essays[q.id] || 'Bỏ trống') + '</p><p><strong>Bài làm tham khảo</strong></p><p>' +
      esc(pilot.plan.sampleAnswers[q.id]) + '</p>' + q.rubric.map(criterion => {
        const selected = result.review?.[offset++];
        return '<label>' + esc(criterion) + '<select required><option value="">Chọn mức</option>' +
          [0, 1, 2].map(n => '<option value="' + n + '"' + (n === selected ? ' selected' : '') + '>' + n + '</option>').join('') +
          '</select></label>';
      }).join('') + '</details>').join('') + '<button>Lưu điểm tự đánh giá</button></form></section>' +
    '<section class="section stack"><h2>Chữa bài trắc nghiệm</h2>' + corrections(pilot, result) + '</section>';
  const form = el('vinuni-review');
  form.addEventListener('invalid', event => { event.target.closest('details').open = true; }, true);
  form.onsubmit = async event => {
    event.preventDefault();
    result.review = [...form.querySelectorAll('select')].map(input => Number(input.value));
    await save();
    if (location.hash !== '#vinuni/result/' + id) return;
    const score = pilotScore(pilot, result);
    el('vinuni-score').textContent = 'Tự luận tự đánh giá: ' + format(score.essay) +
      '/10 · Tổng luyện tập ' + format(score.official) + '/100.';
    notify('Đã lưu điểm tự đánh giá');
  };
}

function gaps(pilot, progress, focus) {
  const stats = pilotGaps(pilot, progress.history, Date.now());
  const reasons = new Map(pilot.pack.misconceptions.map(reason => [reason.id, reason.title]));
  const concepts = new Map(pilot.pack.concepts.map(concept => [concept.id, concept.title]));
  const topic = row => concepts.get(row.question.conceptIds[0]);
  if (focus) {
    const selected = focusedReview(stats);
    el('main').innerHTML = title('Ôn theo điểm yếu', 'Lượt ôn đề xuất',
      'Ưu tiên câu đến hạn, lỗi lặp và chủ đề có ít lượt đúng. Tự giải tình huống mới trước khi mở phần đối chiếu.') +
      button('vinuni/review', 'Về điểm yếu') + '<div class="section stack">' +
      (selected.map(row => '<article class="panel stack"><h2>' + esc(topic(row)) + '</h2>' +
        transfer(pilot.plan, row.question) + '</article>').join('') || '<p>Chưa có bài cần ôn.</p>') + '</div>';
    return;
  }
  const modules = Object.keys(names).map(module => {
    const rows = stats.filter(stat => stat.question.id[4] === module);
    const count = rows.reduce((sum, stat) => sum + stat.attempts, 0);
    const right = rows.reduce((sum, stat) => sum + stat.correct, 0);
    const elapsed = rows.reduce((sum, stat) => sum + stat.seconds, 0);
    return '<p><strong>' + esc(names[module]) + '</strong> · ' +
      (count ? right + '/' + count + ' lượt đúng · ' + format(elapsed / count) + ' giây/câu trung bình' : 'Chưa có lượt nộp') + '</p>';
  }).join('');
  const queue = stats.filter(row => row.latest === false).sort((a, b) => Number(b.overdue) - Number(a.overdue));
  el('main').innerHTML = title('Ôn theo lỗi', 'Điểm yếu VinUni',
    'Thống kê dựa trên các lượt pilot. Dùng bài vận dụng để kiểm tra cách giải trong tình huống khác.') +
    '<div class="actions">' + button('vinuni', 'Về trung tâm') +
    (queue.length ? button('vinuni/review/focus', 'Tạo lượt ôn theo điểm yếu', true) : '') +
    '</div><section class="section stack"><h2>Bản đồ A–D</h2>' + modules +
    '</section><details class="section"><summary>Độ chính xác và thời gian theo chủ đề</summary><ul>' +
    stats.filter(row => row.attempts).map(row => '<li>' + esc(topic(row)) + ' · ' + row.correct + '/' + row.attempts +
      ' lượt đúng · ' + format(row.seconds / row.attempts) + ' giây/câu</li>').join('') +
    '</ul></details><section class="section stack"><h2>Câu cần ôn</h2>' +
    (queue.map(row => '<details class="panel stack"><summary>' + esc(row.question.id + ' · ' + topic(row)) +
      (row.overdue ? ' · Đến hạn ôn' : ' · Ôn từ ' + day(row.due)) + '</summary><p>' + esc(row.question.prompt) +
      '</p><p>Đúng ' + row.correct + '/' + row.attempts + ' · ' + format(row.seconds / row.attempts) +
      ' giây/câu trung bình</p>' + row.repeated.map(reason => '<p><strong>Lỗi lặp lại:</strong> ' +
      esc(reasons.get(reason)) + '</p>').join('') + transfer(pilot.plan, row.question) + '</details>').join('') ||
      '<p>Chưa có câu cần ôn từ lượt gần nhất.</p>') + '</section>';
}

export async function vinuniPage(view, id) {
  const route = location.hash;
  loaded ??= Promise.all([data('vinuni-pilot-v1'), data('vinuni-plan-v1')])
    .then(([pack, plan]) => validatePilot(pack, plan)).catch(error => { loaded = null; throw error; });
  const pilot = await loaded;
  if (location.hash !== route) return;
  const progress = profile();
  if (view === 'pilot') return exam(pilot, progress);
  if (view === 'result') return results(pilot, progress, id);
  if (view === 'review') return gaps(pilot, progress, id === 'focus');
  el('main').innerHTML = center(pilot, progress);
  begin(pilot, progress);
}
