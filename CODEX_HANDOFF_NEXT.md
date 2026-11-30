# Handoff · Tiến độ / Career / Knowledge

Đọc phần đầu CODEX_PROGRESS.md và docs/progress-knowledge-checkpoint.md. Trên máy có Rust, chạy `cargo test career_progress` rồi kiểm thử assessment/PostgreSQL theo mốc trước. Không nối kết quả luyện hoặc pilot vào xét cấp chính thức. Phần Knowledge mới có 4 gợi ý trên 3 câu; mở rộng theo cụm, không thêm nhãn hàng loạt. Không làm lại phần đã có bằng chứng.

---

# Handoff · P0.3 / P0.4

Start with the latest section of CODEX_PROGRESS.md and docs/assessment-durable-review.md. Run the gates there before mounting HTTP or consuming pilot data for career awards. Do not replace or rework the verified Revision5 flow.

---

# Handoff · 30/11/2026 · P0.2a

Read the first section of CODEX_PROGRESS.md and docs/assessment-service-pilot.md. Run the four new assessment service tests before wiring HTTP or rewriting storage. Do not redo the existing My Library import and static exam; both were demonstrated through their real entry points at three viewport sizes. Do not change official scoring or replace historical data. The next gate is a Rust-enabled compile/test followed by the PostgreSQL repository and authenticated adapter.

---

# Current handoff — Domain hardening + Career Path UI · 28/11/2026

Read `CODEX_PROGRESS.md` first. Latest work is Assessment option-ID hardening, explicit transfer-task evidence for critical mastery, Career Path page/API policy, and a pure `build_exam()` adapter plus preview-only endpoint contract. Reuse these changes; do not rewrite the four domain modules or bank data.

## Next work (in order)
1. When Rust toolchain is available, run fmt/test/clippy and root library tests. Fix all compile issues before claiming runtime success. If not available, continue writing/test design without repeated environment-install attempts.
2. Turn the preview adapter into an authenticated assessment application service: server selects/pins question order, persists immutable exam snapshot, saves drafts idempotently, submits once and stores rubric review. JWT verification and server-side ownership are mandatory; never trust client-provided owner, score, mastery or award.
3. Keep Revision5 JS authoritative until Rust parity + server security + migration/rollback tests pass; then switch one flow behind a feature flag.
4. Connect verified progress to Career eligibility; local Career Path counters are informational only. Add two-user isolation tests and career award audit trail.
5. Add reviewed concept/misconception mapping for a small pilot batch, then expand Knowledge Engine. Workshop comes after private library and permissions are stable.

## Current evidence
- Node 96/96; release 11/11; Python bank/content/knowledge/projects/domain policy pass; history fingerprints unchanged.
- Rust compile/tests NOT VERIFIED; API/database NOT VERIFIED; browser E2E NOT VERIFIED because Chromium localhost navigation is blocked by administrator policy; Supabase staging and production NOT VERIFIED.

Do not repeat prior completed work. Do not enable Rust official scoring or career awards until server authentication, persistence and parity gates pass.

---

# Current handoff — Domain v1
Read the first checkpoint in CODEX_PROGRESS.md. Pure Assessment/Progress/Career/Knowledge and in-memory repositories are now in domain/. Reuse these modules. Test evidence and unverified gates are recorded separately. Runtime verification is deferred to integration. No changes to learner grading authority.

# Current handoff — Local-first Rust core

Read the first section of CODEX_PROGRESS.md and the relevant portion of docs/MASTER_PLAN.md. The checkpoint below is newer than historical handoffs. Do not spend the session provisioning unavailable external tools. Implement small independently testable functions first. Run available tests and record NOT RUN for unavailable runtime tests.

- Completed: 802/802 projected records valid; My Library local; shared schema and validator Rust source; 33 fixture expectations, JS verified; no changes to historical bank. Do not redo these features absent a failing test.
- Next: pure Rust assessment scoring + lifecycle, test parity 90/10 and pending essay with legacy JS golden fixtures. Then progress/career policy and Knowledge engine. Keep production scoring on existing authority until migration gates pass. No Docker/DB/Chromium dependency in pure tests.
- Runtime verification remains required before production. Do not invent build/test evidence. Keep feature flags disabled until runtime checks pass.

