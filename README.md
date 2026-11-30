# AI Practice Lab — bản tiếng Việt dễ hiểu

**Cập nhật nội dung: 26/11/2026 · Ngân hàng hiện hành: phiên bản 5.**

Bản này có ngân hàng 800 câu chính với bốn phương án, lời giải theo từng câu và phần kiến thức nền/thuật ngữ dành cho người mới. Revision 5 tiếp tục sửa các câu dễ gây hiểu nhầm, bổ sung giải thích cho thuật ngữ kỹ thuật và tránh lặp nội dung trong phần chữa bài.

| Phần học | Nội dung đã hoàn thành |
| --- | --- |
| 800 câu chính + 2 câu bổ sung | Đề rõ dữ kiện, bốn lựa chọn, giải thích từng lựa chọn, ít nhất ba bước giải, thuật ngữ, ví dụ, lỗi thường gặp |
| 100 bài lập trình | Yêu cầu đầu vào/đầu ra rõ hơn; giải thích thuật toán và lần theo ví dụ; giữ nguyên mã mẫu và ca kiểm thử |
| 18 bài đọc và thẻ ghi nhớ | Viết lại phần giải thích, thêm thuật ngữ và hướng dẫn từng bước |
| 4 đề tự luận | Yêu cầu rõ hơn, bài làm tham khảo đầy đủ và bảng tiêu chí chấm |

## Mở bản đã sửa trên Windows

1. Giải nén toàn bộ gói vào một thư mục.
2. Chạy `START_WINDOWS.bat` trong thư mục gốc. Máy cần Python 3.10 trở lên.
3. Mở `http://localhost:8000` nếu trình duyệt chưa tự mở. Nếu đang mở bản cũ, tải lại mạnh bằng `Ctrl+F5`.

Trên macOS hoặc Linux, chạy từ thư mục dự án:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory site
```

## Xem giải đề và tra thuật ngữ

- **Luyện thi:** chọn đáp án rồi bấm **Kiểm tra đáp án và xem lời giải** trong chế độ luyện tự chọn không có tự luận. Trong bài thi, lời giải được mở theo quy tắc nộp bài hiện có.
- **Ngân hàng câu hỏi:** mở từng câu để xem lời giải; có thể tìm bằng mã câu như `A097`, `B039`, `B191`, `C059`.
- **Thuật ngữ dễ hiểu:** mở từ mục lục hoặc Tổng quan; tìm tên tiếng Việt, tiếng Anh hoặc nội dung định nghĩa, rồi mở câu minh họa.
- **Phòng lập trình:** mở **Gợi ý & lời giải mẫu** để đọc mã và giải thích từng bước. Các ví dụ đầu vào/đầu ra được hiển thị theo cú pháp Python (`None`, `True`, `False`).
- **Tự luận:** mở **Giải đề, thuật ngữ và bài làm tham khảo** để học cách lập luận rồi đối chiếu bảng tiêu chí.

Các phiên đã làm dùng đúng nội dung lúc làm; điểm đã lưu không bị tính lại theo bản mới. Từ phần chữa bài cũ có đường dẫn sang lời giải tiếng Việt hiện tại. Nếu chuyển máy hoặc địa chỉ chạy, hãy dùng chức năng xuất/nhập tiến độ có sẵn của ứng dụng.

## Xác minh bản này

Nội dung, mã tham chiếu và logic đã được kiểm tra: 800 câu, 216 chương trình tham chiếu, 144 đáp án số, 200 ca bài lập trình, 18 đoạn mã bài học, 26 bài kiểm thử Node và 10 nhóm kiểm tra gói đều đạt trong môi trường biên tập. Xem `QUALITY_REPORT.md` để biết phạm vi cụ thể.

**Lưu ý biên tập:** mọi câu đều có định nghĩa thuật ngữ và ví dụ áp dụng ở cấp câu hỏi; không phải mọi mục thuật ngữ riêng lẻ đều có ví dụ riêng. Các câu hỏi chuyên sâu vẫn giữ độ khó cần thiết, nhưng lời giải được trình bày từ nền tảng.

**Chưa xác minh trực tiếp trong trình duyệt ở lần bàn giao này:** môi trường thiếu bộ thực thi Chromium và tải bổ sung bị máy chủ trả HTTP 403. Các bộ kiểm tra trình duyệt được giữ trong `tests/` và đưa vào workflow để chạy khi có Chromium. Không có kết quả kiểm tra giao diện hoặc triển khai trực tuyến được giả định từ các kiểm tra nội dung.

---

## Ghi chú dự án và hướng dẫn phát triển trước đây

# Bắt đầu với Codex

Nếu tiếp tục phát triển bằng Codex, hãy đọc `AGENTS.md` và `CODEX_HANDOFF_NEXT.md` trước. Đây là hướng dẫn hiện hành, ghi rõ phần đã xác minh, các thiếu sót, thứ tự xử lý, migration 001–006, cách giữ lịch sử và cách tiết kiệm token. `CODEX_DEPLOY.md` là lối vào cho bước GitHub Pages.

# AI Practice Lab

Phần 3 có thử thách tuần và bảng xếp hạng. Xem HANDOFF_PART_3.md để kích hoạt.
Bản V3 phần 2 bổ sung chữa bài theo đáp án và luyện tiếp theo chủ đề. Xem HANDOFF_PART_2.md cho kết quả kiểm thử và điểm bàn giao.

Bản V3 phần 1 bổ sung tài khoản sinh viên và đồng bộ. Xem HANDOFF_PART_1.md để cấu hình dịch vụ và nghiệm thu.
Phòng học AI cá nhân bằng tiếng Việt. Mở trên máy Windows bằng cách chạy START_WINDOWS.bat ở thư mục đã giải nén. Cần Python 3.10 trở lên. Trên macOS hoặc Linux chạy lệnh sau rồi mở http://localhost:8000.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory site
```

