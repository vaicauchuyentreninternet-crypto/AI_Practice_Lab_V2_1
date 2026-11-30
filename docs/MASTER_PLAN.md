# AI PRACTICE LAB 3.0 — MASTER PLAN & SYSTEM SPECIFICATION

**Tài liệu định hướng sản phẩm, kiến trúc, triển khai và nghiệm thu**
Phiên bản tài liệu: 1.0 · 27/11/2026
Trạng thái: Định hướng triển khai; không phải báo cáo đã hoàn thành v3.
Baseline tham chiếu: `AI_Practice_Lab_Tieng_Viet_De_Hieu_Revision5.zip`.

## 0. Cách sử dụng tài liệu

Đặt file này trong Project Sources của ChatGPT và/hoặc `docs/MASTER_PLAN.md` của repository. Đây là tài liệu định hướng cấp sản phẩm và các quyết định kiến trúc mục tiêu, không thay thế bằng chứng trong source, test hoặc báo cáo release. Khi tiếp tục công việc, đọc `AGENTS.md`, `CODEX_PROGRESS.md`, mục liên quan của tài liệu này và các file thực sự cần sửa. Đối chiếu trạng thái repo hiện tại trước khi thực hiện; không giả định ZIP tham chiếu luôn là phiên bản mới nhất.

- Các yêu cầu bắt buộc: giữ dữ liệu và tính năng đang hoạt động; chuẩn tiếng Việt dành cho người mới; 4 lựa chọn chất lượng; thi 90/10 theo điểm; mở rộng nội dung qua dữ liệu; tạo học liệu bằng AI bên ngoài; có thư viện cộng đồng; bảo mật và kiểm chứng thực tế.
- Quyết định kiến trúc đề xuất: Rust-first backend, TypeScript frontend, Python cho tác vụ chuyên biệt; modular monolith; PostgreSQL; Content Pack phiên bản hóa. Đây là hướng triển khai mới, phải được xác nhận bằng prototype và benchmark, không phải lý do để viết lại toàn bộ hệ thống ngay lập tức.
- Các con số về quy mô nội dung, ngưỡng chuyển cấp, SLO và tải trong tài liệu là mục tiêu/cấu hình đề xuất, chưa phải năng lực đã đo được. Không tự nhận chuẩn cấp bậc nghề nghiệp hoặc đề thi chính thức của trường/doanh nghiệp.
- Các tài liệu cũ vẫn có giá trị với nghiệp vụ và migration đang tồn tại. Kế hoạch này thay thế định hướng mở rộng cũ ở nơi có xung đột; các thay đổi ảnh hưởng dữ liệu, điểm, bảo mật hoặc chi phí phải được ghi thành quyết định riêng (ADR).

### Mục lục tra cứu nhanh

| Mục | Chủ đề | Dùng khi |
|---|---|---|
| 1–2 | Sản phẩm, hiện trạng, mục tiêu | Xác định phạm vi và ưu tiên |
| 3 | Career Path và đánh giá | Xây lộ trình, bài thi, chuyển cấp |
| 4–5 | Rust, Content Engine, schema | Xây nền tảng và mở rộng nội dung |
| 6 | Chất lượng sư phạm và lời giải | Tạo, hiệu đính ngân hàng |
| 7 | Personal Lab và AI Generator Skill | Import học liệu cá nhân |
| 8 | Knowledge DNA, Misconception, Graph | Cá nhân hóa và đo năng lực |
| 9 | Community Workshop | Chia sẻ, kiểm duyệt, tải học liệu |
| 10 | UI/UX và hiệu năng | Thiết kế trải nghiệm |
| 11 | Dữ liệu, bảo mật, hạ tầng | Backend, vận hành, triển khai |
| 12 | Roadmap và migration | Thực hiện theo phase |
| 13–14 | Quality gate, Codex | Kiểm thử và bàn giao |

## 1. Tầm nhìn và định vị

**AI Practice Lab — hiểu bản chất, vận dụng kiến thức và chứng minh năng lực.**

Phát triển từ ứng dụng luyện thi AI thành nền tảng học tập có cấu trúc, hướng tới một Personal Learning OS. Người học có thể bắt đầu từ con số 0, học kiến thức nền, thực hành lập trình, làm dự án, kiểm tra lỗ hổng hiểu biết và phát triển theo lộ trình nghề nghiệp. Người dùng cũng có thể biến video, bài giảng hoặc tài liệu hợp pháp thành học liệu cá nhân và chia sẻ với cộng đồng.

### 1.1. Ba trụ cột sản phẩm

| Trụ cột | Giá trị | Phạm vi |
|---|---|---|
| Career Path (Academy) | Học theo chuẩn năng lực của ứng dụng | 5 cấp, bài học, ngân hàng, thi, lab, dự án, rubric |
| Personal Lab | Học bất kỳ nội dung nào do người dùng lựa chọn | Import/export, khóa học riêng, ôn tập, AI Skill bên ngoài |
| Community Workshop | Cộng tác và phát triển kho tri thức | Đăng học liệu, tìm kiếm, tải, cập nhật, đánh giá, kiểm duyệt |

Ba trụ cột sử dụng chung Universal Content Engine và bộ máy học/thi; không viết ba hệ thống chấm điểm hoặc ba schema riêng. Kiến thức chính thức, nội dung cá nhân và nội dung cộng đồng phải được phân loại và cấp quyền riêng. Không tự động coi nội dung import là chương trình chính thức.

### 1.2. Mục tiêu cốt lõi

1. **Học dễ hiểu:** người chưa học AI vẫn đọc được câu hỏi và hiểu lời giải; độ khó đến từ kiến thức và tư duy, không đến từ bản dịch khó hiểu.
2. **Học có chiều sâu:** giải thích vấn đề, bản chất, vì sao, cách làm, thuật ngữ, từng phương án, ví dụ, lỗi thường gặp và ứng dụng.
3. **Mở rộng bằng dữ liệu:** thêm module, lesson, question, level và nội dung đúng chuẩn mà không phải viết thêm renderer hay chấm điểm cho từng khóa học.
4. **Đánh giá năng lực:** đo mức thành thạo, lỗi tư duy, khả năng vận dụng và thực hành; không chỉ đếm câu đã làm.
5. **Chi phí hợp lý:** người dùng dùng AI bên ngoài để tạo học liệu; không bắt buộc ứng dụng duy trì dịch vụ sinh nội dung LLM. Offline khi phù hợp, tải nội dung theo nhu cầu.
6. **An toàn và quy mô:** giữ lịch sử, quyền riêng tư, khả năng phục hồi; thiết kế để tăng tài nguyên khi có nhu cầu chứ không mua hạ tầng lớn từ đầu.
7. **Cộng đồng:** học liệu được chia sẻ hợp pháp, có nguồn, phiên bản, phản hồi và quy trình cải thiện chất lượng.

### 1.3. Lợi thế cạnh tranh cần tích lũy (moat)

UI, Rust, số lượng câu hỏi, prompt tạo quiz hoặc tính năng import đều có thể bị sao chép. Lợi thế mục tiêu là dữ liệu tri thức được kiểm định, đồ thị khái niệm, bản đồ lỗi tư duy, hệ thống đánh giá khả năng chuyển giao kiến thức, các bài thực hành sát công việc và cộng đồng đóng góp có chất lượng. Các lợi thế này chỉ hình thành khi có người dùng thật và bằng chứng hiệu quả học tập. Không sử dụng khóa dữ liệu hoặc hạn chế quyền xuất dữ liệu để tạo sự phụ thuộc.

Đo giá trị bằng mức giảm lỗi lặp lại, khả năng giải câu chưa gặp, duy trì kiến thức sau một khoảng thời gian, hoàn thành lab/dự án, tỷ lệ học liệu được sử dụng và cải thiện sau phản hồi. Không lấy lượt tải, lượt làm câu hoặc số lượng học liệu làm bằng chứng duy nhất.

## 2. Baseline và những gì chưa đạt

