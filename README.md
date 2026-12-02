# Máy xúc Hyundai

Website giới thiệu máy xúc Hyundai, chạy hoàn toàn bằng các file tĩnh. Alpine.js cung cấp tương tác menu mobile; JavaScript xử lý danh mục, lọc, tìm kiếm và chi tiết máy. Không có backend, tài khoản quản trị hay cơ sở dữ liệu.

Alpine.js 3.14.9 được lưu cục bộ tại `public/vendor/alpine.min.js`, nên phần tương tác không cần tải thư viện từ CDN khi khách truy cập.

## Chạy thử

Mở thư mục này bằng VS Code và chạy với Live Server, hoặc dùng bất kỳ static file server nào. Không mở `index.html` trực tiếp bằng `file://` vì trình duyệt chặn việc đọc dữ liệu JSON.

```powershell
py -m http.server 4173
```

Chạy lệnh trong thư mục project rồi mở `http://localhost:4173`.

## Cập nhật nội dung

- Sửa danh sách máy trong `data/products.json`.
- Thay ảnh trong `public/images/` và sửa trường `image` trong JSON.
- Điền số điện thoại, email, Zalo và Messenger trong `data/site.json`. Để trống kênh nào thì nút tương ứng sẽ không hiển thị.
- Nội dung mới được đưa lên website sau khi cập nhật file và deploy lại.

## Deploy Cloudflare Pages

Tạo Pages project mới, chọn Direct Upload hoặc kết nối Git repository và đặt thư mục output là thư mục gốc của project (không cần build command). Sau khi deploy, thêm domain trong Pages → Custom domains và hoàn tất cấu hình DNS theo hướng dẫn của Cloudflare. Cloudflare cấp chứng chỉ TLS cho hostname; bật Always Use HTTPS để chuyển hướng khách truy cập sang HTTPS.

## Lưu ý dữ liệu

Ảnh và nội dung mẫu được lưu trong project. Ảnh mẫu lấy từ thư viện sản phẩm công khai của HD Hyundai Construction Equipment; hãy xác nhận quyền sử dụng ảnh cho mục đích thương mại trước khi phát hành.
