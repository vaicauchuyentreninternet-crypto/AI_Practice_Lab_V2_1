import {readFile,stat} from 'node:fs/promises';
import {MAX_BYTES,validatePack} from '../site/personal-pack.js';
const path=process.argv[2];
try {
  if((await stat(path)).size>MAX_BYTES)throw Error('Tệp vượt giới hạn 2 MiB');
  const pack=validatePack(JSON.parse(await readFile(path,'utf8')));
  console.log(pack.packId,pack.version,pack.questions.length+' câu');
} catch(error){console.error(error.message);process.exitCode=1;}