Nguồn: ZIP Revision 5, `README.md`, `QUALITY_REPORT.md`, `LANGUAGE_EDITORIAL_AUDIT.md`, `AGENTS.md`, source trong `site/`, workflow và migrations. Các test bên dưới là kết quả được ghi nhận tại lần bàn giao Revision 5; không phải test mới chạy trong quá trình soạn tài liệu này.

| Thành phần | Hiện trạng theo source/tài liệu | Hành động |
|---|---|---|
| Ngân hàng | 800 câu chính: A=160, B=240, C=220, D=180; thêm 2 câu bổ sung | Giữ ID và mapping; hoàn thiện đánh giá sư phạm |
| Đáp án/lời giải | 800/800 có 4 lựa chọn, 4 lý do; 802 có teaching schema | Kiểm chứng nội dung, 2.400 phương án nhiễu của 800 câu chính; không chỉ validate cấu trúc |
| Biên tập | Rev4 đã biên tập toàn bộ ngân hàng; Rev5 rà soát có mục tiêu 42 câu/nhóm thuật ngữ | Chưa chứng minh đã hiệu đính từng câu và từng phương án nhiễu ở rev5 |
| Học liệu | 18 bài đọc/thẻ nhớ, 100 labs, 4 đề tự luận, 7 bộ kiểm tra dự án Python | Bổ sung học liệu và chuẩn hóa dần |
| Exam | JS engine, mặc định 100 điểm, 90% khách quan, 90 phút; phần tự luận có Pending Review | Giữ 90/10, kiểm tra lịch sử và chuyển sang API theo từng bước |
| Weekly Challenge | Migration 001–006, có timer và tự luận; workflow PostgreSQL hiện chỉ nạp 002 | Nghiệm thu đủ migration, danh tính, deadline, nộp trùng, grading và leaderboard |
| Storage | IndexedDB/local journal và cloud sync; `site/cloud-config.js` trống URL/key | Staging cần được cấu hình; bảo toàn guest data, session và lịch sử |
| UI | Vanilla JS/HTML/CSS, Liquid Motion, teaching view, glossary | Giữ nhận diện; kiểm tra hiệu năng, accessibility và browser thật |
| CI | GitHub Actions static Pages, Python/Node/Playwright | Giữ test cũ, thêm Rust/API/DB/load/security tests |
| Bằng chứng kiểm thử | Báo cáo 26/26 Node, 10/10 release, 216 code outputs, 144 đáp án số, 200 ca labs, 7/7 project checks | Chạy lại khi triển khai; không tái sử dụng PASS cũ để xác nhận code mới |
| Chưa xác minh | Browser E2E, Supabase staging, production deployment; không có benchmark Rust | Là release blockers tương ứng |

Chưa có bằng chứng trong ZIP về Rust backend, Content Pack engine, các cấp Core–Senior đầy đủ, Personal Lab import hoặc Workshop production. Không quảng cáo các hạng mục này là đã xong.

## 3. Career Path: 3 nhóm năng lực, 5 cấp học tập

Ba nhóm năng lực: Foundation (Intern), Applied Engineering (Core + Junior), Production & Architecture (Middle + Senior). `AI Engineer Core` là tên cấp chuyển tiếp của chương trình, vì AI Engineer trong ngành là tên nghề nghiệp chung chứ không mặc định thấp hơn Junior.

| ID cấp | Tên hiển thị | Năng lực chính | Minh chứng đầu ra |
|---|---|---|---|
| `intern` | AI Intern | Toán, thống kê, Python, NumPy, Pandas, SQL cơ bản, AI/LLM/RAG/Agent, logic và đạo đức | Giải thích khái niệm, xử lý dữ liệu, đọc code, thi nền tảng |
| `engineer-core` | AI Engineer Core | Python nâng cao, thuật toán, SQL, Git/Linux, HTTP/API, FastAPI, Docker, ML cơ bản, testing | Tự viết pipeline, API dự đoán có test, deploy demo |
| `junior` | Junior AI Engineer | ML lifecycle, PyTorch, CV/OCR/YOLO, NLP, LLM, RAG, agents, đánh giá, triển khai | Xây ứng dụng AI end-to-end với dataset, metrics, test và tài liệu |
| `middle` | Middle AI Engineer | MLOps, data engineering, LLMOps, monitoring, queue, distributed systems, security, cloud, cost/performance | Xử lý sự cố, tối ưu và vận hành hệ thống nhiều người dùng; kiểm thử tải, rollback |
| `senior` | Senior AI Engineer | System design, kiến trúc AI, advanced RAG, tối ưu model, distributed compute, governance, nghiên cứu và technical leadership | Thiết kế, bảo vệ trade-off, review code/kiến trúc, chứng minh SLO, chi phí và bảo mật |

Không tạo khóa học trống rồi coi là đã hoàn thành. Cấp chưa có học liệu được hiển thị là Planned hoặc Coming soon với thông tin trung thực. Việc đạt cấp trong app không thay thế kinh nghiệm làm việc, tuyển dụng hoặc chứng chỉ nghề nghiệp.

### 3.1. Quy mô nội dung mục tiêu dài hạn

| Cấp | Câu hỏi chính | Bài học | Labs | Dự án |
|---|---:|---:|---:|---:|
| Intern | 800 | 18 | 100 | 7 |
| Core | 1.500 | 60 | 150 | 10 |
| Junior | 2.200 | 100 | 200 | 15 |
| Middle | 2.500 | 120 | 250 | 15 |
| Senior | 3.000 | 150 | 200 | 20 |
| Tổng mục tiêu | 10.000 | 448 | 900 | 67 |

Đây là ngân sách quy mô tham khảo, không phải quota bắt buộc hoặc số đã có. Riêng 7 dự án Intern hiện chỉ có các bài mẫu/bộ kiểm tra cơ bản; cần đánh giá mức độ đầy đủ. Ưu tiên độ bao phủ năng lực và chất lượng hơn số lượng; không tính câu chỉ đổi số hoặc đảo phương án là câu độc lập.

### 3.2. Đề thi, thang điểm và chuyển cấp

- Bài thi lý thuyết mặc định 100 điểm = 90 điểm trắc nghiệm + 10 điểm tự luận. Tỷ lệ tính theo điểm, không áp đặt tỷ lệ số câu. Thi mô phỏng 90 phút; Weekly 45 phút; hỗ trợ cấu hình thời lượng, số câu, độ khó, trọng số module. Đây là cấu hình app, không khẳng định VinUni công bố tỷ lệ 90/10.
- Trắc nghiệm bốn lựa chọn, single choice mặc định. Multiple choice phải có bốn phương án và ghi rõ chọn nhiều; chấm exact-set (thiếu/dư không đạt), không tự đổi quy tắc cũ. Giữ các dạng nhập đáp án nếu cần cho luyện tập/lab hoặc tương thích lịch sử, không trộn mặc định vào đề trắc nghiệm chuẩn mới.
- Thi thử chỉ hiển thị lời giải sau khi nộp; chế độ luyện có thể xem phản hồi ngay. Timer dựa trên deadline server đối với kỳ thi online có xếp hạng. Autosave, resume, nộp một lần, xử lý hết giờ rõ ràng. Cần chốt và test chính sách khi mất mạng hoặc hết hạn.
- Tự luận có rubric, trọng số, mẫu bài làm, feedback và reviewer. Khi chưa chấm hiển thị `pending_review`, điểm khách quan đã xác nhận và điểm tự luận còn chờ, không coi 0 là điểm đã xác nhận. AI có thể đề xuất hoặc người học tự chấm luyện tập; không dùng điểm tự chấm làm điểm xác minh thăng cấp/xếp hạng chính thức.
- Ngưỡng đề xuất mở khóa Core: hoàn thành 100% bài học bắt buộc; cả 800 câu chính đạt Mastered theo quy tắc ôn tập; thi tổng kết đã chấm đủ đạt ít nhất 80/100; đạt 80% labs bắt buộc. Hai câu bổ sung không làm thay đổi mẫu số 800. Đặt ngưỡng trong `career-levels.json`, không hard-code.
- Mastered khởi đầu: trả lời đúng ít nhất 2 lần ở các phiên khác nhau cách nhau tối thiểu 24 giờ, có ít nhất một lần không dùng gợi ý, có kiểm tra biến thể/transfer cho nhóm kiến thức trọng yếu. Đây là policy đề xuất cần hiệu chỉnh theo dữ liệu thực. Không coi số câu đã mở là thành thạo.
- Từ Core trở lên có project gate riêng; từ Junior có bài coding, test và review; Middle/Senior có tình huống vận hành, system design và rubric đánh giá. Tách kết quả thực hành/dự án khỏi tỷ lệ 90/10 của bài thi lý thuyết. Không lên Senior chỉ bằng trắc nghiệm.
- Cho phép đọc trước khóa nâng cao; mở khóa là quyền nhận mức hoàn thành chính thức và thi chuyển cấp, không khóa quyền học. Học liệu tự import không cấp điểm thăng hạng hoặc leaderboard mặc định.
- Cấu hình cấp/đề thi có version; giữ điều kiện đã dùng để xét kết quả cũ. Không thu hồi hoặc đổi điểm lịch sử âm thầm khi cập nhật chính sách.

