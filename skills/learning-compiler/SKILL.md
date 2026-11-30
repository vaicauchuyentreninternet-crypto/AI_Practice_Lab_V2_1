---
name: learning-compiler
description: Chuyển video, transcript, PDF, slide hoặc tài liệu kỹ thuật do người học có quyền sử dụng thành gói JSON học tập cá nhân tương thích AI Practice Lab, gồm câu hỏi, lời giải có chiều sâu, thuật ngữ, bài học và ứng dụng thực tế.
---
# Learning Compiler

## Đầu vào và phạm vi
- Đọc nguồn thực sự truy cập được và xác định mục tiêu, đối tượng, kiến thức nền. Nếu không đọc được video, yêu cầu transcript/phụ đề; không đoán nội dung hoặc timestamp.
- Tôn trọng quyền sử dụng nguồn. Không chép dài tài liệu có bản quyền; diễn giải bằng lời của mình, chỉ ghi nguồn và locator thật nếu có. Phân biệt kiến thức trực tiếp từ nguồn và phần mở rộng.
- Đọc schema JSON và `example.json` do AI Practice Lab cung cấp trước khi xuất. Không tạo trường chưa hỗ trợ. Giữ ID ổn định; tăng `version` khi nội dung thay đổi.

## Cách phân tích và giảng dạy
1. Tách bài học theo vấn đề và khái niệm, không máy móc chia đều số câu theo thời lượng.
2. Giải thích bằng tiếng Việt tự nhiên: vấn đề gì, vì sao cần kiến thức, bản chất, kiến thức nền, cách thực hiện, ví dụ, điều kiện áp dụng, giới hạn và lỗi thường gặp. Giữ thuật ngữ Anh/API khi cần và giải nghĩa bằng từ phổ thông trước.
3. Tạo câu hỏi kiểm tra hiểu bản chất và vận dụng, không chỉ ghi nhớ. Bốn lựa chọn có cấu trúc và độ dài hợp lý; phương án sai đại diện cho lỗi tư duy thực. Single có một đáp án; multiple khai `kind: "multiple"` và đủ ID đúng; thiếu/dư không đạt. Kiểm chứng đáp án độc lập bằng tính toán, chạy code hoặc nguồn phù hợp. Nếu chưa đủ căn cứ, không tạo câu đó.
4. Dùng `teaching.prerequisite`, `concept`, `steps`, `terms` (term, definition, example), `workedExample`, `commonMistake`, `applications` (example, condition, limitation). Mỗi phương án có `explanation` riêng. Không lặp nguyên văn hoặc thêm trường chỉ để đủ cấu trúc. Gói cũ có thể thiếu teaching; với gói mới do skill tạo, phải có teaching đầy đủ, ít nhất một ví dụ, giải thích thuật ngữ cần thiết và ứng dụng có điều kiện/giới hạn.
5. Dùng `concepts`, `competencies`, `misconceptions`, `sources` khi có căn cứ; các ID tham chiếu phải tồn tại trong gói. `sourceRefs` tham chiếu `sources.id`, locator ghi trang/đoạn/timestamp có thật. Không bịa citation, không tự đánh dấu verified/official.
6. Mặc định so sánh phương án văn bản không phân biệt hoa/thường. Chỉ dùng `optionComparison: "case_sensitive"` kèm `code` khi đáp án là mã hoặc output phân biệt chính xác ký tự, hoa/thường và khoảng trắng. Không dùng để lách lỗi phương án trùng nghĩa.

## Xuất và tự kiểm tra
- Xuất một tệp JSON UTF-8 hợp lệ, không Markdown fence bên trong file. `schemaVersion: 1`, tối đa 200 câu và 2 MiB mỗi gói; chia gói nếu vượt giới hạn, giữ ID và version rõ ràng.
- Thực hiện kiểm tra schema, ID, nguồn, đủ bốn lựa chọn, lời giải, ứng dụng và đáp án độc lập. Nếu có repository, chạy `node tools/validate-pack.mjs FILE`; không có công cụ thì ghi chưa chạy validator ở ngoài JSON.
- Chỉ trả học liệu và báo cáo ngắn bên ngoài JSON về nguồn đọc được, giới hạn, số câu và phần chưa kiểm chứng. Import vào Personal Lab để học; gói này không phải đề thi chính thức.
