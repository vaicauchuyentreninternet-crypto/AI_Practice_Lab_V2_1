# Chất lượng bốn chuyên đề VinUni · 02/12/2026

- Có đủ 120 ID và đề bài khác nhau sau chuẩn hóa trong A–D, mỗi đề 30 câu. Bản này bổ sung 90 câu và tái sử dụng 30 câu pilot. Cả 116 câu trắc nghiệm đều có 4 lựa chọn và giải thích từng lựa chọn. Bốn bài tự luận có rubric và bài mẫu.
- Node 121/121 khi nạp snapshot nguồn AI20K, release 11/11. Mười đáp án định lượng được tính đối chiếu độc lập trong test mới. Browser kiểm tra mở bốn đề, làm đề có đủ 30 vị trí, nộp và mở lại. Hai phần trắc nghiệm và tự luận có đúng mức 90/10 trên cả bốn đề.
- Chưa có dữ liệu người học để hiệu chuẩn độ khó hoặc xác nhận độc lập từng lời giải mới. Thang điểm nguồn AI20K và lộ trình 70 ngày vẫn giữ nguyên.

---

# Chất lượng lộ trình AI20K 95–100 · 02/12/2026

- Kiểm tra đúng 70 ngày từ 02/12/2026 đến hết 09/02/2027 và mỗi đề E01–E06/T01–T12 được xếp đúng một lần. Thời gian từng ngày bằng tổng các phần đã liệt kê.
- Node 119/119 gồm mốc thời gian Việt Nam, bộ luyện giữ đề tổng hợp chưa dùng, ưu tiên lỗi vừa đến hạn và phục hồi đúng ID. Xác nhận điểm dưới 95, lượt đã dùng sớm, quá hạn và tự luận chưa chấm được báo riêng.
- Chromium qua danh mục nguồn thật đủ 18 đề/720 câu và luồng lịch hằng ngày: mở đề, hoàn tất bộ ngắn, tải lại lịch sử và lưu đánh dấu chữa. Hồi quy VinUni qua; release 11/11 và dấu vân tay lịch sử khớp.
- Mức 95–100 là mục tiêu học. Lab theo dõi E05/E06 theo điểm bài làm và rubric tự chấm. Chưa đo mức cải thiện của người học hay triển khai phiên bản này lên GitHub Pages.

---

# Chất lượng tích hợp AI20K · 02/12/2026