## 4. Kiến trúc kỹ thuật mục tiêu — Rust-first

### 4.1. Quyết định stack

| Lớp | Đề xuất | Nguyên tắc |
|---|---|---|
| Frontend | TypeScript + Vite, tái sử dụng Liquid UI hiện tại | Chuyển dần ES modules; không đổi UI/framework chỉ vì xu hướng |
| Backend | Rust + Axum + Tokio + SQLx | Modular monolith; API versioned, type-safe, stateless |
| Domain | Rust crates/modules chia theo nghiệp vụ | Thuần logic, test được; không phụ thuộc HTTP/DB không cần thiết |
| Dữ liệu | PostgreSQL/Supabase | Index, connection pooling, transaction, migrations, RLS đúng vai trò |
| Auth | Supabase Auth | JWT verify, phân quyền server-side |
| File | Supabase Storage hoặc S3-compatible/R2 | Object immutable theo hash/version, quyền riêng tư theo đối tượng |
| Offline | IndexedDB | Cache học liệu và hàng đợi đồng bộ, version-aware |
| AI/ML | Python/PyTorch khi thực sự cần; Rust native nếu phù hợp | External AI tạo học liệu là mặc định; không bắt buộc model server |
| Sandbox | Python browser worker hiện có; worker cách ly server khi có lab nâng cao | Không chạy code người dùng trong tiến trình API |
| Cache/queue | CDN, PostgreSQL job queue ban đầu; Redis/worker riêng khi đo thấy cần | Tránh microservices/Kubernetes trước khi có nhu cầu |
| Kiểm thử/vận hành | Cargo, Node, Python, Playwright, k6, GitHub Actions, telemetry | Benchmark, logs, metrics và rollback có bằng chứng |

Rust phù hợp với backend nghiệp vụ, xử lý nội dung và concurrency; không tự đảm bảo website chịu tải lớn hơn nếu database/I/O/cấu trúc truy vấn là nút thắt. Python giữ vai trò hệ sinh thái nghiên cứu, ML và lab; không chuyển PyTorch/NumPy sang Rust chỉ để đồng nhất ngôn ngữ. WASM là tùy chọn cho logic thuần ở chế độ học offline/validate nếu benchmark chứng minh có lợi. Không dùng WASM để giữ bí mật đáp án.

### 4.2. Luồng hệ thống

```text
Browser / PWA (TypeScript, Liquid UI, IndexedDB)
       | public assets/published practice packs -> CDN + Object Storage
       | authenticated HTTPS /api/v1
       v
Rust API (Axum/Tokio, modular monolith)
  Auth -> Content -> Exam -> Progress -> Knowledge -> Workshop
                     |         |           |            |
                     +---------+-----------+------------+
                               v
                      PostgreSQL + Storage
                               |
                       durable job queue
                               v
             import checks / indexing / analytics workers
             isolated Python workers only when needed
```

Một backend deployable lúc đầu. Tách module theo ranh giới nghiệp vụ, không bắt buộc mỗi module là một crate hoặc dịch vụ riêng. Queue chỉ xử lý tác vụ bất đồng bộ; giao dịch lưu bài thi/điểm có xác nhận phải đảm bảo nhất quán ngay trong DB. Mọi tác vụ có thể retry cần idempotency.

### 4.3. Repository mục tiêu (không phải danh sách file đã có)

```text
apps/web/                     # TypeScript, UI, offline adapters
crates/api/                   # HTTP, middleware, auth, routing
crates/domain/                # types, policies, invariants
crates/content/               # schema, import, version, catalog
crates/assessment/            # exam, scoring, rubric, attempts
crates/learning/              # progress, mastery, review, graph
crates/workshop/              # publication, moderation, search
crates/infra/                 # DB/storage/adapters, optional worker
workers/python/               # optional isolated ML/labs
content/official/             # versioned learning packs by level
schemas/                      # JSON Schema + examples
skills/learning-compiler/     # SKILL.md, references, templates
supabase/                     # append-only database migrations
fixtures/                     # import, exam, old data, load fixtures
infrastructure/               # Docker, local/staging configuration
site/                         # legacy app during migration
tests/                        # existing + new tests
docs/                         # ADR, roadmap, API, acceptance, progress
Cargo.toml
AGENTS.md
```

Không di chuyển/xóa `site/` trong một lần trước khi có parity. Bắt đầu prototype Rust cạnh source hiện tại. Chỉ loại bỏ phần legacy khi có kế hoạch rollback, fixture tương thích và nghiệm thu thành công. Rust workspace và module path có thể điều chỉnh theo khảo sát code thực tế.

## 5. Universal Content Engine — chuẩn nội dung mở

### 5.1. Mục tiêu

Content là dữ liệu, không phải code UI. Thêm một pack đúng schema, manifest, ID và version là đủ để catalog nhận ra, render lesson/question/lab, tạo bài luyện và theo dõi tiến độ với các loại đã hỗ trợ. Một loại bài tập hoàn toàn mới vẫn cần adapter và test tương ứng; không hứa mọi code tùy ý đều tự chạy.

Dùng JSON thuần cho import nhỏ và `.aipack` (ZIP định dạng chuẩn) cho nhiều nội dung/tài nguyên. JSON Schema là nguồn chuẩn cho validation; Rust types và TypeScript types được sinh/đối chiếu từ contract chung để hạn chế drift. Không cho AI tự thiết kế schema khác hoặc tự tạo trường chấm điểm không hỗ trợ.

### 5.2. Gói học liệu

```text
example.aipack
  manifest.json          # bắt buộc: metadata, versions, danh sách file + hashes
  modules.json           # nhóm, thứ tự, objectives
  concepts.json          # khái niệm, quan hệ, competency references
  lessons.json           # optional
  questions.json         # optional
  glossary.json          # optional
  labs.json              # optional, chỉ kiểu khai báo được hỗ trợ
  essays.json            # optional, rubric + model answer
  projects.json          # optional
  assessments.json       # optional, cấu hình luyện/thi được whitelist
  sources.json           # nguồn và quyền sử dụng
  assets/                # ảnh/dataset an toàn, không executable
```

Manifest phải khai báo các file thực sự có; ít nhất một loại học liệu hợp lệ; không yêu cầu tất cả file optional. Phiên bản 1 nên hỗ trợ JSON pack đơn file trước, rồi mới mở ZIP. Tải schema, ví dụ và validator độc lập từ Personal Lab. Chính thức chỉ import bằng pipeline được kiểm định và review.

Ví dụ manifest định hướng (không phải file schema đã triển khai):

```json
{
  "schemaVersion": 1,
  "packId": "demo-python-basics",
  "version": "1.0.0",
  "title": "Python cơ bản",
  "language": "vi",
  "careerLevel": "intern",
  "author": "Example author",
  "license": "CC-BY-4.0",
  "prerequisitePackIds": [],
  "files": ["questions.json", "sources.json"]
}
```