---

# Cập nhật mới nhất — revision 5, 26/11/2026

## Trạng thái nội dung

- Revision live là **5**. Snapshot revision 4 đã được tạo trước lượt sửa; revision 2 và 3 không đổi.
- 800 câu chính hiện có đúng 4 lựa chọn và 4 lý do; 2 câu bổ sung cũng giữ cấu trúc/teaching riêng.
- Revision 5 đã sửa các câu/thuật ngữ mục tiêu được ghi trong `CODEX_PROGRESS.md` và `LANGUAGE_EDITORIAL_AUDIT.md`.
- `site/study-guide.js` ưu tiên kiến thức nền và thuật ngữ cho người mới, mở sẵn hai phần này và tránh lặp nguyên văn concept/example.
- Khi tiếp tục sửa ngân hàng, bắt buộc tạo snapshot mới trước, tăng `LIVE_BANK_REVISION`, cập nhật resolver và test lịch sử. Không sửa snapshot cũ.

## Việc còn lại

1. Nếu yêu cầu là hiệu đính sâu từng câu, tiếp tục đọc 800 câu theo lô 20–30 ID. Revision 5 mới rà soát có mục tiêu 42 câu/nhóm thuật ngữ và rút gọn 22 câu dài; không được báo đã đọc hiệu đính thủ công từng từ của toàn bộ 800 câu. Với từng câu, kiểm tra riêng cả bốn lựa chọn: có đúng một đáp án đúng, ba nhiễu có lý do sai hợp lý, không trùng nghĩa, không lộ đáp án qua độ dài/từ khóa. Mỗi batch phải ghi ID đã xem, câu đã đổi và lý do.
2. Bổ sung ví dụ riêng cho các mục glossary hiện chỉ có định nghĩa; không tạo ví dụ chung lặp lại cho nhiều thuật ngữ. Ưu tiên thuật ngữ xuất hiện trong câu hỏi trước.
3. Chạy Browser E2E trong môi trường có Chromium: `tests/teaching_browser.py`, `tests/corrections_browser.py`, `tests/browser.py`.
4. Kiểm thử UI desktop/mobile, sáng/tối, bàn phím, reduced motion và hiệu năng chuyển trang.
5. Kiểm thử Supabase migration 001–006 trên staging thật; không dùng PostgreSQL WASM thay cho staging acceptance.
6. Chỉ sau khi các mục trên có bằng chứng mới xem xét GitHub production release.

## Quy tắc tiết kiệm token

- Đọc `AGENTS.md`, `CODEX_PROGRESS.md` và file test liên quan; không đọc lại toàn bộ JSON.
- Dùng `python tests/bank_quality.py --ids ...` cho lô tối đa 20–30 câu.
- Chỉ chạy full suite khi hoàn thành một phase.
- Không in toàn bộ ngân hàng hoặc diff lớn vào context; lưu tiến độ vào `CODEX_PROGRESS.md`.

---

# Lịch sử — trạng thái revision 4 (đã được revision 5 thay thế)

Phần dưới đây ghi lại trạng thái trước lượt rà soát revision 5. Không dùng các con số revision 4 làm trạng thái hiện hành. Yêu cầu lúc đó là biên tập toàn bộ nội dung tiếng Việt và thêm giải đề/thuật ngữ. Đọc `CODEX_PROGRESS.md` và `QUALITY_REPORT.md` để lấy trạng thái mới nhất. **Các số lượng thiếu lựa chọn và lời giải trong bản kiểm toán bên dưới là lịch sử, không phải việc còn thiếu hiện tại.**

- Đã biên tập 800 câu chính, 2 câu bổ sung, 100 labs, 18 lessons, 4 essays.
- Live bank là **revision 4**. Snapshot revision 2 và revision 3 phải giữ nguyên; revision 3 chứa bản bốn lựa chọn ngay trước lần biên tập này.
- Phần hiển thị giải đề, thuật ngữ, mã riêng và đường dẫn từ bài cũ sang lời giải mới đã được tích hợp.
- Kiểm tra nội dung/logic và gói đạt; kiểm tra trình duyệt chưa thực thi được vì thiếu Chromium và tải bổ sung bị chặn.
- Không tự chạy các bước triển khai bên dưới chỉ vì chúng từng nằm trong kế hoạch. Việc của lượt này là gói chỉnh sửa; không có remote Git hay cấu hình staging được cung cấp.

