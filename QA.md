# QA — AI Practice Lab revision 5

## Kết quả đã chạy trong lượt rà soát tiếng Việt

- `python tests/bank_quality.py`: PASS, 800 câu; mỗi câu có đúng 4 phương án phân biệt, một khóa đáp án và 4 lý do.
- `python tests/content.py`: PASS, 800 câu, 100 bài thực hành và 200 ca tham chiếu.
- `python tests/knowledge.py`: PASS, 216 chương trình, 144 đáp án số và 18 ví dụ bài học.
- `python site/projects/projects_test.py`: PASS, 7/7 dự án.
- `node --test tests/engine.test.mjs tests/cloud.test.mjs tests/teaching.test.mjs`: PASS, 26/26.
- `python tests/release.py`: PASS, 10/10 nhóm kiểm tra.

## Chưa xác minh

- Browser E2E chưa chạy trong môi trường biên tập vì thiếu Chromium executable. Các browser test đã được cập nhật để kiểm tra revision 5 và lịch sử revision 1–4, nhưng cần chạy trong môi trường có Chromium.
- Supabase staging, OTP, RLS, migration chain 001–006 trên dịch vụ thật chưa được xác minh trong lượt này.
- Chưa có URL GitHub Pages production được xác minh.

Xem `QUALITY_REPORT.md`, `LANGUAGE_EDITORIAL_AUDIT.md` và `CODEX_PROGRESS.md` để biết phạm vi, các sửa chữa nội dung và giới hạn chi tiết.
