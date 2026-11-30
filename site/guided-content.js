// Practice only. Keep the question IDs, order and correct option indices stable.
const question=(prompt,options,key,notes)=>({prompt,options,key,notes});
export const stages=[
 {id:'groups',title:'AI báo đúng hay tìm đủ?',example:[
   'Cửa hàng có 20 đơn giao trễ. App gửi 10 cảnh báo. Kiểm tra lại thì 8 cảnh báo đúng, 2 là báo nhầm.',
   'Nếu bạn là người xem cảnh báo, bạn muốn biết có đáng mở ra xem không. Chỉ nhìn 10 cảnh báo app gửi: 8 chia 10 = 80%.',
   'Nếu bạn cần gọi cho mọi khách có đơn trễ, bạn phải nhìn cả 20 đơn trễ. App chỉ bắt được 8: 8 chia 20 = 40%. Vẫn còn 12 khách chưa được báo.',
   'Cùng đúng 8 lần mà ra hai con số! 80% cho biết cảnh báo đáng tin đến đâu; 40% cho biết còn bỏ sót nhiều hay ít.'
 ],term:'Người làm AI gọi hai tỷ lệ này là precision (báo đúng) và recall (tìm đủ).',questions:[
  question('Máy báo 15 món hàng bị hỏng. Kiểm tra lại, chỉ 9 món trong số đó hỏng thật. Cả lô có 12 món hỏng. Muốn biết cứ 100 cảnh báo thì khoảng bao nhiêu cái đúng, bạn tính gì?',
   ['9 chia 12','9 chia 15','12 chia 15','15 chia 9'],1,[
   '12 là số món hỏng trong cả lô. Chia 9 cho 12 ra 75% cho biết máy tìm được bao nhiêu món hỏng, không phải cảnh báo có đáng tin không.',
   'Chia cho 15 vì nhân viên phải xem 15 cảnh báo. Chỉ 9 đúng, nên 9 chia 15 = 60%. Nghĩa là cứ 10 cảnh báo như vậy, khoảng 6 cái đáng xử lý.',
   'Trong 12 món hỏng có 3 món máy không báo. Chỉ 9 món vừa bị máy báo vừa hỏng thật; vì thế lấy 9 chia 15.',
   '15 là cả nhóm cần xem, còn 9 là phần báo đúng. Đảo lại sẽ ra hơn 100%, như thể máy báo đúng nhiều hơn số lần nó báo.'
  ]),
  question('App đưa 30 email vào mục thư rác. Trong đó có 18 email đúng là thư rác. Cả hộp thư có 24 thư rác thật. App đã tìm được bao nhiêu phần thư rác?',
   ['18 chia 24','18 chia 30','24 chia 30','6 chia 24'],0,[
   'Chia cho 24 vì ta muốn tìm đủ cả 24 thư rác, không chỉ xem 30 email app đã đánh dấu. App bắt được 18/24 = 75%; còn 6 thư rác lọt qua.',
   '18/30 = 60% cho biết trong mục thư rác, bao nhiêu thư thật sự là rác. Còn muốn biết app bắt được bao nhiêu thư rác, phải nhìn cả 24 thư rác thật.',
   '24 gồm cả thư rác app bỏ sót. Chỉ 18 thư được tìm đúng, nên dùng 18 làm số ở trên.',
   '6 là số thư rác lọt qua: 24 trừ 18. 6/24 = 25% là phần bị sót, còn đề hỏi phần app đã tìm được.'
  ])
 ]},
 {id:'rare',title:'Điểm cao mà vẫn để lọt lỗi',example:[
   'Có 100 đơn, chỉ 2 đơn giao trễ. App đoán bừa: “Đơn nào cũng đúng giờ.”',
   'App đoán đúng 98 đơn nên nhìn qua có vẻ giỏi: 98/100 = 98%. Nhưng nó không báo được đơn trễ nào.',
   'Nếu việc của bạn là gọi cho khách có đơn trễ, 98% không giúp bạn tìm ra hai người cần gọi.'
 ],term:'Tỷ lệ đoán đúng trên tất cả trường hợp gọi là accuracy.',questions:[
  question('Có 200 món hàng. 4 món hỏng, còn lại tốt. Máy bảo cả 200 món đều tốt. Máy đoán đúng bao nhiêu phần trăm và tìm được mấy món hỏng?',
   ['96% và 4','98% và 0','100% và 0','2% và 4'],1,[
   'Máy đúng ở 196 món tốt, tức 98%. Nó gọi mọi món là tốt, nên không tìm được món hỏng nào.',
   'Có 200 − 4 = 196 món tốt; máy đoán đúng cả 196, tức 98%. Nhưng nó để lọt cả 4 món hỏng. Điểm cao không giúp kho loại được hàng lỗi.',
   'Máy đoán sai ở 4 món hỏng, nên không thể đúng 100%. Nó tìm được 0 món hỏng.',
   '4/200 = 2% là phần máy đoán sai. Cả 4 món hỏng đều bị máy gọi nhầm là hàng tốt.'
  ]),
  question('Hôm nay app không gửi cảnh báo nào. Có thể nói bao nhiêu phần trăm cảnh báo của app là đúng không?',
   ['Có, bằng 100%','Có, lấy số đơn lỗi chia số đơn','Có, bằng 50%','Không, chưa có cảnh báo nào để tính'],3,[
   'Không có báo nhầm vì app không báo gì cả. Điều đó không chứng minh app báo đúng 100%.',
   'Phép chia đó cho biết ngày hôm nay có nhiều đơn lỗi hay không. Nó không cho biết cảnh báo của app có đáng tin không.',
   'Không có cảnh báo nào để kiểm tra, vậy 50% không đến từ đâu cả. Ghi “chưa tính được” mới đúng.',
   'Tỷ lệ này cần chia cho số cảnh báo. Hôm nay số ấy là 0, nên chưa tính được. Nhìn vào đơn lỗi thật để biết app có bỏ sót gì không.'
  ])
 ]},
 {id:'threshold',title:'Báo ít hơn thì có bỏ sót nhiều hơn?',example:[
   'Tưởng tượng app cho mỗi đơn một điểm: điểm càng cao, app càng nghi đơn ấy sẽ trễ. Nếu chọn mốc 7 điểm, đơn từ 7 điểm trở lên mới được báo.',
   'Nâng mốc từ 7 lên 9 thì những đơn được 7 hoặc 8 điểm không còn được báo, kể cả đơn thật sự trễ. Nhấn thử hai nút bên dưới để xem.'
 ],term:'Điểm thấp nhất đủ để bật cảnh báo gọi là ngưỡng.',demo:true,questions:[
  question('Cùng một lô hàng, khi dễ bật cảnh báo máy tìm được 12 món hỏng và báo nhầm 8 món tốt. Khi khó bật cảnh báo, máy tìm được 8 món hỏng và báo nhầm 2 món tốt. Đổi sang cách thứ hai khác gì?',
   ['Tìm thêm 4 món hỏng','Vẫn tìm được bằng ấy món hỏng','Bớt 6 báo nhầm nhưng tìm ít hơn 4 món hỏng','Có thêm 6 báo nhầm'],2,[
   'Số món hỏng tìm được từ 12 xuống 8: bớt 4 chứ không tăng. Người kiểm có ít việc hơn, nhưng dễ để lọt hàng hỏng hơn.',
   'Ở cách hai chỉ tìm được 8 món hỏng, không còn 12. Phải tính cả chỗ mất đi, không chỉ mừng vì bớt báo nhầm.',
   'Báo nhầm giảm 8 − 2 = 6; món hỏng tìm được giảm 12 − 8 = 4. Kho bớt kiểm nhầm, nhưng phải chấp nhận thêm 4 món hỏng lọt qua.',
   'Báo nhầm giảm từ 8 xuống 2, tức bớt 6. Điều đáng lo là máy cũng tìm được ít món hỏng hơn.'
  ]),
  question('Nhân viên có thời gian xem nhiều nhất 10 cảnh báo. Cách A báo 14 lần, đúng 10. Cách B báo 9 lần, đúng 7. Chọn cách nào để xem hết?',
   ['A vì báo đúng nhiều hơn','B vì chỉ phải xem 9 cảnh báo','Cả hai vì chỉ đếm cảnh báo đúng','Không cách nào vì B có báo nhầm'],1,[
   'A tìm đúng nhiều hơn, nhưng bạn chỉ biết cảnh báo nào đúng sau khi xem. Có 14 cảnh báo cần xem, vượt giới hạn 4.',
   'B gửi 9 cảnh báo, ít hơn giới hạn 10. Nhân viên xem được cả 9, kể cả 2 báo nhầm, mà không phải bỏ qua cái nào.',
   'Nhân viên phải mở cả cảnh báo đúng lẫn báo nhầm. A gửi 14 nên không thể xem hết trong 10 lượt.',
   'B có 2 báo nhầm, nhưng cả đúng lẫn nhầm cộng lại vẫn chỉ là 9 lượt xem. Vậy B vẫn dùng được.'
  ])
 ]},
 {id:'cost',title:'Lỗi nào tốn công hơn?',example:[
   'Báo nhầm một đơn thì nhân viên mất 2 phút kiểm lại. Bỏ sót một đơn trễ thì mất 10 phút gọi khách và xử lý.',
   'Nếu báo nhầm 4 lần và bỏ sót 1 lần, tổng thời gian là 4 × 2 + 1 × 10 = 18 phút. Một lần bỏ sót còn tốn công hơn cả bốn lần báo nhầm!'
 ],term:'Để chọn cách báo, đừng chỉ đếm số lỗi. Hãy xem mỗi lỗi làm bạn mất gì.',questions:[
  question('Một lần báo nhầm mất 1 phút; bỏ sót một lỗi mất 5 phút. A báo nhầm 7 lần và sót 1 lỗi. B báo nhầm 2 lần và sót 3 lỗi. Cách nào mất ít thời gian hơn?',
   ['B vì ít báo nhầm hơn','Hai cách mất bằng nhau','A mất 12 phút, B mất 17 phút','B vì ít lỗi hơn'],2,[
   'B ít báo nhầm, nhưng 3 lỗi bị sót đã tốn 15 phút. Tính thêm 2 phút báo nhầm thì B mất 17 phút, nhiều hơn A.',
   'A mất 7 + 5 = 12 phút. B mất 2 + 15 = 17 phút. Cùng là lỗi, nhưng thời gian để sửa mỗi loại không bằng nhau.',
   'A mất 7 × 1 + 1 × 5 = 12 phút. B mất 2 × 1 + 3 × 5 = 17 phút. Chọn A thì mỗi lô như vậy bớt được 5 phút xử lý.',
   'B có ít lỗi hơn nếu đếm từng cái, nhưng sót một lỗi tốn bằng 5 lần báo nhầm. Tính thời gian thì A mới nhanh hơn.'
  ]),
  question('Một viên pin hỏng bị lọt qua có thể làm hỏng cả lô. Nếu báo nhầm một viên pin tốt, nhân viên chỉ cần kiểm lại nhanh. Bạn nên ưu tiên điều gì?',
   ['Bắt được nhiều pin hỏng hơn','Ít báo nhầm pin tốt hơn','Báo càng ít càng tốt, dù lọt pin hỏng','Chỉ xem tổng số đoán đúng'],0,[
   'Ưu tiên tìm đủ pin hỏng vì chỉ cần lọt một viên cũng có thể hỏng cả lô. Kiểm nhầm vài viên tốt dễ xử lý hơn.',
   'Báo nhầm chỉ khiến bạn kiểm thêm một lần. Để lọt pin hỏng có thể thiệt hại lớn hơn nhiều, nên ưu tiên tìm đủ pin hỏng.',
   'Tắt bớt cảnh báo có thể khiến người kiểm đỡ bận, nhưng cũng có thể để lọt pin hỏng. Mục tiêu ở đây là bảo vệ cả lô.',
   'Nếu hầu hết pin đều tốt, máy có thể đoán đúng rất nhiều mà vẫn bỏ sót viên hỏng. Hãy xem riêng pin hỏng nó tìm được bao nhiêu.'
  ])
 ]},
 {id:'transfer',title:'Hai tình huống để bạn thử sức',example:[
   'Lần này không cần nhớ tên chỉ số. Hỏi như người đang làm việc: mình muốn nhìn nhóm nào, và mình có đủ thời gian để xem hết không?'
 ],term:'Đọc kỹ câu hỏi rồi mới nhìn các con số.',questions:[
  question('Trước khi đăng lên mạng, app giữ 16 tệp để kiểm tra. Trong đó có 12 tệp chứa thông tin riêng tư. Thực ra có 15 tệp riêng tư. App đã giữ lại bao nhiêu phần trăm trong số tệp riêng tư?',
   ['12/16 = 75%','3/15 = 20%','12/15 = 80%','16/15 ≈ 107%'],2,[
   '12/16 là phần tệp bị giữ mà thật sự riêng tư. Đề hỏi phần được giữ trong cả 15 tệp riêng tư, kể cả những tệp app không thấy.',
   '3/15 là phần bị lọt qua, vì 15 − 12 = 3. Đề hỏi phần app đã giữ lại, không phải phần nó bỏ sót.',
   'Có 15 tệp riêng tư cần giữ. App giữ đúng 12, tức 80%. Còn 3 tệp có thể lọt ra ngoài nếu không có ai kiểm thêm.',
   '16 gồm cả 4 tệp không riêng tư bị giữ nhầm. Chỉ đếm 12 tệp app giữ đúng, rồi chia cho 15 tệp cần giữ.'
  ]),
  question('Kho xem được nhiều nhất 25 cảnh báo mỗi ngày. Hôm nay có 20 món hỏng. A báo 25 lần và tìm đúng 15 món. B báo 24 lần và tìm đúng 16 món. Chọn cách nào để xem hết mà lọt ít món hỏng hơn?',
   ['A vì dùng đủ 25 lượt xem','B vì xem được hết và chỉ lọt 4 món hỏng','A vì ít báo nhầm hơn','Hai cách đều lọt 5 món hỏng'],1,[
   'Dùng đủ 25 lượt không làm A tốt hơn. B chỉ dùng 24 lượt mà còn tìm được thêm một món hỏng.',
   'B gửi 24 cảnh báo nên kho xem hết được. B tìm 16 trong 20 món hỏng, còn lọt 4. A còn lọt 5, nên B vừa ít việc vừa ít sót hơn.',
   'A báo nhầm 25 − 15 = 10 lần; B báo nhầm 24 − 16 = 8 lần. B ít báo nhầm hơn, và cũng tìm được nhiều món hỏng hơn.',
   'A lọt 20 − 15 = 5 món. B lọt 20 − 16 = 4 món. Chênh một món vẫn quan trọng vì cả hai đều đủ thời gian xem hết.'
  ])
 ]}
];
export const demoCases={low:{totalLate:20,found:12,falseAlerts:8},high:{totalLate:20,found:8,falseAlerts:2}};
