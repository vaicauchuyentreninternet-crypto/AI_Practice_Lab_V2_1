// Separate database per app path and identity. No upgrade of the exam database.
import {validatePack, exactSet} from './personal-pack.js';

export function decideVersion(existing, hash) {
  if (!existing) return 'insert';
  if (existing.hash === hash) return 'unchanged';
  throw Error('Phiên bản này đã có nội dung khác. Hãy tăng version trước khi nhập.');
}

export async function openLibrary(scope) {
  const name='apl-library:'+JSON.stringify([new URL('.',import.meta.url).pathname,scope]);
  const open=indexedDB.open(name,1);
  open.onupgradeneeded=()=>{
    const db=open.result;
    db.createObjectStore('packs',{keyPath:['packId','version']});
    db.createObjectStore('results',{keyPath:['packId','version','questionId']});
  };
  const db=await new Promise((resolve,reject)=>{
    open.onsuccess=()=>resolve(open.result); open.onerror=()=>reject(open.error);
  });
  db.onversionchange=()=>db.close();
  function run(names,mode,fn){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(names,mode);
      let result;
      tx.oncomplete=()=>resolve(result);
      tx.onabort=()=>reject(tx.error||Error('Giao dịch chưa lưu.'));
      const done=value=>{result=value;};
      const fail=error=>{tx.abort();reject(error);};
      fn(tx,done,fail);
    });
  }
  return {
    close:()=>db.close(),
    list:()=>run(['packs'],'readonly',(tx,done)=>{
      const r=tx.objectStore('packs').getAllKeys();r.onsuccess=()=>done(r.result);
    }),
    get:key=>run(['packs'],'readonly',(tx,done)=>{
      const r=tx.objectStore('packs').get(key);r.onsuccess=()=>done(r.result);
    }),
    async commit(raw){
      const bytes=new TextEncoder().encode(raw);
      if(bytes.length>2*1024*1024)throw Error('Giới hạn mỗi tệp là 2 MiB.');
      const pack=validatePack(JSON.parse(raw));
      const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
      return run(['packs'],'readwrite',(tx,done,fail)=>{
        const store=tx.objectStore('packs'),r=store.get([pack.packId,pack.version]);
        r.onsuccess=()=>{
          try {
            const action=decideVersion(r.result,hash);
            if(action==='insert')store.add({packId:pack.packId,version:pack.version,raw,hash});
            done(action);
          } catch(error){fail(error);}
        };
      });
    },
    outcomes:key=>run(['results'],'readonly',(tx,done)=>{
      const r=tx.objectStore('results').getAll(IDBKeyRange.bound(key,[...key,[]]));
      r.onsuccess=()=>done(r.result);
    }),
    answer(key,questionId,picked){
      return run(['packs','results'],'readwrite',(tx,done,fail)=>{
        const r=tx.objectStore('packs').get(key);
        r.onsuccess=()=>{
          const q=r.result && JSON.parse(r.result.raw).questions.find(q=>q.id===questionId);
          if(!q)return fail(Error('Phiên bản học liệu đã bị xóa.'));
          const correct=exactSet(picked,q.correctOptionIds);
          tx.objectStore('results').put({packId:key[0],version:key[1],questionId,picked,correct,at:Date.now()});
          done({correct});
        };
      });
    },
    remove:key=>run(['packs','results'],'readwrite',tx=>{
      tx.objectStore('packs').delete(key);
      tx.objectStore('results').delete(IDBKeyRange.bound(key,[...key,[]]));
    })
  };
}