- Đọc dữ liệu trực tiếp từ [repo AI20K của tác giả](https://github.com/hieubui2409/ai20k-exam-prep), ở revision cố định. Kiểm tra đủ 18 đề/720 ID và có thể đạt đúng tổng điểm gốc trên cả 18 đề khi cung cấp khóa và hoàn tất rubric. Kết quả này kiểm tra hành vi chấm và cấu trúc; chưa rà độc lập từng đáp án nguồn.
- Kiểm thử trình duyệt qua luồng mở đề, chọn đáp án, nhập số hoặc kết quả, viết tự luận/mã dưới dạng văn bản, khôi phục khi tải lại, tự nộp, xem giải thích và lưu rubric. Kiểm tra dữ liệu GitHub thực xác nhận 18 đề và 60 câu của ĐGNL-01 trong giao diện Lab.
- Nguồn cần truy cập HTTPS khi mở danh mục. Thời gian và điểm dùng cấu hình của từng đề nguồn. Dữ liệu làm bài lưu trong trình duyệt, tách khỏi hồ sơ chính và khỏi trang AI20K gốc. Bản này chưa triển khai.

---

# Chất lượng pilot VinUni Advanced · 02/12/2026

## Nguồn và phạm vi

| Nguồn | Cách sử dụng |
| --- | --- |
| [VinUni · AI thực chiến](https://vinuni.edu.vn/aithucchien/) | Xác nhận đánh giá đầu vào gồm tư duy logic, lập trình và dữ liệu cơ bản, xử lý tình huống thực tiễn ở mức nhóm. Nguồn này chưa xác nhận đề chi tiết hoặc tỷ trọng tháng 2/2027. |
| [AI20K ĐGNL-01 và chuyên đề](https://hieubui2409.github.io/ai20k-exam-prep/) | Đề mentor, mốc thiết kế 100%. Đối chiếu dữ liệu tĩnh có 6 đề tổng hợp và 12 chuyên đề. ĐGNL-01 gồm 60 câu/90 phút, A 14, B 18, C 20, D 8; 54 trắc nghiệm, 4 tự luận, 2 viết mã. |
| [Repo nguồn AI20K](https://github.com/hieubui2409/ai20k-exam-prep) | Không tìm thấy file giấy phép ở bản rà soát. Bản pilot dùng câu hỏi và tình huống soạn độc lập. |

## Bộ câu hỏi và kiểm tra

| Phạm vi | Bằng chứng |
| --- | --- |
| Pilot A | 6 trắc nghiệm và 1 tự luận. Đáp án toán trắc nghiệm được kiểm tra độc lập bằng đại số số học, NumPy hoặc sai phân hữu hạn. Bài tự luận có ba tiêu chí và bài tham khảo. |
| Pilot B | 8 trắc nghiệm và 1 tự luận. Chạy Python, NumPy, Pandas và SQLite để đối chiếu code, truy vấn, kích thước, biên và cardinality. Bài tự luận có ba tiêu chí và bài tham khảo. |
| Pilot C | 9 trắc nghiệm và 1 tự luận. Đối chiếu tính toán micro-F1, chi phí và IoU; rà soát lập luận ở bài chia tập, attention, retrieval, canary và overfitting. Bài tự luận có ba tiêu chí và bài tham khảo. |
| Pilot D | 4 trắc nghiệm. Rà soát suy luận tập hợp, thiết kế đối chứng, ranh giới quyền và tỷ lệ bỏ lọt; tính độc lập chênh lệch tỷ lệ bỏ lọt. |
| Cấu trúc từng câu | 27/27 câu có bốn lựa chọn, đúng một ID đáp án, bốn giải thích, kiến thức nền, các bước giải, thuật ngữ, ví dụ, lỗi thường gặp, ứng dụng có điều kiện và bài vận dụng. Kiểm tra trùng nguyên văn đã chuẩn hóa với 800 câu cũ và trong pilot. |
| Đánh giá từng ID | `designReviews` trong `site/data/vinuni-plan-v1.json` lưu 5 tiêu chí thiết kế theo từng câu. Phương án nhiễu không áp dụng cho tự luận. Các mục này là đánh giá biên soạn. |
| Code/contract | Node 113/113, release 11/11, Python kiểm tra kiến thức VinUni 18/18, actionlint qua. Rust domain offline 20/20, gồm fixture đối chiếu thang 90/10 dùng chung với Node. Kiểm tra rubric đang chờ, rubric 0 điểm, thứ tự phương án và phục hồi hồ sơ cũ. |
| Trình duyệt | Pilot Chromium 390/1440 px qua nộp tay/hết giờ, tải lại, lời giải, chấm tự luận, gợi ý ôn và xác nhận history cũ giữ nguyên. Companion AI20K qua luồng hồi quy ở 360/390/1440 px. Hai bộ `tests/browser.py` và `tests/corrections_browser.py` đạt, gồm bài lab Pyodide và chữa bài revision 5. |
| Dữ liệu cũ | Git diff giữ nguyên ngân hàng, revisions và nội dung official. Dấu vân tay lịch sử khớp. |

Pilot gồm 30 câu/45 phút và thang 90/10. Phương án dùng ID ổn định; giao diện chỉ hiện đáp án và rubric sau khi nộp. Bản tĩnh vẫn tải học liệu phía trình duyệt; sử dụng cho tự luyện. Điểm tự luận do người học tự đánh giá. Lượt ôn theo điểm yếu gợi ý biến thể để người học tự giải và đối chiếu.

Chưa có đánh giá độc lập của mentor thứ hai hay số liệu người học để hiệu chuẩn 140%, xác nhận độc lập trùng nghĩa, hoặc chứng minh bốn đề 140% tương đương. Chưa có đủ nội dung cho 11 đề trong kế hoạch 540 câu. Chưa xác minh hoạt động trên backend Rust/PostgreSQL hoặc xuất bản production cho bản này.

---

# Quality update · P0.3 / P0.4

96/96 Node and 11/11 release checks PASS; 72 prior frontend/content/fixture files match; history fingerprint match. Independent OpenSSL fixture validation PASS (not Rust verification). Migration-runner shell syntax PASS (not SQL verification). Rust and PostgreSQL NOT RUN. Router not mounted, no deployment.

---

# QUALITY REPORT — 30/11/2026 extension

| Check | Result |
|---|---|
| Node regression | 96/96 PASS |
| Release suite | 11/11 PASS |
| Static browser checkpoint | 9/9 observations PASS; 360, 390, 1440 px |
| Revision fingerprints and source data | Byte parity with input checkpoint PASS |
| New assessment Rust integration tests | 4 written, **NOT RUN** (Cargo unavailable) |
| Full browser lab with external runtime | BLOCKED: jsDelivr Pyodide 0.27.7 did not load; see evidence |
| Rust HTTP, PostgreSQL, JWT, production | Not verified; pilot not exposed |

Current evidence: `evidence/resume-node.log`, `evidence/resume-release.log`, `evidence/resume-browser-local.log`, and `evidence/resume-browser.log`.

---

# QUALITY REPORT — Rust Domain hardening + Career Path integration · 28/11/2026

## Scope
Tiếp tục từ Rust Domain V1. Thay đổi domain rules về option IDs/transfer evidence; thêm Career Path UI và public read-only Career policy endpoint. Không thay đổi 802 câu hỏi hoặc dữ liệu lịch sử. So sánh trực tiếp với ZIP đầu vào cho thấy `content/` và `fixtures/` không đổi; trong `site/data/` chỉ có file policy Career mới, các file ngân hàng/snapshot hiện hữu giữ nguyên byte.

## Results
| Check | Result |
|---|---:|
| `npm run test:all` | **96/96 PASS** |
| `python tests/bank_quality.py` | **800 records PASS** |
| `python tests/content.py` | **800 questions + 100 labs + 200 reference cases PASS** |
| `python tests/knowledge.py` | **216 code outputs + 144 numerical keys + 18 lesson snippets PASS** |
| `python site/projects/projects_test.py` | **7/7 PASS** |
| `python tests/domain_policy.py` | **6/6 PASS** |
| `python tests/release.py` | **11/11 PASS** |
| History fingerprint compare | **PASS** |
| Rust compile/tests | **NOT VERIFIED — cargo/rustc unavailable** |
| Rust HTTP / PostgreSQL | **NOT VERIFIED** |
| Browser E2E | **NOT VERIFIED — Chromium exists, localhost navigation blocked by ERR_BLOCKED_BY_ADMINISTRATOR** |

## Important design changes
- Added a pure Rust `build_exam()` adapter from the official versioned pack to a domain snapshot using stable option IDs; added a preview-only API contract that never returns answer keys or persists/grants official results. Đã viết 21 Rust tests (15 workflow, 3 golden, 3 adapter); Rust adapter/API remain uncompiled and unexecuted here.
- Assessment options now use stable `option_ids`; exactly four unique IDs are required for an exam item. Display text must not be used as the scoring key.
- Critical mastery requires an explicitly approved `transfer_task` ID, with successful official no-hint evidence. The previous boolean flag could not prove which transfer task was completed.
- Career Path page presents five levels and actual local activity counters. Only Intern is marked available. It explicitly states that local counters do not grant official level awards.
- `GET /api/v1/career/levels` serves the canonical Rust domain policy; static frontend policy is tested byte-identical to domain source.

## Remaining release blockers
1. Compile and run Rust tests, including the new content-to-domain exam adapter; the new domain source is not yet proven to build.
2. Implement server-side JWT verification, authorization, persistent repositories and durable exam/progress records.
3. Do not switch official exam grading from Revision5 JS until golden parity, authenticated server scoring, migrations, concurrency and rollback are tested.
4. Browser E2E on a host where localhost navigation is permitted.
5. Supabase staging, migration chain and production deployment remain unverified.

No production-ready or 9.5/10 claim is made.

---

# Bổ sung kiểm toán biên tập — revision 5 (26/11/2026)

## Kết luận

Bản ZIP đầu vào đã chứa nội dung revision 4: đủ 800 câu chính, mỗi câu có bốn lựa chọn, bốn lý do, kiến thức nền, các bước giải, thuật ngữ, ví dụ và lỗi thường gặp. Tuy nhiên, kiểm tra độc lập phát hiện một số phần còn lặp và một số thuật ngữ kỹ thuật chưa được giải nghĩa ngay trong ngữ cảnh. Vì vậy không nên coi chỉ số validator PASS là bằng chứng rằng mọi câu đều hoàn toàn dễ hiểu với người mới.

## Sửa trong revision 5

- Sửa C001: thay phương án D trùng ý với accuracy bằng specificity, giải thích rõ `990/990 = 100%`; phân biệt bốn chỉ số accuracy, precision, recall và specificity.
- Làm rõ p99 (A010), yếu tố gây nhiễu (A014), tensor (A019), phương sai và tính độc lập (A160).
- Rút gọn 22 câu hỏi dài; tổng cộng 42 câu/nhóm thuật ngữ được rà soát có mục tiêu trong revision 5.
- Viết lại phần tham chiếu, ví dụ và lỗi thường gặp ở B001; bổ sung từ điển thuật ngữ cho các cú pháp Python/Pandas/SQL thường gây vướng với người mới.
- Bổ sung định nghĩa và ví dụ cho các mục: None, set, read_csv, CSV, SQL, CROSS JOIN, int, is, pop(), issubset(), next(), defaultdict, json.loads(), NaN, is_leap_year, accuracy, precision, recall, specificity, hợp đồng dữ liệu.
- Mở sẵn phần “Kiến thức nền” và “Giải thích thuật ngữ trong bài”. Khi một đoạn ý chính hoặc ví dụ trùng nguyên văn với phần khác, UI không hiển thị lặp lại.
- Tăng bank revision lên 5 và tạo snapshot revision 4 trước khi sửa. Revision 1–4 vẫn được resolver hỗ trợ; dữ liệu điểm và đáp án lịch sử không bị viết lại.

## Kiểm tra độc lập

| Hạng mục | Kết quả |
|---|---:|
| Câu hỏi chính | 800/800 |
| Bốn lựa chọn và bốn lý do | 800/800 |
| Có teaching schema và ít nhất 3 bước giải | 802/802 kể cả câu bổ sung |
| Bài thực hành / ca tham chiếu | 100 / 200 PASS |
| Chương trình code / khóa số / bài học | 216 / 144 / 18 PASS |
| Dự án Python | 7/7 PASS |
| Node regression | 26/26 PASS |
| Release suite | 10/10 PASS |
| Browser E2E | NOT VERIFIED — thiếu Chromium |
| Supabase staging | NOT VERIFIED — không có môi trường staging trong gói |

Lưu ý: kiểm tra cấu trúc và tính toán không thay thế đánh giá sư phạm của chuyên gia. Validator xác nhận đủ bốn lựa chọn và không có lựa chọn trùng hệt, nhưng chưa có lượt đánh giá thủ công toàn bộ 2.400 phương án nhiễu về độ hợp lý và độ khó loại trừ. Revision 4 đã biên tập toàn bộ ngân hàng; revision 5 là lượt rà soát có mục tiêu dựa trên các lỗi tìm được, không khẳng định đã đọc hiệu đính thủ công từng từ của cả 800 câu. Mỗi câu có ví dụ áp dụng ở cấp câu hỏi, nhưng không phải mọi mục thuật ngữ đều có ví dụ riêng.

---

# Báo cáo chất lượng — revision 4 (lịch sử, đã được revision 5 bổ sung)

## Phạm vi đã thực hiện

Biên tập lại 800 câu chính và 2 câu bổ sung; bổ sung giải đề, thuật ngữ, ví dụ và lỗi thường gặp cho 100 bài lập trình, 18 bài đọc và 4 bài tự luận. Lời giải ở đề trắc nghiệm gắn với câu cụ thể và có phân tích cả bốn lựa chọn. Mã Python của 226 câu được trình bày thành khối riêng.

Các sửa chữa nội dung cụ thể gồm A097 (sửa một giá trị nhưng giữ đủ 8 quan sát), B039 (enumerate và hai lần lấy chỉ số), B191 (idxmax trả nhãn), C059 (ô thiếu thu nhập và cột chỉ báo), A092/B064 (loại phương án tương đương đáp án đúng), D018–D024 (thay lời giải tiếng Anh và sửa mô tả lỗi tính toán). Ba câu D100/D104/D108 cũng được tách rõ các phương án từng chồng lấn về hành động. D037–D180 có thêm lượt rà soát độc lập để viết lại 432 lời giải phương án sai theo đúng tình huống.

## Kết quả có bằng chứng trong lượt này

| Kiểm tra | Kết quả |
| --- | --- |
| `python tests/bank_quality.py` | PASS: 800/800, không cờ độ dài đáp án |
| `python tests/content.py` | PASS: 800 câu, 100 bài code, 200 ca tham chiếu |
| `python tests/knowledge.py` | PASS: 216 chương trình, 144 khóa số, 18 snippet |
| `python site/projects/projects_test.py` | PASS: 7 dự án kiểm tra |
| `node --test tests/engine.test.mjs tests/cloud.test.mjs tests/teaching.test.mjs` | PASS: 25/25 |
| `python tests/release.py` | PASS: 10/10 nhóm, gồm HTTP dưới đường dẫn con và kiểm tra ZIP |
| Thực thi mã hiển thị của 216 câu theo biểu thức tham chiếu | PASS: đầu ra khớp |
| So mã, fixtures và liên kết với ZIP đầu vào | PASS: 100 labs và 18 lessons giữ nguyên phần thực thi |
| SHA-256 ngân hàng revision 2 và 3 | PASS: khớp manifest |
| Kiểm tra UI bằng Chromium | NOT VERIFIED: thiếu binary, tải qua CDN trả HTTP 403 |
| Triển khai trực tuyến, dịch vụ lớp học và Supabase | Không thực hiện trong lượt sửa nội dung |

Các bộ kiểm tra cấu trúc không tự chứng minh mọi câu đã tối ưu về sư phạm. Nội dung đã được biên tập theo từng lô và rà soát các trường hợp người dùng phản ánh; khả năng đọc trên giao diện thật còn cần kiểm tra trong môi trường có trình duyệt.

## Giữ lịch sử và tiến độ

Ngân hàng mới dùng revision 4; revision 3 được chụp trước khi biên tập, revision 2 và legacy revision 1 giữ nguyên. Phiên đang làm và bài cũ đọc đúng ngân hàng tương ứng. Không có thao tác cập nhật điểm đã xác nhận. Đường dẫn “Xem lời giải tiếng Việt mới” cho phép học lại từ bản hiện hành mà không thay dữ liệu bài cũ.

## Chạy lại phần giao diện

Cài Chromium bằng `python -m playwright install chromium`, sau đó chạy ba bộ browser trong `tests/`. Nếu dùng trình duyệt có sẵn, đặt `PLAYWRIGHT_CHROMIUM_EXECUTABLE` thành đường dẫn executable thực; bộ teaching cũng hỗ trợ `CHROMIUM_PATH`. Chưa có kết quả đo responsive, theme, keyboard hoặc hiệu năng mới được công bố.

---

## Kết quả trước đây — không dùng thay cho xác minh lượt này

# Biên bản kiểm thử · 26/11/2026
Điểm dưới đây là tự đánh giá mức sẵn sàng nghiệm thu trên 10. Các phần còn thiếu bằng chứng được giữ dưới 9,5.

| Tiêu chí | Điểm | Kết quả |
|---|---:|---|
| Tỷ trọng và tổng điểm | 9,5 | Test Node chạy 9 cấu hình, phân biệt null với 0 và kiểm tra tổng khi chấm đủ. |
| Nộp, khôi phục, chấm tự luận | 9,5 | Chrome thử đề 90 phút tại 390 px, tải lại, nộp, xác nhận rubric và kiểm tra tổng 10/100 khi bỏ trống trắc nghiệm. |
| Chấm trắc nghiệm | 9 | Test chọn nhiều phủ chọn thiếu, chọn dư, chọn đủ và bỏ chọn. Ngân hàng cũ vẫn có câu 3 lựa chọn. |
| Thử thách tuần | 8,5 | PostgreSQL WASM chạy migration 002–005 với auth thử, bắt đầu 45 phút, nộp đúng 20 câu, chờ chấm, cập nhật rubric và xác nhận hạng 100 điểm. Chưa thử OTP, quyền giảng viên và đồng bộ trên Supabase đích. |
| Tương thích lịch sử | 8 | Bài cũ đi nhánh chấm cũ. Cần chạy thử migration trên bản sao dữ liệu lớp đang hoạt động. |
| Cấu hình đề | 8 | Có số câu, mức độ, trọng số module cho mock, tổng điểm và thời gian trong cấu hình. Chưa có trình chỉnh phân bố phần trăm theo từng độ khó. |
| Motion, hai theme, truy cập | 7 | Có chuyển trang, reveal, count-up, chart và reduced motion. Chưa hoàn tất ma trận thiết bị, bàn phím, hai theme và giảm chuyển động. |
| Hiệu năng | Chưa chấm | Thiếu phép đo CPU, bộ nhớ và frame time khi chuyển trang liên tục trên thiết bị đích. |

python tests/release.py: đạt 10/10 nhóm. tests/browser.py và tests/corrections_browser.py đã gọi nhưng thiếu Chromium Headless Shell nên chưa chạy xong. Kiểm thử Chrome riêng chỉ xác nhận các luồng nêu trên.

## Cập nhật nghiệm thu ngân hàng
- 416 câu một đáp án trong A–D: 416/416 có 4 phương án phân biệt, 1 chỉ số đáp án, lời giải riêng và đạt bộ lọc độ dài từ (vượt đồng thời 6 từ và 1,8 lần trung vị của phương án nhiễu thì bị chặn). 384 câu trả lời xác định bằng cách nhập giữ cơ chế chấm riêng. Hai câu bổ sung gồm một câu nhiều đáp án và một câu đúng/sai.
- Soạn thêm 76 phương án thứ tư, sửa các nhiễu yếu trong nhóm đầu, chỉnh 12 bài logic cần cả nhận định và lập luận. Kiến thức nền và ví dụ được dùng chung theo nhóm chủ đề, lời giải ứng dụng lấy từ từng câu. Chưa có kết quả thí điểm phân tích tần suất chọn mỗi phương án nhiễu.
- Cấu hình cấp độ theo tỷ lệ: test làm tròn phân bổ, kiểm tra tổng, báo thiếu câu phù hợp. 
- Chrome trên bản thử: tuyến ngân hàng bị khóa trong thi thử, tải lại giữ bài viết, không hiện tiêu chí gợi ý, nộp đủ hai phần mới có lời giải. Nộp thiếu không dựng phần hướng dẫn.
- 30 chuyển trang và thao tác cuộn tại 390/768/1440 px với hai theme. Phát hiện và sửa bộ chọn tràn ngang trên điện thoại. Chạy lại đạt toàn bộ 6 tổ hợp. Thử nghiệm không đo CPU/RAM trên thiết bị đích.
- PostgreSQL WASM: chạy migration 002–006 trên dữ liệu thử mới và lớp đã có bài nộp. Kiểm tra 4 phương án của đề tuần, 45 phút, 90/10, giữ đề và điểm của tuần đang hoạt động. Chưa chạy trên Supabase staging thật.

## Kiểm toán độc lập gói Bank RC2 và hướng dẫn tiếp tục — 26/11/2026

Đã mở và kiểm tra `AI_Practice_Lab_Bank_RC2.zip`, đọc các file dữ liệu và mã chấm điểm, chạy lại các test cục bộ. Kết quả độc lập: `tests/release.py` 10/10; `tests/engine.test.mjs` 17/17; `site/projects/projects_test.py` 7/7; `tests/content.py`, `tests/knowledge.py` và `tests/bank_quality.py` đều PASS.

Phát hiện cấu trúc bank: 800 câu gồm 416 câu có bốn lựa chọn và 384 câu không có lựa chọn (160 câu số, 216 câu đọc code, 8 câu điền đáp án). 416 câu hiện có bốn `reasons`; 384 câu còn lại chỉ có một. `study-guide.js` vẫn cung cấp kiến thức nền theo nhóm chủ đề, chưa phải giải thích riêng đầy đủ cho từng câu. `B-T01` trong `extra-objectives.js` hiện chỉ có hai lựa chọn. Do đó, yêu cầu bốn phương án và giải thích cho người mới chưa hoàn tất.

Tương thích dữ liệu: session mới đang ghi `bankRevision: 2`; `legacy-options.json` chỉ chứa 76 câu cũ. Nếu đổi kiểu đáp án của 384 câu mà không tạo snapshot version 2 và cập nhật bộ chọn bank theo version, lịch sử cũ có thể hiển thị sai. Cần tăng revision và kiểm thử revision 1/2/3 cùng phiên đang làm.

Supabase/GitHub: migrations 001–006 có trong gói, nhưng workflow hiện chỉ kiểm thử migration 002. `CODEX_DEPLOY.md` cũ đã được thay bằng lối vào mới; phải bổ sung kiểm thử chuỗi migration đầy đủ và chạy trên Supabase staging trước production. `site/cloud-config.js` còn trống; ZIP không có Git remote hoặc URL production.

Browser E2E: đã thử chạy hai bộ Playwright trong môi trường kiểm toán; không thể xác minh do thiếu Chromium Headless Shell và trình duyệt bị chặn khi điều hướng localhost (`ERR_BLOCKED_BY_ADMINISTRATOR`). Không tính là PASS. PostgreSQL/Supabase staging không được chạy trong lượt kiểm toán này.

Hướng dẫn thực thi tiết kiệm token nằm trong `AGENTS.md` và `CODEX_HANDOFF_NEXT.md`. Không coi điểm tự đánh giá cũ là bằng chứng cho những phần chưa kiểm thử.

## Cập nhật triển khai Codex — 26/11/2026

- P0-A đang thực hiện, chưa hoàn tất: Tám batch chuyển A017–A160 và ba batch chuyển B017–B076. Module A đạt 160/160 câu bốn lựa chọn; tổng cộng 364/384 câu ban đầu đã chuyển thành câu 4 phương án, một khóa đúng, 4 lời giải theo từng phương án. Vị trí khóa đúng trong batch được cân bằng 0/1/2/3.
- `tests/bank_quality.py` hiện hỗ trợ chọn `--ids` hoặc `--module`, đọc UTF-8 và từ chối câu thiếu đúng bốn lựa chọn.
- Bằng chứng: `python tests/bank_quality.py --module A` PASS (160 câu, không có cờ độ dài); `node --test tests/engine.test.mjs` PASS (17/17).
- `python tests/content.py` PASS (800 records, 100 coding exercises, 200 reference cases) và `python tests/knowledge.py` PASS (216 code outputs, 144 numerical keys, 18 lesson snippets) sau khi cài tạm dependency vào workspace; thư mục dependency tạm đã được xóa.
- Còn 20 câu lõi thiếu lựa chọn cùng B-T01; chưa đánh giá đạt P0-A, P0-B hay mức 9,5/10. Tiến độ/bước kế tiếp nằm trong `CODEX_PROGRESS.md`.

- Đã tạo `site/data/revisions/2/` từ dữ liệu nguyên gốc trong ZIP đính kèm (A–D, 800 ID duy nhất, đúng số lượng từng module và `extra-objectives.js`), có manifest SHA-256 để chuẩn bị P0-C. Snapshot đã được kiểm tra độc lập.
- `B017–B236`: 220 câu đọc code đã chuyển; mọi batch có 4 phương án phân biệt, khóa đúng được đối chiếu với biểu thức tham chiếu.

## Trạng thái hiện tại sau lượt chạy tiếp

Đã chuyển đủ 384 câu lõi và B-T01. Bank có 800 câu lõi với bốn phương án. Đã sửa B029 để kết quả Python đứng đầu phương án và sửa khóa B227 để chọn đúng lập luận về năm nhuận. Bộ knowledge xác nhận 216 kết quả code, 144 khóa số và 18 ví dụ. Bộ release đạt 10/10 nhóm. Các số liệu tiến độ phía trên thuộc batch trước.

P0-A vẫn mở về chất lượng nội dung. Ví dụ A092 có hai phương án tương đương 2 và 2.000. Nhiều lời giải mới còn bằng tiếng Anh và vị trí khóa có mẫu lặp. Cần rà soát các lỗi này trước nghiệm thu. Tương thích phiên cũ, staging và phát hành chưa được xác minh.

## 27/11/2026 · Rust V3 checkpoint
Đầu vào ZIP Revision5 SHA-256 4d59c04a55ee99d7978441179b305fafbfbd99fc947f93f087c0b5a64b3071a4; không có Git metadata.
- PASS: bank_quality (800), content (100 lab, 200 ca), knowledge (216 kết quả code, 144 khóa số, 18 ví dụ), projects (7 tests), Node trước 26/26 và sau 28/28, release 10/10 nhóm trước/sau. Log tại evidence/.
- PASS: tái tạo dữ liệu Rev5, round-trip đủ 802 bản ghi bằng deep equality. Có fingerprint 802 câu cho mỗi revision 1–5. Fingerprint kiểm nội dung và thứ tự; chưa xác minh đầy đủ restore lịch sử mọi loại tài khoản.
- PASS: CLI đọc gói mẫu, test từ chối field dư/ID trùng/đáp án không tồn tại và exact-set. Personal Lab có chọn tệp, xem trước, học và chữa bài trong phiên. Cần E2E browser.
- BLOCKED: 3 browser suites đã thử, bộ cài Chromium thiếu executable. Rust/Cargo, PostgreSQL và Docker không có trong máy kiểm thử, truy cập registry timeout. Chưa build, chưa sinh Cargo.lock, chưa xác minh SQL/HTTP/Compose. CI và smoke script là công cụ kiểm tra cho môi trường tiếp theo, chưa có kết quả CI.
- Chưa có Supabase JWT, private library có persistence, exam backend 90/10, career, knowledge graph, pilot tagging hay load test. Chưa nghiệm thu review ngữ nghĩa toàn bank, RLS đa người dùng, migration fresh/upgrade, backup/restore, accessibility hay staging. Chưa đủ dữ liệu để chấm 9,5. Giữ legacy là nguồn ghi duy nhất.

## NEXT checkpoint · bằng chứng bổ sung
6/6 targeted Node tests đạt, bao gồm 4 kiểm thử mới cho contract/immutable version/semantic lint/projection. JSON Schema Draft 2020-12 và gói mẫu qua jsonschema. Kết quả projection: 800/802 qua kiểm tra offline cá nhân, 2 cảnh báo B048/B205. Không có thay đổi biên tập vào 802 câu. Các bài đã PASS của checkpoint trước là bằng chứng kế thừa. Browser E2E có kịch bản đóng/mở tab, tải lại kết quả, export/reimport, delete, catalog practice trên 390px và desktop nhưng launch bị chặn. Chưa xác minh thực tế IndexedDB/UI, DB migrations, quyền, CI, Rust binary, API và benchmark. Chưa nghiệm thu P0.1/P0.2 hoặc sẵn sàng production.


## Local-first Content Contract — 27/11/2026
- JavaScript regression: 68/68 PASS; release: 10/10 PASS; 802/802 projected questions valid (case-sensitive output exception explicitly requires code).
- Independent Python confirms B048/B205 answers; no editorial defect in these two case-sensitive outputs. 29 files including official pack and snapshots preserved byte-for-byte, revision hashes 1–5 unchanged.
- Schema + teaching-rich sample: valid via Draft202012Validator. 33 shared cases passed in JS; Rust cases/HTTP smoke written, NOT RUN.
- New code: Rust validation module + optional API; no private upload by default, no database writes in validation endpoint. Actual Rust compile/runtime and DB/Browser E2E remain NOT VERIFIED.
- Official content still uses projection and a separate storage pack; 200-question limit for personal imports remains; no claim of full universal data architecture or verified pedagogy. No quality score 9.5 assigned without evidence.

## Domain v1 · checkpoint
Node 88/88, release 10/10, Python oracle career 6/6. Không quy đổi thành điểm Rust. Bằng chứng riêng cho các ca mới trong evidence/domain-goldens.log và domain-career-oracle.log. 11 ca Rust đã viết và runner career-check chưa chạy. Repo trong RAM chưa kiểm chứng transaction DB hay phân quyền mạng. Chưa có kết quả đánh giá tác động học tập hoặc kiểm định nhãn trên câu thật.
