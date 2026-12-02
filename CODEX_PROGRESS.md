# CURRENT CHECKPOINT — Hiển thị công thức và bảng AI20K · 02/12/2026

- Hiển thị Markdown, bảng cuộn ngang, công thức MathML, khối mã và hình SVG đã lọc trong đề và lời giải. Kiểm chứng trực tiếp với E01-A06 (công thức), E01-A09 (bảng đề) và E01-A02 (bảng lời giải). Các khối Mermaid hiển thị dưới dạng mã nguồn.
- Node 125/125 với snapshot nguồn: 6.444 trường của 720 câu, 9.263 công thức, 784 bảng và 661 khối mã được kiểm tra tự động. Release 11/11. Chromium qua đề và chữa bài ở 390/768/1440 px, lộ trình 70 ngày và hồi quy VinUni. Không sửa ngân hàng và lịch sử.
- Nhánh phát triển `ai20k-practice-roadmap`, phát hành Pages từ `master` của `origin`. Bước tiếp theo: chờ workflow Pages và kiểm tra lại các câu mẫu trên bản công khai.

---

# CURRENT CHECKPOINT — 120 câu chuyên đề VinUni và lộ trình AI20K · 02/12/2026

- Hoàn thiện bốn đề A–D ở `#vinuni-topics`: 30 câu/đề, 45 phút, 29 trắc nghiệm và 1 tự luận theo thang 90/10. Tổng 120 ID và đề bài khác nhau sau chuẩn hóa. Tái sử dụng nguyên 30 câu pilot, thêm 90 câu gồm VT-A01–A23, VT-B01–B21, VT-C01–C20, VT-D01–D25 và VT-D-E01.
- Dùng chung luồng bấm giờ, đảo đáp án, nộp và sửa bài. Lịch sử bốn chuyên đề lưu riêng với AI20K và pilot. Giữ nguyên ngân hàng 800 câu, các bản revision và dấu vân tay lịch sử. Bảy đề tổng hợp VinUni ngoài pilot vẫn đang chờ biên soạn.
- Node 121/121 với snapshot AI20K, release 11/11, Chromium qua bốn đề chuyên đề, nộp và mở lại kết quả. Xác nhận lộ trình 70 ngày, bộ đề AI20K từ nguồn thật, và luồng pilot cũ.
- Khi phát hành Pages, runner phát hiện một lần tải lại ngay sau khi chọn đáp án pilot làm mất lựa chọn chưa kịp ghi IndexedDB. Đã bổ sung nhật ký bản nháp theo tab và kiểm thử giả lập ghi trễ. Node 122/122, release 11/11, Chromium 390/1440 px qua hồi quy.

---

# CURRENT CHECKPOINT — Lộ trình AI20K 95–100 hằng ngày · 02/12/2026

- Mở `#ai20k/plan` từ Luyện thi → Bài kiểm tra luyện tập hoặc danh mục AI20K. Lịch 70 ngày từ 02/12/2026 đến hết 09/02/2027 có 6 đề tổng hợp, 12 đề chuyên đề, 52 buổi luyện/ôn và thời lượng chi tiết cho từng việc. Tổng dự kiến 7.105 phút. Đề tổng hợp 145 phút gồm chữa; chuyên đề 105 phút gồm chữa; buổi còn lại 40–110 phút.
- Bộ bài ngắn tối đa 8 câu/20 phút, ưu tiên lỗi đến hạn ôn, lỗi lặp và câu ít gặp. Bảo toàn đề tổng hợp chưa làm. Lưu đề ngắn theo ID câu đã chọn, bài nộp và mốc hoàn tất ôn theo từng ngày. Tiến độ AI20K lưu trong trình duyệt.
- Đo mục tiêu bằng lượt đầu E05 từ 04/02 và E06 từ 08/02, đạt ít nhất 95/100 cả hai sau khi hoàn tất rubric, nộp trước 00:00 ngày 10/02 theo giờ Việt Nam. Lượt đã dùng trước mốc được phân loại riêng. Đây là chuẩn theo dõi luyện tập.
- Kiểm tra Node 119/119 có snapshot nguồn, release 11/11, Chromium qua lịch 70 ngày, mở đề, làm/lưu bộ ngắn, đánh dấu chữa, tải lại và dữ liệu GitHub thực. Hồi quy VinUni đạt; dấu vân tay lịch sử giữ nguyên. Bản này chưa push hoặc deploy.

---

# CURRENT CHECKPOINT — Làm đề AI20K trong Lab · 02/12/2026