## GitHub Pages

Đưa nội dung thư mục này vào nhánh main, gồm cả .github/workflows/pages.yml. Trong Settings → Pages → Build and deployment chọn GitHub Actions. Chọn Actions → Verify and deploy AI Practice Lab → Run workflow hoặc push lên main. Job verify kiểm tra dữ liệu, logic, dự án và trình duyệt trước khi deploy. Mở địa chỉ mà job deploy trả về. Bản bàn giao chưa xuất bản lên repository công khai.

## Kiến trúc

Giao diện HTML/CSS → router app.js → exam.js, learn.js, python.js, dataset.js → dữ liệu JSON theo module và IndexedDB. Trình chạy Python tải Pyodide 0.27.7 từ jsDelivr trong worker của iframe sandbox. Sau khi sẵn sàng, mỗi lần chạy có tối đa 8 giây. Trợ giảng dùng lời giải đã biên soạn, tùy chọn endpoint LLM tương thích Chat Completions. Người dùng tự điền endpoint và khóa cho phiên hiện tại.

IndexedDB lưu object store personal, khóa profile, gồm lịch sử, câu trả lời, bài đang làm, lịch ôn, bài đọc đã hoàn thành, bài code, bản nháp và kế hoạch. Một bản ghi phiên nhỏ trong localStorage hỗ trợ khôi phục khi tải lại nhanh. Hồ sơ phân biệt theo đường dẫn dự án. Cài đặt cho xuất và nhập JSON. Nên dùng một tab học cho cùng một hồ sơ.

## Nội dung và tính năng

800 câu gồm A 160, B 240, C 220, D 180. Có 18 bài đọc và 18 flashcard, 100 bài lập trình gồm 40 Python, 30 NumPy và 30 Pandas, 7 dự án nhỏ dùng mã nguồn Python. Bảng đơn hàng CSV là dữ liệu minh họa. Hai track dùng chung tiến độ. Chế độ thi mô phỏng có bốn module, 90 phút, 100 điểm, cấu hình trọng số, đánh dấu, lưu bài và phân tích kết quả. Cấu trúc luyện chi tiết và trọng số do ứng dụng đặt. Xem QA.md để biết giới hạn của bản bàn giao.

## Chạy kiểm thử

