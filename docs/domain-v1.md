# Hợp đồng nghiệp vụ v1
Các lệnh nhận identity và thời gian từ caller tin cậy. Repo trong bộ nhớ dùng cho integration test một tiến trình. Dữ liệu official, pack cá nhân và bằng chứng cũ thiếu provenance phải phân biệt từ lúc ingest.
- Assessment: snapshot owner, bank revision, option keys, weights, deadline và số tiêu chí rubric cố định từ start. Draft dùng revision tăng dần. Sau deadline chỉ nộp snapshot đã lưu. Nộp lặp trả cùng kết quả. Quyền chấm tự luận do adapter xác thực trước khi cấp cho domain. Giữ số thực như Rev5 đến khi hiển thị. Điểm official là None khi chờ tự luận.
- Progress: sự kiện immutable theo owner + event ID. Cùng payload idempotent, khác payload conflict. Mastery cùng item/revision cần hai phiên đúng, cách ít nhất 24 giờ, một phiên không dùng hint. Câu trọng yếu cần thêm bài vận dụng đã đối chiếu.
- Career: xét Intern lên Engineer Core bằng tập ID curriculum, chỉ dùng bằng chứng official, 800 câu chính, 100% bài học, 80% labs, điểm tổng kết đã duyệt >=80. Kết quả là điều kiện đủ cho bước xét duyệt; curriculum các cấp cao hơn còn planned.
- Knowledge: prerequisite là đồ thị không chu trình. Mapping option sai do biên tập viên duyệt tạo giả thuyết; chỉ gợi ý bài khác có mapping liên quan. Chưa có pilot nội dung đã hiệu đính.


## Career Path policy and transfer evidence (checkpoint 28/11/2026)

- `domain/career-levels.json` is the canonical five-level policy. `site/data/career-levels.json` is a byte-identical static copy used by the GitHub Pages frontend; `tests/career.test.mjs` guards parity.
- `GET /api/v1/career/levels` serves the same embedded policy when the Rust API is enabled. The frontend falls back to the static copy when Rust is disabled/unavailable.
- The Career Path page is informational and reads only the current local profile counters. It does not award a level or claim official mastery.
- Assessment `Item.option_ids` contains four stable option IDs, not display text. The domain rejects an exam item unless it has exactly four unique, non-empty option IDs and a non-empty key contained in those IDs.
- Critical mastery now requires a curriculum-approved `transfer_task` ID on a successful, official, no-hint transfer attempt. A boolean `transfer` flag was insufficient because it did not prove which transfer task had been completed. `Curriculum.transfer_tasks` maps each critical question to its allowed transfer task IDs.
- Rust runtime/build and Browser E2E remain NOT VERIFIED in the current execution environment. The added Rust tests are source changes, not executed test evidence.

## Content-to-domain exam adapter (preview stage)

`src/domain_adapter.rs` maps a validated versioned pack and a caller-supplied question order into `practice_domain::assessment::Exam`. It uses stable `optionId` values, requires exactly four options, checks correct option membership, validates question uniqueness/order, maps the pack major version to the snapshot revision and verifies module weights. It does not randomize or persist; the trusted selection service must own shuffling and immutable snapshot storage.

`POST /api/v1/exams/preview` is explicitly non-official: it returns only the revision, selected order, count, module weights, deadline and objective share. It does not return answer keys, save a session, grade a learner or award a career level. Do not treat this endpoint as the official exam flow. The root Rust adapter tests are written but remain uncompiled/unrun until Cargo is available.
