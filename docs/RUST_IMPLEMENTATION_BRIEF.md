# CODEX — IMPLEMENT AI PRACTICE LAB V3 | RUST CORE & INTEGRATION

**Loại tài liệu:** Prompt thực thi trực tiếp trên repository, không phải báo cáo đã hoàn thành.
**Nguồn định hướng:** `AI_PRACTICE_LAB_MASTER_PLAN_V3.md` (hoặc `docs/MASTER_PLAN.md`).
**Baseline tham chiếu:** `AI_Practice_Lab_Tieng_Viet_De_Hieu_Revision5.zip` (800 câu chính + 2 bổ sung). Luôn ưu tiên phiên bản source mới nhất thực tế.

## 0. Nhiệm vụ và phạm vi

Đóng vai Senior Rust Backend Engineer, EdTech Architect, Security Engineer và QA. Hãy **thực thi, sửa source, viết test và tích hợp backend Rust vào ứng dụng đang tồn tại**, không chỉ đề xuất kiến trúc hoặc tạo demo rời. Tuân thủ Master Plan V3, mục 3–8, 11–14. Không tạo ứng dụng khác để thay thế AI Practice Lab.

Mục tiêu đợt này: hoàn thiện một lát cắt end-to-end từ nội dung chuẩn hóa → nhập học liệu → học/luyện → thi 90/10 → lưu tiến độ → nhận diện lỗ hổng kiến thức. Người dùng chạy được app với Rust API ở local/staging; vẫn giữ chế độ legacy/offline khi thích hợp. Không yêu cầu tạo 10.000 câu hỏi ngay.

| Thứ tự | Module bắt buộc | Kết quả tích hợp |
|---|---|---|
| P0.0 | Baseline & contracts | Bảo toàn source/dữ liệu, schema, API, golden fixtures |
| P0.1 | Rust Core Foundation | Axum/Tokio/SQLx, Auth, DB, API, local startup |
| P0.2 | Universal Content Engine + Personal Lab | 800+2 câu, catalog, import/export, phiên bản, renderer chung |
| P0.3 | Learning Compiler | SKILL.md + schema/template/validator, import học liệu do AI ngoài tạo |
| P0.4 | Assessment & Progress Engine + Career | Thi, chấm, lưu, resume, lịch sử, 5 cấp |
| P1.1 | Knowledge/Misconception/Mastery pilot | Graph, lỗi tư duy, ôn tập và gợi ý học thực sự |
| P1.2 | Integration & release gate | E2E, DB, security, benchmark, CI và rollback |

Workshop public, hàng nghìn câu Core–Senior, ML riêng, WASM, Redis/Kubernetes và hệ thống sandbox server nâng cao không phải mục tiêu bắt buộc đợt này. Chỉ chuẩn bị contract/ranh giới mở rộng theo Master Plan; không dựng UI giả hay đánh dấu các tính năng đó là hoàn thành. Không tự phát hành production.

## 1. P0.0 — Audit và khóa tương thích

Đọc `AGENTS.md`, mục tiến độ mới nhất trong `CODEX_PROGRESS.md`, `CODEX_HANDOFF_NEXT.md`, `QUALITY_REPORT.md` và Master Plan. Nếu nội dung cũ mâu thuẫn hướng Rust mới, ghi ADR về thay đổi kiến trúc, giữ các yêu cầu tương thích và bảo mật. Không nạp cả repo vào context. Dùng `git status`, `git log -1`, `rg --files`, script thống kê JSON và đọc file liên quan. Không ghi đè thay đổi chưa commit của người dùng.

Các điểm tích hợp đã nhận diện từ ZIP Rev5 (kiểm tra lại ở repo mới nhất):

