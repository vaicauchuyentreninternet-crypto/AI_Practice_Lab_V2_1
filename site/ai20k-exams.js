import {button, day, el, esc, title} from './core.js';
import {user} from './cloud.js';
import {AI20K_URL} from './ai20k-practice.js';
import {isWritten, loadSource, newAttempt, sourceRevision, sourceScore} from './ai20k-catalog.js';
import {dailyPaper, dateFromDailyId} from './ai20k-daily.js';
import {ai20kPlanPage} from './ai20k-plan-page.js';
import {loadTopics} from './vinuni-topics.js';
import {examContent, examInline} from './exam-content.js';

const profileScope = () => new URL('.', import.meta.url).pathname + ':' + (user?.id ?? 'guest');
const storeKey = () => 'apl-ai20k:' + profileScope() + ':' + sourceRevision;
const topicStoreKey = () => 'apl-vinuni-topics-v1:' + profileScope();
const empty = () => ({active: null, history: []});
const labels = {mcq: 'Trắc nghiệm', numeric: 'Điền số', output: 'Điền kết quả', essay: 'Tự luận', code: 'Viết mã'};
const points = n => n.toLocaleString('vi-VN', {maximumFractionDigits: 2});
let timer;
const unsaved = new Map();

function saveProgress(value, key = storeKey()) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    unsaved.delete(key);
  } catch {
    unsaved.set(key, value);
    const status = el('ai20k-save-status');
    if (status) status.textContent = 'Trình duyệt không lưu được bài. Giữ tab mở để tiếp tục.';
  }
}

function readProgress(key = storeKey()) {
  if (unsaved.has(key)) return unsaved.get(key);
  try {
    const progress = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(progress?.history)) return progress;
  } catch {
    // A damaged source-specific record cannot affect the core Lab profile.
  }
  return empty();
}

export function stopAI20KExam() {
  clearInterval(timer);
}

const original = '<a href="' + AI20K_URL + '" target="_blank" rel="noopener noreferrer">Mở trang AI20K gốc</a>';
const saveStatus = '<p id="ai20k-save-status" role="status"></p>';
const plainAnswer = text => '<div class="exam-plain-answer">' + esc(text) + '</div>';
const ai20kRoutes = {root: 'ai20k', label: 'AI20K', back: 'Về bộ đề AI20K', save: saveProgress};
const topicRoutes = {root: 'vinuni-topics', label: 'VinUni', back: 'Về chuyên đề VinUni',
  save: value => saveProgress(value, topicStoreKey())};
const examLink = (attempt, routes = ai20kRoutes) => routes.root + '/result/' + attempt.started;
const backLink = routes => button(routes.root, routes.back);

function catalog(exams, progress, resolveExam) {
  const main = el('main');
  const count = exams.reduce((sum, exam) => sum + exam.questions.length, 0);
  main.innerHTML = title('Nguồn học liệu ngoài', 'Bộ đề AI20K',
    exams.length + ' đề · ' + count + ' câu tải trực tiếp từ GitHub của tác giả. Điểm theo đề nguồn, tiến độ lưu trên trình duyệt này.') +
    '<p>Bộ đề mentor soạn để luyện tập. ' + original + '.</p><p>' +
    button('ai20k/plan', 'Lộ trình hằng ngày 95–100', true) + '</p>' + saveStatus +
    (progress.active ? '<p>' + button('ai20k/exam/' + progress.active.examId, 'Tiếp tục đề đang làm', true) + '</p>' : '') +
    ['full', 'topic'].map(kind => '<section class="section"><h2>' + (kind === 'full' ? 'Đề tổng hợp' : 'Đề chuyên đề') + '</h2>' +
      exams.filter(exam => exam.kind === kind).map(exam => '<p>' + button('ai20k/exam/' + exam.id, exam.code + ' · ' + exam.title) +
        ' <small>' + exam.questions.length + ' câu · ' + exam.duration_minutes + ' phút</small></p>').join('') + '</section>').join('') +
    '<section class="section"><h2>Lịch sử AI20K</h2>' + (progress.history.map(attempt => {
      const exam = resolveExam(attempt.examId, attempt);
      if (!exam) return '';
      return '<p>' + button(examLink(attempt), exam.code + ' · ' + new Date(attempt.submitted).toLocaleString('vi-VN')) + '</p>';
    }).join('') || '<p>Chưa có bài đã nộp.</p>') + '</section>';
}

