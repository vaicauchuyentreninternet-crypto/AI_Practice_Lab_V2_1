import {button, day, el, esc, title} from './core.js';
import {user} from './cloud.js';
import {AI20K_URL} from './ai20k-practice.js';
import {isWritten, loadSource, newAttempt, sourceRevision, sourceScore} from './ai20k-catalog.js';
import {dailyPaper, dateFromDailyId} from './ai20k-daily.js';
import {ai20kPlanPage} from './ai20k-plan-page.js';

const storeKey = () => 'apl-ai20k:' + new URL('.', import.meta.url).pathname + ':' + (user?.id ?? 'guest') + ':' + sourceRevision;
const empty = () => ({active: null, history: []});
const labels = {mcq: 'Trắc nghiệm', numeric: 'Điền số', output: 'Điền kết quả', essay: 'Tự luận', code: 'Viết mã'};
const points = n => n.toLocaleString('vi-VN', {maximumFractionDigits: 2});
let timer;
const unsaved = new Map();

function saveProgress(value) {
  try {
    localStorage.setItem(storeKey(), JSON.stringify(value));
    unsaved.delete(storeKey());
  } catch {
    unsaved.set(storeKey(), value);
    const status = el('ai20k-save-status');
    if (status) status.textContent = 'Trình duyệt không lưu được bài. Giữ tab mở để tiếp tục.';
  }
}