Trong schema chính thức bổ sung size/hash, content types, min app version, provenance và migration rules. `license` chỉ khai khi người tạo thực sự có quyền cấp phép; không mặc định gắn CC cho tài liệu bên thứ ba. Owner, moderation status, verified status và quality metrics phải do server quản lý, không tin giá trị tự khai trong pack.

### 5.3. Contract câu hỏi v1 (định hướng)

| Trường | Kiểu/ý nghĩa |
|---|---|
| `id`, `revision` | ID ổn định trong pack; revision bất biến của nội dung |
| `type` | enum: single_choice, multiple_choice, ... loại được hỗ trợ |
| `careerLevel`, `difficulty` | Cấp năng lực riêng với độ khó 1–5 |
| `moduleId`, `topicId`, `conceptIds` | Nhóm kiến thức và khái niệm được kiểm tra |
| `competencyIds`, `prerequisiteIds` | Năng lực, nền tảng cần thiết |
| `prompt`, `code`, `expectedSeconds` | Đề rõ ràng; code tách riêng nếu có; thời gian gợi ý |
| `options[]` | 4 lựa chọn gồm `id`, `text`, `explanation`, `misconceptionIds[]` |
| `correctOptionIds[]` | ID đáp án, không dùng vị trí A/B/C/D làm khóa chấm |
| `teaching` | Foundation, core idea, steps, glossary/term refs, worked example, common mistakes, applications |
| `transferTaskIds` | Bài vận dụng khác để kiểm chứng hiểu bản chất |
| `sourceRefs[]` | Tài liệu/định vị trang, đoạn, timestamp; phân biệt nguồn và kiến thức mở rộng |
| `editorial` | Phiên bản biên tập, thông tin kiểm định; quyền xác nhận do hệ thống quản lý |

Ví dụ nội dung rút gọn minh họa cách viết (schema chính thức phải cung cấp fixture đầy đủ):

```json
{
  "id": "ratio-001",
  "revision": 1,
  "type": "single_choice",
  "careerLevel": "intern",
  "difficulty": 2,
  "moduleId": "math",
  "topicId": "weighted-rate",
  "conceptIds": ["ratio", "weighted-average"],
  "competencyIds": ["quantitative-reasoning"],
  "prerequisiteIds": ["percentage"],
  "prompt": "Nhóm A có 8/10 người hoàn thành bài, nhóm B có 18/90 người hoàn thành. Tỷ lệ hoàn thành của cả hai nhóm là bao nhiêu?",
  "options": [
    {"id":"o1","text":"50%","explanation":"Lấy trung bình 80% và 20%, bỏ qua hai nhóm khác quy mô.","misconceptionIds":["unweighted-rate"]},
    {"id":"o2","text":"20%","explanation":"Chỉ tính nhóm B (18/90), chưa gộp nhóm A.","misconceptionIds":["partial-population"]},
    {"id":"o3","text":"26%","explanation":"Gộp 8+18=26 người trên tổng 10+90=100 người.","misconceptionIds":[]},
    {"id":"o4","text":"28,9%","explanation":"Lấy 26/90, thiếu 10 người của nhóm A ở mẫu số.","misconceptionIds":["wrong-denominator"]}
  ],
  "correctOptionIds": ["o3"],
  "teaching": {
    "foundation":"Tỷ lệ là phần đang xét chia cho toàn bộ số lượng tương ứng.",
    "coreIdea":"Gộp số đếm trước khi tính tỷ lệ chung nếu các nhóm không chồng lấn.",
    "steps":["Cộng số người hoàn thành: 26.","Cộng số người tham gia: 100.","Chia 26/100 rồi đổi sang phần trăm: 26%."],
    "glossary":[{"term":"Mẫu số","definition":"Tổng số lượng dùng làm cơ sở so sánh trong phép chia.","example":"100 là mẫu số của 26/100."}],
    "workedExample":"2/4 và 6/16 gộp thành 8/20 = 40%.",
    "commonMistakes":["Lấy trung bình các tỷ lệ khi quy mô nhóm khác nhau."],
    "applications":["Tính tỷ lệ chuyển đổi gộp của các cửa hàng; cần cùng định nghĩa và kỳ báo cáo."]
  },
  "transferTaskIds": [],
  "sourceRefs": []
}
```

Đây là ví dụ toán học tự chứa, chuyển thể từ A001 hiện tại. Các ID tham chiếu phải tồn tại trong registry/pack thật; các trường bắt buộc khác sẽ được chốt bằng JSON Schema và fixture ở Phase 1. Không xem JSON minh họa là hợp đồng đã hoàn thiện.

### 5.4. Import, versioning và tương thích

- Pipeline: upload/local select -> giới hạn dung lượng -> parse -> schema validate -> semantic lint -> kiểm ID/ref -> scan asset -> preview -> commit atomic -> index -> học. Import sai không ghi dở dữ liệu; thông báo lỗi rõ file, trường và mã câu.
- Dùng identity theo namespace `packId + contentId`; version pack và revision nội dung tách khỏi schemaVersion. Content bất biến sau publish. Nộp cùng hash là idempotent; cùng ID/version nhưng khác hash là conflict, không tự ghi đè.
- Lịch sử phải giữ đúng question revision, thứ tự đáp án lúc thi, câu trả lời, scoring policy, rubric, điểm và timestamp. Bài thi cũ không phụ thuộc pack hiện hành; có thể giữ snapshot tối thiểu hoặc tham chiếu immutable còn khả năng đọc.
- Chuyển dữ liệu rev5 qua adapter: `prompt` giữ nguyên; `options[]` chuỗi + `reasons[]` + `key` index chuyển sang option IDs; `level` cũ là độ khó, không phải cấp nghề; `teaching.prerequisite/concept/steps/terms/workedExample/commonMistake` map tương ứng. Không tự phát minh concept/misconception nếu chưa được biên tập; dùng trạng thái chưa gắn nhãn.
- Giữ resolver revision 1–5, 800 ID và 2 bổ sung. Lập mapping ổn định, giữ hash snapshot, roundtrip test, kiểm từng đáp án/key và điểm. Không bắt người dùng xóa cache hoặc tạo tài khoản mới để nâng cấp.
- Mở rộng theo catalog index, phân trang, lazy load theo module; không tải toàn bộ kho trong bootstrap. Tìm kiếm PostgreSQL full-text/normalized Vietnamese/trigram khi cần; đo chất lượng tìm kiếm tiếng Việt trước khi thêm vector DB.

## 6. Tiêu chuẩn học liệu và trải nghiệm giải đề

### 6.1. Nguyên tắc biên tập bắt buộc

- Viết tiếng Việt tự nhiên từ ý nghĩa chuyên môn; không dịch word-by-word. Chủ thể rõ, câu ngắn, yêu cầu chính dễ nhận ra, dữ kiện và đơn vị đủ. Thuật ngữ tiếng Anh/API giữ khi cần đối chiếu, giải nghĩa tiếng Việt lúc xuất hiện hoặc trong glossary. Trong bài thi không cung cấp định nghĩa nào vô tình tiết lộ đáp án; giải thích đầy đủ sau khi nộp.
- Độ khó phải đến từ bài toán, không từ ngôn ngữ vòng vo. Không hạ độ khó của câu chuyên sâu chỉ để đạt điểm dễ đọc.
- Single choice đúng 4 phương án, 1 đúng, 3 nhiễu hợp lý, cùng phạm vi/cấu trúc, không chồng lấn, không có dấu hiệu độ dài hoặc từ khóa bất thường. Nhiễu đại diện cho lỗi tư duy thực. Với câu tình huống cần đủ ràng buộc để có phương án tốt nhất; tránh hỏi mơ hồ về đạo đức hoặc chiến lược.
- Kiểm tra đáp án toán bằng phép tính độc lập; code bằng execution/fixtures với edge cases; AI/ML và kiến thức thay đổi theo thời gian bằng nguồn đáng tin và phiên bản; không tự bịa nguồn hoặc timestamp. Câu chưa xác minh gắn cờ, không vào kỳ thi chính thức.
- Mỗi câu phải có giải thích riêng từng option, kiến thức nền, bản chất, các bước giải (đủ để tái lập), thuật ngữ định nghĩa dễ hiểu, ví dụ minh họa, lỗi thường gặp và ứng dụng thực tế kèm điều kiện/giới hạn. Không lặp văn bản chỉ để đủ trường. Bài học cũng cần mục tiêu, ví dụ, bài tập, liên kết nền tảng và ứng dụng.
- Câu hỏi nâng cao cần có phân tích trade-off, tình huống, code review, debug, thiết kế hệ thống, thay vì kiểm tra định nghĩa đơn thuần.

