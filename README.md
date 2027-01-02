# UniEase cho GitHub Pages
 
Xem [hướng dẫn Sổ Tay v7](SO-TAY-v7.md) trước khi nâng cấp. Phiên tạm trên máy dùng chung có cách lưu dữ liệu riêng.

Ứng dụng web tĩnh, có thể cài lên màn hình chính. Không cần npm hay bước build. Mở qua HTTPS để dùng đầy đủ tính năng.

## Đưa lên GitHub

1. Giải nén trên máy và tạo repository riêng, ví dụ `UniEase`. Trong GitHub Desktop, tạo hoặc sao chép repository về máy.
2. Chép toàn bộ nội dung đã giải nén vào thư mục repository. Kiểm tra `index.html`, `offline.js`, `manifest.webmanifest`, `book/`, `fonts/` và `tools/` nằm ngay cấp gốc. Giữ tên tệp và cấu trúc thư mục. Chỉ đưa mã ứng dụng lên GitHub. Giữ riêng các bản sao lưu, hồ sơ, mã truy cập và Apps Script.
3. Commit rồi chọn **Publish repository** hoặc **Push origin**. Kiểm tra quyền phân phối tài liệu và ảnh trước khi công khai. Dùng GitHub Desktop để tải đủ 106 ảnh trong một lần.
4. Trong repository, mở **Settings → Pages → Deploy from a branch**, chọn **main** và **/(root)** rồi **Save**. Nếu dùng tên nhánh khác, chọn nhánh đã chứa ứng dụng.
5. Mở URL do Pages hiển thị, ví dụ `https://TEN-TAI-KHOAN.github.io/UniEase/`. Kiểm tra Ghi chú, Thư viện thuốc, Wiki eMed và một công cụ tính trước khi chuyển dữ liệu. Thêm lại biểu tượng màn hình chính từ địa chỉ mới.