function finish(progress, routes = ai20kRoutes) {
  if (!progress.active) return;
  stopAI20KExam();
  const attempt = progress.active;
  attempt.submitted = Math.min(Date.now(), attempt.deadline);
  progress.history = [attempt, ...progress.history.filter(row => row.started !== attempt.started)];
  progress.active = null;
  routes.save(progress);
  location.replace('#' + examLink(attempt, routes));
}

function examPage(exam, progress, routes = ai20kRoutes) {
  const main = el('main');
  if (progress.active && progress.active.examId !== exam.id) {
    main.innerHTML = title(routes.label, 'Bạn có đề đang làm') +
      '<div class="actions">' + button(routes.root + '/exam/' + progress.active.examId, 'Tiếp tục đề đang làm', true) +
      backLink(routes) + '</div>';
    return;
  }
  if (!progress.active) {
    main.innerHTML = title(exam.code, exam.title,
      exam.questions.length + ' câu · ' + exam.duration_minutes + ' phút · ' + exam.total_points + ' điểm') +
      '<p>Đồng hồ bắt đầu sau khi bấm nút. Nộp bài để xem lời giải và tự chấm câu mở.</p>' + saveStatus +
      '<div class="actions"><button class="primary" id="ai20k-start">Bắt đầu làm đề</button>' +
      backLink(routes) + '</div>';
    el('ai20k-start').onclick = () => {
      progress.active = newAttempt(exam, Date.now());
      routes.save(progress);
      examPage(exam, progress, routes);
    };
    return;
  }
  const attempt = progress.active;
  if (Date.now() >= attempt.deadline) { finish(progress, routes); return; }
  const byId = new Map(exam.questions.map(q => [q.id, q]));
  main.innerHTML = title(exam.code, exam.title) + '<p><strong id="ai20k-clock" aria-label="Thời gian còn lại"></strong>' +
    ' · <span id="ai20k-answered"></span></p>' + saveStatus +
    '<div id="ai20k-jump" class="palette section" aria-label="Chọn câu"></div>' +
    '<section class="panel stack" id="ai20k-question"></section><div class="actions">' +
    '<button id="ai20k-prev">Câu trước</button><button id="ai20k-next">Câu sau</button>' +
    '<button class="primary" id="ai20k-submit">Nộp bài</button>' + backLink(routes) + '</div>' +
    '<div hidden class="note" id="ai20k-confirm"><p>Nộp bài để khóa câu trả lời và xem lời giải.</p>' +
    '<button id="ai20k-finish">Xác nhận nộp</button> <button id="ai20k-cancel">Tiếp tục làm</button></div>';
  const nav = el('ai20k-jump');
  const answered = id => Boolean(attempt.answers[id]?.trim());
  const update = () => {
    el('ai20k-answered').textContent = attempt.order.filter(answered).length + '/' + attempt.order.length + ' câu đã trả lời';
    nav.innerHTML = attempt.order.map((id, i) => '<button type="button" data-i="' + i + '" aria-label="Câu ' + (i + 1) +
      (answered(id) ? ', đã trả lời' : ', chưa trả lời') + '" aria-current="' + (i === attempt.index ? 'step' : 'false') +
      '">' + (i + 1) + '</button>').join('');
  };
  const show = (focus = false) => {
    const q = byId.get(attempt.order[attempt.index]);
    const root = el('ai20k-question');
    root.innerHTML = '<h2 id="ai20k-prompt" tabindex="-1">Câu ' + (attempt.index + 1) + ' · ' + esc(labels[q.type]) +
      ' · ' + points(q.points) + ' điểm</h2>' + examContent(q.prompt);
    const setAnswer = value => {
      if (Date.now() >= attempt.deadline) { finish(progress, routes); return; }
      attempt.answers[q.id] = value;
      routes.save(progress);
      update();
    };
    if (q.type === 'mcq') {
      const options = new Map(q.options.map(o => [o.key, o.text]));
      root.insertAdjacentHTML('beforeend', '<div role="group" aria-label="Chọn một đáp án">' +
        attempt.options[q.id].map((key, i) => '<button type="button" aria-pressed="' +
          (attempt.answers[q.id] === key) + '" class="option" data-choice="' + esc(key) + '"><span>' + 'ABCD'[i] +
          '</span><strong class="exam-option-content">' + examInline(options.get(key)) + '</strong></button>').join('') + '</div>');
      root.querySelectorAll('[data-choice]').forEach(choice => {
        choice.onclick = () => {
          setAnswer(choice.dataset.choice);
          root.querySelectorAll('[data-choice]').forEach(item => item.setAttribute('aria-pressed', String(item === choice)));
        };
      });
    } else {
      const value = esc(attempt.answers[q.id]);
      root.insertAdjacentHTML('beforeend', q.type === 'numeric' ?
        '<label>Kết quả ' + esc(q.unit ?? '') + '<input id="ai20k-answer" inputmode="text" value="' + value + '" maxlength="100"></label>' :
        '<label>Bài làm<textarea id="ai20k-answer" rows="' + (isWritten(q) ? 7 : 3) + '" maxlength="8000">' + value + '</textarea></label>');
      el('ai20k-answer').oninput = event => setAnswer(event.target.value);
    }
    el('ai20k-prev').disabled = attempt.index === 0;
    el('ai20k-next').disabled = attempt.index >= attempt.order.length - 1;
    if (focus) el('ai20k-prompt').focus();
    update();
  };
  const jump = index => {
    if (!Number.isInteger(index) || index < 0 || index >= attempt.order.length) return;
    attempt.index = index;
    routes.save(progress);
    show(true);
  };
  nav.onclick = event => jump(Number(event.target.closest('[data-i]')?.dataset.i));
  el('ai20k-prev').onclick = () => jump(attempt.index - 1);
  el('ai20k-next').onclick = () => jump(attempt.index + 1);
  el('ai20k-submit').onclick = () => { el('ai20k-confirm').hidden = false; el('ai20k-finish').focus(); };
  el('ai20k-cancel').onclick = () => { el('ai20k-confirm').hidden = true; el('ai20k-submit').focus(); };
  el('ai20k-finish').onclick = () => finish(progress, routes);
  const tick = () => {
    const left = Math.ceil((attempt.deadline - Date.now()) / 1000);
    if (left <= 0) { finish(progress, routes); return; }
    el('ai20k-clock').textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
  };
  show();
  timer = setInterval(tick, 1000);
  tick();
}

