# Codex instructions — AI Practice Lab

1. Read the current checkpoint at the top of `CODEX_PROGRESS.md`, then `CODEX_HANDOFF_NEXT.md` and the relevant section of `docs/MASTER_PLAN.md`. They supersede older deployment and progress notes. Build contract-first, test-first, local-first; unavailable external environments do not block writing independent domain code. Release gates still require real evidence.
2. Do not re-read the entire repository or print large JSON/source files. Use `rg`, targeted `sed`, and small Python/Node summaries. Read only the files named for the active task.
3. Preserve the current architecture, working features, user data, and historical exam results. Do not create a new project or replace the app with a mockup.
4. Work in small, independently testable batches. For question content, process at most 20–30 IDs per batch and record completed IDs in `CODEX_PROGRESS.md`.
5. Run targeted tests after each batch; run the full release suite after each phase. Never weaken or delete tests to obtain PASS.
6. Never invent test results, sources, Supabase configuration, repository URLs, or production status. Do not put service-role keys, database passwords, or other secrets in source code, chat, logs, or commits.
7. Keep responses concise: report changed files, commands and test counts, unresolved blockers, and the single next action. Do not paste full files or generated datasets into chat.


## Quy tắc biên tập tiếng Việt cho người mới

8. Không dịch từng từ từ tiếng Anh sang tiếng Việt. Viết lại câu theo cách người Việt thường nói, giữ nguyên ý kỹ thuật nhưng ưu tiên câu ngắn, chủ thể rõ và dữ kiện cụ thể.
9. Không giả định người học đã biết thuật ngữ. Khi thuật ngữ cần thiết, giải thích ngay lần đầu bằng tiếng Việt dễ hiểu; giữ tên tiếng Anh/API trong ngoặc hoặc khối mã khi cần đối chiếu tài liệu quốc tế.
10. Câu hỏi phải nêu rõ người học cần tìm gì, dữ kiện nào được dùng và đơn vị/kết quả cần trả lời. Tách đoạn mã khỏi phần văn xuôi; không nhét nhiều thuật ngữ vào một câu nếu có thể diễn đạt đơn giản hơn.
11. Câu trắc nghiệm một đáp án phải có đúng bốn phương án, chỉ một phương án đúng. Ba phương án nhiễu phải hợp lý, đại diện cho lỗi suy luận thường gặp; không dùng phương án vô lý, trùng nghĩa, trùng chỉ số hoặc dễ loại chỉ vì dài/ngắn khác thường.
12. Mỗi câu phải có lời giải theo từng bước, định nghĩa thuật ngữ xuất hiện trong bài, ví dụ áp dụng và lỗi thường gặp. Định nghĩa phải giải thích bằng lời phổ thông trước, sau đó mới nêu công thức hoặc tên kỹ thuật. Không dùng một thuật ngữ khó khác để định nghĩa thuật ngữ đang giải thích.
13. Khi biên tập nội dung cũ, giữ nguyên ID, đáp án đúng, logic chấm điểm và mã tham chiếu trừ khi có bằng chứng lỗi. Nếu sửa đáp án hoặc ý nghĩa, phải có test độc lập và tăng bank revision; không sửa âm thầm dữ liệu lịch sử.
14. Không tuyên bố toàn bộ nội dung đã được con người hiệu đính từng câu nếu chỉ mới chạy validator. Báo riêng kiểm tra cấu trúc, kiểm tra tính toán, rà soát biên tập và kiểm thử trình duyệt.

15. Assessment domain dùng `option_ids` ổn định, không dùng text hiển thị làm scoring key; đề thi mới phải có đúng bốn option ID duy nhất.
16. Critical mastery phải tham chiếu `transfer_task` ID đã được curriculum duyệt; không thay bằng boolean do client tự khai.
17. Career Path local counters chỉ mang tính thông tin. Không dùng dữ liệu IndexedDB hoặc request do client tự gửi để cấp level award chính thức.
18. `domain/career-levels.json` là policy nguồn; giữ `site/data/career-levels.json` byte-identical và chạy `tests/career.test.mjs` khi sửa policy.
