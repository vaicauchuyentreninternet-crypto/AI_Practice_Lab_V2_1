import {isWritten, matches, sourceScore} from './ai20k-catalog.js';

export const firstStudyDay = '2026-12-02';
export const deadline = '2027-02-10';
const dayMs = 86_400_000;
const fullDates = {
  '2026-12-02': 'E01', '2026-12-29': 'E02', '2027-01-12': 'E03',
  '2027-01-24': 'E04', '2027-02-04': 'E05', '2027-02-08': 'E06',
};
const topicDates = Object.fromEntries(Array.from({length: 12}, (_, i) => [
  dateAfter('2026-12-04', i * 2), 'T' + String(i + 1).padStart(2, '0'),
]));
const finalPapers = ['E05', 'E06'];

function dateAfter(date, n) {
  return new Date(Date.parse(date + 'T00:00:00Z') + n * dayMs).toISOString().slice(0, 10);
}

function phase(date) {
  if (date <= '2026-12-27') return 'Xây nền theo chuyên đề';
  if (date <= '2027-01-17') return 'Tăng độ chính xác';
  if (date <= '2027-02-03') return 'Thi thử và sửa lỗi';
  return 'Chốt mục tiêu 95–100';
}

export function dailySchedule() {
  const schedule = [];
  for (let date = firstStudyDay; date < deadline; date = dateAfter(date, 1)) {
    const examId = fullDates[date] ?? topicDates[date];
    let tasks;
    let label;
    if (fullDates[date]) {
      label = date === firstStudyDay ? 'Đo điểm xuất phát' : finalPapers.includes(examId) ? 'Thi thử chốt mục tiêu' : 'Thi thử tổng hợp';
      tasks = [[90, 'Làm đề tổng hợp trong một lượt, bấm giờ.'],
        [40, 'Chấm tự luận và viết mã theo rubric. Chữa câu sai và câu bỏ trống.'],
        [15, 'Ghi điểm chốt, ba lỗi mất điểm nhiều nhất và việc sẽ sửa.']];
    } else if (topicDates[date]) {
      label = 'Luyện chuyên đề';
      tasks = [[15, 'Ôn công thức hoặc quy tắc chính. Tự nêu một ví dụ.'],
        [45, 'Làm trọn đề chuyên đề, chưa mở đáp án.'],
        [35, 'Chấm rubric, chữa câu sai và giải lại hai câu khó từ đầu.'],
        [10, 'Ghi lỗi và chuẩn bị câu hỏi cần ôn lại.']];
    } else if (date === '2027-02-09') {
      label = 'Chốt cách làm bài';
      tasks = [[20, 'Xem lại lỗi tốn điểm trên E05 và E06.'],
        [20, 'Làm bộ câu ngắn, kiểm tra cách đọc đề và mốc phân bổ giờ.']];
    } else if (new Date(date + 'T00:00:00Z').getUTCDay() === 0) {
      label = 'Ôn ngắt quãng';
      tasks = [[25, 'Làm bài tập đã đến hạn từ sổ lỗi.'],
        [20, 'Tự giải thích một lỗi lặp và kiểm tra lại nhận định bằng ví dụ khác.']];
    } else {
      label = 'Bài tập hằng ngày';
      tasks = phase(date) === 'Xây nền theo chuyên đề' ?
        [[25, 'Ôn khái niệm từ đề vừa học.'], [30, 'Làm bộ câu luyện hôm nay.'], [35, 'Viết lại lời giải và kiểm tra hai biến thể.']] :
        [[20, 'Nhớ lại cách giải trước khi mở ghi chú.'], [30, 'Làm bộ câu luyện hôm nay.'],
          [35, 'Chữa lỗi theo chủ đề hoặc kiểu câu.'], [25, 'Luyện viết lập luận và kiểm tra kết quả bằng ca biên.']];
    }
    schedule.push({date, label, phase: phase(date), examId, tasks, minutes: tasks.reduce((sum, [n]) => sum + n, 0)});
  }
  return schedule;
}

export function selectedStudyDay(today) {
  if (today < firstStudyDay) return firstStudyDay;
  if (today >= deadline) return dateAfter(deadline, -1);
  return today;
}

