import {stages,demoCases} from './guided-content.js';
import {counts,metrics,questionId,respond,validGuided} from './guided-engine.js';

const html=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nav=(route,label,primary=false)=>'<a class="btn '+(primary?'primary':'')+'" href="#guided'+(route?'/'+route:'')+'">'+label+'</a>';
const heading=(title,subtitle)=>'<h1 tabindex="-1">'+html(title)+'</h1><p class="lead">'+html(subtitle)+'</p>';
const refresh=progress=>{
  const total=counts(progress);
  return '<b>'+total.solved+' / '+total.total+'</b> câu đã làm đúng · <b>'+total.first+'</b> đúng ngay lần đầu';
};

export function guidedPage(main,storage,route=''){
  const raw=storage.load();
  let progress=validGuided(raw)?raw:{};
  const stage=stages.find(s=>s.id===route);
  if(!stage){
    const next=stages.find(s=>counts(progress,s).solved<s.questions.length);
    main.innerHTML=heading('Đọc cảnh báo của mô hình AI','5 chặng · 10 câu · Không cần biết code')+
      '<p class="note" id="guided-progress">'+refresh(progress)+'</p>'+
      '<p>'+(!route?'Khi AI báo có lỗi, làm sao biết nó báo đúng bao nhiêu lần và bỏ sót bao nhiêu lỗi? Thử đổi cách AI báo rồi tự so sánh kết quả.':'Không tìm thấy chặng này. Chọn một chặng dưới đây.')+'</p>'+
      '<p>'+nav(next?.id??stages[0].id,next?(counts(progress).attempted?'Tiếp tục học':'Bắt đầu học'):'Ôn lại từ đầu',true)+'</p>'+
      '<ol class="guided-stages">'+stages.map(s=>{
        const p=counts(progress,s);
        return '<li><a href="#guided/'+s.id+'">'+html(s.title)+'</a><span>'+p.solved+' / '+p.total+' đúng</span></li>';
      }).join('')+'</ol>'+
      '<p class="small muted">Đây là tiến độ luyện tập, không dùng để xét cấp hay cấp chứng nhận.</p>';
    return;
  }
  const index=stages.indexOf(stage);
  main.innerHTML='<nav class="actions" aria-label="Điều hướng bài học">'+nav('','Tất cả 5 chặng')+'</nav>'+
    heading(stage.title,'Chặng '+(index+1)+' / '+stages.length)+
    '<section class="panel stack"><h2>'+(stage.id==='transfer'?'Trước khi làm':'Xem một ví dụ')+'</h2>'+stage.example.map(paragraph=>'<p>'+html(paragraph)+'</p>').join('')+'<p class="small">'+html(stage.term)+'</p>'+
    (stage.demo?'<fieldset id="threshold-demo" class="guided-options"><legend>Cùng một nhóm đơn hàng, hai cách báo</legend><label><input type="radio" name="threshold" value="low" checked> Dễ bật cảnh báo</label><label><input type="radio" name="threshold" value="high"> Khó bật cảnh báo</label></fieldset><p id="threshold-result" class="note" role="status"></p>':'')+'</section>'+
    '<section class="section stack"><h2>Tự làm</h2>'+
    stage.questions.map((q,i)=>{
      const id=questionId(stage,i),last=progress[id]?.last;
      return '<form class="panel stack guided-question" data-question="'+id+'"><fieldset class="guided-options"><legend>'+html(q.prompt)+'</legend>'+
        q.options.map((option,n)=>'<label><input type="radio" name="choice" value="'+n+'" '+(last===n?'checked':'')+'> '+html(option)+'</label>').join('')+
        '</fieldset><button type="submit">Kiểm tra câu '+(i+1)+'</button>'+
        '<p class="note guided-feedback" role="status" '+(last===undefined?'hidden':'')+'>'+ (last===undefined?'':html((last===q.key?'Đúng. ':'Chưa đúng. ')+q.notes[last]))+'</p></form>';
    }).join('')+'</section>'+
    '<p class="note" id="guided-progress" role="status">'+refresh(progress)+'</p>'+
    '<nav class="actions" aria-label="Chuyển chặng">'+(index?nav(stages[index-1].id,'Chặng trước'):'')+
    nav(stages[index+1]?.id??'',index+1===stages.length?'Xem tiến độ':'Chặng tiếp theo',true)+'</nav>';
  if(stage.demo){
    const render=value=>{
      const c=demoCases[value],m=metrics(c);
      main.querySelector('#threshold-result').textContent=
        'Báo đúng '+c.found+' trong '+m.alerts+' cảnh báo ('+m.precision+'%). Bắt được '+c.found+' trong '+c.totalLate+' đơn trễ ('+m.recall+'%), còn sót '+m.missed+'.';
    };
    render('low');
    main.querySelector('#threshold-demo').onchange=e=>render(e.target.value);
  }
  for(const form of main.querySelectorAll('[data-question]'))form.onsubmit=async e=>{
    e.preventDefault();
    const result=form.querySelector('.guided-feedback'),selected=new FormData(form).get('choice');
    result.hidden=false;
    if(selected===null){result.textContent='Chọn một phương án trước.';return;}
    const response=respond(progress,form.dataset.question,Number(selected));
    if(!response)return;
    const button=form.querySelector('button');
    progress=response.progress;
    result.textContent=(response.correct?'Đúng. ':'Chưa đúng. ')+response.note;
    main.querySelector('#guided-progress').innerHTML=refresh(progress);
    button.disabled=true;
    try{await storage.save(progress);}
    catch{result.textContent+=' Chưa lưu được tiến độ. Hãy thử kiểm tra lại câu này.';}
    finally{button.disabled=false;}
  };
}