| File/khu vực | Nghiệp vụ cần bảo toàn |
|---|---|
| `site/core.js`, `site/bank-revisions.js`, `site/extra-objectives.js` | Bank loader, ID, grading legacy, progress, revision 1–5 |
| `site/data/{A,B,C,D}.json`, `site/data/revisions/`, `legacy-options.json` | 800 câu chính, snapshots, mapping lịch sử |
| `site/exam.js`, `site/assessment.js`, `site/difficulty.js`, `site/answers.js` | Chọn đề, phân bổ độ khó, 90/10, exact-set, đáp án legacy |
| `site/corrections.js`, `site/study-guide.js`, `site/question-view.js`, `site/glossary.js` | Chữa bài, kiến thức nền, thuật ngữ và code |
| `site/cloud.js`, `site/account.js`, `site/weekly.js` | Auth, sync, Weekly Challenge, xung đột/retry |
| `site/app.js`, `site/learn.js`, `site/python.js`, `site/dataset.js`, `site/assets/` | Routing, bài học, lab và Liquid UI |
| `supabase/001_*.sql` đến `006_*.sql`, `.github/workflows/pages.yml` | Migration và CI cũ; hiện workflow tham chiếu chỉ kiểm thử 002 |

Rev5 có 160/240/220/180 câu A/B/C/D, 2 câu bổ sung `C-M01`, `B-T01`, 18 lessons, 100 labs, 4 essays. Source có `LIVE_BANK_REVISION = 5`; snapshots 2–4 và `legacy-options.json` phục vụ revision 1. `cloud-config.js` trống tại baseline. Không xem các số liệu này là kết quả mới của repo khác.

**Hành động:** Chạy suite hiện có (mục 9), export dữ liệu thử đã ẩn danh, hash snapshot, tạo fixtures lịch sử gồm revision 1–5, guest/account, bài đang thi, bài đã nộp và tự luận pending/graded; ghi cách khôi phục. Đo baseline đọc bank, tạo đề, chấm điểm với cấu hình đo rõ. Nếu thiếu DB/Chromium, ghi BLOCKED và tiếp tục phần độc lập; không bịa PASS.

Chốt JSON Schema v1 + OpenAPI v1 + identity/versioning + chính sách điểm/timer/mastery. Chốt các quy tắc mơ hồ bằng ADR trước khi chuyển logic. Không đổi scoring cũ âm thầm. Golden fixtures phải kiểm cả kết quả và bất biến, không yêu cầu RNG Rust/JS sinh thứ tự giống nhau nếu thuật toán khác; dùng input/permutation cố định để đối chiếu.

**Gate:** baseline có bằng chứng, mapping lịch sử rõ, test/fixture đủ kiểm regression, không phá vỡ source cũ. Nếu baseline có lỗi, phân loại và sửa đúng nguyên nhân hoặc ghi blocker.

## 2. P0.1 — Rust Core Foundation

Stack: Rust stable (pin toolchain phù hợp, Cargo.lock), Axum, Tokio, Serde, SQLx/PostgreSQL, tracing. Modular monolith: một deployable, chia logic thuần khỏi HTTP và DB. Tận dụng Supabase Auth/PostgreSQL; TypeScript/JS giữ vai trò frontend; Python giữ cho lab/ML thực sự cần. Không rewrite UI hoặc bắt buộc chuyển toàn bộ JS sang TypeScript trong phase này.

Cấu trúc tham chiếu (điều chỉnh theo repo, không tạo crate rỗng chỉ để đủ tên):

```text
Cargo.toml
crates/
  api/             # routes, auth, middleware, DTO, error handling
  domain/          # ids, version, policies, invariants
  content/         # schema, adapter legacy, validate/import/export/catalog
  assessment/      # selection, scoring, sessions, grading
  learning/        # progress, career, review, knowledge/misconception
  infra/           # SQLx repositories, storage, jobs nếu thực sự cần
schemas/           # JSON Schema + fixtures + OpenAPI
content/official/  # versioned canonical packs, tách private exam items
site/              # frontend cũ, adapter API và view mới
supabase/          # migrations append-only
skills/learning-compiler/
fixtures/          # parity, migration, invalid import
infrastructure/    # Docker/local environment
```

