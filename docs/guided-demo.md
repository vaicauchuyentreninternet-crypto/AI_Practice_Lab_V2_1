# Học có hướng dẫn: Đọc cảnh báo của mô hình AI

Bản học thử đi qua 5 chặng và 10 câu: chọn nhóm để chia, nhận ra điểm cao che mất lỗi hiếm, đổi ngưỡng cảnh báo, cân nhắc cái giá của hai loại sai, rồi áp dụng vào tình huống mới. Mỗi phương án có phản hồi riêng, không cần viết mã. Ở chặng 3, đổi ngưỡng trên cùng một bộ dữ liệu sẽ thay số cảnh báo đúng, số đơn trễ đã tìm được và số còn sót.

## Mở bài

- Bản HTML độc lập: tải về, mở bằng trình duyệt trên máy tính. Không cần mạng, tài khoản hoặc cài đặt. Tiến độ chỉ nằm trong trình duyệt đó, không tự chuyển sang bản đầy đủ.
- Bản đầy đủ: chạy `python -m http.server 8000` tại thư mục gốc, mở `http://127.0.0.1:8000/site/#guided`. Tiến độ đi theo hồ sơ luyện tập và có trong bản sao xuất từ Cài đặt. Môi trường triển khai tài khoản trực tuyến chưa được kiểm ở mốc này.
- Tạo lại HTML từ cùng mã: `python tools/build-guided-demo.py /path/to/demo.html`.

## Các rủi ro đã tách riêng

1. **Điều chỉnh ngưỡng có thể bị hiểu là luôn tốt hơn.** Ví dụ cho thấy ngưỡng cao tăng tỷ lệ báo đúng từ 60% lên 80%, nhưng giảm tỷ lệ tìm đủ từ 60% xuống 40%. Chặng tiếp theo buộc chọn theo số cảnh báo xem được và thời gian xử lý. Không chia cho 0 khi không có cảnh báo.
2. **Thử lại có thể làm mất thông tin về lần đầu.** Mỗi câu lưu phương án đầu tiên, phương án mới nhất và đã từng giải đúng hay chưa. Hai số ở màn tổng kết không đánh đồng: số đã giải đúng và số đúng ngay lần đầu. Mã `guidedV1` nằm riêng; không dùng cho điểm thi, xét cấp, xếp hạng hay lịch sử ôn cũ.
3. **Demo có thể chỉ chạy trên desktop hoặc cần Internet mà người học không biết.** Kiểm thử đủ 5 chặng và 10 câu, chọn sai, sửa, tải lại và giữ tiến độ trên Chrome desktop với màn hình 360, 390 và 1440 px. Bản HTML được thử trong ngữ cảnh đã tắt mạng. Chưa kiểm trên Safari/iPhone thật hay đo hiệu quả học với người dùng.

Bộ kiểm: `npm run test:all`, `python tests/release.py`, `python tests/guided_browser.py`. Không deploy production hay đổi dữ liệu ngân hàng hiện hành.
