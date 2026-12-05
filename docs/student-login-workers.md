# Cổng học sinh trên Cloudflare Workers Free và Firebase Spark

GitHub Pages phục vụ giao diện. Worker nhận đăng nhập, xác minh phiên Firebase và đối chiếu tab `Thông tin học sinh` lúc mở bài. Cổng cấp quyền theo từng trang. Các lần kiểm tra đến sát nhau dùng một lượt đọc Sheets bắt đầu sau khi nhóm yêu cầu đã đến. Bài đang làm giữ nguyên tiến độ khi trạng thái ở Sheets thay đổi.

## Thiết lập Worker

1. Đăng nhập Wrangler bằng Cloudflare Free. Dùng địa chỉ Worker `workers.dev`. Dự án Firebase `ht-english-library` vẫn ở Spark và bật Email/Password. API key máy chủ giới hạn ở Identity Toolkit API.
2. Worker dùng service account riêng có quyền xem người dùng Firebase Authentication và quyền lấy token ngắn hạn cho service account Viewer của Sheets. Viewer của Sheets giữ quyền chỉ đọc tệp. Thiết lập các Workers Secrets `GOOGLE_SERVICE_ACCOUNT`, `STUDENT_SHEET_ID` và `STUDENT_AUTH_API_KEY`. Mã và gói GitHub Pages không chứa các giá trị này.
3. Giữ URL `/studentAccess` của Worker trong `assets/student-endpoint.js`. Giáo viên chọn **Đăng nhập Giáo viên / Admin** ngay trên cổng bài tập. Sau khi Firebase xác nhận quyền, thư viện quay lại đúng bài cùng query và hash. Đích quay lại chỉ có thể là trang HTML thuộc thư viện.

## Chuẩn bị Cron trước khi triển khai

1. Trong `ht-english-library`, tạo service account `student-library-enrollment@ht-english-library.iam.gserviceaccount.com`. Cấp cho tài khoản này vai trò tùy chỉnh cấp dự án chứa đúng `firebaseauth.users.get` và `firebaseauth.users.create`. Không tạo key JSON cho tài khoản mới.
2. Trên IAM policy của riêng tài khoản `student-library-enrollment`, cấp cho `student-library-worker@ht-english-library.iam.gserviceaccount.com` quyền `iam.serviceAccounts.getAccessToken` qua vai trò tùy chỉnh. IAM Service Account Credentials API cần hoạt động. Worker dùng secret `GOOGLE_SERVICE_ACCOUNT` hiện có để lấy token ngắn hạn. Giữ quyền Viewer của tài khoản đọc Sheets và các secret hiện tại.
3. Chạy `npm ci` trong thư mục `worker`, `npm test`, rồi `npx wrangler deploy --dry-run`. Chỉ sau khi được duyệt, chạy `npx wrangler deploy` trong thư mục `worker` trên dự án Cloudflare hiện tại. Cấu hình `wrangler.jsonc` sẽ thêm Durable Object `EnrollmentState` và lịch `0 19 * * *`, tức **02:00 giờ Việt Nam ngày tiếp theo**. Trong Cloudflare, kiểm tra **Settings → Triggers → Cron Triggers** và chờ lần chạy đúng lịch. Sau khi xác minh, phát hành giao diện từ `main` bằng workflow **Publish reviewed library to GitHub Pages (manual only)**.

## Quản lý tài khoản

Thêm học sinh mới với trạng thái `Đang học` vào tab `Thông tin học sinh`. Cron đọc bảng một lần, đối chiếu Firebase và cấp tài khoản đủ điều kiện. Tài khoản đã có giữ nguyên mật khẩu. Khi cần cấp sớm cho một học sinh, người phụ trách chạy `npx firebase login` bằng tài khoản có quyền tạo người dùng Firebase, rồi chạy `node tools/enroll-students.mjs --one STUDENT_ID` từ thư mục gốc.

Trong Workers Logs, lọc `daily-student-enrollment` để xem báo cáo tóm tắt và `daily-student-enrollment-rows` để xem số dòng cần xử lý. Báo cáo gồm tổng hồ sơ, tài khoản mới, tài khoản đã tồn tại, hồ sơ không đủ điều kiện, số ID trùng, lỗi, thời điểm chạy và thời điểm thành công gần nhất. Các bản ghi dòng chỉ chứa số dòng và lý do cố định. Lỗi kết nối hoặc đợt xử lý chưa hoàn tất được thử lại ở lịch kế tiếp; tài khoản đã tạo được bỏ qua khi đối chiếu.

Với học sinh nghỉ, cập nhật cột trạng thái trong Sheets theo quy trình của trường. Khi mở bài mới, Worker kiểm tra trạng thái lại. Nếu học sinh trở lại `Đang học`, phiên còn hợp lệ tiếp tục dùng được trên bài mới.

Mật khẩu được chuẩn hóa về số Việt Nam dạng nội địa có số `0` đầu. Các ô không đủ điều kiện được bỏ qua để xử lý riêng. Cột SĐT chỉ được đọc trong thao tác cấp tài khoản. Nội dung HTML, audio và lời giải đã công khai trong repository vẫn có thể được tải trực tiếp từ nguồn GitHub.