Tạo API `/api/v1`, `/healthz` (liveness), `/readyz` (kiểm dependency), request ID, typed config từ env, bounded connection pool, timeout, request limits, structured errors. Có shutdown graceful và logging không chứa token/bài tự luận/PII. Tạo `.env.example` chỉ placeholder, `.gitignore`, Dockerfile multi-stage và local startup (Docker Compose hoặc script PowerShell/shell có hướng dẫn rõ). Pin dependency cần thiết, không cài framework dư thừa. Không commit secrets.

**Auth/DB:** xác minh JWT signature/issuer/audience/expiry theo cấu hình Supabase, không tin userId/role/score client. Kiểm tra ownership trong API và DB bằng role tối thiểu; nếu role bypass RLS phải có kiểm soát tường minh/test hai người dùng. Không cung cấp chế độ auth bypass trên public host. Test local có identity fixture riêng, không bật được ở production. Migration sau 006 đánh số tiếp theo thực tế; không sửa migration đã phát hành. Chạy fresh + upgrade copy, backup/restore. Chốt 1 nguồn ghi authoritative, không ghi đồng thời JS và Rust.

**Tích hợp:** thêm frontend API client (base URL từ public config, request timeout, lỗi tiếng Việt, access token, abort, retry đúng idempotency). Chế độ `legacy`/`rust` theo feature flag cho từng nghiệp vụ; local chạy cùng origin hoặc CORS allowlist. Legacy vẫn chạy static/offline. Khi Rust mode lỗi, thông báo và giữ draft; không tự hạ cấp kỳ thi chính thức thành client grading. Không gửi answer key bí mật ra browser, kể cả qua log, pack public hoặc WASM.

**Gate:** `cargo test` và smoke API thật, DB ready, API client gọi Rust từ browser; test guest/A/B/reviewer/invalid JWT; không có endpoint chỉ trả JSON hard-code thay cho lưu DB. Đo prototype Rust với cùng fixture legacy trước khi cutover. Nếu chưa có staging vẫn thực hiện local và ghi rõ chưa xác minh cloud.

## 3. P0.2 — Universal Content Engine và Personal Lab (ưu tiên sản phẩm cao nhất)

Triển khai engine bằng Rust: đọc chuẩn nội dung, validate, lập catalog, resolve revision, import/export, cung cấp DTO cho renderer. **Chỉ thêm dữ liệu đúng contract để thêm khóa học/module/câu hỏi; không sửa renderer theo từng pack.** Loại bài tập mới ngoài enum vẫn cần adapter thực sự.

### 3.1. Contract chuẩn

Theo Master Plan mục 5: JSON Schema là nguồn chuẩn, Serde types và TS/JS adapters đối chiếu contract bằng test. JSON pack đơn file trước; `.aipack` ZIP chỉ mở khi có kiểm tra archive an toàn. Manifest có schemaVersion, packId, version, title, language, careerLevel, content types, min app version, sources/license và file/hash/size nếu ZIP. Ít nhất một loại học liệu hợp lệ; các file optional khai đúng nội dung thực có.

- Questions: ID/revision ổn định, careerLevel khác difficulty (1–5), module/topic, concept/competency/prerequisite refs, prompt/code/seconds, options gồm optionId/text/explanation/misconceptionIds, correctOptionIds, teaching, transferTaskIds, sourceRefs, editorial state.
- Teaching: kiến thức nền, bản chất, lời giải từng bước, định nghĩa thuật ngữ, ví dụ, lỗi thường gặp, ứng dụng thực tế có điều kiện/giới hạn, phân tích từng option. Không tự bịa concept, ứng dụng, nguồn hay trạng thái verified. Dữ liệu legacy thiếu trường mới cần migration/adaptation có trạng thái rõ; không gán placeholder để qua quality gate.
- Lessons, glossary, labs, essays/rubric, projects, assessments, concepts và sources có schema theo loại hỗ trợ. Không cho pack nhập quyền reviewer/official/verified, số điểm, code thực thi tùy ý hoặc quality metrics do người dùng tự khai.
- ID namespace theo `packId + contentId`, version pack tách khỏi schemaVersion/revision câu; same hash idempotent; same ID/version khác hash trả conflict. Pack đã publish immutable. History lưu snapshot/tham chiếu immutable, thứ tự option và policy lúc làm bài.

