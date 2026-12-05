# Cổng học sinh trên Cloudflare Workers Free và Firebase Spark

GitHub Pages phục vụ giao diện. Worker nhận đăng nhập, xác minh phiên Firebase và đối chiếu tab `Thông tin học sinh` lúc mở bài. Cổng cấp quyền theo từng trang. Các lần kiểm tra đến sát nhau dùng một lượt đọc Sheets bắt đầu sau khi nhóm yêu cầu đã đến. Bài đang làm giữ nguyên tiến độ khi trạng thái ở Sheets thay đổi.

## Thiết lập Worker

1. Đăng nhập Wrangler bằng Cloudflare Free. Dùng địa chỉ Worker `workers.dev`. Dự án Firebase `ht-english-library` vẫn ở Spark và bật Email/Password. API key máy chủ giới hạn ở Identity Toolkit API.
2. Worker dùng service account riêng có quyền xem người dùng Firebase Authentication và quyền lấy token ngắn hạn cho service account Viewer của Sheets. Viewer của Sheets giữ quyền chỉ đọc tệp. Thiết lập các Workers Secrets `GOOGLE_SERVICE_ACCOUNT`, `STUDENT_SHEET_ID` và `STUDENT_AUTH_API_KEY`. Mã và gói GitHub Pages không chứa các giá trị này.
3. Khi thử riêng một tài khoản, đặt `PILOT_STUDENT_ID` trong Workers Secrets và giữ `BULK_ENABLED=false`. Điền URL `/studentAccess` của Worker trong `assets/student-endpoint.js` sau khi triển khai. Kiểm tra đăng nhập thật và quyền mở bài trước khi gỡ giới hạn thử nghiệm.
4. Để mở rộng sau thử nghiệm, gỡ `PILOT_STUDENT_ID` và triển khai với `BULK_ENABLED=true` trong thời gian cấp theo lô. Sau khi cấp xong, đưa `BULK_ENABLED` về `false`. Sau khi kiểm tra và merge, dùng workflow **Publish reviewed library to GitHub Pages (manual only)** để phát hành `main`.

## Quản lý tài khoản

Sau khi thay đổi học sinh mới trong tab `Thông tin học sinh`, người phụ trách chạy `npx firebase login` bằng tài khoản có quyền tạo người dùng Firebase, rồi chạy `node tools/enroll-students.mjs --one STUDENT_ID`. Tài khoản đã tồn tại giữ nguyên mật khẩu. Khi được phép chạy cấp theo lô, dùng `node tools/enroll-students.mjs --all`. Kết quả báo số tài khoản và các dòng cần đối chiếu. Chỉ dùng báo cáo này nội bộ.

Với học sinh nghỉ, cập nhật cột trạng thái trong Sheets theo quy trình của trường. Khi mở bài mới, Worker kiểm tra trạng thái lại. Nếu học sinh trở lại `Đang học`, phiên còn hợp lệ tiếp tục dùng được trên bài mới.

Mật khẩu được chuẩn hóa về số Việt Nam dạng nội địa có số `0` đầu. Các ô không đủ điều kiện được bỏ qua để xử lý riêng. Cột SĐT chỉ được đọc trong thao tác cấp tài khoản. Nội dung HTML, audio và lời giải đã công khai trong repository vẫn có thể được tải trực tiếp từ nguồn GitHub.