export const dailyId = date => 'D' + date.replaceAll('-', '');
export function dateFromDailyId(id) {
  if (typeof id !== 'string' || !/^D\d{8}$/.test(id)) return null;
  const date = id.slice(1, 5) + '-' + id.slice(5, 7) + '-' + id.slice(7);
  const parsed = Date.parse(date + 'T00:00:00Z');
  return Number.isFinite(parsed) && new Date(parsed).toISOString().startsWith(date) &&
    date >= firstStudyDay && date < deadline ? date : null;
}

function paperFromQuestions(date, questions) {
  return {id: dailyId(date), code: 'Bài tập ' + date, title: 'Ôn theo lỗi AI20K', kind: 'daily',
    // The short set has a 20-minute limit inside the scheduled exercise block.
    duration_minutes: 20, total_points: questions.reduce((sum, q) => sum + q.points, 0), questions};
}

export function dailyPaper(exams, progress, date, today, savedAttempt = null) {
  const questions = new Map(exams.flatMap(exam => exam.questions.map(q => [q.id, q])));
  if (savedAttempt) {
    const saved = savedAttempt.order.map(id => questions.get(id));
    return saved.length && saved.every(q => q && !isWritten(q)) ? paperFromQuestions(date, saved) : null;
  }
  const cutoff = date < today ? date : today;
  const since = Date.parse(cutoff + 'T00:00:00+07:00');
  const previous = dailySchedule().filter(day => day.examId?.startsWith('T') && day.date < cutoff).map(day => day.examId);
  const completed = new Set(progress.history.filter(attempt => attempt.submitted < since + dayMs &&
    !dateFromDailyId(attempt.examId)).map(attempt => attempt.examId));
  const reviewed = exams.filter(exam => completed.has(exam.id) || previous.includes(exam.id));
  const eligible = reviewed.length ? reviewed : exams.filter(exam => exam.id === 'T01');
  const best = new Map();
  for (const exam of eligible) {
    for (const q of exam.questions) {
      if (!isWritten(q)) best.set(q.id, {q, wrong: 0, seen: 0, last: null, correct: null});
    }
  }
  for (const attempt of progress.history) {
    if (!attempt.submitted || attempt.submitted >= since + dayMs) continue;
    for (const id of attempt.order) {
      const row = best.get(id);
      if (!row) continue;
      row.seen++;
      const right = matches(row.q, attempt.answers[id]);
      if (!right) row.wrong++;
      if (row.last === null || attempt.submitted > row.last) {
        row.last = attempt.submitted;
        row.correct = right;
      }
    }
  }
  const offset = Math.round((Date.parse(date) - Date.parse(firstStudyDay)) / dayMs);
  const rows = [...best.values()];
  const due = row => {
    if (row.last === null) return 0;
    const age = Math.floor((since + dayMs - 1 - row.last) / dayMs);
    if (!row.correct) return [0, 1, 3, 7].includes(age) || age >= 14 ? 2 : 0;
    return age === 3 || age >= 7 ? 1 : 0;
  };
  const ordered = rows.slice(offset % Math.max(rows.length, 1)).concat(rows.slice(0, offset % Math.max(rows.length, 1)));
  ordered.sort((a, b) => due(b) - due(a) || Number(a.correct === true) - Number(b.correct === true) ||
    b.wrong - a.wrong || a.seen - b.seen);
  return ordered.length ? paperFromQuestions(date, ordered.slice(0, 8).map(row => row.q)) : null;
}

export function readiness(exams, history) {
  const due = Date.parse(deadline + 'T00:00:00+07:00');
  return finalPapers.map(id => {
    const paper = exams.find(e => e.id === id);
    const attempt = history.filter(a => a.examId === id).sort((a, b) => a.started - b.started)[0];
    if (!paper || !attempt) return {id, state: 'planned'};
    const score = sourceScore(paper, attempt);
    const outOf100 = score.total * 100 / paper.total_points;
    const plannedFrom = Date.parse(Object.keys(fullDates).find(date => fullDates[date] === id) + 'T00:00:00+07:00');
    const early = attempt.started < plannedFrom;
    const late = attempt.submitted >= due;
    return {id, score: outOf100, state: early ? 'early' : late ? 'late' : score.pending ? 'pending' : outOf100 >= 95 ? 'met' : 'below'};
  });
}