### 3.2. Migration Rev5 và giữ chất lượng học

Viết converter deterministic + golden tests: `options[i]` và `reasons[i]` → option IDs ổn định; `key` index hoặc chuỗi index multiple → correctOptionIds. Duy trì nội dung/code/nguồn, `level` cũ map difficulty (không phải careerLevel), `teaching.prerequisite/concept/steps/terms/workedExample/commonMistake` map sang schema mới. Giữ revision 1–5, ID A001…D180 + C-M01/B-T01, answer keys, snapshots và resolver; không tự sửa ngữ nghĩa trong converter. Các trường ứng dụng/refs/misconception còn thiếu đưa vào editorial queue, không biến tự động thành nội dung đã kiểm định. Roundtrip cả pack và lịch sử; kiểm đáp án toàn bộ 802 câu bằng script, không in JSON lớn vào context.

Chất lượng nội dung hiện hành vẫn cần review toàn bộ 800 câu theo batch 20–30 IDs: tiếng Việt tự nhiên cho người chưa học, đúng 4 lựa chọn (single 1 đúng + 3 nhiễu gần nhau; multiple exact-set), lời giải từng phương án, kiến thức nền, thuật ngữ, ví dụ, ứng dụng. Không gợi ý đáp án trong đề thi. Việc review ngữ nghĩa là task riêng, không chặn prototype schema nhưng là gate cho tuyên bố nội dung đã nghiệm thu. Ghi từng ID và bằng chứng; validator không thay review.

### 3.3. Import/API/UI

API tối thiểu: `GET /catalog`, `GET /packs/{id}/versions/{version}` (metadata + phân trang items hoặc endpoint riêng), `POST /imports/validate`, `POST /imports/commit`, `GET /me/library`, export/version/update theo OpenAPI. Validate không ghi vào thư viện; commit dùng hash/validation token được ràng buộc với bytes, user và hạn dùng, hoặc validate lại đầy đủ trong transaction. Không tin kết quả preview client. Có quota, ownership, lỗi theo field/record, duplicate/conflict, atomic commit, không ghi nửa chừng. Nếu upload tới storage, xử lý trạng thái staging và dọn orphan an toàn.

UI tích hợp `Personal Lab / My Library / Import`: chọn file JSON, xem preview/tóm tắt lỗi, xác nhận, học bài, làm câu, chữa đề, export và cập nhật pack. Mặc định private; pack cá nhân không tính vào career/leaderboard. Tận dụng `site/study-guide.js`, `site/question-view.js`, `site/glossary.js`, `site/exam.js` bằng adapter, không nhân bản renderer. Catalog lazy-load/pagination, IndexedDB giữ offline cache theo owner/version; khi logout không để lộ dữ liệu private cho tài khoản khác. Cache public immutable practice pack, không cache response bí mật theo public key.

Import an toàn: giới hạn byte/record/độ sâu/field length, kiểm schema + refs, escape/sanitize output, deny executable/HTML script/iframe, không tự fetch URL trong pack. ZIP (nếu triển khai) kiểm zip-slip/bomb/symlink/path, MIME, checksum, quota giải nén. Không thực thi code từ pack.

**Gate:** 800+2 câu render đúng; import một pack mới vào cùng UI không sửa renderer; hai pack trùng ID được namespace; lỗi không ghi data; export/import giữ nội dung; update revision không đổi lịch sử; private pack không bị user B đọc; không gọi LLM để import. Có test dữ liệu độc hại và phiên bản không hỗ trợ.

## 4. P0.3 — Learning Compiler: AI bên ngoài

Tạo `skills/learning-compiler/SKILL.md`, `agents/openai.yaml`, tài liệu schema/pedagogy, template + example JSON và validator CLI dùng đúng contract ở P0.2. Cho tải file từ app, kèm hướng dẫn dùng SKILL.md + template như prompt trên bất kỳ AI hỗ trợ nguồn đầu vào. Không tích hợp LLM API bắt buộc hoặc lưu API key của người dùng.

