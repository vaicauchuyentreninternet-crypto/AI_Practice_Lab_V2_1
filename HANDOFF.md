# Bàn giao — AI Practice Lab revision 5

## Trạng thái hiện hành

- Ngân hàng live: revision 5.
- Snapshot revision 4 được giữ tại `site/data/revisions/4/`; revision 2 và 3 không thay đổi.
- 800 câu chính có bốn phương án và bốn lời giải theo phương án. Hai câu bổ sung vẫn có cấu trúc riêng.
- Đã rà soát và sửa các câu/thuật ngữ mục tiêu được liệt kê trong `LANGUAGE_EDITORIAL_AUDIT.md`.
- Phần chữa bài mở sẵn kiến thức nền và thuật ngữ; ẩn các đoạn concept/example bị lặp nguyên văn.

## Tài liệu cần đọc

1. `AGENTS.md` — quy tắc kỹ thuật, biên tập tiếng Việt và tiết kiệm token.
2. `CODEX_HANDOFF_NEXT.md` — trạng thái hiện hành và thứ tự việc còn lại.
3. `CODEX_PROGRESS.md` — nhật ký tiến độ và kết quả test.
4. `QUALITY_REPORT.md` — báo cáo kiểm toán chi tiết.
5. `LANGUAGE_EDITORIAL_AUDIT.md` — kiểm toán ngôn ngữ cho người mới.

## Việc còn lại trước production

- Chạy browser E2E với Chromium thật, kiểm tra desktop/mobile, sáng/tối, bàn phím và reduced motion.
- Kiểm thử Supabase migration 001–006, RLS, OTP và xếp hạng trên staging thật.
- Xác minh GitHub Actions và URL production sau khi có repository/credentials.

Không sửa snapshot revision 1–4. Khi thay đổi ngân hàng lần nữa, tạo snapshot hiện hành trước, tăng bank revision và kiểm thử cả lịch sử lẫn phiên đang làm.