function resultPage(exam, attempt, progress, routes = ai20kRoutes) {
  const byId = new Map(exam.questions.map(q => [q.id, q]));
  const main = el('main');
  main.innerHTML = title(exam.code, 'Kết quả ' + routes.label + ' · ' + exam.title) + '<p id="ai20k-score" aria-live="polite"></p>' +
    saveStatus + '<div class="actions">' + backLink(routes) +
    (routes === ai20kRoutes ? button(dateFromDailyId(exam.id) ? 'ai20k/plan/' + dateFromDailyId(exam.id) : 'ai20k/plan', 'Về lộ trình') : '') + '</div>' +
    '<section class="stack"><h2>Chữa bài</h2>' + attempt.order.map((id, index) => {
      const q = byId.get(id);
      const options = q.type === 'mcq' ? new Map(q.options.map(o => [o.key, o.text])) : null;
      const answer = options ? options.get(attempt.answers[id]) : attempt.answers[id];
      const key = options ? options.get(q.answer) : q.value;
      const rubric = isWritten(q) ? '<h3>Bài mẫu</h3>' + examContent(q.model_answer) +
        '<form data-rubric="' + esc(id) + '" class="stack"><fieldset><legend>Chọn tiêu chí đạt</legend>' +
        q.rubric.map((row, i) => '<label><input type="checkbox" value="' + i + '"' +
          (attempt.rubric[id]?.includes(i) ? ' checked' : '') + '> ' + examInline(row.criterion) + ' (' +
          points(row.points) + ' điểm)</label>').join('') + '</fieldset><button>Lưu điểm tự chấm</button></form>' :
        '<p><strong>Đáp án</strong></p>' + (q.type === 'output' ? plainAnswer(key) : examContent(key)) +
        (options ? '<ol type="A">' + attempt.options[id].map(k => '<li>' + examInline(options.get(k)) +
          (k === q.answer ? ' · Đúng' : '') + (q.distractors?.[k] ? examContent(q.distractors[k]) : '') + '</li>').join('') + '</ol>' : '');
      return '<details class="panel stack"><summary>Câu ' + (index + 1) + ' · ' + esc(labels[q.type]) +
        '</summary>' + examContent(q.prompt) + '<p><strong>Bài làm</strong></p>' +
        (options && answer ? examContent(answer) : plainAnswer(answer?.trim() || 'Bỏ trống')) + rubric +
        '<p><strong>Giải thích</strong></p>' + examContent(q.explanation) +
        (q.long ? '<details><summary>Giải thích chi tiết từ nguồn</summary>' + examContent(q.long) + '</details>' : '') + '</details>';
    }).join('') + '</section>';
  const update = () => {
    const score = sourceScore(exam, attempt);
    el('ai20k-score').textContent = 'Điểm đã tính: ' + points(score.total) + '/' + points(exam.total_points) +
      ' · Tự động: ' + points(score.automatic) + ' · Tự chấm: ' + points(score.reviewed) +
      (score.pending ? ' · ' + points(score.pending) + ' điểm chờ tự chấm' : '');
  };
  main.querySelectorAll('[data-rubric]').forEach(form => {
    form.onsubmit = event => {
      event.preventDefault();
      attempt.rubric[form.dataset.rubric] = [...form.querySelectorAll('input:checked')].map(input => Number(input.value));
      routes.save(progress);
      update();
    };
  });
  update();
}