Skill phải yêu cầu AI hiểu sâu nguồn → phân rã kiến thức → giải thích bằng tiếng Việt từ con số 0 → vì sao và điều kiện áp dụng → ví dụ thực tế → 4 option khó loại trừ → lời giải từng bước và từng option → glossary → lỗi tư duy → bài tập vận dụng/transfer. Phân biệt nội dung gốc với kiến thức mở rộng, timestamp/trang chỉ khi có căn cứ; nếu không đọc được video, yêu cầu transcript, không suy đoán. Không xuất dữ liệu vi phạm bản quyền hoặc tự nhận verified. Xuất JSON UTF-8 đúng schema, batch hợp lý, không thêm fence vào file. Validator chỉ kiểm contract và semantic lint, không chứng nhận đúng mọi kiến thức.

**Gate:** có 3 fixture có nguồn được phép dùng (transcript video, PDF/slide, tài liệu kỹ thuật), import bằng đúng UI/API và học được. Nếu chưa thực sự chạy qua AI bên ngoài, báo fixture-only, không nhận đã nghiệm thu luồng AI thật. File sai được báo lỗi rõ. Không bắt buộc chờ dịch vụ AI để hoàn thành kiểm thử deterministic.

## 5. P0.4 — Assessment, Progress và Career Engine bằng Rust

Port logic thuần từ `assessment.js`, `difficulty.js`, `answers.js`, `core.js`, `exam.js` bằng golden/differential tests trước khi chuyển API. Giữ exam legacy và Python/Dataset Lab. Không chỉ rewrite cú pháp; ưu tiên đúng nghiệp vụ.

### 5.1. Đề và chấm thi

- Mặc định 100 điểm, 90 trắc nghiệm/10 tự luận **theo điểm**, không cố định 90/10 số câu. Exam 90 phút, Weekly 45 phút; cấu hình số câu, trọng số module, độ khó 1–5. Giữ thuật toán phân bổ largest remainder và báo thiếu pool trước khi tạo session. Random không trùng, shuffle option không làm sai key. Chốt rounding/fixed-point hoặc decimal để tổng điểm không sai; so với lịch sử theo policy/version.
- Single choice đúng ID; multiple exact-set, chọn dư/thiếu sai; bỏ trống không được điểm; kiểu legacy vẫn đọc/chấm theo policy cũ. Điểm tự luận chưa chấm là null/pending_review, không giả 0. Rubric, feedback, reviewer quyền rõ; chỉ xác nhận điểm official sau khi hoàn tất. Điểm tự chấm hoặc AI gợi ý chỉ dành luyện tập. Thiếu reviewer → pending, không giả hoàn tất.
- API: `POST /exams/start`, `PUT /exams/{id}/answers`, `POST /exams/{id}/submit`, `GET /exams/{id}/result`, endpoint resume/review/grade theo quyền. Server sinh deadline, session owner, question/option order snapshot, assessment version, rubric; DTO đang thi không chứa đáp án, lời giải hoặc bài mẫu. Local practice offline có lời giải riêng, không dùng để chứng thực năng lực chính thức.
- Autosave version/optimistic concurrency, resume, deadline server; khi hết giờ theo policy chốt draft cuối đã lưu, không chấp nhận ghi đáp án mới sau deadline. Nộp idempotent, transaction + uniqueness, retry không nhân đôi điểm, concurrency không mất dữ liệu. Quy tắc mạng/offline nêu rõ: UI giữ draft và thông báo chưa đồng bộ; không tự kéo dài deadline server. Test race submit/autosave, lỗi mạng, refresh, expiry, forged score.
- Weekly: đối chiếu RPC và migration 001–006, timezone Asia/Ho_Chi_Minh, đề tuần cũ, options cutover, timer, essay và leaderboard. Không tự thay đổi số câu/điểm lịch sử. Chuyển sang Rust theo feature flag khi parity; chỉ một nguồn ghi. Đề public dùng luyện tập, không quảng cáo xếp hạng chính thức chống gian lận nếu answer keys đã public; kho đề chính thức phải server-only và được review. Khi chưa có kho riêng/reviewer, giữ leaderboard/level award chính thức ở trạng thái giới hạn theo policy.