- Tích hợp `#ai20k` trên nền pilot VinUni `3f19a4f`. Từ Luyện thi → Bài kiểm tra luyện tập chọn “Làm 18 đề AI20K trong Lab”. Trình duyệt tải bản nguồn cố định `85b785b43800d32e0b04e257ea95eef5e330142b` từ GitHub tác giả, tách JSON, kiểm tra dữ liệu và hiển thị bằng giao diện Lab.
- Đủ 6 đề tổng hợp, 12 đề chuyên đề, 720 câu trong bản nguồn: 579 trắc nghiệm, 67 điền số, 29 điền kết quả, 31 tự luận và 14 viết mã. Giữ điểm từng câu, thời lượng và rubric gốc. Hai loại bài mở chờ người học tự chấm. Mã viết được lưu như văn bản.
- Lịch sử AI20K lưu riêng theo ứng dụng, phiên bản nguồn và tài khoản trên trình duyệt. Ngân hàng 800 câu, điểm VinUni, Career và lịch sử cũ giữ nguyên. Repo Lab chứa trình đọc nguồn và kiểm thử, không kèm bản sao ngân hàng AI20K.
- Kiểm tra: Node 116/116 khi chạy kèm snapshot nguồn ở ngoài repo, release 11/11, actionlint qua; Chromium xác nhận cả 5 kiểu câu, hết giờ, phục hồi và tự chấm ở 390/1440 px. Chromium tải trực tiếp GitHub, thấy đủ danh mục và mở ĐGNL-01 đủ 60 câu. Hồi quy pilot VinUni qua; companion AI20K qua khi chạy lại riêng sau một lần lỗi chờ giao diện trong luồng chạy song song.
- Bản này ở checkout cục bộ. Bước tiếp theo nếu cần chia sẻ là push nhánh hiện tại và kiểm tra workflow trước khi đưa lên bản public.

---

# CURRENT CHECKPOINT — VinUni Advanced Exam Center · 02/12/2026

- Nền mã nguồn lấy trực tiếp từ `origin/ai20k-practice-roadmap`, commit `17199ad9796a59f637cace8441cec0ba1743b2dc`. Giữ nguyên đồng hành AI20K trong Luyện thi và checkout `.github-update` đang có ghi chú riêng.
- Phạm vi hoàn thành: audit nguồn và pilot 140% gồm 30 câu tự soạn, 27 trắc nghiệm + 3 tự luận. ID đã hoàn thành: VAP-A01–A06, VAP-B01–B08, VAP-C01–C09, VAP-D01–D04, VAP-A-E01, VAP-B-E01, VAP-C-E01. Thời lượng pilot 45 phút. Blueprint tổng hợp 60 câu/90 phút và kế hoạch 540 câu nằm trong `site/data/vinuni-plan-v1.json`; 11 đề đầy đủ đang chờ biên soạn.
- ĐGNL-01 thực tế có 60 câu, A/B/C/D là 14/18/20/8; nguồn dùng 54 trắc nghiệm, 4 tự luận, 2 viết mã. Blueprint nội bộ chọn 54 trắc nghiệm và 6 tự luận ngắn. AI20K là nguồn mentor; repo không thấy giấy phép, nên chỉ tham chiếu cấu trúc và tự biên soạn. VinUni công bố các nhóm kỹ năng chung. Chưa có email hay đề cương chi tiết tháng 2/2027.
- Luồng `#vinuni`: đảo phương án theo ID, khôi phục khi tải lại, tự nộp khi hết giờ, chấm khách 90/10, rubric tự đánh giá, lời giải và bài vận dụng sau nộp. Tiến độ riêng `vinuniV1`, báo lỗi lặp, thống kê thời gian/chủ đề và tạo lượt ôn từ tối đa sáu điểm yếu. Dùng chung Content Pack, bộ kiểm đáp án và hàm tính thang điểm. Điểm thử không cấp minh chứng Career và không thay thế bộ máy chấm phía Rust.
- PASS: `npm run test:all` 113/113, `python tests/vinuni_knowledge.py` 18/18, `tests/vinuni_browser.py` ở 390/1440 px và `tests/ai20k_source_browser.py` ở 360/390/1440 px. Dấu vân tay lịch sử khớp. Các file ngân hàng gốc A–D, revisions và nội dung official không đổi. Xem `QUALITY_REPORT.md` cho kết quả regression và giới hạn.
- Bước tiếp theo: chạy pilot với người học và kiểm tra các phương án nhiễu, thời lượng theo module và bài vận dụng chưa xem trước; dùng kết quả để mở batch 20–30 ID đầu của Advanced 02A. Chỉ số 140% hiện là mục tiêu thiết kế, chưa hiệu chuẩn. Chưa triển khai bản này.

---

# CURRENT CHECKPOINT — AI20K Practice Test companion · 01/12/2026

- Trong Luyện thi AI → Bài kiểm tra luyện tập: mở AI20K gốc ở tab mới, xem lộ trình ôn đến 14/02/2027 (mốc giả định) và 12 câu do Lab tự soạn (8 nền, 4 nâng cao) có lời giải mở theo yêu cầu. Không nhúng trang, không sao chép đề, không thu tên hoặc đồng bộ điểm từ AI20K. Ngân hàng, chấm điểm và lịch sử của Lab giữ nguyên.
- Đối chiếu trang gốc và repo công khai https://github.com/hieubui2409/ai20k-exam-prep tại commit 85b785b43800d32e0b04e257ea95eef5e330142b. Phân tích dữ liệu tĩnh: 18 đề, 720 bản ghi, 100 điểm mỗi đề, không trùng ID hoặc nguyên văn câu hỏi sau chuẩn hóa khoảng trắng; 579 trắc nghiệm, 67 điền số, 29 đọc kết quả, 31 tự luận và 14 viết mã. 720/720 có lời giải ngắn và chi tiết; các bài mở có tiêu chí chấm và đáp án mẫu. Kiểm chứng độc lập 30 đáp án mẫu (18 câu đầu và 12 câu số/kết quả mã), không phải rà 720 đáp án. Repo không có file giấy phép ở revision đã xem.
- Lộ trình 6 ngày × 3 tiếng, thêm một ngày ôn nhẹ; dùng AI20K để đo nền và luyện giờ, tăng độ khó bằng bài nhiều bước và lấy 90/100 trên đề mới làm mốc luyện, không suy đoán cấu trúc đề thật. Chế độ Luyện kiến thức hiện phản hồi sớm; Luyện đề xem chữa sau khi nộp, đúng như hướng dẫn của nguồn.
- Kiểm tra: npm run test:all, python tests/release.py, tests/ai20k_source_browser.py (Chromium 360/390/1440; đích ngoài được giả lập để CI không phụ thuộc mạng), và dấu vân tay dữ liệu lịch sử. Không thay đổi hay xác nhận runtime Rust trong phạm vi này.
- Bước tiếp theo cho việc học: làm một đề tổng hợp chưa xem và ghi điểm A–D cùng ba câu mất nhiều thời gian nhất để cá nhân hóa tuần tiếp theo.