---

# Bản kiểm toán và kế hoạch gốc — tham khảo lịch sử, không phải trạng thái hiện hành

Toàn bộ nội dung kế hoạch cũ bên dưới được giữ để truy vết. Trạng thái hiện hành nằm ở phần revision 5 phía trên.

# AI Practice Lab — Codex handoff for remaining work

**Source audited:** `AI_Practice_Lab_Bank_RC2.zip`  
**Purpose:** finish the outstanding quality, compatibility, staging and release work with minimal token/context use.  
**Do not restart the project.** Continue in this repository and preserve the current architecture.

## 1. Current state — verified from the supplied ZIP

### Product and data
- Static web app under `site/`; no frontend build step is required for GitHub Pages.
- 800 core questions: A=160, B=240, C=220, D=180.
- 100 coding exercises: Python=40, NumPy=30, Pandas=30.
- 18 lessons, 18 flashcards, 7 projects, 4 essay prompts.
- The exam engine defaults to 90% objective points and 10% essay points; the ratio is by **points**, not question count. The app correctly distinguishes pending essay review from a confirmed zero in its scoring model.
- Weekly challenge target in the current code: 20 objective questions + 1 essay in 45 minutes; ranking should include only essays with confirmed rubric scores.
- Difficulty percentage allocation already exists in `site/difficulty.js` and the exam setup UI. Do not rebuild it unless a test demonstrates a defect.
- Reduced-motion CSS and keyboard focus styling already exist. Complete verification rather than replacing the motion system.

### Important question-bank gap
Independent data inspection found:

| Module | Total | Four-option questions | No-option questions |
|---|---:|---:|---:|
| A | 160 | 16 | 144 |
| B | 240 | 16 | 224 |
| C | 220 | 212 | 8 |
| D | 180 | 172 | 8 |
| **Total** | **800** | **416** | **384** |

The 384 no-option items are 160 numeric-answer questions, 216 code-reading questions, and 8 fill-in questions. Their `reasons` arrays contain one explanation each; the 416 four-option questions have four per-option reasons. The current `tests/bank_quality.py` deliberately accepts no-option questions and therefore does **not** enforce the user's four-option requirement across the bank.

There are also two supplemental objective questions in `site/extra-objectives.js`: `C-M01` has four options; `B-T01` currently has only two True/False options. Include these in the four-option quality gate or remove/replace them without losing the learning objective.

### Existing explanation limitation
`site/study-guide.js` selects from a small set of shared topic-family explanations and examples. It is useful as a fallback, but it is not a complete beginner-level explanation for every question. Do not claim all questions already teach a first-time learner adequately.

### Historical-data compatibility warning
- New exam sessions currently store `bankRevision: 2` in `site/exam.js`.
- `site/data/legacy-options.json` contains only 76 older question objects, not a complete snapshot of all 800 revision-2 questions.
- `site/exam.js` and `site/corrections.js` resolve historical answers against bank objects. If numeric/code/fill-in questions are converted to options without version-aware snapshots, old histories can be displayed or graded against the wrong answer format.
- Preserve old revision-1 and revision-2 results and any in-progress sessions. Do not silently rewrite historical scores or answer values.

### Supabase / GitHub status
- Migrations present: `supabase/001_progress.sql` through `supabase/006_weekly_options.sql`.
- `site/cloud-config.js` has empty `projectUrl` and `publishableKey`.
- No Supabase staging credentials/configuration, target Git remote, repository URL, or production Pages URL is included in this ZIP.
- `README.md` correctly says the package has not yet been published.
- **Stale documentation:** the existing `CODEX_DEPLOY.md` describes migrations 001–004 and says SQL tests focus on migration 002. The current handoff must use migrations 001–006 and add full-chain tests. Do not follow the old sequence as the final state.
- `.github/workflows/pages.yml` currently runs the weekly PostgreSQL test by injecting only migration 002 into `tests/weekly.sql`. It does not test migrations 003–006 as a chain.