export async function vinuniTopicsPage(view, id) {
  const route = location.hash;
  const exams = await loadTopics();
  if (route !== location.hash) return;
  const progress = readProgress(topicStoreKey());
  if (progress.active && Date.now() >= progress.active.deadline) { finish(progress, topicRoutes); return; }
  if (view === 'exam') {
    const exam = exams.find(paper => paper.id === id);
    if (exam) { examPage(exam, progress, topicRoutes); return; }
  }
  if (view === 'result') {
    const attempt = progress.history.find(row => String(row.started) === id);
    const exam = exams.find(paper => paper.id === attempt?.examId);
    if (exam) { resultPage(exam, attempt, progress, topicRoutes); return; }
  }
  el('main').innerHTML = title('Bộ ôn tập độc lập', 'Chuyên đề VinUni',
    '120 câu riêng biệt, 4 chuyên đề. Mỗi đề 30 câu · 45 phút · 90 điểm trắc nghiệm và 10 điểm tự luận tự chấm.') +
    '<div class="actions">' + button('vinuni', 'Về VinUni Advanced') + button('ai20k/plan', 'Lộ trình AI20K') + '</div>' +
    (progress.active ? '<p>' + button(topicRoutes.root + '/exam/' + progress.active.examId, 'Tiếp tục đề đang làm', true) + '</p>' : '') +
    '<section class="section"><h2>Chọn chuyên đề</h2>' + exams.map(paper => '<p>' +
      button(topicRoutes.root + '/exam/' + paper.id, paper.code + ' · ' + paper.title) + '</p>').join('') + '</section>' +
    '<section class="section"><h2>Lịch sử chuyên đề</h2>' + (progress.history.map(attempt => {
      const exam = exams.find(paper => paper.id === attempt.examId);
      return exam ? '<p>' + button(examLink(attempt, topicRoutes),
        exam.code + ' · ' + day(attempt.submitted)) + '</p>' : '';
    }).join('') || '<p>Chưa có bài đã nộp.</p>') + '</section>';
}

export async function ai20kExamsPage(view, id) {
  const route = location.hash;
  el('main').innerHTML = title('Nguồn học liệu ngoài', 'Bộ đề AI20K', 'Đang tải dữ liệu đề từ GitHub của tác giả…');
  let exams;
  try {
    exams = await loadSource();
  } catch (error) {
    if (route !== location.hash) return;
    el('main').innerHTML = title('Nguồn học liệu ngoài', 'Bộ đề AI20K', error.message) +
      '<p>' + original + '</p><button id="ai20k-retry">Thử tải lại</button>';
    el('ai20k-retry').onclick = () => ai20kExamsPage(view, id);
    return;
  }
  if (route !== location.hash) return;
  const progress = readProgress();
  const resolveExam = (key, saved = null) => {
    const date = dateFromDailyId(key);
    return date ? dailyPaper(exams, progress, date, day(), saved) : exams.find(exam => exam.id === key);
  };
  if (progress.active && Date.now() >= progress.active.deadline) { finish(progress); return; }
  if (view === 'plan') { ai20kPlanPage(exams, progress, id, saveProgress); return; }
  if (view === 'exam') {
    const exam = resolveExam(id, progress.active?.examId === id ? progress.active : null);
    if (exam) { examPage(exam, progress); return; }
  }
  if (view === 'result') {
    const attempt = progress.history.find(row => String(row.started) === id);
    const exam = attempt && resolveExam(attempt.examId, attempt);
    if (exam) { resultPage(exam, attempt, progress); return; }
  }
  catalog(exams, progress, resolveExam);
}