---

# CURRENT CHECKPOINT — Guided learning demo · 30/11/2026

- Luồng học mới `#guided`: 5 chặng, 10 câu, 4 phương án với phản hồi riêng và thử đổi ngưỡng ngay trong bài. Tách đúng ngay lần đầu với đúng sau khi sửa. Có HTML độc lập dùng cùng nội dung và trình chấm.
- Tiến độ lưu dưới `guidedV1`, không đổi lịch sử thi, ngân hàng, luật xét cấp hay các migration. Bản sao cũ vẫn nhập được.
- Chromium: đủ 6 lần qua toàn luồng, app và HTML tắt mạng ở 360, 390, 1440 px. Node 105/105 và release 11/11; dấu vân tay lịch sử trùng. Không suy diễn đã kiểm trên iPhone, hiệu quả học, hay runtime Rust/PostgreSQL.
- Hướng dẫn, dự đoán lỗi và lệnh kiểm: `docs/guided-demo.md`. Việc kế: cho người mới học trọn chặng theo cùng tiêu chuẩn đọc một lần hiểu, rồi mở rộng sang cụm bài tiếp theo.

---

# CURRENT CHECKPOINT — Progress, Career evidence and Knowledge pilot · 30/11/2026

- Hai trang tiến độ và lộ trình dùng chung thống kê luyện tập; giữ nguyên điểm, ngân hàng và lịch sử. Phân biệt điểm thi thử đang chờ chấm với điểm xét cấp.
- Thêm bộ tính điều kiện xét cấp nguồn tin cậy ở Rust; 3 ca mới chưa chạy. Không gắn HTTP, không cấp chứng nhận, không có luồng biến dữ liệu khách hoặc điểm pilot thành minh chứng chính thức.
- Thêm 4 gợi ý theo lỗi ở 3 câu Rev5; không thay nội dung, đáp án hay lịch sử. Đã kiểm thử trình duyệt: nộp phương án đảo thứ tự, mở lại, câu bỏ trống không có gợi ý và link đến câu tương tự hoạt động.
- Node 101/101, release 11/11, dấu lịch sử trùng, 12/12 nhóm kiểm tra giao diện cục bộ và bộ xem bài đạt. Rust/PostgreSQL và lab Pyodide chưa xác minh. Không đẩy GitHub hay deploy.
- Đọc `docs/progress-knowledge-checkpoint.md` để xem lỗi dự đoán, bài kiểm và giới hạn theo từng phần. Ưu tiên chạy Rust/PostgreSQL trên máy có công cụ; song song có thể biên tập cụm 50 câu cho Knowledge trước khi mở rộng bản đồ.

---

# CURRENT CHECKPOINT — P0.3 Storage + P0.4 Access (source complete for pilot; runtime pending) · 30/11/2026

- P0.3: thêm migration riêng 009, kho PostgreSQL, kiểm thử tạo trùng/lưu song song/nộp trùng/bản nháp hết hạn khi chờ khóa và phân công người chấm. Thử nghiệm qua hai pool, nhưng chưa chạy thực tế vì không có Rust/PostgreSQL.
- P0.4: thêm kiểm tra JWT ES256, các API có giới hạn dữ liệu và không lưu cache, kiểm thử body/signed token. API chưa gắn vào app. Node 96/96, release 11/11, test dấu lịch sử đạt; 72 file site/nội dung/fixture trùng byte với checkpoint trước. OpenSSL xác nhận chữ ký của mẫu hợp lệ và từ chối mẫu bị sửa; không thay cho test Rust. Shell migration qua kiểm tra cú pháp shell, SQL chưa chạy.
- Không push, deploy hoặc đổi chấm điểm, không mở Career chính thức. Xem tư duy dự đoán lỗi theo từng phần và lệnh nghiệm thu ở `docs/assessment-durable-review.md`.
- Việc kế: chạy trên máy có Rust/PostgreSQL; sau đó nối bằng chứng tiến độ đã xác minh vào Career. Giữ đề thật riêng với ngân hàng luyện công khai. Report sau mỗi phần như đã yêu cầu.

---

# CURRENT CHECKPOINT — Assessment service pilot + browser recovery · 30/11/2026

Nguồn: bản Rust Domain V1 Integration Checkpoint ngày 28/11. Bản ZIP không chứa Git remote hay SHA. Tiếp tục theo Master Plan V3, không sửa ngân hàng, đáp án hay lịch sử thi.