[Hướng dẫn GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Đăng nhập bằng một mã

1. Cập nhật bản này tại đúng địa chỉ UniEase cũ, đóng các tab UniEase rồi mở lại. Giữ dữ liệu trình duyệt cũ cho đến khi đăng nhập thành công ở máy mới.
2. Nếu đã có mã liên thiết bị, nhập trực tiếp. Nếu chỉ có mã nhanh, trên trình duyệt đã tạo mã, chọn **Ghi chú → Drive → Chuyển mã cũ hoặc đặt mã**, nhập mã nhanh. Để trống hai ô tiếp theo để dùng lại mã hoặc nhập một cụm từ mới hai lần. Chọn **Kích hoạt trên mọi thiết bị**. Kiểm tra đúng kho trước khi xác nhận. Mã liên thiết bị trước đó của kho sẽ bị thay thế. Mã đã thuộc kho khác sẽ bị từ chối.
3. Trên thiết bị khác chọn **Đăng nhập và tải ghi chú**. Nếu có dữ liệu cục bộ, kiểm tra kho và nội dung trước khi xác nhận thay thế. Chọn **Chỉ đăng nhập** để giữ ghi chú tại chỗ. Lưu thay đổi lên Drive thủ công trước khi rời máy.
4. Dùng cửa sổ riêng tư trên máy dùng chung. Đóng toàn bộ cửa sổ riêng tư khi xong. Đăng xuất chỉ kết thúc phiên Drive, dữ liệu tải về vẫn lưu trên máy. Không sử dụng mã dễ đoán. Chọn một cụm từ riêng có ít nhất 15 ký tự. Người biết mã có thể tải, thay đổi ghi chú và thao tác trên thư viện chung.
5. Nếu máy cũ đã mất dữ liệu trình duyệt hoặc chuyển từ tên miền khác mà chưa kích hoạt, dùng **Thiết lập lần đầu hoặc khôi phục** với UE2 của chính kho đó một lần. Không gửi mã qua chat. Nếu mất cả hai, liên hệ quản trị viên để kiểm tra bản lưu UE2.

## Chuyển dữ liệu

Trang cũ và trang mới khác tên miền. Dữ liệu cục bộ sẽ không tự chuyển. Giữ cả trang cũ và các bản sao lưu đến khi kiểm tra xong.

- Trên trang cũ, mở khóa PIN nếu có. Vào **Ghi chú → Drive → Xuất tệp**, chọn **Toàn bộ kho và thùng rác** và **ZIP**. Kiểm tra số ghi chú và ảnh trước khi rời trang.
- Vào **Thư viện thuốc → Drive và tệp → Xuất ZIP** để giữ cả bản nháp, ảnh và PDF. Hai bản ZIP chứa dữ liệu riêng tư, hãy cất ở nơi an toàn.
- Trên trang mới, dùng **Thêm từ JSON hoặc ZIP** trong Ghi chú và **Khôi phục thư viện từ ZIP** trong Thư viện thuốc. Kiểm tra lại nội dung, ảnh và PDF. Thiết lập lại PIN, giao diện, ghim và mã nhanh nếu cần. Lịch sử tiện ích và công việc cục bộ nằm ngoài hai bản ZIP.
- Nếu Drive đã có đủ ghi chú mới nhất, có thể đăng nhập và chọn **Tải bản mới nhất về máy** thay cho nhập ZIP. Thao tác này thay thế toàn bộ ghi chú trên thiết bị. Tránh đẩy kho trống lên Drive. Hãy chuyển mã nhanh ở trình duyệt cũ trước khi đổi thiết bị. Có thể dùng **Tải lại thư viện chung** để lấy bản đã công bố.
- Kết nối Drive dùng Apps Script đang cấu hình trong UniEase. Bản GitHub giữ nguyên cấu hình này. Kiểm tra đăng nhập và tải dữ liệu trước khi ghi lên Drive.

## Hoạt động ngoại tuyến và cập nhật

Trang chính và Ghi chú được lưu sau khi cài bộ nhớ đệm thành công. Mở các tiện ích và từng ảnh cần dùng khi có mạng để lưu cho lần sau. Trình duyệt có thể thu hồi bộ nhớ đệm. Drive và liên kết ngoài cần mạng.

Khi phát hành bản mới, giữ nguyên tên miền và đường dẫn, cập nhật giá trị `revision` trong `offline.js` và danh sách tệp nếu thêm hoặc bỏ tài nguyên. Sau khi tải bản cập nhật, đóng mọi tab UniEase và mở lại. Tránh xóa dữ liệu trang khi chưa sao lưu.

Các dự án tại cùng tên miền github.io dùng chung vùng lưu trữ trình duyệt. Ưu tiên tên miền riêng nếu các ứng dụng khác trên cùng tên miền có thể đọc hoặc xóa dữ liệu chung. Bộ nhớ đệm của UniEase được đặt tên theo đường dẫn dự án.

## Bản 7.1 · Soft UI và mã nhanh

Giữ nguyên Apps Script, URL UniEase và dữ liệu trình duyệt cũ khi nâng cấp. Không xóa dữ liệu trang web. Sau khi cập nhật, đóng các tab UniEase rồi mở lại. Nếu mã nhanh chỉ lưu ở trình duyệt ban đầu, vào Drive → Chuyển mã cũ hoặc đặt mã trên trình duyệt đó. Khi máy chủ từ chối mã, ứng dụng có thể nhận ra mã nhanh lưu tại máy và đề nghị chuyển mã. Kiểm tra đúng kho trước khi xác nhận vì mã liên thiết bị trước đó của kho sẽ bị thay thế. Nếu không còn dữ liệu cũ, dùng UE2 gốc đúng kho để khôi phục. Không gửi mã cho người khác.

Soft UI áp dụng hiệu ứng nổi, nhấn chìm và trạng thái chọn cho các điều khiển chung trong UniEase, Sổ Tay và tiện ích nhúng. Tắt Hiệu ứng chuyển động để chuyển trạng thái tức thì.