## 2. Independent test results for this package

Commands run from the extracted project root:

| Command | Result |
|---|---|
| `python tests/bank_quality.py` | PASS; 800 records, 416 four-option single-choice items; no length flags. The script is currently too permissive for the 384 no-option records. |
| `python tests/release.py` | PASS; 10/10 release checks. |
| `python tests/content.py` | PASS; module counts and 100 coding exercises / 200 reference cases. |
| `python tests/knowledge.py` | PASS; 216 code outputs, 144 numerical keys, 18 lesson snippets. |
| `python site/projects/projects_test.py` | PASS; 7 tests. |
| `node --test tests/engine.test.mjs` | PASS; 17/17 tests. |
| `python tests/browser.py` | NOT VERIFIED; Playwright headless shell unavailable and browser navigation was blocked by the execution environment. |
| `python tests/corrections_browser.py` | NOT VERIFIED; same environment restriction. |
| PostgreSQL / Supabase staging | NOT RUN in this audit; `psql` and staging configuration were not available. |

The supplied `QUALITY_REPORT.md` also records manual Chrome and PostgreSQL-WASM tests performed by the prior author. Treat those as prior-reported evidence, not as a substitute for reproducible CI or a real Supabase staging run.

## 3. Execution order — do only these remaining tasks

### P0-A — Convert the 800-question bank to four-option objective questions

**User requirement:** every objective question in the Question Bank / generated exams must present exactly four options A/B/C/D. The 100 coding exercises remain genuine code-writing exercises; the separate essay component remains free response.

1. Convert the 384 no-option bank questions into four-option single-choice questions:
   - Numeric items: retain the exact correct numeric value; create three plausible numeric distractors from realistic calculation mistakes (wrong denominator, wrong unit, population/sample variance, percentage-point vs percent, rounding, etc.).
   - Code-reading items: retain the exact correct output; create three plausible outputs from realistic Python/NumPy/Pandas misconceptions (mutation vs reassignment, aliasing, axis, broadcasting, indexing, grouping, join cardinality, off-by-one, SQL clause order, etc.).
   - Fill-in items: preserve the learning objective and create four parallel choices.
2. Keep exactly one correct option for single-choice items. Store a stable integer key `0..3`; keep all four options unique and the same semantic type/unit/format.
3. Rewrite `B-T01` to four plausible choices or remove it from the selectable bank and explain why. Keep `C-M01` as a four-option multiple-select item if its exact-match grading remains correct; no partial credit unless explicitly designed and tested.
4. Keep the total core bank at exactly 800 unique IDs and the same A/B/C/D counts. Do not count a number-only rewording as a new question.
5. Keep coding exercises separate: do not turn the 100 actual coding labs into multiple-choice questions.

**Distractor standard — difficult but unambiguous:**
- Each wrong option must correspond to a plausible misconception or a specific incorrect reasoning path.
- All four choices should be parallel in grammar, unit, precision, and level of detail.
- Avoid obviously absurd values, mismatched units, giveaway length, absolute wording, “all/none of the above”, and options that are duplicates or logically equivalent.
- Exactly one best answer must be defensible from the question's stated assumptions. “Hard to eliminate” must never mean ambiguous or trick wording.
- Balance answer-key positions across A/B/C/D globally and within modules as far as counts allow. The runtime may shuffle display order, but the bank should not encode a predictable key pattern.

### P0-B — Make explanations teach a complete beginner

For every objective question, keep four per-option explanations (`reasons[0..3]`) and add question-specific teaching content using one stable schema, for example:

```json
"teaching": {
  "prerequisite": "Kiến thức cần biết trước, giải thích thuật ngữ bằng lời đơn giản.",
  "concept": "Bản chất kiến thức mà câu hỏi đang kiểm tra.",
  "steps": ["Bước 1...", "Bước 2..."],
  "workedExample": "Một ví dụ nhỏ có lời giải và kết quả.",
  "commonMistake": "Lỗi người mới thường mắc và cách tránh."
}
```