### 5.2. Progress / Career

API progress/library/reviews, ghi attempt event có idempotency, lưu revision và provenance. Giữ guest import/export, cloud revision/conflict và review schedule cũ. Không overwrite last-write-wins làm mất bài; phân biệt guest progress, personal packs và official curriculum. Thêm bảng nếu cần, tránh trùng `student_progress` mà không có mapping/cutover.

Cấu hình `career-levels.json` versioned, 5 cấp: `intern`, `engineer-core`, `junior`, `middle`, `senior` thuộc 3 nhóm Foundation / Applied Engineering / Production & Architecture. Mặc định policy đề xuất Master Plan: Core cần 100% bài học bắt buộc, 800 câu chính Mastered (2 câu bổ sung không tính mẫu số), thi đã chấm đủ >=80/100, >=80% labs bắt buộc. Mastered dựa trên ít nhất hai lần đúng khác phiên cách >=24h, ít nhất một lần không gợi ý và transfer ở kiến thức trọng yếu. Nếu dữ liệu cũ chưa có đủ bằng chứng, hiện chưa xác minh, không cấp thăng hạng giả hay xóa tiến độ cũ. Từ Core có project gate; Junior coding/review; Middle/Senior system design/rubric. Cấp chưa có nội dung hiện Planned, có thể xem trước; không nhận là có khóa học hoàn chỉnh. Các ngưỡng là policy app, không phải chuẩn nghề nghiệp/chứng chỉ bên ngoài.

**Gate:** 9+ cấu hình điểm/tỷ trọng và edge cases; maximum objective 90/100, maximum essay 10/100; pending khác zero; resume giữ nội dung tự luận; score parity cho legacy; exact-set; thử đề/Weekly đúng deadline, concurrency/retry; A không đọc/sửa bài B, user không tự cấp điểm; official level chỉ do server quyết định. UI hiện đúng điểm thành phần và mở lời giải theo policy; không mất state khi chuyển route.

## 6. P1.1 — Knowledge Engine, Misconception, Mastery pilot bằng Rust

Triển khai phạm vi 50–100 câu có gắn nhãn và kiểm định từ bank hiện tại, không tự gắn nhãn cả 800 bằng suy đoán. PostgreSQL adjacency tables cho concepts/edges/competencies/misconceptions, không cần graph DB riêng. Phân biệt prerequisite (không vòng lặp) và related edges. Validate mọi ref, không tự coi 2 concept cùng tên là đồng nhất xuyên namespace.

- **Knowledge Graph:** API `/knowledge` trả nodes/edges, liên kết lesson, question, lab; UI hiển thị khái niệm, trạng thái học và bài ôn tương ứng.
- **Misconception Engine:** sai một option tạo giả thuyết lỗi tư duy từ mapping đã review. Chọn bài kiểm chứng khác/transfer task và kiến thức nền; không kết luận chắc chắn từ một câu sai. Hiện trạng thiếu bằng chứng.
- **Knowledge DNA / Mastery:** rule-based, policy version, bằng chứng từ attempts, hint, recency, difficulty, transfer; có độ tin cậy hoặc trạng thái chưa đủ dữ liệu. Giữ review engine hiện có, test regression và lịch ôn theo ngày VN. Không cần ML training hoặc gọi LLM.
- **Living Question Bank pilot:** event tối thiểu, thống kê theo option và revision, đếm sample, cờ review khi đủ mẫu, không tự sửa đáp án từ tỷ lệ người chọn. Chỉ tính từ dữ liệu thật, tránh PII, hỗ trợ export/delete theo quyền.

UI: từ chữa câu sai có thể thấy kiến thức nền, lỗi tư duy có thể gặp, đề ôn cụ thể; Dashboard hiển thị bằng chứng/mastery, không tạo số liệu mẫu làm dữ liệu thật. Không claim cải thiện học tập nếu chưa có pilot thực tế; đo transfer trên câu chưa gặp, lỗi lặp lại, giữ kiến thức 7/30 ngày sau khi có dữ liệu.