## Phần đã làm và bằng chứng
- Bản nền và bản sau sửa: Node 96/96; release 11/11; đối chiếu dấu lịch sử không thay đổi.
- Chromium chạy thật trên bản static. Đã sửa ô chọn đề tự luận tràn ngang. Bộ `tests/local_checkpoint_browser.py` đạt 9/9 nhóm kiểm tra tại 360, 390 và 1440 px: tự luận vừa màn hình; mở lại bài thi còn cờ đã đánh dấu và nộp được; nhập gói, luyện câu, mở lại còn kết quả, xuất đúng bytes và không nhập trùng. Bộ này không thay cho trình duyệt/API full Rust hoặc lab Python.
- P0.2a: thêm `src/assessment_service.rs` để mở đề đã ghim, lưu nháp có phiên bản, nộp một lần, xem kết quả chờ chấm và cập nhật điểm tự luận. Thêm 4 ca Rust, **chưa chạy**. Không tạo route ghi, lưu lâu dài hay xác thực JWT; luồng Revision5 vẫn chấm như cũ.
- Bộ trình duyệt đầy đủ đã đi qua giao diện, mở lại và nộp bài thi; dừng ở lab vì không tải được Pyodide 0.27.7 từ jsDelivr. Không coi lab Python chạy trên trình duyệt là PASS.
- Không đăng GitHub và không phát hành. Sau mỗi phần tiếp theo: chạy test có thể chạy, báo số PASS, phần chưa xác minh và bước kế.

## Việc kế tiếp
Chạy `cargo test --test assessment_service` và `cargo test --manifest-path domain/Cargo.toml --offline` ở môi trường có Rust. Sau khi đạt mới tích hợp lưu bền vững PostgreSQL và JWT theo `docs/assessment-service-pilot.md`. Đề chính thức cần nguồn câu hỏi riêng; đáp án của ngân hàng luyện đang công khai. Không bật chấm điểm chính thức trước khi qua kiểm thử parity, truy cập chéo và rollback.

---

# CURRENT CHECKPOINT — Rust Domain hardening + Career Path UI integration · 28/11/2026

Source tiếp tục từ `AI_Practice_Lab_Rust_Domain_V1.zip`. Không có `.git`/commit SHA trong ZIP. Master Plan: `docs/MASTER_PLAN.md`.

## Đã làm trong checkpoint này
- Harden Assessment domain: `Item.option_ids` dùng ID ổn định thay vì text hiển thị; mỗi câu thi bắt buộc đúng 4 option ID không rỗng, không trùng; đáp án phải là tập con hợp lệ; draft giới hạn tối đa 4 lựa chọn. Cập nhật workflow tests theo contract mới.
- Harden Progress/Career: thay cờ `transfer: bool` bằng `transfer_task: Option<String>`; critical mastery chỉ đạt khi có lần làm transfer đúng, official, không dùng hint và task ID nằm trong danh sách được curriculum duyệt. `Curriculum` khai báo map câu trọng yếu -> transfer task IDs. Bổ sung test sai task, task trùng question ID và task mapping không hợp lệ.
- Knowledge: loại trùng hypothesis links; kiểm thử boundary cho review schedule overflow.
- Career policy: mở rộng `domain/career-levels.json` đủ năm cấp với summary, competencies, outcomes và target scale. Core gate ghi rõ 800 câu, 18 bài học, 100 labs, 80% labs, 80/100 exam, khoảng cách 24 giờ.
- Frontend: thêm `site/career.js`, route `#career`, menu/home entry, thẻ năm cấp độ. Intern là cấp duy nhất có curriculum available; Core–Senior hiển thị planned, không giả lập nội dung hoặc thăng cấp. Trang hiển thị số liệu hồ sơ cục bộ nhưng ghi rõ đây chưa phải xét cấp chính thức.
- API: thêm `GET /api/v1/career/levels` phục vụ policy nhúng từ cùng file domain. Frontend ưu tiên API khi Rust flag bật, fallback sang bản static khi API chưa bật.
- Application adapter: thêm `src/lib.rs` và `src/domain_adapter.rs`; `build_exam()` chuyển pack Rev5 thành domain `Exam` snapshot bằng `option_ids` ổn định, kiểm tra 4 option, key, module weights, revision và order. Thêm `POST /api/v1/exams/preview` trả metadata/order, không lưu session, không chấm điểm và không trả answer key. Bổ sung 21 Rust unit/integration tests (15 workflow + 3 golden + 3 root adapter) và smoke-test HTTP source; chưa chạy được vì Cargo/DB chưa có. Preview API giới hạn 100 câu và body 128 KiB.
- Đồng bộ bản policy static `site/data/career-levels.json` byte-for-byte với nguồn Rust; thêm test và kiểm tra CI.
- Mở rộng `tests/rust-smoke.py` để kiểm tra Career API; thêm route Career vào browser suite.

## Bằng chứng đã chạy trong môi trường hiện tại
- `npm run test:all`: **96/96 PASS**.
- `python tests/bank_quality.py`: 800 records; không có cờ độ dài đáp án đúng.
- `python tests/content.py`: 800 câu, 100 labs, 200 reference cases PASS.
- `python tests/knowledge.py`: 216 code outputs, 144 numerical keys, 18 lesson snippets PASS.
- `python site/projects/projects_test.py`: **7/7 PASS**.
- `python tests/domain_policy.py`: **6/6 Career policy oracle PASS**.
- `python tests/release.py`: **11/11 nhóm PASS**.
- `python3 -m py_compile tests/rust-smoke.py`: PASS.
- `node tools/history-fingerprints.mjs | diff - fixtures/history-sha256.json -`: PASS; snapshot lịch sử không đổi.
- So sánh trực tiếp thư mục source với ZIP Rust Domain V1 đầu vào: các thư mục `content/` và `fixtures/` không thay đổi; trong `site/data/` chỉ có file policy Career mới `career-levels.json`, các file ngân hàng và snapshot cũ giữ nguyên byte.
- `node --check` toàn bộ module frontend được chạy trong release suite: PASS.

