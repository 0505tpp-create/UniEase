# UniEase 7.8 · Giọng AI ngoại tuyến

## Cập nhật ứng dụng

Giải nén UniEase-OneCode-SoftUI-v7.8.zip và đăng nội dung lên cùng địa chỉ HTTPS của UniEase. Giữ nguyên thư mục book/voice và phần mở rộng của từng tệp. Không cần đổi Code.gs. Đóng các tab phiên bản cũ và mở lại khi đang có mạng để trình duyệt lưu tài nguyên cho chế độ ngoại tuyến.

## Cài giọng đọc

1. Mở một ghi chú và bấm loa cạnh Aa. Mở mục **Giọng AI ngoại tuyến**. Cũng có thể vào **Tùy chọn ghi chú → Giọng AI ngoại tuyến → Quản lý**.
2. Chọn **Tải gói AI** để lấy 32 phần dữ liệu từ thư mục book/voice/packs trên trang UniEase của bạn. Nếu bị ngắt, bấm **Tải tiếp**. Bạn cũng có thể bấm **Nhập gói ZIP** rồi chọn nguyên tệp UniEase-OneCode-SoftUI-v7.8.zip hoặc VieNeu-Turbo-INT8.zip đã tải trước đó. Không chọn tệp sao lưu ghi chú. Giữ cửa sổ mở cho đến khi hiện **Đã cài**.
3. Chọn **AI · Việt + Anh**, chọn giọng, tốc độ và bấm **Đọc thành tiếng**. Thử trước với một câu ngắn, ví dụ “Xin chào Việt Nam. Hello world!”. Khi đổi từ tiếng Việt sang tiếng Anh, ứng dụng vẫn dùng giọng đã chọn.
4. Để đọc chữ trong ảnh, hãy kiểm tra kết quả nhận dạng trước khi nghe. Để chỉ nghe một đoạn, bôi đen và chọn **Nghe**.
5. Khi xuất hiện **Đang tạo giọng AI**, máy đang xử lý. Có thể tạm dừng, tiếp tục, đổi tốc độ và dừng. Nếu trình duyệt yêu cầu tương tác, bấm Tiếp tục. Đóng cửa sổ đọc sẽ dừng phát và giải phóng mô hình.

## Dung lượng và giới hạn

- Dữ liệu giọng khoảng 221,2 MB cho cả bốn giọng. Nếu giữ cả tệp ZIP đã tải trên thiết bị, tệp đó chiếm thêm khoảng 221 MB. Bộ nhớ RAM cần khi đọc lớn hơn kích thước tệp.
- Gói lưu trong bộ nhớ trình duyệt, phụ thuộc thiết bị, hồ sơ trình duyệt và địa chỉ ứng dụng. Không đồng bộ gói qua Drive. Nếu dùng cửa sổ riêng tư hoặc xóa dữ liệu trang, có thể cần cài lại. Bấm **Xóa gói AI** trong mục quản lý để chỉ xóa dữ liệu giọng.
- Nội dung được tổng hợp tại máy. Khi dùng nút tải, chỉ có yêu cầu tải tài nguyên tĩnh đến chính trang UniEase. Không cần khóa API.
- Đây là tính năng thử nghiệm. Cần trình duyệt hỗ trợ WebAssembly SIMD, Worker, IndexedDB và DecompressionStream. Một số máy có thể khởi động chậm, thiếu RAM hoặc chờ giữa các đoạn. Khi đó chọn giọng hệ thống. Phát âm tiếng Anh, tên thuốc, chữ viết tắt và số liệu có thể sai. Luôn đối chiếu văn bản gốc.
- Tài nguyên và giấy phép nằm trong book/voice. Bản này dùng VieNeu-TTS v3 Turbo INT8, bộ giải mã MOSS Audio Tokenizer Nano, từ điển rút gọn từ sea-g2p và ONNX Runtime Web.