**Gate:** fixtures cho thiếu dữ liệu, nhiều lỗi tư duy, kiểm chứng, graph cycle/ref sai, thời gian ôn, version và isolation; thực hiện luồng trả lời sai → gợi ý học → câu kiểm chứng → cập nhật mastery qua Rust API trong UI. Báo số câu gắn nhãn thực tế.

## 7. Frontend integration bắt buộc (xuyên suốt)

Mỗi module Rust phải có vertical slice hoạt động qua giao diện hiện tại, không bàn giao chỉ API hoặc mock. Dùng API adapter và DTO mapper tập trung; tránh circular dependencies. Giữ `site/` là frontend có thể chạy độc lập trong thời gian migration; TS/Vite tăng dần khi không phá legacy. Giữ Liquid Motion, typography, theme, responsive, entrance/reveal mượt, reduced-motion và keyboard; không viết lại giao diện chỉ để phù hợp Rust. Dùng dữ liệu thực hoặc fixture rõ nhãn ở local/test. Lỗi API phải hiển thị và có cách khôi phục; không dùng fallback giả PASS.

Tạo navigation Career Path, Personal Lab, Knowledge Map khi chức năng đã chạy. Workshop/level chưa sẵn sàng hiển thị Planned hoặc không có CTA giả. Tiếp tục giữ labs, Tutor, Review, Settings, Dashboard hiện có. Thêm ứng dụng thực tế/giải thuật ngữ vào chữa bài khi có nội dung đã xác minh. Kiểm tra asset path trên static Pages và API base URL khác origin.

## 8. Security, hiệu năng, deployment

Tuân thủ Master Plan mục 11–13. Rust chạy container/VPS riêng, GitHub Pages chỉ phục vụ static frontend. Local/staging config rõ; không bắt buộc chọn nhà cung cấp trả phí. Không push production, force-push, public hóa repo, tạo tài nguyên có phí hoặc dùng secret nếu chưa được phép. Nếu chưa có Supabase staging, hướng dẫn đúng thông tin cần cấu hình qua env/secret manager; không yêu cầu service_role key trong chat.

Tối ưu theo đo đạc: lazy load catalog/pack, SQL index cho truy vấn thực tế, pagination, bounded pool, transaction ngắn, immutable cache, timeout/backpressure. Không thêm Redis/microservices/WASM/Python service nếu chưa có nhu cầu. Benchmark legacy/Rust cùng fixture, phân biệt CPU-only và HTTP+DB; báo cấu hình, warm/cold, số mẫu, P50/P95/P99, throughput, error, RAM/CPU, DB connections. Load smoke local/staging được phép; mốc pilot 100 concurrent active users với workload/think time cụ thể, sau đó 1.000/10.000 nếu hạ tầng cho phép. Mục tiêu P95 đọc <=200ms, ghi <=300ms, tìm kiếm <=300ms, chấm thuần <=100ms, 5xx <0,1%, mất bài đã xác nhận lưu = 0 trong ca recovery. Không cam kết triệu users dựa vào Rust hoặc benchmark local. Không test tải vào production chưa được phép.

CI: giữ `.github/workflows/pages.yml` legacy, thêm job Rust fmt/clippy/test, DB fresh+upgrade toàn bộ migrations, API/contract/security/E2E; build frontend nếu có TS, container build/smoke. Dùng CI test database có auth fixture/role chính xác; không nhầm PostgreSQL local với Supabase thật. Triển khai staging chỉ khi quyền/config sẵn có, smoke từ frontend thật. Mỗi module cutover có feature flag/ADR, backup, reconciliation, rollback không mất writes mới; chưa đạt parity thì giữ legacy authoritative.

## 9. Kiểm thử và release gate

