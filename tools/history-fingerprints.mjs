// The Rev1 exam resolver overlays legacy-options on the Rev2 snapshot.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../site/',import.meta.url);
const read=async path=>JSON.parse(await readFile(new URL(path,root),'utf8'));
const legacy=await read('data/legacy-options.json');
const report=[];
for(const revision of [1,2,3,4,5]){
  const dir=revision===5?'data/':'data/revisions/'+Math.max(2,revision)+'/';
  const {extraObjectives}=await import(new URL(revision===5?'extra-objectives.js':dir+'extra-objectives.js',root));
  const items=(await Promise.all([...'ABCD'].map(m=>read(dir+m+'.json')))).flat().concat(extraObjectives);
  const records=items.map(q=>revision===1?(legacy[q.id]??q):q);
  report.push({revision,count:records.length,sha256:createHash('sha256').update(JSON.stringify(records)).digest('hex')});
}
console.log(JSON.stringify(report,null,2));
