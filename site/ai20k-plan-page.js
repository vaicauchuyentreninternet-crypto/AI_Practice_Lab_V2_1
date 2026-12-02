import {button, day, el, esc, title} from './core.js';
import {dailyId, dailySchedule, readiness, selectedStudyDay} from './ai20k-daily.js';

const dateLabel = date => date.split('-').reverse().join('/');
const labels = {
  planned: 'Chưa nộp bài', early: 'Đã dùng đề trước mốc; không tính là đề mới ở mốc chốt',
  late: 'Nộp sau hạn', pending: 'Còn điểm chờ tự chấm', met: 'Đạt từ 95 điểm', below: 'Chưa đạt 95 điểm',
};
const points = n => n.toLocaleString('vi-VN', {maximumFractionDigits: 2});

export function ai20kPlanPage(exams, progress, requested, saveProgress) {
  const schedule = dailySchedule();
  const today = day();
  const chosen = schedule.find(item => item.date === requested) ??
    schedule.find(item => item.date === selectedStudyDay(today));
  const byId = new Map(exams.map(exam => [exam.id, exam]));
  const primaryId = item => item.examId ?? dailyId(item.date);
  const done = new Set(progress.history.map(attempt => attempt.examId));
  const checks = progress.dailyDone ??= {};
  const phaseDates = new Map();
  for (const item of schedule) {
    const month = item.date.slice(0, 7);
    if (!phaseDates.has(month)) phaseDates.set(month, []);
    phaseDates.get(month).push(item);
  }
  const targets = readiness(exams, progress.history);
  const targetCount = targets.filter(item => item.state === 'met').length;
  const selectedId = primaryId(chosen);
  const selectedExam = byId.get(selectedId);
  const actual = progress.history.find(attempt => attempt.examId === selectedId);
  const dayLink = (item, name) => button('ai20k/plan/' + item.date, name);
  el('main').innerHTML = title('02/12/2026 – 09/02/2027', 'Lộ trình AI20K 95–100',
    '70 ngày · 6 đề tổng hợp và 12 chuyên đề · hoàn thành trước 10/02/2027.') +
    '<div class="actions">' + button('ai20k', 'Về bộ đề AI20K') +
    dayLink(schedule.find(item => item.date === selectedStudyDay(today)), 'Về bài hôm nay') + '</div>' +
    '<section class="panel section stack"><h2>Mốc kiểm tra mục tiêu</h2><p>' +
    '<strong>' + targetCount + '/2 đề chốt đạt từ 95 điểm.</strong> ' +
    'Dùng điểm lượt đầu của mỗi đề E05 và E06 trong lịch, sau khi hoàn tất rubric.</p><ul>' +
    targets.map(item => '<li><strong>' + esc(byId.get(item.id)?.code ?? item.id) + '</strong> · ' +
      (item.score === undefined ? '' : points(item.score) + '/100 · ') + esc(labels[item.state]) + '</li>').join('') +
    '</ul><p>Điểm tự luận và viết mã do bạn tự chấm. Kết quả này theo dõi tiến độ luyện tập trong Lab.</p></section>' +
    '<section class="panel section stack" aria-labelledby="ai20k-day-title"><p>' + esc(chosen.phase) +
    '</p><h2 id="ai20k-day-title">' + dateLabel(chosen.date) + ' · ' + esc(chosen.label) + '</h2>' +
    '<p>Tổng thời lượng dự kiến <strong>' + chosen.minutes + ' phút</strong></p><ol>' +
    chosen.tasks.map(([minutes, task]) => '<li><strong>' + minutes + ' phút</strong> · ' + esc(task) + '</li>').join('') +
    '</ol><div class="actions">' +
    button('ai20k/exam/' + selectedId, selectedExam ? 'Mở ' + selectedExam.code + ' · ' + selectedExam.title :
      'Làm bài tập ngày này · tối đa 8 câu, 20 phút', true) +
    (actual ? button('ai20k/result/' + actual.started, 'Xem lượt nộp gần nhất') : '') + '</div>' +
    '<label><span><input id="ai20k-day-done" type="checkbox"' + (checks[chosen.date] ? ' checked' : '') +
    '> Đã hoàn tất phần ôn và chữa bài ngày này</span></label><p id="ai20k-save-status" role="status"></p></section>' +
    '<section class="section"><h2>Lịch từng ngày</h2><p>Ngày thi tổng hợp dành 145 phút gồm làm đề và chữa. ' +
    'Ngày chuyên đề dành 105 phút. Các ngày còn lại dành 40–110 phút tùy buổi.</p>' +
    [...phaseDates].map(([month, items]) => '<details' + (chosen.date.startsWith(month) ? ' open' : '') +
      '><summary>Tháng ' + esc(month.slice(5) + '/' + month.slice(0, 4)) + ' · ' + items.length + ' ngày</summary><ul>' +
      items.map(item => '<li><a href="#ai20k/plan/' + item.date + '"' + (item === chosen ? ' aria-current="date"' : '') + '>' +
        dateLabel(item.date) + ' · ' + esc(byId.get(item.examId)?.code ?? item.label) + '</a> · ' + item.minutes + ' phút' +
        (done.has(primaryId(item)) ? ' · Đã nộp' : '') + (checks[item.date] ? ' · Đã chữa' : '') + '</li>').join('') +
      '</ul></details>').join('') + '</section>';
  el('ai20k-day-done').onchange = event => {
    if (event.target.checked) checks[chosen.date] = true;
    else delete checks[chosen.date];
    const status = el('ai20k-save-status');
    status.textContent = event.target.checked ? 'Đã đánh dấu hoàn tất.' : 'Đã bỏ đánh dấu.';
    saveProgress(progress);
  };
}
