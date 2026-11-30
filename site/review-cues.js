// Small editorial pilot. Each entry is tied to a bank revision and a specific
// wrong option. No inference about the learner beyond this selected answer.
export const reviewCues=[
  {revision:5,id:'A003',choice:1,option:'9/10',followup:'C017',
   cue:'Đề chỉ hỏi trong nhóm đã bị cảnh báo. Hãy đếm đủ cả cảnh báo đúng và cảnh báo nhầm trước khi chia.'},
  {revision:5,id:'A003',choice:2,option:'9/1000',followup:'C017',
   cue:'Nếu đề nói “trong nhóm đã bị cảnh báo”, đừng chia cho cả 1.000 mẫu. Chỉ dùng số mẫu trong nhóm đó.'},
  {revision:5,id:'C017',choice:1,option:'0.6',followup:'A003',
   cue:'Lấy 6 chia 10 là đang hỏi tìm được bao nhiêu lỗi thật. Ở câu này, hãy bắt đầu từ 8 cảnh báo đã gửi.'},
  {revision:5,id:'C067',choice:1,option:'Tỷ lệ tìm đủ (recall)',followup:'C017',
   cue:'Hãy bắt đầu từ số cảnh báo đã gửi, không phải số lỗi thật. Dùng thử các con số trong câu bên dưới để thấy hai tỷ lệ khác nhau.'},
];

export function cueFor(row,question,revision,byId){
  if(row.blank!==false||row.right!==false||!Number.isInteger(row.choice)
    ||!Number.isInteger(question.key)||row.choice===question.key)return null;
  return reviewCues.find(cue=>cue.revision===revision&&cue.id===row.id&&cue.id===question.id
    &&cue.choice===row.choice&&question.options[cue.choice]===cue.option
    &&cue.followup!==question.id&&byId.has(cue.followup))??null;
}
