import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reviewCues,cueFor} from '../site/review-cues.js';

const byId=new Map(['A','C'].flatMap(letter=>JSON.parse(readFileSync(new URL('../site/data/'+letter+'.json',import.meta.url)))).map(q=>[q.id,q]));
test('each editorial cue maps to a real wrong option and a distinct available exercise',()=>{
  const keys=new Set();
  for(const link of reviewCues){
    const q=byId.get(link.id),key=link.id+':'+link.choice;
    assert.equal(link.revision,5);
    assert.equal(q.options[link.choice],link.option);
    assert.notEqual(q.key,link.choice);
    assert.ok(byId.has(link.followup)&&link.followup!==link.id);
    assert.ok(!keys.has(key));
    keys.add(key);
    assert.equal(cueFor({id:q.id,choice:link.choice,right:false,blank:false},q,5,byId),link);
  }
});
test('no suggestions on historical, rearranged, correct, blank, unsupported or missing follow-up data',()=>{
  const q=byId.get('C017'),wrong={id:q.id,choice:1,right:false,blank:false};
  assert.ok(cueFor(wrong,q,5,byId));
  assert.equal(cueFor(wrong,q,4,byId),null);
  assert.equal(cueFor(wrong,{...q,options:[...q.options].reverse()},5,byId),null);
  assert.equal(cueFor(wrong,q,5,new Map()),null);
  assert.equal(cueFor({...wrong,right:true},q,5,byId),null);
  assert.equal(cueFor({...wrong,blank:true},q,5,byId),null);
  assert.equal(cueFor({...wrong,choice:3},q,5,byId),null);
});
