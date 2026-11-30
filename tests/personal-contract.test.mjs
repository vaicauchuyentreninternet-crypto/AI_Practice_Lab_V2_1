import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validatePack,exactSet} from '../site/personal-pack.js';
const read=async path=>JSON.parse(await readFile(new URL('../'+path,import.meta.url),'utf8'));
const cases=await read('fixtures/personal-contract-cases.json');
for(const {name,valid,pack} of cases)test('shared contract: '+name,()=>{
 if(valid)assert.equal(validatePack(pack),pack);else assert.throws(()=>validatePack(pack));
});
test('empty answers are never correct even with an invalid empty key',()=>assert.equal(exactSet([],[]),false));
test('compiler public resources match the source files',async()=>{
 for(const name of ['SKILL.md','example.json'])assert.deepEqual(await readFile(new URL('../site/compiler/'+name,import.meta.url)),await readFile(new URL('../skills/learning-compiler/'+name,import.meta.url)));
});
