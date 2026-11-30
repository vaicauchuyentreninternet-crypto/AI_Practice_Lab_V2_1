import {mockLabel,summarizePractice} from './local-progress.js';
import {el,esc,title,button,data,bank,state} from './core.js';
import {rustCatalog} from './rust-config.js';

async function loadLevels(){
  if(rustCatalog){
    try{
      const response=await fetch('/api/v1/career/levels',{signal:AbortSignal.timeout(4000)});
      if(response.ok)return response.json();
    }catch{/* Static policy remains available when Rust API is offline. */}
  }
  return data('career-levels');
}

const number=n=>new Intl.NumberFormat('vi-VN').format(n);
const targetLine=targets=>[
  `${number(targets.questions)} câu hỏi`,
  `${number(targets.lessons)} bài học`,
  `${number(targets.labs)} bài thực hành`,
  `${number(targets.projects)} dự án`
].join(' · ');

export async function careerPage(){
  const main=el('main');
  main.innerHTML=title('Career Path','Từ người học đến kỹ sư AI','Lộ trình năng lực gồm năm cấp độ. Nội dung chưa phát hành được đánh dấu rõ, không mở khóa giả.');
  const [policy,questions,lessons,labs]=await Promise.all([loadLevels(),bank(),data('lessons'),data('labs')]);
  const progress=summarizePractice(state,questions,lessons,labs);
  const official=policy.engineerCore;

  const levelCards=policy.levels.map((level,index)=>{
    const available=level.curriculum==='available';
    const current=level.id==='intern';
    const targets=level.targets;
    return `<article class="card career-level ${available?'is-available':'is-planned'}">
      <div class="section-head"><span class="eyebrow">LEVEL ${String(index+1).padStart(2,'0')} · ${esc(level.group)}</span><span class="chip">${available?'Có học liệu':'Đang xây dựng'}</span></div>
      <h2>${esc(level.title)}</h2><p>${esc(level.summary)}</p>
      <p class="small muted">Mục tiêu quy mô: ${esc(targetLine(targets))}</p>
      <details><summary>Năng lực cần đạt</summary><ul>${level.competencies.map(item=>`<li>${esc(item)}</li>`).join('')}</ul></details>
      <details><summary>Minh chứng đầu ra</summary><ul>${level.outcomes.map(item=>`<li>${esc(item)}</li>`).join('')}</ul></details>
      ${current?`<div class="actions"><a class="btn primary" href="#learn">Tiếp tục học</a><a class="btn" href="#exam">Luyện thi</a></div>`:`<p class="small muted">Chưa có curriculum được phát hành. Có thể xem trước định hướng nhưng chưa thể thi chuyển cấp.</p>`}
    </article>`;
  }).join('');

  main.insertAdjacentHTML('beforeend',`
    <section class="grid section">
      <div class="stat"><b>${policy.levels.length}</b>Cấp độ nghề nghiệp</div>
      <div class="stat"><b>${policy.levels.filter(level=>level.curriculum==='available').length}</b>Curriculum đã có</div>
      <div class="stat"><b>${number(questions.length)}</b>Câu hỏi hiện có</div>
      <div class="stat"><b>${number(labs.length)}</b>Bài thực hành hiện có</div>
    </section>
    <section class="section">
      <div class="section-head"><h2>Hành trình phát triển</h2><span class="eyebrow">FOUNDATION → ARCHITECTURE</span></div>
      <div class="grid career-grid">${levelCards}</div>
    </section>
    <section class="section panel stack">
      <div class="section-head"><h2>Tiến độ luyện tập</h2><span class="chip">Không dùng xét cấp</span></div>
      <p class="small muted">Đây là kết quả luyện tập của bạn, kể cả khi đã đồng bộ tài khoản. Không dùng các điểm này để xét chuyển cấp.</p>
      <div class="grid">
        <div class="stat"><b>${number(progress.answeredQuestions)}</b>Câu đã trả lời</div>
        <div class="stat"><b>${number(progress.completedLessons)} / ${number(lessons.length)}</b>Bài học đã đánh dấu hoàn thành</div>
        <div class="stat"><b>${number(progress.completedLabs)} / ${number(labs.length)}</b>Bài lab đã lưu kết quả</div>
        <div class="stat"><b>${esc(mockLabel(progress.latestMock))}</b>Điểm thi thử gần nhất</div>
      </div>
    </section>
    <section class="section panel stack">
      <h2>Điều kiện mục tiêu: AI Engineer Core</h2>
      <p>Policy hiện được cấu hình theo phiên bản ${number(policy.version)}. Đây là điều kiện của chương trình AI Practice Lab, không phải tiêu chuẩn tuyển dụng của doanh nghiệp.</p>
      <ul>
        <li>Thành thạo ${number(official.questions)} câu hỏi chính theo bằng chứng học tập.</li>
        <li>Hoàn thành ${number(official.lessons)} bài học bắt buộc.</li>
        <li>Hoàn thành ít nhất ${official.labPercent}% trong ${number(official.labs)} bài thực hành.</li>
        <li>Đạt ít nhất ${official.examMin}/100 ở bài thi đã được chấm đủ, bao gồm phần tự luận.</li>
        <li>Hai lần trả lời đúng ở hai phiên khác nhau, cách nhau tối thiểu ${Math.round(official.gapSeconds/3600)} giờ; câu trọng yếu cần thêm bài vận dụng khi được cấu hình.</li>
      </ul>
      <p class="note">Career Engine Rust đã có logic domain cho việc xét điều kiện, nhưng chưa được kết nối với hồ sơ có xác thực. Trang này hiện chỉ hiển thị lộ trình và số liệu cục bộ; chưa cấp chứng nhận hoặc xác nhận mở khóa.</p>
      <div class="actions">${button('learn','Mở bài học')}${button('lab','Mở phòng lập trình')}${button('analytics','Xem phân tích tiến độ')}</div>
    </section>
  `);
}