function readProgress() {
  if (unsaved.has(storeKey())) return unsaved.get(storeKey());
  try {
    const progress = JSON.parse(localStorage.getItem(storeKey()));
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
const block = text => '<div style="white-space:pre-wrap;overflow-wrap:anywhere">' + esc(text) + '</div>';
const examLink = attempt => 'ai20k/result/' + attempt.started;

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

function finish(progress) {
  if (!progress.active) return;
  stopAI20KExam();
  const attempt = progress.active;
  attempt.submitted = Math.min(Date.now(), attempt.deadline);
  progress.history = [attempt, ...progress.history.filter(row => row.started !== attempt.started)];
  progress.active = null;
  saveProgress(progress);
  location.replace('#' + examLink(attempt));
}

function examPage(exam, progress) {
  const main = el('main');
  if (progress.active && progress.active.examId !== exam.id) {
    main.innerHTML = title('AI20K', 'Bạn có đề đang làm') +
      '<div class="actions">' + button('ai20k/exam/' + progress.active.examId, 'Tiếp tục đề đang làm', true) +
      button('ai20k', 'Về bộ đề AI20K') + '</div>';
    return;
  }
  if (!progress.active) {
    main.innerHTML = title(exam.code, exam.title,
      exam.questions.length + ' câu · ' + exam.duration_minutes + ' phút · ' + exam.total_points + ' điểm') +
      '<p>Đồng hồ bắt đầu sau khi bấm nút. Nộp bài để xem lời giải và tự chấm câu mở.</p>' + saveStatus +
      '<div class="actions"><button class="primary" id="ai20k-start">Bắt đầu làm đề</button>' +
      button('ai20k', 'Về bộ đề AI20K') + '</div>';
    el('ai20k-start').onclick = () => {
      progress.active = newAttempt(exam, Date.now());
      saveProgress(progress);
      examPage(exam, progress);
    };
    return;
  }
  const attempt = progress.active;
  if (Date.now() >= attempt.deadline) { finish(progress); return; }
  const byId = new Map(exam.questions.map(q => [q.id, q]));
  main.innerHTML = title(exam.code, exam.title) + '<p><strong id="ai20k-clock" aria-label="Thời gian còn lại"></strong>' +
    ' · <span id="ai20k-answered"></span></p>' + saveStatus +
    '<div id="ai20k-jump" class="palette section" aria-label="Chọn câu"></div>' +
    '<section class="panel stack" id="ai20k-question"></section><div class="actions">' +
    '<button id="ai20k-prev">Câu trước</button><button id="ai20k-next">Câu sau</button>' +
    '<button class="primary" id="ai20k-submit">Nộp bài</button>' + button('ai20k', 'Về bộ đề AI20K') + '</div>' +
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
      ' · ' + points(q.points) + ' điểm</h2>' + block(q.prompt);
    const setAnswer = value => {
      if (Date.now() >= attempt.deadline) { finish(progress); return; }
      attempt.answers[q.id] = value;
      saveProgress(progress);
      update();
    };
    if (q.type === 'mcq') {
      const options = new Map(q.options.map(o => [o.key, o.text]));
      root.insertAdjacentHTML('beforeend', '<div role="group" aria-label="Chọn một đáp án">' +
        attempt.options[q.id].map((key, i) => '<button type="button" aria-pressed="' +
          (attempt.answers[q.id] === key) + '" class="option" data-choice="' + esc(key) + '"><span>' + 'ABCD'[i] +
          '</span><strong>' + esc(options.get(key)) + '</strong></button>').join('') + '</div>');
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
    saveProgress(progress);
    show(true);
  };
  nav.onclick = event => jump(Number(event.target.closest('[data-i]')?.dataset.i));
  el('ai20k-prev').onclick = () => jump(attempt.index - 1);
  el('ai20k-next').onclick = () => jump(attempt.index + 1);
  el('ai20k-submit').onclick = () => { el('ai20k-confirm').hidden = false; el('ai20k-finish').focus(); };
  el('ai20k-cancel').onclick = () => { el('ai20k-confirm').hidden = true; el('ai20k-submit').focus(); };
  el('ai20k-finish').onclick = () => finish(progress);
  const tick = () => {
    const left = Math.ceil((attempt.deadline - Date.now()) / 1000);
    if (left <= 0) { finish(progress); return; }
    el('ai20k-clock').textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
  };
  show();
  timer = setInterval(tick, 1000);
  tick();
}

function resultPage(exam, attempt, progress) {
  const byId = new Map(exam.questions.map(q => [q.id, q]));
  const main = el('main');
  main.innerHTML = title(exam.code, 'Kết quả AI20K · ' + exam.title) + '<p id="ai20k-score" aria-live="polite"></p>' +
    saveStatus + '<div class="actions">' + button('ai20k', 'Về bộ đề AI20K') +
    button(dateFromDailyId(exam.id) ? 'ai20k/plan/' + dateFromDailyId(exam.id) : 'ai20k/plan', 'Về lộ trình') + '</div>' +
    '<section class="stack"><h2>Chữa bài</h2>' + attempt.order.map((id, index) => {
      const q = byId.get(id);
      const options = q.type === 'mcq' ? new Map(q.options.map(o => [o.key, o.text])) : null;
      const answer = options ? options.get(attempt.answers[id]) : attempt.answers[id];
      const key = options ? options.get(q.answer) : q.value;
      const rubric = isWritten(q) ? '<h3>Bài mẫu</h3>' + block(q.model_answer) +
        '<form data-rubric="' + esc(id) + '" class="stack"><fieldset><legend>Chọn tiêu chí đạt</legend>' +
        q.rubric.map((row, i) => '<label><input type="checkbox" value="' + i + '"' +
          (attempt.rubric[id]?.includes(i) ? ' checked' : '') + '> ' + esc(row.criterion) + ' (' +
          points(row.points) + ' điểm)</label>').join('') + '</fieldset><button>Lưu điểm tự chấm</button></form>' :
        '<p><strong>Đáp án</strong></p>' + block(key) +
        (options ? '<ol type="A">' + attempt.options[id].map(k => '<li>' + esc(options.get(k)) +
          (k === q.answer ? ' · Đúng' : '') + (q.distractors?.[k] ? block(q.distractors[k]) : '') + '</li>').join('') + '</ol>' : '');
      return '<details class="panel stack"><summary>Câu ' + (index + 1) + ' · ' + esc(labels[q.type]) +
        '</summary>' + block(q.prompt) + '<p><strong>Bài làm</strong></p>' + block(answer?.trim() || 'Bỏ trống') + rubric +
        '<p><strong>Giải thích</strong></p>' + block(q.explanation) +
        (q.long ? '<details><summary>Giải thích chi tiết từ nguồn</summary>' + block(q.long) + '</details>' : '') + '</details>';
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
      saveProgress(progress);
      update();
    };
  });
  update();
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