### 6.2. Màn hình chữa bài

Thứ tự: Kết quả -> kiến thức nền -> bản chất vấn đề -> cách giải từng bước -> phân tích A/B/C/D -> giải thích thuật ngữ -> ví dụ khác -> ứng dụng thực tế -> lỗi thường gặp -> học lại/transfer task -> nguồn. Kiến thức nền và glossary dễ truy cập; hỗ trợ tìm thuật ngữ Việt/Anh, deep link bài học, mở đúng revision của câu. Không hiển thị lặp nguyên văn nhiều phần. Practice phản hồi ngay khi người học yêu cầu; thi chỉ mở sau nộp theo policy.

### 6.3. Quality pipeline nội dung

Draft -> schema_valid -> editorial_review -> independently_verified -> published -> revised/retired. Schema valid không đồng nghĩa nội dung đúng. Đánh giá 800 câu theo batch 20–30 ID, ghi trạng thái từng câu, reviewer và bằng chứng. Không in toàn bộ ngân hàng vào chat. Kiểm tra phân bố độ khó, độ dài option, trùng nghĩa, key position, giải thích sai, nguồn. Nếu có dữ liệu đủ lớn, phân tích tỷ lệ chọn từng option, độ khó theo nhóm năng lực, discrimination và hiệu quả lời giải; chỉ gắn cờ để reviewer xem xét, không tự sửa đáp án theo số đông.

## 7. Personal Lab và Learning Compiler — AI bên ngoài

### 7.1. Luồng người dùng

1. Người dùng chọn video/transcript/PDF/slide/bài giảng do họ có quyền sử dụng.
2. Tải `SKILL.md` cùng schema, template và ví dụ từ app. Có hướng dẫn dùng như prompt Markdown với AI khác, không bắt buộc nền tảng hỗ trợ Skills.
3. Đưa nguồn + skill cho AI bên ngoài. AI phân tích, tạo pack JSON theo đúng schema. Nếu không đọc được video, yêu cầu transcript/phụ đề; không suy đoán nội dung.
4. Import file vào My Library; xem preview, lỗi, số bài học/câu hỏi, nguồn và giấy phép; xác nhận lưu.
5. Học, luyện, thi cá nhân, ôn tập, export và cập nhật revision. Mặc định private. Có thể dùng offline nếu đã tải nội dung.
6. Nếu muốn chia sẻ, người dùng chủ động chọn Publish và trải qua quy trình Workshop.

Không yêu cầu người dùng đưa API key LLM cho app để thực hiện luồng cơ bản. App không tự thu thập, tải video trái quyền, truy cập nguồn riêng tư hoặc giả định mọi AI đọc được video. Không thu thập transcript thô nếu chỉ cần học liệu được tạo ra.

### 7.2. Bộ Skill cần xây dựng trong Phase 3

```text
learning-compiler/
  SKILL.md
  agents/openai.yaml
  references/content-schema.md
  references/pedagogy.md
  assets/pack-template.json
  assets/example-pack.json
  scripts/validate_pack.py
```

**Đây là đặc tả cho skill tương lai, chưa phải file skill có thể import.** Nội dung chính của SKILL.md cần ngắn, hướng dẫn workflow và tham chiếu schema chi tiết; không nhồi toàn bộ curriculum. Bắt buộc AI:

- Xác định mục tiêu học, trình độ, phạm vi nguồn và phần thực sự truy cập được. Chia bài theo khái niệm, không theo số câu cố định hoặc độ dài video một cách máy móc.
- Đi từ vấn đề thực tế -> kiến thức nền -> bản chất -> vì sao -> cách thực hiện -> ví dụ -> ứng dụng -> điều kiện/giới hạn -> lỗi sai -> kiểm tra khả năng vận dụng.
- Phân biệt phần có căn cứ trong nguồn, phần diễn giải và kiến thức mở rộng; nguồn tham chiếu chính xác đến trang/timestamp nếu có. Không làm giả trích dẫn, không sao chép dài nội dung không có quyền phân phối.
- Viết câu tiếng Việt tự nhiên, giữ thuật ngữ gốc khi cần, tạo 4 lựa chọn khó loại trừ, phân tích từng lựa chọn và mapping lỗi tư duy nếu có đủ căn cứ.
- Bổ sung glossary dễ hiểu, bài học theo bước, câu hỏi kiểm tra transfer, rubric/lab khi phù hợp. Kiểm tra đáp án và code độc lập; không đánh dấu verified khi chưa được kiểm chứng.
- Xuất JSON UTF-8 hợp lệ theo schema, không chèn Markdown fence vào file JSON, không sinh executable trong pack. Nếu nội dung quá dài thì chia thành pack/batch có ID liên kết và merge an toàn. Chạy validator nếu môi trường hỗ trợ; nếu không báo chưa validate.

Nghiệm thu tối thiểu: một transcript video, một PDF/slide, một tài liệu kỹ thuật được cấp quyền; import được vào cùng renderer, có nguồn, bài học, glossary, bốn lựa chọn và ứng dụng thực tế. Kiểm tra cả trường hợp AI không có quyền đọc nguồn, JSON sai, trùng ID và pack thiếu thuật ngữ. Không phụ thuộc vào một nhà cung cấp AI.

## 8. Intelligent Learning — hệ thống tạo lợi thế lâu dài

| Hệ thống | Nhiệm vụ | MVP thực tế |
|---|---|---|
| Knowledge Graph | Nối concept, prerequisite, related concept, competency, lesson, question, lab | Bảng nodes/edges PostgreSQL, 50–100 câu đã gắn nhãn; phát hiện vòng phụ thuộc |
| Misconception Engine | Mỗi phương án sai chỉ ra lỗi tư duy có thể xảy ra | Gắn ID lỗi, câu kiểm chứng khác, đề xuất bài học sửa lỗi |
| Personal Knowledge DNA | Hồ sơ mức thành thạo từng concept/competency | Rule-based từ nhiều lần trả lời, recency, hint, difficulty, transfer; hiện độ tin cậy |
| Review Engine | Lập lịch ôn tập ngắt quãng | Kế thừa logic cũ, policy version, kiểm tra quên kiến thức |
| Living Question Bank | Theo dõi chất lượng và phản hồi câu hỏi | Sự kiện làm bài tối thiểu, chỉ số tổng hợp, cờ review khi đủ mẫu |
| Real Engineering Sandbox | Chứng minh khả năng kỹ thuật | Fixture dữ liệu/log/code, hidden tests khi cần, rubric, báo cáo kết quả |

Không gán chẩn đoán năng lực chắc chắn từ một câu sai hoặc thời gian làm bài. Một lựa chọn sai tạo giả thuyết, xác nhận bằng câu khác hoặc bài tập. Mô hình dữ liệu phải hỗ trợ nhiều lỗi tư duy cho một phương án, mức tin cậy và trạng thái chưa đủ bằng chứng. Bảo vệ dữ liệu cá nhân; cho phép xuất/xóa lịch sử và cấu hình chia sẻ. Không cần ML/LLM hoặc graph database riêng trong MVP; chỉ thêm mô hình phức tạp khi dữ liệu và thử nghiệm chứng minh cải thiện.

Chỉ số đề xuất cho pilot: tỷ lệ hoàn thành học phần, tỷ lệ đúng trên câu chưa gặp, số lỗi tư duy lặp lại sau ôn, khả năng nhớ sau 7/30 ngày và tỷ lệ hoàn thành lab. So sánh có nhóm/đề tương đương và báo số mẫu; tránh coi kết quả ghi nhớ đáp án là học sâu. Mức cải thiện mục tiêu định lượng cần đặt sau khi đo baseline.

