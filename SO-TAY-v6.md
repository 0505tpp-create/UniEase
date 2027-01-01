# UniEase · Sổ Tay v6

Bản thử tích hợp trên OneCode SoftUI v5. Giữ giao diện và dữ liệu gốc. Mở nút ✦ cạnh tên danh sách hoặc trên thanh ghi chú để tìm bộ công cụ.

## Cập nhật và quay lại

1. Trên phiên bản hiện tại, mở khóa ghi chú và xuất ZIP toàn bộ kho kể cả thùng rác. Giữ ZIP ở nơi riêng tư. Kiểm tra số ghi chú và tệp trước khi tiếp tục.
2. Chép toàn bộ ứng dụng trong ZIP vào cùng thư mục GitHub Pages cũ. Giữ đúng địa chỉ, giao thức, tài khoản trình duyệt và tên miền. Đóng mọi tab UniEase rồi mở lại. Khi thấy nút ✦, tạo một ghi chú thử và mở lại sau khi tải trang.
3. Cập nhật tất cả máy trước khi đồng bộ. Bản cũ có thể bỏ định dạng mới hoặc từ chối đọc bản có liên kết tiện ích, vùng che hay định dạng mới. Nếu cần quay lại, giữ riêng bản sao v6, dùng bộ mã v5 và bản sao lưu trước khi nâng cấp. Không tải bản cũ đè lên Drive.
4. Mã Apps Script nằm riêng. Giao diện dùng được với máy chủ OneCode v7. Muốn quản lý phiên Drive, sao lưu mã máy chủ hiện tại và so sánh với v7 nếu từng có chỉnh sửa riêng. Thay nội dung tệp máy chủ tương ứng bằng bản v8. Cập nhật bản triển khai Web App hiện hữu bằng phiên bản mới, giữ URL /exec và Script Properties cũ. Không chạy lại khoiTao vì hàm này đổi mã ADMIN. Không đặt tệp .gs vào GitHub Pages.

## 1. Lưu và liên kết

- Máy mới có thể chọn Đăng nhập và tải ghi chú. Máy đã sửa ngoại tuyến nên chọn Chỉ đăng nhập → Gộp từ Drive. Đọc số thay đổi trước khi xác nhận. Gộp có thể áp dụng cả thao tác xóa từ thiết bị khác. Hoàn tác thay ghi chú chỉ giữ lần thay gần nhất.
- Nếu hai máy cùng sửa một trường, kiểm tra mục ✦ → Giải quyết xung đột. Khi cả hai bản còn nội dung, ứng dụng giữ hai bản để so sánh. Đã đối chiếu chỉ bỏ cờ cảnh báo. Sau khi kiểm tra, chủ động lưu lên Drive. Nút Tải bản mới nhất vẫn thay toàn bộ dữ liệu cục bộ.
- Vòng tròn rỗng đánh dấu ghi chú chưa được xác nhận theo bản Drive gần nhất trên máy. Trạng thái phản ánh lần kiểm tra cuối. Tệp đã có trên Drive được tái sử dụng theo cơ chế v5. Nội dung văn bản được lưu trong bản chụp chung.
- Máy dùng chung nên mở cửa sổ riêng tư, vào Drive → Mở Sổ Tay trên máy dùng chung trước khi nhập mã. Có thể mở thẳng địa chỉ UniEase với ?session=temporary. Phiên tạm chỉ dành cho ghi chú, lưu trong bộ nhớ của tab, khóa sau khoảng 5 phút khi đã đăng nhập. Tải lại, đóng tab hoặc kết thúc phiên làm mất thay đổi chưa gửi. Xác nhận đã lưu lên Drive trước khi rời máy. Tệp đã tải xuống vẫn ở máy. Phiên thường giữ dữ liệu trên máy sau đăng xuất.
- Với máy chủ v8, đăng nhập lại để thấy Phiên Drive đang mở. Tối đa 16 phiên v8 mỗi kho, hiệu lực 24 giờ. Thu hồi ngắt các yêu cầu Drive tiếp theo của phiên đã chọn. Thao tác này không xóa bản đã tải, không ngăn người biết mã đăng nhập lại và không kiểm soát ứng dụng cũ. Khi mất mã hãy đổi mã. Danh mục phiên dựa trên kích thước cửa sổ và thời điểm đăng nhập.

## 2. Soạn thảo

