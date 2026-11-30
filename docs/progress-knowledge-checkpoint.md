# Mốc tiến độ, xét cấp và gợi ý ôn lại

## 1. Tiến độ luyện tập (đã chạy ở trình duyệt)

- Analytics và Career đọc chung từ hồ sơ hiện có. Không có migration hồ sơ, không ghi lại điểm cũ hay thêm nguồn dữ liệu mới. Bài thi thử mới nhất được chọn theo ngày nộp chứ không theo thứ tự trong bản sao. Hiện đúng thang điểm của bài đó và nói rõ khi còn chờ chấm tự luận.
- Câu bỏ trống không tính vào số câu đã trả lời; câu làm nhiều lần chỉ đếm một lần ở mục này. Nếu một câu cũ không còn trong ngân hàng hiện tại thì không gán nhầm chủ đề; buổi đã nộp vẫn nằm trong lịch sử.
- Dự đoán lỗi: mất dữ liệu khi đổi cách đọc, số liệu Analytics và Career lệch nhau, điểm tạm bị gọi là điểm chính thức. Hướng xử lý: chỉ đọc từ cùng một hàm, không đổi dữ liệu, kiểm tra hai màn sau khi nộp bài trắng. Kiểm thử trình duyệt ở 360, 390 và 1440 px.

## 2. Xét cấp từ minh chứng đã xác minh (có mã, chưa chạy Rust)

- `src/career_progress.rs` là phần tính điều kiện cho adapter nội bộ. Chỉ xét đúng người, đúng phiên bản chương trình, đúng lần làm và đúng bài vận dụng thuộc chương trình. Lượt trùng không cộng thêm; cùng ID nhưng khác nội dung thì dừng. Điểm cuối lấy bài thi đủ hai phần có kết quả tốt nhất trong cùng chương trình, giới hạn 90 trắc nghiệm và 10 tự luận.
- Dự đoán lỗi nguy hiểm nhất: đồng bộ trình duyệt bị hiểu nhầm là xác minh trên máy chủ. Mã hiện không đọc hồ sơ khách, JSON đã nhập, điểm thi thử hay bảng pilot để xét cấp. Kiểu dữ liệu Rust không tự chứng minh nguồn; mã gọi phải đưa minh chứng từ nguồn đã được duyệt. Không thêm API đọc/ghi, luồng cấp chứng nhận hay lưu giải thưởng.
- Trước khi bật: chạy `cargo test career_progress`, các test xác thực/PostgreSQL ở mốc trước, có nguồn đề riêng và quy trình xác minh bài đọc/lab/câu hỏi, thử hai người học. Không đưa điểm từ pilot hoặc từ ngân hàng công khai vào nguồn này.

## 3. Gợi ý ôn đúng lỗi (lát cắt đầu, đã chạy ở trình duyệt)

- Bốn gợi ý trên ba câu Rev5 về cảnh báo đúng/bị bỏ sót. Ví dụ, nếu dùng số lỗi thật làm mẫu số khi đề hỏi trong các cảnh báo đã gửi, gợi ý chỉ rõ cần nhìn vào số cảnh báo và dẫn tới câu tương tự.
- Dự đoán lỗi: đề đảo lựa chọn; thêm lời giải cho bài chưa được phép xem; coi một lần chọn sai là chẩn đoán năng lực. Khớp ID câu + phiên bản + phương án gốc, chạy sau quy tắc mở lời giải sẵn có, không hiện khi đúng hoặc bỏ trống, không thay điểm hay gắn nhãn người học. Bài cũ không nhận gợi ý Rev5.
- Chưa làm Knowledge Graph 50–100 câu hoặc Knowledge DNA. Nếu mở rộng, chọn trước một nhóm kiến thức theo chương trình, đối chiếu từng liên kết và đo người học có sửa được lỗi khi gặp một câu mới hay không.

## Chạy lại

- `npm run test:all`, `python tests/release.py`.
- `python tests/local_checkpoint_browser.py`, `python tests/corrections_browser.py` (Playwright và Chromium; có thể chỉ định `PLAYWRIGHT_CHROMIUM_EXECUTABLE`).
- `node tools/history-fingerprints.mjs > /tmp/apl-history.json` rồi `cmp fixtures/history-sha256.json /tmp/apl-history.json`.
- `cargo test career_progress` trên máy có Rust. Các kiểm tra Rust, PostgreSQL và lab Pyodide chưa được xác nhận ở mốc này.