## Chưa xác minh / không được claim PASS
- Không có `cargo` hoặc `rustc` trong môi trường này; Rust domain tests mới được viết/cập nhật, **chưa compile/chưa run**.
- `/api/v1/career/levels` và `/api/v1/exams/preview` mới được thêm vào source; chưa chạy HTTP thực tế vì Rust runtime/DB chưa khởi động. Preview chỉ là adapter thử snapshot, chưa phải luồng thi có xác thực hoặc lưu bền vững.
- Chromium tồn tại tại `/usr/bin/chromium` và Playwright package có sẵn, nhưng `tests/browser.py` bị `ERR_BLOCKED_BY_ADMINISTRATOR` khi điều hướng tới localhost; Browser E2E vẫn **NOT VERIFIED**.
- Chưa có Auth/JWT adapter, durable repository cho Assessment/Progress/Career, cloud sync, server-authoritative grading hoặc chuyển luồng thi Rev5 sang Rust. Career Path hiện là trang thông tin + local counters, không cấp chứng nhận.
- Workshop, Knowledge Graph gắn nhãn trên ngân hàng thực và Misconception Engine production chưa hoàn thành.

## Next smallest actions
1. Khi có Rust toolchain: `cargo fmt --all -- --check`, `cargo test --offline --manifest-path domain/Cargo.toml`, `cargo test --workspace`, `cargo clippy --workspace --all-targets -- -D warnings`; sửa compile/test failures trước khi tích hợp runtime.
2. Hoàn thiện authenticated application adapter + persistent repository cho Assessment/Progress; không nhận owner ID/evidence từ client làm nguồn đáng tin, không expose official scoring trước JWT verification và authorization tests.
3. Nối Career Engine với verified server-side evidence, không dùng local counters để mở khóa; thêm browser test khi môi trường cho phép localhost.
4. Sau khi Assessment/Progress authoritative: nối Knowledge Graph/Misconception với 50–100 câu đã review; sau đó mới Workshop MVP.

---

# CURRENT CHECKPOINT — Rust domain v1 · 27/11/2026

Source tiếp nối AI_Practice_Lab_Local_First_Content_Contract(1).zip. **P0.1 Rust Runtime: NOT VERIFIED**, chuyển sang giai đoạn tích hợp theo yêu cầu. Source ZIP không có Git SHA.
- Assessment: breakdown, phân bổ largest remainder, chọn từ pool đã xáo, mock có trọng số, snapshot thứ tự/keys/revision, deadline, optimistic save/retry, resume, submit và rubric pending/graded. Tái sử dụng exact-set trong API cũ qua dependency path.
- Progress: sự kiện theo owner/event ID, conflict/idempotency và mastery theo phiên, revision, thời gian, hint, provenance và transfer. Repo trong RAM chỉ tồn tại trong tiến trình.
- Career: policy version 1 + năm cấp, predicate mở Core, báo số tiêu chí đạt. Chỉ caller xác thực mới được cung cấp evidence official. Không tự cấp hạng. Các cấp Core–Senior chưa có curriculum hoàn chỉnh.
- Knowledge: kiểm DAG/ref, gợi ý từ mapping distractor đã review, bài kiểm chứng khác, lịch ôn giống Rev5 cho ngày Việt Nam từ năm 2000. Chưa gắn nhãn pilot thực tế.
- Bằng chứng: 20 golden JS (10 scoring, 4 allocation, 6 review); Node 88/88; release 10/10; oracle Python 6 ca career; 29 file dữ liệu gốc trùng ZIP nguồn. Log evidence/domain-*.log. Đã phát hiện fixture dùng timestamp 1970 ngoài phạm vi timezone hiện đại, thay bằng mốc hiện đại ở hai phía nửa đêm và đối chiếu trực tiếp hàm rate() Rev5.
- 11 Rust tests trong domain (gồm exact-set cũ), lệnh CI mới và runner career-check: NOT RUN. Chưa có kết quả build/runtime, DB, HTTP hoặc kiểm thử đồng thời nhiều tiến trình. Chưa đổi nguồn ghi thi hoặc giao diện chấm điểm. Chưa đo hiệu năng, chưa có reviewer audit, lịch sử durable hoặc protected exam DTO end-to-end.
- Next: tại bước tích hợp, chạy cargo test --offline --manifest-path domain/Cargo.toml, đối chiếu cargo run --bin career-check trước khi nối adapter xác thực/lưu trữ. Contract và lệnh ở docs/domain-v1.md. Source cũ và lịch sử bên dưới.

---

# CURRENT CHECKPOINT — Local-first Content Contract (27/11/2026)

Nguồn đầu vào: AI_Practice_Lab_My_Library_Checkpoint.zip. Đã phát triển trực tiếp, không chờ Docker/DB/browser. Master Plan tại docs/MASTER_PLAN.md. Source chưa có .git.