## 9. Community Workshop — thư viện học liệu chung

Lấy cảm hứng từ cơ chế Workshop cộng đồng, không sao chép giao diện/branding của nền tảng khác. Người dùng có thể publish pack hợp pháp, tìm kiếm theo chủ đề/cấp/language/tác giả, xem preview, cài vào thư viện cá nhân, tải file, theo dõi phiên bản và phản hồi.

- MVP: Auth, private draft, submit publication, moderation, published catalog, search/pagination, download/install, report, unpublish, version history. Tiếp theo mới đến rating/review, subscribe, collections, fork có quyền, author reputation.
- Trạng thái do server kiểm soát: `private`, `pending_review`, `community_published`, `verified`, `official`, `rejected`, `withdrawn`. Người dùng không tự gán verified/official. Verified cần reviewer và bằng chứng phù hợp; official cần quy trình biên tập chương trình.
- Mỗi publication có owner, nguồn, license/quyền sử dụng, revision, checksum, moderation trail. Không cho publish bài giảng có bản quyền hoặc thông tin cá nhân nếu chưa có quyền. Có report/takedown, xử lý spam, lạm dụng rating và quyền khiếu nại phù hợp. Tạm gỡ khi cần điều tra. Cảnh báo khi pack đã cài bị rút; giữ lịch sử điểm ở mức cần thiết, tuân thủ yêu cầu pháp lý/xóa dữ liệu.
- Pack import không cấp quyền thăng cấp. Kỳ thi chính thức cần kho câu hỏi/đáp án bảo vệ trên server, tách khỏi pack luyện tập công khai. Nếu dùng lại câu công khai trong đề thi, chỉ coi kết quả là đánh giá luyện tập, không bảo đảm chống gian lận.
- Workshop có chi phí storage, tải xuống, moderation và vận hành ngay cả khi không dùng LLM API. Bắt đầu bằng hạn mức và invite-only beta nếu chưa đủ khả năng kiểm duyệt. Không xây payment/marketplace trả phí ở MVP.

## 10. Trải nghiệm UI/UX và accessibility

Giữ cảm hứng từ `Van_Anh_Liquid_Portfolio_V2(2).html`: typography editorial, Liquid Ink, khoảng trắng, chuyển động mềm và có chiều sâu. Ưu tiên cảm giác tích cực, sáng sủa, hiện đại, không như dashboard quản trị cứng nhắc. Xác minh quyền sử dụng font/asset trước khi phát hành công khai.

Navigation theo nhóm: Overview; Career Path; Learning/Question Bank/Exam/Review/Knowledge Map; Personal Lab/My Library/Import/AI Generator; Workshop; Python/Data Labs/Projects; Profile/Analytics/Settings. Không hiển thị nút giả; module chưa sẵn sàng có trạng thái và mô tả rõ.

- Entrance animation: stagger heading/card, reveal, counter, chart; ưu tiên transform/opacity, không giữ nội dung ẩn khi JS lỗi. Chuyển trang nhanh không giật, không mất focus/state, giữ timer. Thi chỉ dùng chuyển động ngắn, không phân tâm.
- Dark/light, responsive desktop/tablet/mobile (ít nhất 360–390 px và desktop), keyboard, focus visible, label/ARIA đúng, tương phản, reduced-motion; không dùng hover làm cách truy cập duy nhất. Giữ tiếng Việt tự nhiên và glossary dễ tìm.
- Không raster hóa PNG mỗi frame nếu gây tải; đo CPU, memory và animation frame trên thiết bị yếu; dừng animation khi không hiển thị. Không yêu cầu WASM cho animation nếu CSS/JS đủ. Tải font/assets có chiến lược và kiểm tra license.

## 11. Dữ liệu, bảo mật, khả năng mở rộng và hosting

### 11.1. Data model tối thiểu

| Nhóm | Entities đề xuất |
|---|---|
| Content | packs, pack_versions, content_items, content_revisions, source_refs, concepts, concept_edges, misconceptions, competencies |
| Learning | user_progress, attempts, attempt_items, review_schedule, mastery_evidence, level_policy_versions, level_awards |
| Exam | assessment_versions, exam_sessions, answer_drafts, submissions, grading_reviews, score_events |
| Community | publications, publication_versions, installs, reports, moderation_events; ratings/subscriptions ở phase sau |
| Infra | jobs, idempotency_keys, audit_events, minimal aggregated analytics |

Tên bảng thực tế cần map với migrations 001–006, tránh tạo trùng nguồn dữ liệu. Dữ liệu lịch sử/snapshot immutable theo nghiệp vụ; thông tin cá nhân có chính sách retention và quyền xóa. PostgreSQL constraints và transaction bảo vệ uniqueness, deadline, scoring và ownership; không chỉ dựa vào frontend. Revision, ETag/optimistic concurrency cho cập nhật; định nghĩa conflict handling, không âm thầm last-write-wins làm mất bài thi.

### 11.2. API surface đề xuất

`/api/v1/catalog`, `/packs`, `/imports/validate`, `/imports/commit`, `/me/library`, `/me/progress`, `/exams/start`, `/exams/{id}/answers`, `/exams/{id}/submit`, `/exams/{id}/result`, `/reviews`, `/knowledge`, `/workshop/publications`, `/workshop/reports`. Chốt request/response, error codes, auth scopes, pagination, idempotency và OpenAPI trước khi frontend tích hợp. Endpoint kỳ thi không trả answer key, model answer, giải thích hoặc hidden tests trước khi policy cho phép. Chỉ public practice content được cache rộng rãi.

### 11.3. Security và quyền riêng tư

- JWT: verify chữ ký, issuer, audience, expiry; không tin client gửi `userId`, role, score, verified flag. Phân quyền qua server và RLS phù hợp. Nếu Rust truy cập DB bằng role có thể bypass RLS, phải có kiểm soát quyền tường minh và test cross-user; ưu tiên role tối thiểu, không mặc định service-role.
- Secrets chỉ ở secret manager/CI/env server; publishable key có thể công khai theo thiết kế Auth/RLS. Không commit service_role, mật khẩu DB, token, PII hoặc dữ liệu bài thi thật. Không log JWT hoặc bài tự luận thô. CORS allowlist, rate limit, request size, timeout, authorization và audit cho hành động quan trọng.
- Import là dữ liệu không tin cậy: giới hạn byte sau giải nén, số file, độ sâu JSON, số record, chiều dài trường, path traversal/zip-slip, zip bomb, symlink, MIME, checksum, duplicate, XSS. Sanitize Markdown/HTML, không render script/iframe tùy ý hoặc tự fetch URL nguồn chưa kiểm soát (SSRF). Không thực thi file trong pack. Lab code chỉ được chạy trong môi trường cách ly có CPU/RAM/time/network/filesystem quota và không có secrets.
- RLS/authorization test cho guest, 2 người dùng, owner, reviewer, admin; thử sửa điểm, đọc bài của người khác, đăng pack giả verified, upload độc hại và truy cập answer key. Có backup, restore drill, account export/delete, data retention, moderation/takedown và quy trình incident.

### 11.4. Hạ tầng và mục tiêu tải

Giữ GitHub cho source/CI; static frontend có thể ở GitHub Pages trong giai đoạn legacy hoặc chuyển Cloudflare Pages/CDN. Rust cần host container/VPS riêng (Cloud Run là một ứng viên), PostgreSQL/Auth/Storage có thể tiếp tục Supabase. Chọn nhà cung cấp và gói dựa trên ngân sách, region, chi phí băng thông, điều khoản dịch vụ, backup và load test; chưa có nhà cung cấp hay ngân sách được xác nhận. Không tự mua gói, tạo tài nguyên production có phí hoặc public repository chứa tài sản chưa được cấp quyền.

Bắt đầu với modular monolith, index/connection pool, CDN, pagination, lazy loading, cache pack immutable, queue tác vụ nặng. Đo bottleneck trước khi thêm Redis, read replicas, shard hoặc microservices. Khi tăng API instances phải giới hạn tổng số kết nối DB; backpressure và retry có jitter, không retry vô hạn.

