import {esc,written} from './core.js';

const normalize = value => String(value || '').replace(/\s+/g, ' ').trim().toLocaleLowerCase('vi');

export function termDefinitions(terms = []) {
 if (!terms.length) return '';
 return '<dl class="term-list">' + terms.map(t => '<div><dt>' + esc(t.term) + '</dt><dd>' +
  esc(t.definition) + (t.example ? '<p class="small">Ví dụ: ' + esc(t.example) + '</p>' : '') +
  '</dd></div>').join('') + '</dl>';
}

export function teachingGuide(teaching, question = null) {
 if (!teaching) return '';
 const reasons = question?.reasons || [];
 const conceptRepeatsAnswer = reasons.some(reason => normalize(reason) === normalize(teaching.concept));
 const exampleRepeatsTerm = (teaching.terms || []).some(term => term.example && normalize(term.example) === normalize(teaching.workedExample));
 return '<section class="teaching-guide stack" aria-label="Lời giải từng bước và thuật ngữ">' +
  '<h3>1. Kiến thức nền · bắt đầu từ đâu?</h3>' +
  '<details class="prerequisite" open><summary>Đọc phần này nếu bạn mới học chủ đề</summary><p>' + esc(teaching.prerequisite) + '</p></details>' +
  '<details class="terms" open><summary>2. Giải thích thuật ngữ trong bài</summary>' + termDefinitions(teaching.terms) + '</details>' +
  (conceptRepeatsAnswer ? '' : '<h3>3. Ý chính cần nắm</h3><p>' + esc(teaching.concept) + '</p>') +
  '<h3>4. Cách suy luận · giải từng bước</h3><ol class="solution-steps">' + teaching.steps.map(s => '<li>' + esc(s) + '</li>').join('') + '</ol>' +
  (exampleRepeatsTerm ? '' : '<h3>5. Ví dụ áp dụng</h3><p>' + esc(teaching.workedExample) + '</p>') +
  '<h3>6. Lỗi thường gặp</h3><p>' + esc(teaching.commonMistake) + '</p></section>';
}