- `reasons[i]` for the correct option must show why it is correct, not merely restate it.
- Each incorrect option's reason must explain the likely misconception and the exact step that makes it wrong.
- Use plain Vietnamese first; introduce English technical terms in parentheses where useful.
- Include intermediate calculations or trace code line by line when relevant.
- A shared topic guide may remain as supplementary background, but it cannot replace question-specific reasoning and worked steps.
- In mock exams, do not reveal explanations, hints, or rubric before submission. In practice/review mode, show the beginner explanation after the learner checks or submits.

### P0-C — Version the bank and preserve all old learning data

Before changing question data:
1. Create a complete immutable snapshot of the current revision-2 bank (all 800 records and any supplemental items that affect history), separate from the current live bank.
2. Preserve the existing 76-item `legacy-options.json` data for revision-1 compatibility; do not overwrite it with revision-2 data.
3. Increment the live bank revision (currently 2) to 3.
4. Update in-progress session restore and result/correction rendering to resolve question data by the session/history `bankRevision`.
5. Verify revision-1 history, revision-2 history, revision-3 history, and an in-progress revision-2 session all render the original question, options, answer and explanation correctly.
6. Never recalculate or overwrite previously confirmed scores as a side effect of changing question data.

### P0-D — Full Supabase migration and weekly-challenge verification

1. Build reproducible PostgreSQL tests for the full migration sequence 001–006, not just 002.
2. Test two database scenarios:
   - Fresh database: apply all migrations in order; verify a new 20-question / 45-minute weekly challenge, 90 objective points + 10 essay points, pending review, rubric confirmation and leaderboard inclusion only after confirmed review.
   - Upgrade database: seed a pre-005 active week and prior submissions before applying 005 and 006; prove the active/legacy week's question set, deadline and scores are unchanged, and the cutover applies only to the intended next week.
3. Cover two students, private progress/RLS, student cannot directly edit rubric, admin/trusted grading path, missing/duplicate submission, expired deadline, retry/idempotency, empty/oversized essay, and leaderboard ties.
4. Update `.github/workflows/pages.yml` so CI runs the full migration-chain test on a disposable PostgreSQL database before deployment.
5. Update `CODEX_DEPLOY.md` and `README.md` so they agree with the 001–006 migration order and current weekly rules.
6. On the actual Supabase staging project, run migrations only after checking the migration ledger and taking a backup/branch. Apply each migration exactly once. Never run staging commands against production by assumption.
7. Keep service-role keys and database passwords in environment secrets only. `site/cloud-config.js` may contain only the public project URL and publishable/anon key.

If staging access is not configured, finish the local migration tests and report the exact missing access needed. Do not fabricate a successful staging result and do not ask the user to paste a service-role key into chat.

### P1-A — Browser, accessibility, theme and performance release gate

The code already has focus-visible styles, reduced-motion CSS, theme switching and liquid motion. Verify and fix rather than replacing them wholesale.

- Run both Playwright suites in GitHub Actions with installed Chromium; fix any real failures.
- Test keyboard-only navigation: menu, routes, question choices, flag, previous/next, submit confirmation, forms, dialogs/details, and focus restoration.
- Test Light and Dark themes at 390, 768 and 1440 px; test `prefers-reduced-motion` and touch interaction.
- Check horizontal overflow, readable contrast, visible focus, semantic labels, live status announcements and timer accessibility.
- Measure route transitions and scrolling under repeated navigation. Record CPU/long tasks/frame timing where supported; do not claim performance PASS without measurements.
- Avoid generating raster images or expensive canvas textures every frame. Preserve the portfolio-inspired liquid look while keeping exam screens calm and readable.

### P1-B — GitHub release

- Inspect `git status`, current branch and `git remote -v` before any write. The ZIP itself does not include a `.git` directory or a known remote.
- If no target repository is configured, ask for the exact owner/repository before creating or pushing anything. Do not create a duplicate repo.
- Confirm the intended repo is safe to make public before publishing student-facing content. Do not commit student data, local backups, secrets or `.env` files.
- After P0 and P1 tests pass, push to the agreed branch, wait for the `Verify and deploy AI Practice Lab` workflow, and open the exact URL returned by the deployment job.
- Verify the app under the repository subpath, reload deep links, confirm assets return 200, and test guest mode. Test login/sync/weekly ranking only if staging is configured.
- Report repository URL, commit SHA, workflow run, Pages URL and remaining blockers. “Workflow green” alone is not proof of full production readiness.