| Chỉ tiêu đề xuất | Mục tiêu pilot |
|---|---|
| API đọc thông thường P95 | <= 200 ms |
| API ghi tiến độ P95 | <= 300 ms |
| Chấm trắc nghiệm thuần, chưa tính network | <= 100 ms |
| Tìm kiếm catalog P95 | <= 300 ms |
| LCP frontend | <= 2,5 giây trong cấu hình đo đã nêu |
| Lỗi request 5xx | < 0,1% trong tải nghiệm thu |
| Bài thi đã xác nhận lưu bị mất | 0 trong ca kiểm thử crash/retry/recovery |
| Availability mục tiêu sau production | 99,9%, cần đo theo kỳ và loại trừ có định nghĩa |

Load test theo mốc 100 -> 1.000 -> 10.000 người dùng đồng thời (mục tiêu dài hạn, không phải năng lực đã đạt). Tách concurrent sessions, active virtual users, request/giây, think time và workload mix. Đo riêng đọc pack, catalog, ghi tiến độ, bắt đầu/nộp thi đồng thời, import. Báo hạ tầng, dataset, thời lượng, cache warm/cold, P50/P95/P99, throughput, error, CPU/RAM/DB connections và chi phí. Không test tải vào production hay hạ tầng chưa được phép. 100.000–1.000.000 concurrent chỉ là định hướng capacity planning dài hạn khi có dữ liệu thực, không cam kết chịu tải.

## 12. Roadmap triển khai — theo thứ tự phụ thuộc

| Phase | Công việc chính | Deliverable và điều kiện qua phase |
|---|---|---|
| 0 — Baseline | Audit repo mới nhất, chạy test cũ, browser, staging 001–006, export dữ liệu; benchmark legacy | Bảng baseline, fixtures lịch sử, blockers, ADR Rust; không mất dữ liệu |
| 1 — Contracts + Rust prototype | Chốt schema v1, identity/versioning, OpenAPI, module boundaries; Rust prototype validator/scorer/import với 800 câu | Golden fixtures JS/Rust parity, benchmark thực; schema và example import hợp lệ; quyết định migrate có căn cứ |
| 2 — Content + Personal Lab | Catalog, pack validation/import/export, IndexedDB, renderer chung, migration rev5 | 800+2 câu giữ ID/đáp án; lịch sử đọc đúng; thêm pack hợp lệ không sửa code UI; import lỗi atomic |
| 3 — External AI Skill | SKILL.md, template, validator, thử video/PDF/tài liệu | 3 loại nguồn -> pack -> import -> học; không cần API sinh nội dung trong app |
| 4 — Assessment + Career | Rust API/Auth, thi 90/10, pending review, server grading, progress, 5 cấp, migration account | Bảo toàn điểm, timer, autosave, 2 users, anti-tamper, policy/version; cấp thiếu nội dung hiện planned |
| 5 — Intelligence pilot | 50–100 câu gắn concept/misconception/competency, review và transfer, analytics chất lượng | Kiểm tra quan hệ/độ tin cậy; thử học, đo baseline và kết quả, chưa claim hiệu quả nếu thiếu dữ liệu |
| 6 — Workshop MVP | Auth, storage, publish/review, catalog, download, report, revision | 2 người dùng: A đăng hợp lệ, reviewer duyệt, B cài và học; thử tấn công và quyền riêng tư |
| 7 — Curriculum + Engineering Labs | Hoàn thiện Intern; pilot Core rồi mở Junior/Middle/Senior theo pack | Mỗi cấp đủ competency coverage, bài học, labs/dự án/rubric và test; không sinh 10.000 câu hàng loạt trước khi quality gate hoạt động |
| 8 — Release + Scale | Performance/UI/security, full migration, CI/CD, canary, rollback, backup | Staging/production có bằng chứng; đạt release gate; đo tải và chi phí |

Các phase có thể song song nếu contract ổn định và không làm ảnh hưởng lịch sử. Không chờ đủ mọi cấp/10.000 câu mới phát hành MVP giới hạn phạm vi: MVP công khai chỉ gồm tính năng đã qua gate, các cấp chưa có nội dung không nhận người học vào chương trình chính thức. Nếu staging chưa có, tiếp tục local và ghi blocker; không tạo kết quả staging giả hoặc hạ yêu cầu nghiệm thu.

### 12.1. Phương pháp chuyển đổi không gián đoạn

1. Chụp baseline, backup, fixtures và hash snapshot rev1–5; kiểm restore trước migration.
2. Dựng Rust song song, adapter đọc dữ liệu cũ, differential tests giữa JS và Rust bằng golden fixtures. Chuẩn hóa điểm/rounding, randomization invariants, multiple-choice exact-set, rubric, review state.
3. Thêm API theo từng module, dùng feature flag ở staging. Đối chiếu đọc kết quả; shadow computation chỉ tính thử, không ghi điểm hai lần. Một nguồn ghi authoritative cho mỗi nghiệp vụ.
4. Migration DB chỉ thêm version mới, không sửa file 001–006 đã dùng; áp dụng fresh database và upgrade copy dữ liệu cũ. Test RLS/auth, guest import, cloud sync, pending review, deadline, leaderboard.
5. Chuyển traffic sau khi có parity; giữ phiên bản cũ và hướng rollback. Rollback không làm mất kết quả được ghi sau cutover; nếu cần data reconciliation, phải được thiết kế/test trước.

## 13. Tiêu chuẩn nghiệm thu bắt buộc

### 13.1. Release gate theo phạm vi đã công bố

| Tiêu chí | Bằng chứng tối thiểu |
|---|---|
| Content Engine | Thêm pack/module/cấp hợp lệ bằng dữ liệu; import/export roundtrip; sai schema bị từ chối; phiên bản cũ đọc được |
| Nội dung | 800/800 chính đủ 4 option; 802/802 teaching; rà soát sư phạm ghi từng ID; đáp án toán/code kiểm chứng độc lập; thuật ngữ và ứng dụng không placeholder |
| Exam/Grading | 90/10 chính xác qua nhiều cấu hình; exact-set; timer/reload/retry/hết giờ; pending essay không thành 0; official scoring server-side nếu có xếp hạng |
| Career | Policy versioned, mastery evidence, không thăng cấp từ pack cá nhân; không cấp danh hiệu khi thiếu điều kiện |
| Personal Lab/Skill | Ba loại nguồn thử được; file lỗi preview thông báo rõ; không ghi nửa chừng; không cần LLM API trong app |
| Knowledge/Analytics | Quan hệ hợp lệ, lỗi tư duy là giả thuyết kiểm chứng, không bịa dữ liệu; minh chứng chỉ số từ sự kiện thật |
| Workshop | Owner/reviewer/reader, quyền tải, moderation/takedown, versioning, báo cáo vi phạm; không thực thi pack |
| Data/DB | Migrations 001–006 và mới chạy fresh + upgrade; 2 users không đọc/sửa chéo; backup/restore, lịch sử revision 1–5, không mất dữ liệu |
| UI | Browser thật desktop/mobile, sáng/tối, reduced motion, keyboard, focus, không lỗi console/404 nghiêm trọng |
| Security/Performance | Threat tests, secrets scan, dependency checks; load report có workload/hạ tầng; không lỗi Critical/High |
| Deployment | CI PASS, staging smoke, production URL truy cập thật nếu phát hành, rollback và monitoring |

Chạy tối thiểu các test baseline (tùy đường dẫn repo sau migration, giữ hoặc map tương đương có bằng chứng):

```sh
python tests/bank_quality.py
python tests/content.py
python tests/knowledge.py
python site/projects/projects_test.py
node --test tests/engine.test.mjs tests/cloud.test.mjs tests/teaching.test.mjs
python tests/release.py
python tests/browser.py
python tests/corrections_browser.py
python tests/teaching_browser.py
# Khi Rust workspace đã được tạo:
cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
```