// Each family shares the prerequisite and an independent worked example.
const lessons=[
 ['tỷ lệ|bayes|xác suất|độc lập|lấy mẫu|ước lượng|kích thước mẫu','Một tỷ lệ là số trường hợp quan tâm chia cho số trường hợp đủ điều kiện. Khi thêm điều kiện, tập được đếm ở mẫu số có thể đổi.','Khoanh nhóm được hỏi, ghi tử và mẫu số, rồi kiểm tra các nhóm có giao nhau không.','Trong 20 đơn được kiểm tra có 4 đơn sai. Tỷ lệ sai trong nhóm được kiểm là 4/20 = 20%.','Dùng toàn bộ dân số làm mẫu số khi câu hỏi chỉ xét một nhóm.'],
 ['phân vị|trung vị|thống kê|phương sai|phân tán|chuẩn hóa|diễn giải','Giá trị điển hình mô tả vị trí của dữ liệu; độ phân tán mô tả khoảng cách giữa các quan sát.','Viết một dãy số nhỏ, sắp xếp rồi kiểm tra phép biến đổi tác động lên vị trí hay khoảng cách.','Hai cửa hàng cùng bán trung bình 10 đơn/ngày. Dãy 9, 11 ổn định hơn dãy 2, 18.','Cho rằng hai tập có cùng trung bình thì cũng biến động như nhau.'],
 ['đạo hàm|chain rule|tối ưu|giải tích|tích phân|độ nhạy','Đạo hàm đo tốc độ thay đổi tại một điểm. Tích phân cộng dồn thay đổi trên một khoảng.','Xác định biến thay đổi, giữ các biến khác cố định và ghi đơn vị của kết quả.','Với chi phí C(x)=3x+5, thêm một sản phẩm làm chi phí tăng 3 dù chi phí cố định là 5.','Dùng giá trị hàm tại điểm đang xét thay cho tốc độ thay đổi.'],
 ['vector|ma trận|tuyến tính|trị riêng|nghịch đảo|hệ phương trình','Vector là một dãy số. Ma trận biến đổi dãy số qua các tổng có trọng số.','Ghi kích thước, viết một phần tử đầu ra rồi kiểm tra phép nhân có khớp chỉ số.','Hai món hàng có số lượng (2,3) và giá (5,4). Tích vô hướng cho tổng tiền 2×5+3×4=22.','Đảo thứ tự hai phép biến đổi vì thấy chúng có cùng kích thước.'],
 ['sql|pandas|dữ liệu|rò rỉ','Mỗi dòng biểu diễn một đơn vị quan sát. Khóa cho biết dòng đó thuộc đối tượng nào.','Xác định một dòng đại diện cho gì trước và sau khi lọc, ghép hoặc gộp.','Một khách có ba hóa đơn. Đếm dòng hóa đơn được ba, đếm mã khách phân biệt được một.','Đồng nhất số dòng với số đối tượng thực.'],
 ['python|numpy|thuật toán|độ phức tạp|cấu trúc dữ liệu','Biến trong Python tham chiếu tới đối tượng. Một lệnh có thể sửa đối tượng, tạo đối tượng mới hoặc chỉ trả về một giá trị.','Theo dõi giá trị sau từng dòng và ghi riêng kết quả biểu thức cuối. Với mảng, ghi thêm kích thước.','Đặt a=[4], b=a rồi gọi b.append(7). Cả hai tên đều nhìn thấy danh sách [4,7].','Nhầm giá trị trả về của phương thức với trạng thái đối tượng sau khi gọi.'],
 ['rag|llm|embedding|token|nlp|agent|công cụ','Trợ lý có thể tìm ngữ cảnh, sinh câu trả lời rồi gọi công cụ. Lỗi ở mỗi bước cần một phép kiểm tra khác nhau.','Tìm bước đầu tiên mà đầu ra lệch khỏi yêu cầu, sau đó giữ cố định các bước còn lại để kiểm chứng.','Trợ lý báo giá cũ. Kiểm tra đoạn giá được tìm thấy trước khi thay đổi hướng dẫn sinh câu.','Sửa câu lệnh sinh khi thông tin đúng chưa từng được truy xuất.'],
 ['logic|suy luận|phản ví dụ|phụ thuộc|đếm trường hợp|sắp lịch','Điều kiện đủ A ⇒ B cho phép suy ra B khi biết A. Muốn bác bỏ kết luận tất yếu, chỉ cần một trường hợp thỏa giả thiết nhưng vi phạm kết luận.','Tách giả thiết và kết luận. Thử dựng một trường hợp ngược lại mà vẫn thỏa mọi giả thiết.','Mọi vé VIP được vào sớm. Một người vào sớm cũng có thể là nhân viên, nên chưa suy ra người đó có vé VIP.','Đảo chiều điều kiện hoặc cho rằng một ví dụ đúng đã chứng minh mọi trường hợp.'],
 ['công bằng|dữ liệu cá nhân|quyền|bản quyền|minh bạch|trách nhiệm|giám sát|ủy quyền','Một quyết định tự động tác động tới người cụ thể. Cần xác định dữ liệu, người có quyền quyết định và cách sửa quyết định sai.','Nêu người chịu tác động, hậu quả, biện pháp kiểm tra và người có thể can thiệp.','Khi hồ sơ bị từ chối do địa chỉ cũ, người dùng cần kênh sửa dữ liệu và yêu cầu xét lại.','Đánh đồng việc thông báo kết quả với quyền sửa hoặc khiếu nại.'],
];
const fallback={
 A:['Đại lượng và đơn vị phải nhất quán trước khi tính.','Ghi các đại lượng đã biết, lập biểu thức rồi kiểm tra bằng một trường hợp nhỏ.','Nếu kho nhận 6 kiện/phút và xuất 4 kiện/phút thì sau 5 phút tồn tăng 10 kiện.','Nhầm tốc độ mỗi đơn vị thời gian với tổng thay đổi.'],
 C:['Mô hình học từ ví dụ. Điểm khi huấn luyện và hiệu quả với dữ liệu mới có thể khác nhau.','Xác định mục tiêu thực tế, bằng chứng đang có và phép thử phân biệt các phương án.','Một bộ lọc thư đạt 95% trên dữ liệu cũ nhưng cần được thử riêng trên thư tháng mới.','Chọn cách làm giảm sai số huấn luyện khi mục tiêu là hiệu quả triển khai.'],
 D:['Bằng chứng cho một quyết định có phạm vi áp dụng. Cần phân biệt quan sát, giả định và nguyên nhân.','Liệt kê dữ kiện trực tiếp, rồi thử một cách giải thích khác trước khi kết luận.','Doanh số tăng đúng tuần đổi banner và giảm giá. Cần thiết kế phép so sánh để tách hai tác động.','Coi hai sự kiện xảy ra cùng lúc là bằng chứng nhân quả.']
};
export function studyGuide(q){
 if (q.teaching) return teachingGuide(q.teaching, q);
 const lesson=lessons.find(([terms])=>new RegExp(terms,'iu').test(q.topic));
 const [base,steps,example,pitfall]=lesson?lesson.slice(1):fallback[q.module]||fallback.C;
 const reason=written(q)?q.reasons[0]:String(q.key).split(',').map(i=>q.reasons[i]).join(' ');
 return '<details><summary>Học lại từ đầu</summary><h4>Kiến thức nền</h4><p>'+esc(base)+'</p><h4>Cách suy luận</h4><p>'+esc(steps)+'</p><p>'+esc(reason)+'</p><h4>Ví dụ thực tế</h4><p>'+esc(example)+'</p><h4>Lỗi thường gặp</h4><p>'+esc(pitfall)+'</p></details>';
}
