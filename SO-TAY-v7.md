# Sổ Tay v7 · Hướng dẫn cập nhật

Đây là bản tích hợp thử trên nền UniEase OneCode SoftUI v6. Tất cả thay đổi nằm trong ứng dụng web. Giữ nguyên URL Apps Script của bản cũ. Chức năng thu hồi phiên Drive yêu cầu phía máy chủ v8 như trước.

## Trước khi thay phiên bản

1. Mở khóa đầy đủ kho cũ. Xuất một bản ZIP toàn bộ ghi chú, ảnh và thùng rác. Giữ bản gốc ở nơi riêng tư.
2. Cập nhật toàn bộ tệp của ứng dụng tại địa chỉ GitHub Pages cũ. Đóng các tab UniEase rồi mở lại. Kiểm tra mục ✦ có ô Tìm lệnh.
3. Thử với ghi chú mẫu. Kiểm tra trước khi ghi lên Drive chính. Cập nhật các máy trước khi sử dụng định dạng mới. Máy chạy phiên bản cũ có thể bỏ định dạng mới hoặc từ chối tệp có dữ liệu kiểm tra không khớp.
4. Nếu cần quay lại, xuất riêng những thay đổi mới, khôi phục bộ mã và dữ liệu sao lưu trước khi nâng cấp. Không ghi đè dữ liệu trên Drive khi chưa đối chiếu.

## Viết và tổ chức

- Gõ / để xem lệnh ngay tại con trỏ. Gõ @ kèm tên thuốc để chọn hoạt chất. Trong ✦ tìm lệnh không dấu hoặc chọn Thanh công cụ để ẩn, hiện nút.
- Trên máy tính, đưa chuột đến đoạn văn rồi kéo nút ⠿ ở mép phải để đổi thứ tự các khối cấp ngoài cùng. Với ảnh hoặc ô bảng, kéo ↔ để đổi chiều rộng. Trên điện thoại có thể dùng Di chuyển khối và Kích thước ảnh.
- Bảng → Di chuyển, gộp và tô màu → Gộp nhiều hàng và cột. Vùng gộp bắt đầu từ ô đang chọn, nằm trong cùng nhóm hàng. Tách ô giữ nội dung trong ô đầu. Tách vùng đã gộp trước khi gộp vùng tiếp theo.
- Bôi đen văn bản thuần để chia hai hoặc ba cột. Màn hình nhỏ tự hiển thị một cột. Thao tác áp dụng cho chữ, không giữ nguyên các định dạng con.
- Lưu trữ giữ thư mục gốc, ẩn mục khỏi danh sách thường. Vào Đã lưu trữ và chọn Đưa ra khỏi lưu trữ để khôi phục. Thư mục Lưu trữ thủ công từng tạo ở bản v6 vẫn giữ nguyên.
- Tìm kết hợp bằng cách nhập nhiều điều kiện, ví dụ `in:"Hồi sức" has:ảnh #ôn -cũ`. Tất cả điều kiện phải khớp. Dấu trừ loại trừ từ. Gõ `has:pdf 7d` để tìm ghi chú có PDF cập nhật trong 7 ngày qua.
- Bản đồ kiến thức hiển thị các ghi chú đang mở khóa. Chọn một nút để mở, kéo nền để di chuyển, bấm + hoặc − để chỉnh tỷ lệ. Đưa chuột lên liên kết trong ghi chú để xem trước.

## Tệp và xuất bản

- Tìm trong tệp → Quét tệp chưa có chỉ mục. Tự nhận dạng ảnh mới mặc định tắt. Bộ OCR tiếng Việt và PDF.js tải khi cần, có thể cần mạng trong lần đầu. Chỉ mục được lưu tại máy và có nút xóa. PDF scan chưa có lớp chữ cần nhận dạng riêng từng ảnh. Luôn đối chiếu số và đơn vị.
- Trong trang PDF có lớp chữ, chọn Tô theo chữ rồi chọn cụm văn bản do trình đọc tách. Có thể tô vùng bằng tay. Đây là lớp đánh dấu riêng, không sửa PDF gốc. Văn bản xoay hoặc dàn nhiều cột có thể lệch vùng đánh dấu.
- Tệp dùng chung cho biết các ghi chú đang tham chiếu cùng một tệp theo mã nội dung. Chỉ nhận ra bản giống hệt nhau sau xử lý ảnh.
- Xuất Word hỗ trợ ảnh JPEG, bảng, tiêu đề, chữ đậm, nghiêng, gạch dưới, tô sáng, chỉ số trên và dưới. Màu, cột và bố cục phức tạp có thể khác. Dùng ZIP để sao lưu dữ liệu gốc.