## Đã làm
- P0.2: sửa báo lỗi nhầm B048/B205. Hai câu là output code phân biệt hoa/thường; không sửa câu, đáp án hoặc revision. Thêm optionComparison (text mặc định, case_sensitive chỉ khi có code) vào schema, browser validator và adapter catalog. 802/802 projection hợp lệ; vẫn giới hạn 200 câu/2 MiB mỗi pack cá nhân. Official pack vẫn dùng adapter, không tuyên bố universal schema mọi loại đã xong.
- P0.2 Rust: src/content.rs dùng chung JSON Schema, validation thuần không I/O, kiểm tra cấu trúc, ID, option, exact key membership, concept/source refs, text/code comparison, giới hạn 2 MiB. Thêm POST /api/v1/imports/validate (không lưu dữ liệu); Dockerfile copy schema. Thêm unicode-normalization để chuẩn NFC. UI kiểm tra Rust là tùy chọn, chỉ hiện khi flag Rust bật, có xác nhận gửi dữ liệu. Static và My Library vẫn hoạt động qua JS.
- P0.2 UI: khi mở lại câu đã làm, hiển thị lựa chọn, lời giải và ứng dụng; phân biệt trạng thái người học chọn và đáp án đúng. Chặn preview cũ ghi đè trạng thái khi đổi file lúc đang đọc/lưu. Chưa chạy E2E.
- P0.3 Learning Compiler: cập nhật SKILL.md và sample 1.1.0 đủ teaching, lesson, glossary, applications, concept/misconception/competency. Tăng version sample thay vì đè 1.0.0. Bản schema, skill và mẫu tải từ site/compiler đồng bộ với source. Chưa thử với ba nguồn thật.
- 33 fixture hợp đồng được xác định trước kỳ vọng PASS/FAIL, JS đã chạy, Rust unit tests và HTTP smoke dùng cùng fixture. Thêm kiểm thử các projection official trong Rust; chưa chạy vì thiếu Cargo.