Chạy bộ baseline hiện có (kiểm lại đường dẫn sau migration):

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
cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
```

Thêm contract/parity, DB migrations toàn bộ, import security, auth/RLS, API, browser Rust mode, load smoke. Các suite phải thực sự chạy; không sửa expected cho test xanh nếu chưa có bằng chứng nghiệp vụ. Không xóa test cũ; map tương đương nếu đổi cấu trúc. Browser desktop + mobile 360–390px, dark/light, keyboard/focus/reduced-motion, timer, API unavailable, reload. Kiểm thử end-to-end bằng dữ liệu thật của bank và pack fixture, không chỉ unit tests.

Mỗi module có checklist trọng số 100, mỗi mục chỉ tính khi có bằng chứng; đạt >=9,5/10 cho từng tiêu chí quan trọng. Critical gate (đúng điểm, quyền truy cập, bảo toàn lịch sử, import an toàn, functionality công bố, không lỗi Critical/High) phải PASS tuyệt đối. Không bù lỗi bảo mật bằng điểm UI. Tối đa 10 vòng sửa/test hoặc dừng sớm khi đạt; mỗi vòng phải có thay đổi hoặc bằng chứng mới; không lặp vô ích. Nếu thiếu môi trường/quyền, trạng thái BLOCKED/NOT VERIFIED, không tự cho điểm 9,5. Điểm phase không đồng nghĩa production ready.

## 10. Tối ưu token và handoff

Thực thi theo thứ tự ở mục 0; kết thúc từng lát cắt nhỏ thì test, checkpoint rồi tiếp tục trong giới hạn phiên. Không dừng chỉ vì xong planning. Khi gặp blocker ngoài quyền, làm các mục độc lập trước. Nếu phiên gần hết context, lưu trạng thái và next action rõ để phiên khác tiếp tục, không giả hứa làm nền.

- Đọc Master Plan theo section active; `rg`, script thống kê/count/hash, chỉ đọc function/record cần sửa. Không gửi 800 câu hoặc log dài vào chat. Chỉ mở 20–30 ID/batch khi review ngữ nghĩa. Dùng script deterministic để migrate và validate hàng loạt.
- Dùng targeted tests sau mỗi edit, full suite tại phase/cutover. Cache build/deps/fixtures hợp lý. Không chạy lại nguyên suite nhiều lần khi lỗi không thay đổi; sửa root cause trước.
- Chọn model/reasoning thấp cho cơ học, medium cho Rust/migration, tăng khi lỗi khó hoặc security review. Không giả định tên model hay mức token cố định. Tách công việc nội dung khỏi code. Không tạo tài liệu lặp lại Master Plan.
- Cập nhật `CODEX_PROGRESS.md` (phase, done/next, blockers, files/commit, test commands/counts), `QUALITY_REPORT.md` (bằng chứng và tiêu chí), `README.md` (chạy local, Rust mode, env, migration, rollback), schema/OpenAPI, `docs/adr/` cho quyết định ảnh hưởng contract, `AGENTS.md` ngắn nếu cần. Giữ nhật ký cũ có giá trị.

### Bàn giao bắt buộc cuối lượt

1. Module nào đã chạy end-to-end, module nào chỉ prototype/fixture/blocked; file đã đổi và commit/diff (không tự commit/push nếu môi trường/chủ repo chưa cho phép).
2. Lệnh chạy frontend + Rust + PostgreSQL local, migration/seed, config mẫu; không chứa secret. URL local/staging chỉ nêu khi kiểm tra thực tế.
3. Test report có lệnh, commit, môi trường, số pass/fail/skipped, parity 800+2, lịch sử 1–5, DB, browser, load và security; điểm từng tiêu chí, lỗi còn lại.
4. Hướng rollback/cutover và danh sách việc cần người dùng cung cấp (chỉ nếu thật sự thiếu).
5. Một next action nhỏ nhất cho phase kế tiếp. Nếu không đủ gate, nói rõ chưa Production Ready.

**Bắt đầu ngay:** kiểm tra repo/version → baseline → contract + Rust prototype → Content/Personal Lab → Learning Compiler → Assessment/Progress/Career → Knowledge pilot → integration gate. Viết code và test thật. Ưu tiên chất lượng nội dung, dữ liệu, đúng nghiệp vụ và một hệ thống Rust tích hợp được hơn là số lượng module dựng dở.