## Học tập

- Bôi đen câu → Điền khuyết. Dùng dạng “{{A}} và {{B}}” để tạo hai thẻ riêng. Mở ảnh từ danh sách tệp để che vùng, xem đáp án và che lại.
- Lịch học FSRS dùng ts-fsrs 5.2.0. Thẻ cũ giữ ngày hẹn đã có. Lần chấm đầu tiên bằng v7 bắt đầu trạng thái FSRS khi chưa có lịch sử tương thích. Lịch tháng và biểu đồ 14 ngày dựa trên nhật ký cục bộ, tối đa 3.000 lượt.
- Việc đánh giá Quên, Khó, Tốt, Dễ điều chỉnh lịch. Trắc nghiệm tự luyện không tự chấm lịch FSRS.

## Kết nối UniEase

- Từ một tiện ích, mở ghi chú nhanh và chọn ↓ Kết quả. Có thể chọn lưu thêm các trường được hỗ trợ để mở lại. Khi đóng ghi chú, kéo nút bút nổi để đặt lại vị trí và chạm để mở.
- Khôi phục hỗ trợ ô số, một số danh sách, radio và checkbox có mã ổn định. Riêng Chuyển đổi tốc độ truyền còn lưu chế độ tính, chiều và hệ số dây. Không đảm bảo khôi phục mọi lựa chọn động hoặc tùy chỉnh của từng tiện ích. Đối chiếu thông số, đơn vị và kết quả trước khi dùng. Không lưu dữ liệu nhận diện người bệnh.
- Liên kết thuốc đọc lại phiếu đã liên kết có trên máy khi mở. Cập nhật Thư viện thuốc để có dữ liệu mới. Bản sao văn bản giữ thời điểm chèn, không tự thay đổi theo nguồn.

## Đồng bộ và khôi phục

- ✦ → Đồng bộ tùy chọn mặc định tắt. Bật trên cả hai máy trước lần lưu và nhận. Chọn Chỉ đăng nhập → Gộp từ Drive nếu máy đang có thay đổi. Xem lại rồi mới lưu lên Drive. Trên máy mới, mở Sổ Tay và bật tùy chọn trước khi tải.
- Phần kèm theo gồm lịch ôn và nhật ký, mẫu riêng tham chiếu ghi chú, các đoạn viết tắt, nét tô PDF, vùng che ảnh, lối tắt, trạng thái lưu trữ và một số tùy chỉnh giao diện. PIN, chỉ mục OCR, lời nhắc và các tab đang mở thuộc về thiết bị. Tắt đồng bộ giữ bản tùy chọn trước đó trên Drive. Tệp ZIP ghi chú không thay thế việc đồng bộ tùy chọn.
- Gộp ưu tiên tùy chọn trên máy nếu trùng, lấy trạng thái ôn gần nhất theo thời gian máy. Tải thay thế nhận tùy chọn từ Drive khi có. Có thể hoàn tác lần nhận tùy chọn gần nhất. Kiểm tra đồng hồ thiết bị khi ôn trên nhiều máy.
- Nếu lỗi lưu ghi chú chính đang chỉnh sửa, ứng dụng cố ghi bản nháp riêng trong IndexedDB. Mở Khôi phục bản nháp để đối chiếu với ghi chú còn tồn tại. Không đảm bảo phục hồi khi hết bộ nhớ hoặc dữ liệu trình duyệt bị xóa. Phiên máy dùng chung không ghi bản nháp lâu dài.

## Mức kiểm thử

Dữ liệu thử trong Chromium trên máy tính và kích thước màn hình điện thoại. Luồng Drive sử dụng dữ liệu mô phỏng. Cần kiểm thử trên tài khoản Google, Safari và Android thật trước khi coi là bản ổn định. Các chức năng v6 không thay đổi vẫn được mô tả trong SO-TAY-v6.md. Khi khác nhau, dùng hướng dẫn v7.