- Bôi đen để định dạng, ghim đoạn, che đáp án hoặc đưa vào Ngăn tạm. Khi đọc, chạm vùng che để hiện đáp án hoặc chạm tiêu đề để thu gọn phần bên dưới. Chọn riêng văn bản thuần khi dùng Che, Ghim, Dán kiểu và 2 cột vì các lệnh này thay vùng chọn bằng chữ.
- Gõ / rồi dấu cách để chọn lệnh. Gõ /mau, /kyhieu, /bang, /anh, /h1, /h2, /viec, /ghichu, /flashcard, /thuoc, /emed, /crcl, /truyendich hoặc /btiemdien rồi dấu cách hay Enter. Gõ [] và dấu cách để tạo checklist. Gõ ;tên và dấu cách để dùng đoạn viết tắt đã lưu.
- Dùng ✦ → Di chuyển khối để kéo hoặc bấm mũi tên. Trong bảng, đặt con trỏ vào ô rồi bấm biểu tượng bảng. Gộp hai ô kề nhau và tách trước khi đổi cấu trúc tiếp. Tách giữ nội dung trong ô đầu.
- Ctrl + K mở bộ công cụ, Ctrl + Shift + F tìm, Ctrl + S lưu trên thiết bị, Ctrl + P in và Ctrl + N tạo mới nếu trình duyệt cho phép. Trình duyệt có thể ưu tiên phím tắt riêng.

## 3. Liên kết và tìm

- Gõ [[ để chọn ghi chú. Dùng #tên_thẻ và xem ✦ → Ghi chú liên quan. Sơ đồ hiển thị tối đa 8 nhánh gần nhất trong danh sách liên quan. Kéo thư mục cùng cấp để sắp xếp.
- Các bộ lọc dùng riêng gồm today, 7d, in:Tên thư mục, has:ảnh, has:pdf, is:ghim, is:chưaxong. Tìm gần đúng hỗ trợ từ đơn từ 5 ký tự với một lỗi thêm, thiếu hoặc thay ký tự. Tìm nội dung tệp sau khi nhận dạng ảnh hoặc quét PDF trong phiên.
- Nhấp phải trên máy tính hoặc nhấn giữ trên điện thoại để xem các thao tác theo ngữ cảnh. Lưu trữ chuyển vào thư mục Lưu trữ, vẫn có trong Tất cả ghi chú.

## 4. UniEase

- Khi mở tiện ích, bấm Ghi chú nhanh, rồi ◱ để thu thành cửa sổ nổi. Kéo tiêu đề để di chuyển, dùng nút quay lại để cất cửa sổ. Mở ✦ để xem ghi chú đã gắn. Nút ↓ Kết quả hiển thị bản xem trước có thể sửa.
- Đây là bản sao nội dung đang hiển thị. Kiểm tra đơn vị, thông số, chế độ và kết quả trước khi dùng. Chỉ lưu ô số để điền lại khi đã chọn tùy chọn đó. Các ô có mã khớp và đang hiển thị mới được điền, không tự khôi phục đầy đủ chế độ hoặc các lựa chọn. Nhãn v6 là phiên bản giao diện, không chứng nhận phiên bản công thức. Một số tiện ích cần dán kết quả thủ công. Không lưu thông tin định danh người bệnh.
- Gõ @Amikacin rồi dấu cách để tra cứu. Có thể mở eMed, chèn liên kết hoặc lưu tên hoạt chất và biệt dược kèm ngày. Liều và hướng dẫn đầy đủ tra ở nguồn liên kết.

## 5. Tệp và học tập

- Bấm ảnh trong chế độ chỉnh sửa để cắt, xoay, vẽ, chỉnh chiều rộng, đọc chữ. Chọn JPEG gốc trong Bố cục trang trước khi thêm ảnh JPEG. Các định dạng ảnh khác được chuyển thành JPEG. OCR tiếng Việt tải thành phần nhận dạng qua mạng. Kiểm tra chữ và số trước khi lưu.
- Chọn PDF → Đọc và tìm trong PDF để đọc tại chỗ. Tô vùng được lưu trên thiết bị. Bình luận lưu thành đoạn trong ghi chú. Tìm được PDF có lớp chữ. PDF.js đi kèm và tải khi cần. Tệp gốc giữ nguyên.
- Bôi đen đáp án → Thẻ. Ôn theo lịch, đảo chiều, theo thư mục hoặc luyện trắc nghiệm từ các đáp án đã nhập. Cần ít nhất hai đáp án khác nhau. Che hình dùng trong lượt học hiện tại. Lịch và thống kê theo thiết bị.
- Ngăn tạm, chỉ mục tìm nội dung tệp và vùng che ảnh hết hiệu lực khi tải lại. Bộ lọc, mẫu riêng, đoạn viết tắt, ghim trang chủ, bố cục, nhắc việc, nét tô PDF và lịch học thuộc tùy chọn cục bộ. Nhắc việc hoạt động khi Sổ Tay đang mở. Dùng ZIP để sao lưu ghi chú và tệp.

## Phạm vi kiểm tra

Đã kiểm tra bằng Chromium với dữ liệu thử, mô phỏng Drive và Apps Script. Kiểm tra thêm bằng kho thử trước khi dùng máy chủ thật. Chưa kiểm tra trên Safari iOS, Android thật, OCR trực tuyến hay tài khoản Google của người dùng.