### P2 — Later feature, not a release blocker for the current RC

The original handoff identifies Phase 5 as not yet implemented: discover authoritative sources, extract knowledge, draft new questions, validate answer keys/distractors, detect duplicates, request human approval, and publish versioned items. Keep this separate from the current release-hardening work. Do not begin it until P0/P1 are complete unless the user explicitly reprioritizes it.

## 4. Token- and context-efficient Codex workflow

1. `AGENTS.md` is the short always-on instruction. Read this file once, then inspect only the active phase's named files.
2. Do not load or print all 800 JSON records. Generate compact counts/samples with scripts; inspect 5–10 representative questions per module and then only the IDs in the current batch.
3. For question writing, process 20–30 IDs per batch. Edit JSON with a script or structured patch; do not paste full JSON into chat. Keep the batch list in `CODEX_PROGRESS.md`.
4. For each batch, run only the targeted validator for that module. After all four modules, run the complete bank, content, knowledge and engine tests.
5. Do not rerun every test after every CSS or copy edit. Run relevant tests after a change; run the full release suite at the end of each phase and before release.
6. Use `rg -n` to find symbols and `sed -n 'start,endp'` to inspect a narrow code range. Never ask the model to summarize files it does not need to modify.
7. Do not paste complete test logs. Capture output to a file and report pass/fail counts plus only the first actionable failure.
8. Do not create duplicate reports. Update `QUALITY_REPORT.md`, `QA.md`, `HANDOFF.md` and `README.md` only when the related phase changes; keep one current score table and move old results to a dated history section.
9. If context is running low or the work must continue in another Codex session, write/update `CODEX_PROGRESS.md` with: phase, completed ID ranges, files changed, last passing commands, first failing test, exact next command, and blockers. The next session reads only `AGENTS.md`, this handoff, and `CODEX_PROGRESS.md`.
10. Keep user-facing Codex updates concise. Do not print generated question content or full diffs unless asked.

## 5. Minimal command sequence

Run from the repository root. Use targeted tests while working, then this final sequence:

```bash
python tests/bank_quality.py
python tests/content.py
python tests/knowledge.py
python site/projects/projects_test.py
node --test tests/engine.test.mjs tests/cloud.test.mjs
python tests/release.py
python tests/browser.py
python tests/corrections_browser.py
```

Run the full PostgreSQL migration-chain suite added in P0-D separately. A browser or staging test that cannot run must be reported as **NOT VERIFIED**, never PASS.

## 6. Definition of done

Do not mark the project release-ready until all are true:
- Every objective item in the 800-question bank and supplemental selectable bank has exactly four plausible options, one unambiguous correct answer (or a tested exact-match multiple-select key), and four option-specific explanations.
- Every question has beginner-friendly, question-specific teaching content with steps and a worked example where relevant.
- Revision-1 and revision-2 histories and active sessions remain correct after the revision-3 bank update.
- 90/10 point allocation is correct in all graded exam modes; essay remains Pending Review until an authorized rubric score is recorded.
- Full migrations 001–006 pass reproducible PostgreSQL tests; actual Supabase staging is verified before production.
- Browser, keyboard, reduced-motion, both themes, responsive and performance checks have evidence.
- GitHub Actions verifies the exact final source and the deployed Pages URL is opened and checked.
- Every criterion is at least 9.5/10 individually, with no Critical/High issue. If any dependency is unavailable, report the project as **not ready**, list the blocker and stop before production claims.

## 7. Start command for Codex

Read `AGENTS.md` and this file. Start with P0-A and P0-B using small batches, then P0-C, P0-D, P1-A and P1-B. Do not ask the user to repeat requirements already stated here. Ask only for the missing staging/repository access when that phase is reached.

### Cập nhật Rust Core V3
Tiếp tục từ checkpoint cuối CODEX_PROGRESS.md và QUALITY_REPORT.md. Đối chiếu docs/RUST_IMPLEMENTATION_BRIEF.md với docs/MASTER_PLAN.md. Chạy cổng kiểm thử local trước khi đổi luồng thi. Giữ nguyên hồ sơ, snapshots và điểm lịch sử.