CI thêm DB test cho toàn bộ migrations, API contract, TS typecheck/build, security/import fixtures, accessibility, load smoke. Chạy full browser với Chromium có thật; không coi cài dependency là đã chạy browser. Các test tải lớn và production smoke là job riêng có môi trường được phép.

### 13.2. Cơ chế đánh giá 9,5/10

Yêu cầu người dùng: mỗi tiêu chí quan trọng đạt >= 9,5/10, tối đa 10 vòng sửa/kiểm thử hoặc dừng sớm khi đạt. Với mỗi tiêu chí, tạo checklist có trọng số tổng 100, mỗi mục chỉ được tính điểm khi có bằng chứng đạt; quy đổi về /10. Các gate bắt buộc (điểm, mất dữ liệu, phân quyền, dữ liệu không hợp lệ, an toàn sandbox, lỗi Critical/High, các chức năng công bố) phải PASS tuyệt đối, không dùng điểm trung bình bù lỗi. Nếu chưa xác minh hoặc bị blocker, ghi NOT VERIFIED/BLOCKED, không tự cho điểm 9,5. Chất lượng sư phạm/UX cần review định tính có tiêu chí và mẫu/bằng chứng rõ, không dựa hoàn toàn trên validator. Điểm cuối của phase không chứng minh toàn bộ release production đã đạt.

Sau tối đa 10 vòng nếu còn lỗi hoặc thiếu quyền/môi trường, bàn giao kết quả thực tế, điểm đạt/không đạt, lỗi và việc còn lại; không tiếp tục vòng lặp vô ích để tiêu token, không tuyên bố production ready. Chỉ chạy vòng tiếp theo khi có thay đổi cụ thể hoặc bằng chứng mới.

## 14. Quy trình giao việc Codex — tối ưu context và token

### 14.1. Tổ chức tài liệu trong repo

Giữ MASTER_PLAN làm nguồn định hướng. Khi bắt đầu phase, tách contract chi tiết thành `docs/CONTENT_SCHEMA.md`, `docs/API.md`, `docs/CAREER_LEVELS.md`, `docs/SECURITY.md`, `docs/ACCEPTANCE_TESTS.md`, `docs/adr/`, `schemas/` và `CODEX_PROGRESS.md`. Chỉ tạo tài liệu khi cần để triển khai; tránh sao chép nguyên văn master sang mọi file. `AGENTS.md` nên ngắn, trỏ đến mục liên quan. Bản kế hoạch này không ghi đè AGENTS/progress thực tế.

### 14.2. Nguyên tắc làm việc

- Đọc AGENTS + progress + mục phase hiện tại; dùng `rg`, tóm tắt JSON bằng script, chỉ mở function và record cần thiết. Không tải toàn bộ 800/10.000 câu hoặc toàn bộ tài liệu vào context mỗi lần.
- Đặt phạm vi theo một phase hoặc một module có acceptance tests; thực hiện trực tiếp. Batch nội dung 20–30 câu; lưu danh sách ID, revision và kết quả kiểm tra. Không tự viết lại phần đã PASS nếu không có lý do.
- Dùng validator/test deterministic cho việc cơ học; AI tập trung ngữ nghĩa, review, architecture và debug. Chạy test liên quan sau thay đổi; chạy suite toàn phần tại mốc tích hợp/phase. Không in toàn bộ log hoặc source; lưu log dài vào file và tóm tắt phần lỗi.
- Model/reasoning: dùng mức thấp cho edit cơ học, test, tài liệu; mức trung bình cho module/migration; tăng khi debug khó hoặc review bảo mật/kiến trúc. Chọn model sẵn có theo năng lực và giới hạn thực tế, không giả định tên hay tỷ lệ token cố định. Giữ speed chuẩn nếu mục tiêu là tiết kiệm usage.
- Không tự ý xóa, force push, reset, đổi repo, public hóa source, cài secrets hoặc mua dịch vụ. Không thay expected output để làm test xanh. Nếu thiếu quyền, tiếp tục hạng mục độc lập rồi báo phần bị chặn.
- Khi hết phiên cập nhật checkpoint: phase, commit/diff, file đã sửa, ID đã hoàn thành, test command/count/status, lỗi, blockers, next smallest action. Không cần tóm tắt lại lịch sử dài trong chat.

### 14.3. Prompt khởi động Codex (copy nguyên đoạn này)

> Đọc AGENTS.md, CODEX_PROGRESS.md và docs/MASTER_PLAN.md. Nếu file master chưa đặt đúng đường dẫn, tìm AI_PRACTICE_LAB_MASTER_PLAN_V3.md ở root. Khảo sát repo bằng lệnh ngắn và đối chiếu tiến độ, không giả định Rev5 là source mới nhất. Bắt đầu Phase 0 nếu chưa có baseline được xác minh; nếu đã có, tiếp tục phase chưa hoàn thành sớm nhất. Thực thi theo từng batch/module nhỏ, giữ dữ liệu và UI hiện có, chuẩn bị Rust-first bằng prototype thay vì rewrite. Chỉ đọc tài liệu/source liên quan, không in JSON lớn. Chạy test mục tiêu sau mỗi batch và full suite tại mốc phase. Cập nhật CODEX_PROGRESS.md, QUALITY_REPORT.md, ADR/contract nếu thay đổi. Báo file đã sửa, bằng chứng test, blockers, quyết định và hành động tiếp theo. Không claim 9,5/10 hay LIVE khi chưa qua gate. Không push production hoặc tạo tài nguyên có phí nếu chưa được phép.

### 14.4. Deliverables cuối mỗi release

- Source và tag/commit, manifest/version học liệu, schema + examples + validator, tài liệu cài đặt/deploy, migration/rollback.
- Báo cáo coverage năng lực, số nội dung thật và trạng thái editorial; danh sách các cấp tính năng chưa hoàn thiện.
- Test report có lệnh, môi trường, commit, thời điểm, counts, failures, browser evidence, DB/security/load, điểm theo tiêu chí.
- URL staging/production chỉ ghi khi thực sự truy cập được; chi phí/hạ tầng đã chọn và giới hạn; backup/restore; blockers và next action.

## 15. Các quyết định còn mở

| Quyết định | Mặc định tạm thời / việc cần xác minh |
|---|---|
| Tên cấp AI Engineer | AI Engineer Core; xác nhận lại nếu muốn đổi branding |
| Ngưỡng mastery và chuyển cấp | Dùng policy đề xuất tại mục 3.2, pilot trước khi chốt |
| Schema chi tiết | Chốt JSON Schema v1 và golden fixtures trong Phase 1 |
| Rust migration | Prototype, parity, benchmark, rồi mới chuyển từng module |
| Supabase staging | Chưa xác minh project/credentials; cấu hình an toàn khi có môi trường |
| Hosting và ngân sách | Chưa chọn gói/region, chỉ đề xuất hạ tầng theo nhu cầu |
| Ai chấm tự luận/chứng minh năng lực chính thức | Cần reviewer và quyền rõ ràng; nếu chưa có thì chỉ cấp kết quả luyện tập hoặc pending |
| Community moderation | Cần chủ quản, quy tắc bản quyền, quy trình gỡ và quy mô beta phù hợp |
| Hiệu quả học tập và tải | Chưa có số liệu người dùng thật; thiết lập baseline và đo |

**Ưu tiên trước mắt:** bảo toàn Revision 5, hoàn thành xác minh còn thiếu, chốt Content Schema và dựng prototype Rust sử dụng 800 câu thật. Sau đó triển khai Personal Lab + Learning Compiler. Đừng mở rộng hàng nghìn câu hỏi hoặc viết lại toàn bộ ứng dụng trước khi chuẩn dữ liệu và các gate hoạt động.

**Đích đến:** một nền tảng mở, dễ học, có thể thêm kiến thức không cần sửa code, có bằng chứng về tiến bộ của người học và có khả năng phát triển an toàn cùng cộng đồng. Chất lượng kiến thức và sự tin cậy là ưu tiên cao hơn số lượng tính năng, số lượng câu hỏi hoặc ngôn ngữ lập trình.
