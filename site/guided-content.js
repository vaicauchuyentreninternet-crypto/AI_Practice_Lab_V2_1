// Independent practice. These items do not alter the exam bank or career policy.
const question=(prompt,options,key,notes)=>({prompt,options,key,notes});
export const stages=[
 {id:'groups',title:'Đếm đúng nhóm',example:'Có 20 đơn giao trễ. App báo 10 đơn, trong đó 8 đơn thật sự trễ. Muốn biết cảnh báo có đáng tin không, chia 8 cho 10. Muốn biết bắt được bao nhiêu đơn trễ, chia 8 cho 20.',
 term:'Tỷ lệ báo đúng gọi là precision. Tỷ lệ tìm đủ gọi là recall.',
 questions:[
  question('Máy báo 15 sản phẩm lỗi; 9 cảnh báo đúng. Cả lô có 12 sản phẩm lỗi thật. Muốn biết bao nhiêu phần cảnh báo là đúng, tính gì?',
   ['9 chia 12','9 chia 15','12 chia 15','15 chia 9'],1,
   ['12 là số sản phẩm lỗi thật. Đề chỉ xét 15 sản phẩm máy đã báo.','Trong 15 cảnh báo, 9 cảnh báo đúng. Vậy 9 chia 15.','12 gồm cả lỗi không được báo. Chỉ 9 cảnh báo là đúng.','Số báo đúng phải đứng trước. Chia 9 cho tổng 15 cảnh báo.']),
  question('Một bộ lọc đánh dấu 30 thư, báo đúng 18 thư rác. Hộp thư có 24 thư rác thật. Bộ lọc tìm được bao nhiêu phần thư rác?',
   ['18 chia 24','18 chia 30','24 chia 30','6 chia 24'],0,
   ['Tìm được 18 trong tổng 24 thư rác thật. Vậy 18 chia 24, hay 75%.','18 chia 30 cho biết cảnh báo đáng tin đến đâu. Đề hỏi đã tìm được bao nhiêu thư rác thật.','24 là toàn bộ thư rác, không phải số tìm được. Chỉ 18 thư được tìm đúng.','6 là số thư rác bị bỏ sót. Đề hỏi số đã tìm được.'])
 ]},
 {id:'rare',title:'Khi điểm cao vẫn che mất lỗi',example:'Trong 100 đơn, 2 đơn giao trễ. App đoán cả 100 đơn đều đúng giờ. App đoán đúng ở 98 đơn nhưng không tìm được đơn trễ nào.',
 term:'Accuracy là tỷ lệ đoán đúng trên tất cả trường hợp. Khi lỗi hiếm, hãy xem thêm app tìm được bao nhiêu lỗi thật.',
 questions:[
  question('Trong 200 sản phẩm có 4 sản phẩm hỏng. Máy gọi tất cả là hàng tốt. Nó đoán đúng bao nhiêu phần trăm và tìm được bao nhiêu hàng hỏng?',
   ['96% và 4','98% và 0','100% và 0','2% và 4'],1,
   ['Máy đoán đúng 196 trong 200, tức 98%. Nó không báo hỏng lần nào.','196 hàng tốt được đoán đúng, nhưng cả 4 hàng hỏng đều bị bỏ sót.','Không thể đúng 100%: máy gọi nhầm 4 hàng hỏng là hàng tốt.','2% là phần hàng bị đoán sai. Máy không tìm được hàng hỏng nào.']),
  question('Hôm nay app không gửi cảnh báo nào. Bạn có tính được tỷ lệ cảnh báo đúng không?',
   ['Có, bằng 100%','Có, lấy số lỗi thật chia số đơn','Có, bằng 50%','Không, vì không có cảnh báo nào để chia'],3,
   ['Không gửi cảnh báo không có nghĩa là không mắc lỗi. Không có cảnh báo để tính tỷ lệ.','Cách đó cho tỷ lệ đơn lỗi, không phải tỷ lệ cảnh báo đúng.','50% không đến từ số liệu của bài. Số cảnh báo ở đây bằng 0.','Đúng. 0 cảnh báo là mẫu số bằng 0, nên tỷ lệ này không tính được.'])
 ]},
 {id:'threshold',title:'Thử đổi ngưỡng cảnh báo',example:'App chấm điểm mức nghi ngờ cho mỗi đơn. Đơn nào đạt ngưỡng thì app báo. Tăng ngưỡng nghĩa là khó được báo hơn. Hãy thử hai mức trên cùng 20 đơn trễ.',
 term:'Ngưỡng là điểm tối thiểu để app bật cảnh báo.',demo:true,
 questions:[
  question('Cùng một lô hàng và cùng cách chấm điểm: ngưỡng thấp tìm 12 lỗi thật, báo nhầm 8. Ngưỡng cao tìm 8 lỗi thật, báo nhầm 2. Khi tăng ngưỡng, chuyện gì xảy ra?',
   ['Tìm thêm 4 lỗi','Không thay đổi số lỗi tìm được','Báo nhầm giảm 6, nhưng tìm ít hơn 4 lỗi','Báo nhầm tăng 6'],2,
   ['Số lỗi tìm được giảm từ 12 còn 8. Máy tìm ít hơn 4 lỗi.','Ngưỡng cao chỉ tìm 8 lỗi, không còn 12.','Báo nhầm từ 8 còn 2. Số lỗi tìm được từ 12 còn 8.','Báo nhầm giảm từ 8 còn 2, không tăng.']),
  question('Nhân viên chỉ kiểm tra được tối đa 10 cảnh báo. Mức A gửi 14 cảnh báo, đúng 10. Mức B gửi 9 cảnh báo, đúng 7. Mức nào phù hợp giới hạn?',
   ['Mức A vì tìm đúng nhiều hơn','Mức B vì gửi 9 cảnh báo','Cả hai vì chỉ đếm cảnh báo đúng','Không mức nào vì mức B báo nhầm'],1,
   ['Mức A tìm đúng nhiều hơn, nhưng nhân viên phải xem cả 14 cảnh báo.','Mức B gửi 9, không vượt quá 10. Nhân viên phải xem cả cảnh báo đúng lẫn báo nhầm.','Giới hạn tính tất cả cảnh báo. Mức A gửi 14 nên không phù hợp.','Báo nhầm không tự loại mức B. Tổng 9 vẫn nằm trong giới hạn.'])
 ]},
 {id:'cost',title:'Chọn theo cái giá của lỗi sai',example:'Báo nhầm một đơn tốn 2 phút. Bỏ sót một đơn tốn 10 phút xử lý. Nếu có 4 báo nhầm và 1 bỏ sót, tổng thời gian là 4 × 2 + 1 × 10 = 18 phút.',
 term:'Đừng chỉ đếm lỗi. Hãy tính cả công xử lý của từng loại lỗi.',
 questions:[
  question('Báo nhầm tốn 1 phút, bỏ sót tốn 5 phút. Mức A có 7 báo nhầm và 1 bỏ sót. Mức B có 2 báo nhầm và 3 bỏ sót. Mức nào tốn ít phút hơn?',
   ['B vì ít báo nhầm hơn','Hai mức như nhau','A vì 12 phút, ít hơn B là 17 phút','B vì tổng số lỗi ít hơn'],2,
   ['Mức B ít báo nhầm nhưng có 3 bỏ sót, riêng phần đó đã tốn 15 phút.','A tốn 7 + 5 = 12 phút. B tốn 2 + 15 = 17 phút.','Đúng. 7 × 1 + 1 × 5 = 12, còn 2 × 1 + 3 × 5 = 17.','Cộng số lỗi chưa đủ. Một lỗi bỏ sót tốn gấp 5 lần một báo nhầm.']),
  question('Nhóm chuyển sang kiểm tra linh kiện. Một linh kiện lỗi bị bỏ sót có thể làm hỏng cả lô, còn báo nhầm chỉ cần kiểm tra lại nhanh. Nếu chỉ được ưu tiên một mục, nên chọn gì?',
   ['Giảm số linh kiện lỗi bị bỏ sót','Giảm số linh kiện tốt bị báo nhầm','Giảm số cảnh báo dù bỏ sót nhiều hơn','Chỉ xem tổng số linh kiện đoán đúng'],0,
   ['Bỏ sót gây hậu quả lớn hơn. Ưu tiên tìm đủ linh kiện lỗi trước.','Báo nhầm vẫn tốn công, nhưng ở đây xử lý nhanh hơn nhiều so với bỏ sót.','Ít cảnh báo hơn không đáng nếu để lọt nhiều linh kiện lỗi hơn.','Tổng số đúng có thể che việc bỏ sót linh kiện lỗi, nhất là khi lỗi hiếm.'])
 ]},
 {id:'transfer',title:'Tự áp dụng vào tình huống mới',example:'Làm hai câu cuối không cần nhớ tên chỉ số. Tự hỏi: đề muốn tính trên nhóm nào, hoặc đặt ra giới hạn gì?',
 term:'Đây là bài luyện, không phải điểm thi chuyển cấp.',
 questions:[
  question('Bộ lọc giữ lại 16 hồ sơ để kiểm tra trước khi công khai. Có 12 hồ sơ riêng tư đã được giữ lại; thực tế có 15 hồ sơ riêng tư. Nếu phải báo bao nhiêu phần hồ sơ riêng tư đã được giữ lại, báo gì?',
   ['12/16 = 75%','3/15 = 20%','12/15 = 80%','16/15 ≈ 107%'],2,
   ['12/16 đo trong các hồ sơ bị giữ. Đề hỏi trong toàn bộ 15 hồ sơ riêng tư.','3/15 là phần bị bỏ sót. Đề hỏi phần đã giữ lại.','Trong 15 hồ sơ riêng tư, 12 hồ sơ được giữ lại. Vậy 80%.','16 gồm cả hồ sơ không riêng tư. Chỉ lấy 12 hồ sơ riêng tư đã giữ.']),
  question('Kho chỉ xem được 25 cảnh báo/ngày. Mức A gửi 25, trong đó đúng 15. Mức B gửi 24, trong đó đúng 16. Cùng một ngày có 20 lỗi thật. Mức nào vừa đủ sức xem vừa bỏ sót ít hơn?',
   ['A vì dùng hết 25 lượt kiểm tra','B vì xem được hết và chỉ sót 4 lỗi','A vì ít báo nhầm hơn','Cả hai bỏ sót 5 lỗi'],1,
   ['Dùng hết lượt không phải mục tiêu. B tìm đúng 16, nhiều hơn A một lỗi.','B có 24 cảnh báo, dưới giới hạn. Tìm được 16 trong 20 nên chỉ sót 4.','A báo nhầm 25 − 15 = 10. B chỉ báo nhầm 24 − 16 = 8.','A sót 20 − 15 = 5, B sót 20 − 16 = 4.'])
 ]}
];
export const demoCases={low:{totalLate:20,found:12,falseAlerts:8},high:{totalLate:20,found:8,falseAlerts:2}};
