import {el,esc,title,download} from './core.js';
import {questionCode} from './question-view.js';
import {teachingGuide} from './study-guide.js';
import {exactSet, MAX_BYTES, practiceView, validatePack} from './personal-pack.js';
import {openLibrary} from './personal-library.js';
import {user} from './cloud.js';
import {projectUrl} from './cloud-config.js';
import {rustCatalog} from './rust-config.js';

function showFeedback(feedback,q,correct,picked,restored=false){
  feedback.innerHTML='<h3>'+(restored?'Lần gần nhất: ':'')+(correct?'Chính xác':'Cần ôn lại')+'</h3>'+
    q.options.map(o=>'<p><strong>'+esc(o.text)+'</strong> '+(q.correctOptionIds.includes(o.optionId)?'✓ Đáp án đúng · ':'')+
      (picked.includes(o.optionId)?'Bạn đã chọn · ':'')+esc(o.explanation)+'</p>').join('')+
    teachingGuide(q.teaching,{...q,reasons:q.options.map(o=>o.explanation)})+
    ((q.teaching?.applications??[]).length?'<section class="stack"><h3>7. Ứng dụng thực tế</h3>'+q.teaching.applications.map(a=>
      '<div><p><strong>Ví dụ: </strong>'+esc(a.example)+'</p><p><strong>Điều kiện: </strong>'+esc(a.condition)+'</p><p><strong>Giới hạn: </strong>'+esc(a.limitation)+'</p></div>').join('')+'</section>':'');
}
function question(host,q,grade){
  const form=document.createElement('form');
  form.className='panel stack';
  form.innerHTML='<fieldset><legend>'+esc(q.id)+' · '+esc(q.prompt)+'</legend>'+questionCode(q)+
    q.options.map(o=>'<label><input name="answer" type="'+(q.correctOptionIds.length>1?'checkbox':'radio')+
      '" value="'+esc(o.optionId)+'"> '+esc(o.text)+'</label>').join('')+'</fieldset><button>Kiểm tra</button><div aria-live="polite"></div>';
  form.onsubmit=async e=>{
    e.preventDefault();
    const picked=new FormData(form).getAll('answer');
    const feedback=form.lastElementChild;
    if(!picked.length){feedback.textContent='Hãy chọn phương án trước khi kiểm tra.';return;}
    const button=form.querySelector('button');button.disabled=true;
    let correct;
    try { correct=grade ? (await grade(picked)).correct : exactSet(picked,q.correctOptionIds); }
    catch { feedback.textContent='Chưa xác nhận được kết quả. Hãy thử lại.';return; }
    finally {button.disabled=false;}
    showFeedback(feedback,q,correct,picked);
  };
  host.append(form);
}
export async function personalLab(){
  const main=el('main');
  main.innerHTML=title('Personal Lab','Thư viện của tôi','Gói học liệu và kết quả luyện tập được lưu trên trình duyệt theo hồ sơ đang mở.')+
    '<section class="panel stack"><label>Nhập học liệu JSON <input type="file" accept=".json"></label><p role="status"></p><button hidden>Lưu vào thư viện</button><button hidden type="button" data-rust-validate>Kiểm tra bằng Rust (gửi gói lên máy chủ)</button><div><a download href="./compiler/example.json">Gói mẫu</a> · <a download href="./compiler/schema.json">Schema</a> · <a download href="./compiler/SKILL.md">Hướng dẫn tạo gói</a></div></section><section class="panel stack" aria-label="Gói đã lưu"></section><section class="stack" aria-label="Luyện tập"></section>';
  const [importer,items,host]=main.querySelectorAll('section.panel,section[aria-label="Luyện tập"]');
  const input=importer.querySelector('input'),status=importer.querySelector('p'),commit=importer.querySelector('button');
  const rustCheck=importer.querySelector('[data-rust-validate]');
  const library=await openLibrary(user ? ['account',projectUrl,user.id] : ['guest']);
  if(!importer.isConnected){library.close();return;}
  window.addEventListener('hashchange',()=>library.close(),{once:true});
  let preview,revision=0,view=0;
  function action(parent,label,fn){
    const b=document.createElement('button');b.textContent=label;
    b.onclick=async()=>{b.disabled=true;try{await fn();}catch(error){status.textContent=error.message;}finally{b.disabled=false;}};
    parent.append(b);return b;
  }
  async function study(key){
    const seq=++view;
    const [record,results]=await Promise.all([library.get(key),library.outcomes(key)]);
    if(seq!==view)return;
    if(!record)throw Error('Gói đã bị xóa. Mở lại thư viện.');
    const pack=JSON.parse(record.raw), previous=new Map(results.map(r=>[r.questionId,r]));
    let page=0;
    const supplement=[...(pack.lessons??[]).map(l=>[l.title,l.body]),
      ...(pack.glossary??[]).map(t=>[t.term,[t.definition,t.example].filter(Boolean).join(' · ')]),
      ...(pack.essays??[]).map(e=>[e.prompt,e.rubric.join(' · ')])];
    function render(){
      host.replaceChildren();
      const h=document.createElement('h2');h.textContent=pack.title+' · Trang '+(page+1);host.append(h);
      if(page===0)for(const [heading,body] of supplement){
        const detail=document.createElement('details'),summary=document.createElement('summary');
        summary.textContent=heading;detail.append(summary,document.createTextNode(body));host.append(detail);
      }
      for(const q of pack.questions.slice(page*10,page*10+10)){
        const result=previous.get(q.id);
        question(host,q,async picked=>{
          const result=await library.answer(key,q.id,picked);
          previous.set(q.id,{picked,...result});return result;
        });
        if(result){
          const form=host.lastElementChild;
          for(const option of form.elements.answer)option.checked=result.picked.includes(option.value);
          showFeedback(form.lastElementChild,q,result.correct,result.picked,true);
        }
      }
      if(page>0)action(host,'Trang trước',()=>{page--;render();});
      if((page+1)*10<pack.questions.length)action(host,'Trang sau',()=>{page++;render();});
    }
    render();
  }
  async function list(){
    const keys=await library.list();items.replaceChildren();
    if(!keys.length)items.textContent='Thư viện chưa có gói học liệu.';
    for(const key of keys){
      const row=document.createElement('div');items.append(row);
      action(row,key.join(' · '),()=>study(key));
      action(row,'Xuất JSON',async()=>{
        const record=await library.get(key);if(!record)throw Error('Gói đã bị xóa.');
        download(key.join('-')+'.json',record.raw,'application/json');
      });
      action(row,'Xóa',async()=>{
        if(!confirm('Xóa '+key.join(' · ')+' và kết quả luyện tập của phiên bản này?'))return;
        await library.remove(key);view++;host.replaceChildren();await list();
      });
    }
  }
  input.onchange=async()=>{
    const seq=++revision;preview=null;commit.hidden=true;rustCheck.hidden=true;status.textContent='';
    try{
      const file=input.files[0];if(!file)return;
      if(file.size>MAX_BYTES)throw Error('Giới hạn mỗi tệp là 2 MiB.');
      const raw=await file.text();if(seq!==revision)return;
      const pack=validatePack(JSON.parse(raw));preview=raw;
      status.textContent=pack.title+' · '+pack.version+' · '+pack.questions.length+' câu';
      commit.hidden=false;rustCheck.hidden=!rustCatalog;
    }catch(error){if(seq===revision)status.textContent=error.message;}
  };
  rustCheck.onclick=async()=>{
    const raw=preview,seq=revision;
    if(!rustCatalog||!raw||!confirm('Gửi nội dung học liệu này đến máy chủ để kiểm tra định dạng? Không dùng chức năng này với tài liệu riêng tư chưa được phép gửi.'))return;
    rustCheck.disabled=true;
    try{
      const result=await api('imports/validate',{method:'POST',headers:{'Content-Type':'application/json'},body:raw});
      if(seq===revision)status.textContent='Rust đã kiểm tra cấu trúc: '+result.questions+' câu. Không xác nhận kiến thức đúng.';
    }catch(error){if(seq===revision)status.textContent='Chưa xác nhận được bằng Rust. '+error.message;}
    finally{rustCheck.disabled=false;}
  };
  commit.onclick=async()=>{
    const raw=preview,seq=revision;
    if(!raw)return;
    commit.disabled=true;
    try{
      const action=await library.commit(raw);
      if(seq===revision){
        status.textContent=action==='insert'?'Đã lưu gói học liệu.':'Phiên bản này đã có trong thư viện.';
        commit.hidden=true;rustCheck.hidden=true;
      }
      await list();
    }catch(error){if(seq===revision)status.textContent=error.message;}finally{commit.disabled=false;}
  };
  await list();
}
async function api(path,options={}){
  const r=await fetch('/api/v1/'+path,{...options,signal:AbortSignal.timeout(8000)});
  if(!r.ok)throw Error('Chưa tải được học liệu ('+r.status+').');
  return r.json();
}
export async function practiceCatalog(){
  if(!rustCatalog)throw Error('Catalog Rust chưa bật.');
  const main=el('main');
  main.innerHTML=title('Rust API','Học liệu luyện tập','Chọn phiên bản để luyện câu hỏi và đọc lời giải.')+
    '<section class="panel stack"></section><div class="stack section"></div>';
  const menu=main.querySelector('section.panel'),host=main.lastElementChild;
  const packs=await api('catalog');
  if(!packs.length)menu.textContent='Catalog chưa có gói học liệu.';
  let generation=0;
  for(const pack of packs){
    const button=document.createElement('button');button.textContent=pack.title+' · '+pack.count+' câu';menu.append(button);
    button.onclick=()=>{
      const current=++generation;let offset=0;host.replaceChildren();
      const more=document.createElement('button');more.textContent='Tải thêm câu';host.append(more);
      more.onclick=async()=>{
        more.disabled=true;
        try{
          const path='packs/'+encodeURIComponent(pack.packId)+'/versions/'+encodeURIComponent(pack.version);
          const rows=await api(path+'?offset='+offset);if(generation!==current)return;
          more.remove();rows.forEach(q=>question(host,practiceView(q),picked=>api(path+'/questions/'+encodeURIComponent(q.id)+'/check',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({picked})})));offset+=rows.length;
          if(rows.length && offset<pack.count)host.append(more);
        }catch{more.textContent='Chưa tải được. Thử lại';}finally{more.disabled=false;}
      };more.click();
    };
  }
}
