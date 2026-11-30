// A read-only view of practice on this profile. Never use it to award a level.
export function latestMock(history){
  let latest=null;
  for(const entry of history){
    if(entry?.mode!=='mock'||!Number.isFinite(entry.at)||!Number.isFinite(entry.score))continue;
    const total=entry.policy?.total??100;
    if(!Number.isFinite(total)||total<=0||entry.score<0||entry.score>total)continue;
    // Backups may not be chronological. Keep the later history entry on a tie.
    if(!latest||entry.at>=latest.at)latest={
      at:entry.at, score:entry.score, total,
      pendingEssay:Boolean(entry.policy&&entry.essay?.review==null)
    };
  }
  return latest;
}

export function summarizePractice(profile,questions,lessons,labs){
  const byId=new Map(questions.map(question=>[question.id,question]));
  const histogram=new Set();
  const rows=[];
  for(const session of profile.history){
    for(const row of session?.rows??[]){
      // A historical catalog item can no longer be indexed in today's topics.
      if(!byId.has(row?.id))continue;
      rows.push(row);
      if(row.blank===false)histogram.add(row.id);
    }
  }
  return {
    byId, rows, answeredQuestions:histogram.size,
    completedLessons:lessons.filter((_,index)=>Object.hasOwn(profile.done,index)).length,
    completedLabs:labs.filter(({id})=>Object.hasOwn(profile.labs,id)).length,
    latestMock:latestMock(profile.history),
  };
}

export function mockLabel(exam){
  return exam?exam.score.toFixed(1)+'/'+exam.total+(exam.pendingEssay?' · Chờ chấm tự luận':''):'Chưa làm';
}