```sh
python -m pip install -r tests/requirements.txt
python -m playwright install chromium
python tests/content.py
python tests/knowledge.py
python site/projects/projects_test.py
node --test tests/engine.test.mjs
python tests/browser.py
```

Bộ kiểm thử dùng Python 3.12 và Node 22 trở lên. Browser suite cần internet để tải runtime Python. Site triển khai chỉ cần các file tĩnh trong site/.

## Hỏi học liệu và luyện tự luận

Từ Tổng quan chọn Hỏi học liệu hoặc Luyện tự luận. Tìm kiếm nguồn và tự đánh giá rubric hoạt động không cần dịch vụ AI. Để sử dụng mô hình, mở mục Kết nối mô hình, điền endpoint Chat Completions và tên model do bạn quản lý. Endpoint cần cho phép CORS từ địa chỉ app. Mỗi bài tự luận có bốn tiêu chí chấm từ 0 đến 2. Bản sao JSON bao gồm bài nháp và điểm tự đối chiếu. Kiểm tra trích nguyên văn xác nhận nguồn tồn tại; người đọc cần đối chiếu thêm xem kết luận có thật sự được nguồn hỗ trợ.

## Đề thi hỗn hợp
Thi thử, Practice Test, tạo đề từ ngân hàng và kiểm tra tổng kết dùng cấu hình điểm mặc định 90% khách quan, 10% tự luận của ứng dụng. VinUni chưa công bố tỷ trọng này trong tài liệu của dự án. Kết quả hiển thị Pending Review cho tới khi phần tự luận được chấm. Dữ liệu thi cũ dùng cấu trúc cũ.

Thi thử khóa điều hướng sang học liệu trong phiên. Trả lời đủ các phần và nộp đề để mở hướng dẫn từng câu. Mục Phân bổ độ khó cho phép chọn tỷ lệ phần trăm cho năm cấp, hệ thống báo khi ngân hàng đã lọc không đủ câu. Mã nguồn hiện dùng migration Supabase 001–006 cho môi trường mới.

## Bản tích hợp Rust Core V3 · checkpoint local
Từ thư mục có Cargo.toml:

- Frontend Revision5 + Personal Lab: chạy `python3 -m http.server 8000 --directory site`, mở trang theo cổng 8000. Trong menu chọn Personal Lab → mở `skills/learning-compiler/example.json` → Lưu vào thư viện → mở phiên bản → chọn đáp án → Kiểm tra. Gói và kết quả được lưu cục bộ trong IndexedDB.
- Chuyển đổi dữ liệu: `node tools/convert.mjs`. Kiểm tra: `node --test tests/*.test.mjs`, `python3 tests/release.py`.
- Catalog + chấm luyện tập qua Rust: cần Docker Compose V2, Python 3 và hai biến môi trường LOCAL_DB_PASSWORD, LOCAL_READER_PASSWORD do người chạy đặt (mật khẩu local riêng, ký tự URL-safe). Chạy `sh tools/local-start.sh` từ thư mục gốc trên Linux/macOS hoặc WSL. Lệnh khởi tạo PostgreSQL local trên volume riêng, đọc migration 007, seed Rev5, cấp role chỉ đọc, build API và bật mục Học liệu Rust trong frontend cùng origin ở cổng 3100. Chạy `python3 tests/rust-smoke.py` sau khi API sẵn sàng. Môi trường tạo ZIP chưa chạy được Compose.
- Kiểm tra khi đã có Rust: `cargo fmt --all`, `cargo clippy --all-targets -- -D warnings`, `cargo test`. Chốt toolchain và Cargo.lock sau khi build thành công.
- Rollback: `docker compose stop`; tiếp tục dùng site static từ cùng origin/profile cũ để truy cập IndexedDB cũ. Giữ volume để chạy lại và giữ nguyên bản ZIP Revision5. Thử ở cổng mới sẽ tạo origin mới nên trình duyệt không tự hiển thị tiến độ của origin cũ.
- CI Rust bổ sung nằm ở .github/workflows/rust-pilot.yml. Tiến độ, giới hạn và kết quả thử nghiệm nằm cuối QUALITY_REPORT.md.

