# ANDIEM Intern

## Gợi ý việc làm bằng AI

Trang **Việc làm** có chế độ **Gợi ý AI phù hợp nhất**, xếp hạng tin còn hạn dựa trên kỹ năng, lĩnh vực/vị trí và địa điểm đã lưu trong hồ sơ sinh viên. Trang chi tiết hiển thị kỹ năng khớp, kỹ năng nên bổ sung và lý do đề xuất. Điểm số chỉ mang tính tham khảo; cập nhật hồ sơ để nhận gợi ý sát hơn.

## Chạy website kèm backend

Chức năng giấy xác nhận cần API và SQLite; mở `index.html` bằng `file://` hoặc chỉ triển khai trên GitHub Pages sẽ không chạy được API.

1. Cài Node.js 22.13 trở lên.
2. Tại thư mục dự án, chạy `npm install`.
3. Chạy `npm run dev`, sau đó mở `http://localhost:3000`.
4. Chế độ phát triển tạo tài khoản demo cục bộ:
   - Admin: `admin@gmail.com` / `123`
   - Giảng viên: `giangvien@gmail.com` / `123`
   - Doanh nghiệp: `nhatuyendung@gmail.com` / `123`
5. Sinh viên đăng ký qua website, nhập MSSV. Môi trường phát triển chấp nhận mật khẩu từ 3 ký tự (ví dụ `123`); production luôn yêu cầu tối thiểu 8 ký tự.

SQLite và PDF được lưu ngoài thư mục mã nguồn, mặc định tại `%USERPROFILE%\.hutech-intern-data` trên Windows hoặc `~/.hutech-intern-data` trên Linux/macOS.

## Đăng nhập Google

Tạo OAuth Client ID loại **Web application** trong Google Cloud Console và thêm `http://localhost:3000` vào **Authorized JavaScript origins** khi chạy local. Đặt client ID trước khi khởi động backend:

```powershell
$env:GOOGLE_CLIENT_ID = 'your-client-id.apps.googleusercontent.com'
npm run dev
```

Nút Google chỉ hiện ở tab sinh viên sau khi máy chủ được cấu hình. Email Google phải được xác minh và khớp với tài khoản sinh viên đã đăng ký; hệ thống không dùng Google để tự tạo tài khoản hoặc cấp vai trò quản trị.

## Luồng cấp giấy

1. Admin mở **Giấy xác nhận hoàn thành thực tập** trong dashboard; chọn sinh viên, tự nhập/chọn tên doanh nghiệp và giảng viên từ gợi ý tài khoản hiện có, rồi nhập đơn vị/thời gian thực tập.
2. Doanh nghiệp và giảng viên đăng nhập tài khoản được phân công, mở **Đánh giá thực tập** và gửi điểm cùng nhận xét.
3. Admin đánh dấu kỳ thực tập **HOAN_THANH**. Nút cấp giấy chỉ dùng được khi đã có đủ hai đánh giá.
4. PDF được tạo với số giấy, QR và mã SHA-256. Admin có thể tải PDF/QR từ dashboard, thu hồi hoặc cấp lại; bản cũ vẫn tra được trạng thái.
5. Sinh viên mở **Giấy xác nhận thực tập** để tải PDF. Khách quét QR để xem trạng thái; có thể tải PDF lên trang tra cứu để đối chiếu hash của đúng tệp.
6. Trang sinh viên hiển thị từng kỳ thực tập, trạng thái hai đánh giá, giấy mới nhất và bước tiếp theo; nếu chưa có kỳ thực tập, trang hướng dẫn quản trị viên cần tạo và phân công kỳ trước.

Thay đổi điểm sau khi cấp sẽ tự động thu hồi giấy còn hiệu lực. Thao tác cấp, thu hồi, sửa điểm và thay đổi trạng thái được ghi vào nhật ký máy chủ. MSSV chỉ hiển thị đã che trên trang công khai. PDF nêu rõ xác nhận hệ thống không phải chữ ký số/chữ ký pháp lý.

## Tài khoản quản trị và triển khai thật

Tài khoản demo chỉ được seed khi máy chủ chạy ở chế độ không phải production và mặc định chỉ bind vào `127.0.0.1`. Không dùng mật khẩu demo trong môi trường thật.

Tạo tài khoản quản trị bằng mật khẩu ngẫu nhiên chỉ hiển thị một lần:

```powershell
npm run create-user -- --email admin@your-domain.edu --name "Quản trị viên" --role admin
```

Tạo giảng viên/doanh nghiệp tương tự với `--role lecturer` hoặc `--role employer`. Tài khoản sinh viên tạo bằng `--role student` cần thêm `--student-number MSSV`. Hãy lưu mật khẩu do CLI in ra an toàn.

Máy chủ production cần Node.js, HTTPS, ổ đĩa bền vững và cấu hình môi trường tối thiểu:

- `NODE_ENV=production`
- `PUBLIC_BASE_URL=https://ten-mien-cua-ban`
- `HUTECH_DATA_DIR` trỏ tới nơi lưu bền vững cả database SQLite lẫn PDF
- `PORT` và `TRUST_PROXY=1` nếu chạy sau reverse proxy tin cậy

Sao lưu đồng bộ database và thư mục `certificates`. Không triển khai riêng website lên GitHub Pages cho luồng này: GitHub Pages không chạy Node API. Cần chạy Node service và định tuyến cùng miền (reverse proxy) để cookie phiên và QR xác minh hoạt động đúng.

Tài khoản đã đăng ký trước đây chỉ tồn tại trong `localStorage` không tự được chuyển sang database mới. Sinh viên cần đăng ký lại hoặc được quản trị viên tạo trên backend; không nhập vai trò/mật khẩu từ trình duyệt cũ làm dữ liệu tin cậy.