## Bằng chứng chạy trong lượt này
- node --test tests/*.test.mjs: 68/68 PASS (evidence/local-contract-node.log).
- python tests/release.py: 10/10 PASS (evidence/local-contract-release.log).
- JSON Schema Draft202012 + mẫu 1.1.0: PASS bằng Python jsonschema.
- node tools/history-fingerprints.mjs so với fixture: trùng revision 1–5. 29 file dữ liệu, snapshot và official pack trùng bytes ZIP đầu vào.
- Kiểm tra độc lập Python: 'AI'.casefold() = 'ai'; pandas Series slice(stop=2) = ['AI','da'].

## Chưa xác minh / giới hạn
- Cargo/rustc, Docker/PostgreSQL không có trong môi trường hiện tại; Rust mới được viết và tự review tĩnh, chưa build, chưa chạy validator Rust hoặc API. Không có Cargo.lock mới. CI Rust và browser scripts đã thêm ca test nhưng chưa chạy. Không coi test JS là test Rust.
- My Library local IndexedDB, chưa sync account/cloud; không claim đóng/mở tab thực tế nếu chưa có Chromium. Chưa migrate bài thi/Weekly; chưa có Auth, Career/Knowledge Engine. Không publish production. Chưa chứng minh chất lượng biên tập 800 câu.

## Next smallest action — không chặn vì môi trường
1. P0.4: triển khai module Assessment thuần Rust và golden fixtures dùng chung với JS, từ scoring 90/10, exact-set, rounding, pending essay và rubric, không cần PostgreSQL; dùng clock/ID injected cho state machine và in-memory repository test. Đọc đúng hàm hiện tại để giữ parity. Tách test policy/logic khỏi transport. Chỉ tích hợp adapter production khi runtime và invariants được xác minh; giữ flag false, không ghi điểm hai lần.
2. Tiếp tục Progress/Career policy versioned và evidence bằng pure functions; sau đó Knowledge Graph/Misconception pilot. Auth/DB migration và UI integration có thể viết/test contract cục bộ, không chờ staging; nghiệm thu runtime là gate phát hành, không là gate viết code.
3. Khi có Cargo, chạy targeted cargo test/fmt/clippy, HTTP smoke và Browser E2E; sửa lỗi nếu phát hiện. Không cần lặp lại việc cài môi trường không khả dụng trong mỗi phiên.

---

## Lịch sử checkpoint cũ (tham khảo, không phải tiến độ hiện hành)

# CODEX_PROGRESS — revision 5, rà soát tiếng Việt cho người mới (26/11/2026)

## Trạng thái hiện hành

- Ngân hàng live đã tăng từ revision 4 lên revision 5.
- Đã đóng băng snapshot revision 4 (800 câu + 2 câu bổ sung) trước khi sửa; revision 2 và 3 giữ nguyên. Phiên cũ tiếp tục đọc đúng nội dung và đáp án theo revision đã lưu.
- Rà soát và sửa trực tiếp 42 câu/nhóm thuật ngữ có rủi ro khó hiểu hoặc thiếu định nghĩa: A010, A014, A019, A021, A066, A097, A136, A142, A160, B001, B005, B009, B014, B021, B030, B054, B057, B068, B073, B103, B111, B185, B227, C001, C006, C015, C017, C018, C020, C024, C041, C050, C059, C081, C119, C122, C143, C177, C215, D020, D052, D090. Trong đó có 22 câu dài được viết gọn hơn nhưng giữ nguyên dữ kiện và yêu cầu.
- C001 được sửa phương án D: phân biệt specificity với accuracy; bốn lựa chọn hiện đo bốn khái niệm khác nhau, không còn hai phương án gần như trùng chỉ số.
- Bổ sung định nghĩa/ ví dụ ngắn cho các từ kỹ thuật và cú pháp trong câu hỏi như `None`, `set`, `read_csv`, `CROSS JOIN`, `int`, `is`, `pop()`, `issubset()`, `next()`, `defaultdict`, `json.loads()`, `NaN`, `is_leap_year`, `accuracy`, `precision`, `recall`, `specificity`.
- Làm rõ p99, yếu tố gây nhiễu, tensor, phương sai và hai lần đo độc lập.
- B001 được viết lại ví dụ theo hướng so sánh `b = a` với `b = a.copy()`; định nghĩa tham chiếu dùng cách nói “hai tên cùng trỏ đến một danh sách”.
- UI chữa bài nay mở sẵn phần kiến thức nền và thuật ngữ; tự ẩn ý chính/ví dụ bị lặp nguyên văn với phần giải thích đáp án hoặc ví dụ thuật ngữ.

## Kiểm thử

- Full bank: 800/800, bốn phương án và bốn lý do cho mỗi câu.
- Content: 800 câu, 100 bài thực hành, 200 ca tham chiếu PASS.
- Knowledge: 216 chương trình, 144 kết quả số, 18 ví dụ bài học PASS.
- Project Python: 7/7 PASS.
- Node regression: 26/26 PASS.
- Release suite: 10/10 nhóm PASS sau khi cập nhật tài liệu và test browser script.
- Browser E2E: NOT VERIFIED trong môi trường hiện tại vì thiếu Chromium; không có screenshot hoặc xác nhận trực quan mới.

## Giới hạn cần nói rõ

- Revision 4 đã biên tập toàn bộ 800 câu; lượt revision 5 này là lượt rà soát có mục tiêu, không tuyên bố đã hiệu đính thủ công từng từ của cả 800 câu.
- Mỗi câu có giải thích thuật ngữ và ví dụ ở cấp câu hỏi, nhưng không phải mọi thuật ngữ trong danh sách đều có ví dụ riêng. Có thể tiếp tục bổ sung ví dụ riêng cho glossary ở một phase nội dung tiếp theo.
- Chưa kiểm thử giao diện thực tế bằng Chromium và chưa kiểm thử Supabase staging trong lượt này.

---

# CODEX_PROGRESS — cập nhật 26/11/2026

## Trạng thái hiện hành

- Hoàn tất yêu cầu biên tập tiếng Việt: A001–A160, B001–B240, C001–C220, D001–D180 và hai câu bổ sung C-M01/B-T01.
- 100 labs, 18 lessons, 4 essays có giải đề và thuật ngữ; essay có bài làm tham khảo.
- `teaching` thống nhất: prerequisite, concept, steps, terms, workedExample, commonMistake.
- 226 câu có khối mã riêng. Mọi câu khách quan vẫn có bốn lựa chọn; lời giải ở buổi luyện giữ đúng thứ tự lựa chọn đã đảo.
- Ngân hàng mới dùng `bankRevision: 4`. `site/bank-revisions.js` chọn revision 2/3 hoặc live; revision 1 tiếp tục áp dụng `legacy-options.json`.
- Đã chụp nguyên bản ngân hàng trước sửa vào `site/data/revisions/3/`; các snapshot 2 và 3 được xác minh bằng SHA-256.
- Không sửa điểm đã lưu; không thay ID câu, khóa đáp án, mã bài thực hành hoặc ca kiểm thử gốc.
- Nhật ký từng lô: `editorial/module_a.md`, `module_b.md`, `module_c.md`, `module_d.md`, `labs.md`, `lessons_essays.md`.

## Kiểm tra đã chạy

- Full bank: 800/800 PASS, không cảnh báo độ dài đáp án đúng.
- Content: 800 câu, 100 bài code, 200 ca tham chiếu PASS.
- Knowledge: 216 chương trình, 144 kết quả số, 18 snippet bài học PASS.
- Node: 25/25 PASS, gồm 7 kiểm tra mới về lời giải, thứ tự lựa chọn và snapshot.
- Release: 10/10 nhóm PASS.
- Browser: NOT VERIFIED; thiếu bộ thực thi Chromium, cài qua CDN bị HTTP 403. Không có screenshot hay kết quả responsive được ghi PASS.

## Bước tiếp theo khi tiếp tục phát triển

Chạy `python tests/teaching_browser.py`, `python tests/corrections_browser.py` và `python tests/browser.py` trong môi trường đã cài Chromium. Các việc về Supabase, xuất bản GitHub và staging trong handoff cũ chưa được thực hiện trong lượt biên tập nội dung này.

---

## Lịch sử trước bản tiếng Việt

# CODEX_PROGRESS

## Current phase
- Phase: P0-A, four-option bank conversion (in progress; module A complete, 19 batches complete).
- Source of truth: `AGENTS.md`, `CODEX_HANDOFF_NEXT.md`.
- Completed batches: A017–A160 and B017–B236 (364/384 objective questions without options; module A complete and eleven B batches complete).
- Remaining initial gaps: A=0, B=4, C=8, D=8, plus supplemental B-T01; 20 core items remain.
- All completed items have four unique choices, one correct integer key, four option-specific reasons, and answer positions distributed across 0/1/2/3 (each key position is balanced within every 20-item batch).

## Files changed
- `site/data/A.json`: converted all initially open numeric questions A017–A160.
- `site/data/B.json`: converted B017–B236, retaining original question-type metadata while making these objective items selectable.
- `tests/knowledge.py`: now verifies original computed answers against the keyed option after conversion.
- `site/data/revisions/2/`: original revision-2 A–D files and supplemental objective file restored from the attached ZIP, with SHA-256 manifest; verified 800 unique IDs and original module counts.
- `tests/bank_quality.py`: added targeted `--ids` / `--module` validation, UTF-8 reads, strict four-choice enforcement, and case-sensitive uniqueness for code-output strings.
- `CODEX_PROGRESS.md`, `QUALITY_REPORT.md`: tracking only.

## Tests
- PASS: `python tests/bank_quality.py --module A` PASS (160/160; no length flags).
- PASS: `python tests/content.py` (800 records; 100 exercises; 200 reference cases).
- PASS: `python tests/knowledge.py` (216 code outputs; 144 numerical keys; 18 lesson snippets).
- PASS: `node --test tests/engine.test.mjs` (17/17).
- NumPy is temporarily installed under `.codex-deps` for independent NumPy reference evaluation; remove this temporary folder after P0-A checks.
- Do not count the old full-bank result as current completion evidence: the validator now intentionally fails until all objective items are converted.

## Next action
- Continue P0-A in batches of at most 20–30 IDs. Next inspect and convert B237–B240, then C017–C024 and D017–D024, then run `python tests/bank_quality.py --ids <batch IDs>`.
- Keep P0-B (question-specific teaching on all 800 items) separate from this P0-A batch and track its own coverage.

## Blockers
- No current batch blocker. Python test dependencies are not installed globally; install `tests/requirements.txt` when running the Python suites.
- No staging credentials or configured target Git remote are present; those belong to P0-D/P1-B and are not needed for this batch.

## Trạng thái hiện tại sau lượt chạy tiếp

Đã chuyển đủ 384 câu lõi và B-T01. Bank có 800 câu lõi với bốn phương án. Đã sửa B029 để kết quả Python đứng đầu phương án và sửa khóa B227 để chọn đúng lập luận về năm nhuận. Bộ knowledge xác nhận 216 kết quả code, 144 khóa số và 18 ví dụ. Bộ release đạt 10/10 nhóm. Các số liệu tiến độ phía trên thuộc batch trước.

P0-A vẫn mở về chất lượng nội dung. Ví dụ A092 có hai phương án tương đương 2 và 2.000. Nhiều lời giải mới còn bằng tiếng Anh và vị trí khóa có mẫu lặp. Cần rà soát các lỗi này trước nghiệm thu. Tương thích phiên cũ, staging và phát hành chưa được xác minh.

## 27/11/2026 · P0.0/P0.1/P0.2/P0.3 checkpoint
Đã thêm converter và parity test cho 802 câu, fingerprint lịch sử, schema gói cá nhân, CLI, mẫu Learning Compiler, menu Personal Lab, adapter catalog/chấm luyện tập, Axum + SQLx, migration 007, Compose và CI pilot. Mã mới nằm tại src/, tools/, schemas/, infrastructure/, content/official/, site/practice-content.js và site/personal-pack.js. Cargo/DB/browser chưa xác minh; xem QUALITY_REPORT.md. Bước tiếp theo: chạy local-start và tests/rust-smoke.py trên máy có Docker, xác minh 802 bản ghi và phép chấm trước khi mở API có xác thực.

## 27/11/2026 · NEXT checkpoint P0.1 / P0.2
Source đang làm từ Pilot, không có .git, không có branch/SHA để báo. P0.1 BLOCKED: cargo/rustc/docker/psql không có trên PATH; chạy local-start với biến mật khẩu tạm đến bước 7 báo docker not found. Chưa tạo Cargo.lock hoặc bật --locked trước khi resolve thực. Sửa readiness kiểm seed và migration 008 chặn null/missing. Chuẩn bị CI fresh/upgrade, reseed/restart và browser. Chưa chạy DB/API. Giữ flag static false.
P0.2 độc lập: dùng chung schema/view câu hỏi cho renderer catalog và validator offline, kiểm refs và phương án trùng, hiển thị teaching/lesson/glossary/essay tham khảo; giữ nguyên pack Rev5. Nhập bền vững theo scope IndexedDB riêng, hỗ trợ phiên bản bất biến, xuất nguyên bytes UTF-8 thông thường, xóa có xác nhận, phân trang 10 câu, lưu kết quả mới nhất, tài nguyên compiler tải từ UI. Không migrate hay ghi vào DB exam/weekly. Kết quả tests/next-contract.test.mjs và tests/content-v3.test.mjs: 6 PASS. Phép chiếu 802 câu phát hiện B048, B205 trùng text, chưa chỉnh baseline. Xem evidence/next-*.log.
Thiếu Chromium executable khi chạy tests/library_browser.py. Không có remote để khởi chạy CI. Cần gate local-start → rust-smoke → library_browser trước Auth/sync/exam. Chưa có typed authority Rust cho import/schema đa loại hoàn chỉnh, chưa có restore cho lịch sử đã chấm, chưa benchmark. P0.3, P0.4, P1 chưa mở.