### Checkpoint mới · My Library
Trong Personal Lab, chọn JSON → xem thông tin → **Lưu vào thư viện** → mở phiên bản để luyện. IndexedDB lưu từng phiên bản và đáp án gần nhất theo câu. Phạm vi lưu gồm đường dẫn ứng dụng và hồ sơ (khách hoặc tài khoản đang đăng nhập). Khách dùng chung hồ sơ trình duyệt sẽ dùng chung thư viện khách. Xuất JSON tải lại nội dung gốc của gói. Muốn sửa nội dung đã nhập, tăng version và nhập file mới. Thay đổi origin hoặc hồ sơ trình duyệt tạo vùng dữ liệu khác. Bản này lưu trên thiết bị, chưa đồng bộ cloud. Các lệnh và giới hạn của Rust pilot phía trên vẫn áp dụng.

### Local-first Content Contract checkpoint
- Gói mẫu `1.1.0` có bài học, thuật ngữ, kiến thức nền, từng bước giải, từng phương án và ứng dụng kèm điều kiện/giới hạn. Không ghi đè gói mẫu 1.0.0 đã nhập.
- `src/content.rs` là validator Rust thuần, đọc schema dùng chung, kiểm tra cấu trúc, option IDs, references và trùng phương án. API `POST /api/v1/imports/validate` nhận JSON <=2 MiB, trả metadata hoặc lỗi, không lưu nội dung. Chỉ khi bật flag Rust mới xuất hiện nút kiểm tra bằng server; cần người dùng xác nhận gửi. Mặc định offline vẫn hoạt động qua validator JS. Rust build/API chưa xác minh.
- `optionComparison: case_sensitive` chỉ hợp lệ kèm code, so sánh output nguyên văn; B048/B205 không phải câu lỗi, không thay dữ liệu Rev5. Gói cá nhân mặc định tối đa 200 câu; official 802 câu vẫn qua adapter catalog riêng, chưa hợp nhất toàn bộ loại học liệu.
- Kiểm thử cục bộ không cần Docker: `node --test tests/*.test.mjs`, `python tests/release.py`, `node tools/history-fingerprints.mjs`. Rust unit tests đọc cùng 33 fixture hợp đồng; kiểm thử HTTP và browser đã bổ sung nhưng chưa chạy.

## Rust domain v1 — kiểm thử độc lập
Từ thư mục gốc, chạy `cargo test --offline --manifest-path domain/Cargo.toml` trên máy có Rust. Crate domain chỉ dùng thư viện chuẩn. `cargo run --bin career-check` tại root chạy sáu tình huống tổng hợp với policy career JSON và cần dependency của package gốc. Có thể kiểm tra các kỳ vọng ngay bằng `node --test tests/domain-goldens.test.mjs` và `python tests/domain_policy.py`. Chỉ repo trong bộ nhớ được dùng cho các luồng mới; chính sách nguồn ghi và giao diện thi của Revision5 vẫn có hiệu lực.


## Career Path — lộ trình năm cấp độ

Mở mục **Lộ trình nghề nghiệp** để xem AI Intern, AI Engineer Core, Junior, Middle và Senior. Chỉ AI Intern hiện được đánh dấu có curriculum; các cấp sau là định hướng Planned, chưa có nội dung đầy đủ và chưa thể nhận chứng nhận. Số liệu hoạt động trên trang là thống kê cục bộ, không phải quyết định thăng cấp.

Policy nguồn nằm tại `domain/career-levels.json`; bản `site/data/career-levels.json` phải trùng từng byte. Rust API có endpoint đọc công khai `GET /api/v1/career/levels`. Các điều kiện chuyển cấp chính thức chỉ được áp dụng sau khi có authenticated server evidence và durable repository.


### Rust Assessment Adapter (preview only)

`POST /api/v1/exams/preview` maps selected question IDs from a versioned content pack into a Rust domain exam snapshot. It returns only preview metadata and order; it does not persist an attempt, grade, reveal answer keys or grant an official result. Official assessment still uses the Revision5 path until authentication, durable storage, Rust parity and rollback gates pass.
