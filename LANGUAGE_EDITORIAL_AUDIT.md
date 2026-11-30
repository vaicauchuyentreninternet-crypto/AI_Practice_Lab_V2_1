# Kiểm toán tiếng Việt và trải nghiệm người mới — AI Practice Lab revision 5

## 1. Kết luận về file đầu vào

File đầu vào đã có một lượt biên tập lớn ở revision 4: 800 câu chính (A 160, B 240, C 220, D 180), mỗi câu có 4 phương án, 4 lời giải theo phương án, kiến thức nền, ít nhất 3 bước giải, thuật ngữ, ví dụ áp dụng và lỗi thường gặp. Vì vậy, không đúng nếu nói file đầu vào vẫn chưa được sửa câu hỏi.

Tuy nhiên, “đủ trường dữ liệu” không đồng nghĩa mọi câu đã thân thiện hoàn toàn với người chưa học. Một số câu còn giữ cú pháp/API tiếng Anh (điều này cần thiết trong câu hỏi lập trình), một số thuật ngữ xuất hiện trước khi được giải thích, một số phần giải thích bị lặp nguyên văn, và có câu có phương án nhiễu trùng ý.

## 2. Thay đổi trong revision 5

- Sửa C001 để bốn phương án lần lượt đo accuracy, precision, recall và specificity; phương án D cũ không phân biệt rõ với accuracy.
- Làm rõ p99, yếu tố gây nhiễu, tensor, phương sai và tính độc lập bằng tiếng Việt phổ thông hơn.
- Rút gọn 22 câu hỏi dài ở A, C và D: đưa yêu cầu chính lên trước, bỏ cụm từ lặp và giữ nguyên số liệu, điều kiện, độ khó.
- Bổ sung giải thích cho các cú pháp/thuật ngữ trong các câu B001, B005, B009, B014, B021, B030, B054, B057, B068, B073, B103, B111, B185 và B227.
- Bổ sung giải thích cho false positive, accuracy, precision, recall, specificity và hợp đồng dữ liệu.
- B001 có ví dụ mới so sánh `b = a` với `b = a.copy()`, thay vì lặp lại ví dụ danh sách đã có ở glossary.
- Trong UI, kiến thức nền và thuật ngữ được mở sẵn; concept hoặc ví dụ bị lặp nguyên văn với phần khác được ẩn để người học không phải đọc lại cùng một câu.

## 3. Phạm vi biên tập có mục tiêu

Đã sửa 42 câu/nhóm thuật ngữ được phát hiện có rủi ro khó hiểu, thiếu định nghĩa hoặc diễn đạt dài. Đây là lượt hiệu đính có mục tiêu dựa trên kiểm tra cấu trúc, rà soát các trường hợp nổi bật và kiểm thử nội dung; không phải cam kết người biên tập đã đọc thủ công từng từ của 800 câu trong lượt này.

## 4. Bảo toàn dữ liệu

- Live bank tăng từ revision 4 lên revision 5.
- Snapshot revision 4 được tạo trước khi chỉnh, gồm A–D và hai câu bổ sung.
- Revision 2 và 3 không bị sửa. Resolver tiếp tục đọc revision 1–4 cho các phiên/lịch sử cũ.
- Không đổi ID câu, điểm đã lưu hoặc cấu trúc câu trả lời lịch sử.

## 5. Bằng chứng kiểm thử

- 800/800 câu chính có 4 phương án và 4 lời giải.
- 800 câu chính + 2 câu bổ sung có teaching schema và tối thiểu 3 bước giải.
- 100 bài thực hành, 200 ca tham chiếu, 216 chương trình code, 144 khóa số và 18 ví dụ bài học qua kiểm tra.
- 7/7 kiểm thử dự án Python PASS.
- 26/26 Node regression PASS.
- Release suite: 10/10 nhóm PASS sau khi hoàn tất đóng gói kiểm thử.
- Browser E2E chưa xác minh vì môi trường không có Chromium executable; không có screenshot.
- Supabase staging chưa xác minh vì ZIP không chứa credentials hoặc project staging.

## 6. Giới hạn còn lại

- Revision 4 đã biên tập toàn bộ ngân hàng; revision 5 là lượt rà soát có mục tiêu trên các vấn đề tìm được, không phải cam kết hiệu đính thủ công từng từ của cả 800 câu trong lượt này.
- Mọi câu đều có giải thích thuật ngữ và ví dụ ở cấp câu hỏi, nhưng không phải mọi thuật ngữ riêng lẻ đều có ví dụ riêng. Nếu tiếp tục nâng chất lượng glossary, hãy bổ sung ví dụ riêng theo từng thuật ngữ, tránh sao chép một ví dụ chung cho nhiều thuật ngữ.
- Các câu cấp độ 4–5 vẫn có độ khó chuyên môn có chủ đích; mục tiêu là làm rõ đề và giải thích, không biến câu nâng cao thành câu cơ bản.
- Validator xác nhận đủ bốn phương án và không có chuỗi lựa chọn trùng hệt, nhưng revision 5 chưa đánh giá thủ công toàn bộ 2.400 phương án nhiễu về độ hợp lý/độ khó loại trừ. Đây là phần cần Codex rà soát theo batch 20–30 câu nếu muốn bảo đảm sư phạm ở mức cao nhất.

## 7. Chạy kiểm thử

```sh
python tests/bank_quality.py
python tests/content.py
python tests/knowledge.py
python site/projects/projects_test.py
node --test tests/engine.test.mjs tests/cloud.test.mjs tests/teaching.test.mjs
python tests/release.py
```

Để xác minh giao diện thật, cài Chromium trong môi trường hỗ trợ Playwright rồi chạy các bộ `tests/*browser.py`.
