# Thử nghiệm đăng nhập học sinh

Thí điểm gồm hai link trực tiếp, bài lớp 5 `grade-5/Bo_Tro_Ngu_Phap/unit_01_articles.html` và đề cuối kỳ I lớp 8 số 01 – Trực Thanh `grade-8/De_thi_HKK_1/HT_English_Grade8_HKI_De_01.html`. Cổng mở trên chính URL của bài. Tài khoản giáo viên hoặc admin đang có quyền vẫn vào bài theo phiên Firebase hiện có và đăng nhập tại trang thư viện như trước.

Đề lớp 8 điền họ tên và lớp đã xác minh. Thông tin giáo viên chủ nhiệm để trống trong luồng học sinh vì nguồn dữ liệu thí điểm không có trường này. Đáp án và kết quả trên thiết bị được lưu theo tài khoản. Một lượt làm cũ được tiếp tục nếu khớp chính xác họ tên và lớp. Giáo viên và admin vẫn có biểu mẫu nhập thông tin và lượt làm đã lưu như trước.

## Thiết lập Firebase và Google Sheets

1. Chọn dự án `ht-english-library`. Dùng gói Blaze cho Cloud Functions, giữ nhà cung cấp Email/Password hiện có, và bật Google Sheets API cùng IAM Service Account Credentials API. Người triển khai cần quyền triển khai Cloud Functions và quyền sử dụng service account chạy hàm.
2. Tạo hai service account trong dự án. `student-library-pilot` chạy hàm với `roles/firebaseauth.admin` và `roles/datastore.user` trên dự án. Cấp `roles/iam.serviceAccountTokenCreator` cho tài khoản này trên chính nó để ký Firebase custom token. Trên `student-library-sheet`, cấp `roles/iam.serviceAccountTokenCreator` cho `student-library-pilot` để xin token Sheets ngắn hạn. Tài khoản `student-library-sheet` chỉ cần quyền Viewer trên spreadsheet, không cần vai trò IAM cấp dự án. Không cần tạo key JSON.
3. Chia sẻ spreadsheet ở chế độ Viewer cho `student-library-sheet@ht-english-library.iam.gserviceaccount.com`. Google Sheets cấp quyền xem ở cấp tệp. Hàm chỉ yêu cầu OAuth scope đọc và chỉ truy vấn tab `Thông tin học sinh`. Giữ nguyên dữ liệu, công thức và quyền chia sẻ công khai hiện tại.
4. Tạo API key dành cho máy chủ trong chính dự án, giới hạn API ở **Identity Toolkit API**, không đặt giới hạn theo HTTP referrer. Từ thư mục gốc của repo chạy các lệnh dưới đây. Nhập ID của spreadsheet khi Firebase CLI hỏi `STUDENT_SHEET_ID`. Tệp `.env*` cục bộ của Functions được bỏ qua trong Git. `STUDENT_AUTH_API_KEY` nằm trong Secret Manager. Cấp Secret Manager Secret Accessor cho service account chạy hàm trên secret đó nếu CLI yêu cầu.

   ```sh
   npm ci
   npm ci --prefix functions
   npx firebase login
   npx firebase functions:secrets:set STUDENT_AUTH_API_KEY --project ht-english-library
   npx firebase deploy --config firebase.student-pilot.json --only functions:student-pilot --project ht-english-library
   ```

## Cấp tài khoản cho học sinh đang học

Mở trang `admin.html` trên GitHub Pages bằng tài khoản admin thư viện, rồi chạy đoạn sau trong Console của trình duyệt sau khi triển khai Cloud Function. Đoạn mã gửi ID token của phiên admin đến Cloud Function của dự án. Kết quả gồm số tài khoản đã tạo hoặc đã có sẵn, cùng số dòng cần kiểm tra trong bảng.

```js
const { auth } = await import(new URL('./assets/firebase-client.js', location.href));
await auth.authStateReady();
if (!auth.currentUser) throw new Error('Hãy đăng nhập admin thư viện trước.');
const report = { created: 0, existing: 0, skippedRows: [], failedRows: [] };
let afterRow = 2;
do {
  const response = await fetch('https://asia-southeast1-ht-english-library.cloudfunctions.net/studentAccess', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${await auth.currentUser.getIdToken()}`
    },
    body: JSON.stringify({ data: { action: 'provision', afterRow } })
  });
  const reply = await response.json();
  if (!response.ok || !reply.result) throw new Error(reply.error?.message ?? 'Không cấp được tài khoản. Có thể chạy lại từ đầu.');
  report.created += reply.result.created;
  report.existing += reply.result.existing;
  report.skippedRows.push(...reply.result.skippedRows);
  report.failedRows.push(...reply.result.failedRows);
  afterRow = reply.result.nextRow;
} while (afterRow !== null);
console.info(report);
```

Cloud Function kiểm tra UID và phiên admin. Mỗi lượt xử lý tối đa 20 dòng `Đang học`, kiểm tra lại Student ID và trạng thái, rồi cấp tài khoản một lần cho mỗi Student ID hợp lệ. Mật khẩu là SĐT hiển thị ở cột C sau khi bỏ khoảng trắng, dấu chấm, gạch ngang và ngoặc. Giữ dấu `+` nếu số trong bảng có dấu này. Phiên trình duyệt dùng một tài khoản Firebase riêng, không có quyền đổi mật khẩu Student ID. Có thể chạy lại lệnh cấp tài khoản mà không đặt lại mật khẩu. Kiểm tra các dòng `skippedRows` do hồ sơ không đủ điều kiện và chạy lại nếu Firebase báo `failedRows`.

Sau khi xác nhận đã cấp tài khoản, đưa thay đổi vào `main` và chạy workflow GitHub Actions **Publish reviewed library to GitHub Pages (manual only)** với giá trị xác nhận `DEPLOY HT ENGLISH LIBRARY`. Đăng nhập trên bài lớp 5 với tùy chọn ghi nhớ rồi mở đề lớp 8. Đề phải nhận ra cùng học sinh, hiển thị đúng họ tên và lớp, và kiểm tra lại quyền trước khi cho làm bài. Mỗi trang chỉ kiểm tra quyền lúc mở bài hoặc khi người dùng chủ động yêu cầu kiểm tra lại.

## Cách kiểm tra trạng thái

Mỗi yêu cầu mở bài đã xác thực đọc một lần các cột B, D, H và I ở tab `Thông tin học sinh` rồi tra Student ID duy nhất. Nếu cột H có nhiều lớp, hệ thống ưu tiên mục có dạng `_Grade` và dùng mục đầu tiên nếu không có lớp dạng đó. Cột C chỉ được đọc cho các dòng đủ điều kiện khi cấp tài khoản. Trạng thái `Đang học` cùng hồ sơ hợp lệ mới mở bài. Trạng thái `Đã nghỉ`, ID trùng, thiếu thông tin xác minh hoặc lỗi Sheets đều giữ cổng đóng. Khi một bài đã bắt đầu, cổng giữ nguyên phiên làm bài. Với phiên đã ghi nhớ, link mới vẫn kiểm tra Sheets trước khi mở.

Nếu nhiều lớp mở đề cùng phút, theo dõi hạn mức đọc của Google Sheets API. Mức mặc định là 60 yêu cầu/phút mỗi người dùng trong một dự án, và các yêu cầu của service account được tính chung. [Hạn mức Google Sheets API](https://developers.google.com/workspace/sheets/api/limits)

## Giới hạn và phương án nâng cấp

GitHub Pages và repository xuất bản HTML tĩnh công khai. Cổng ngăn truy cập qua giao diện thông thường. Bất cứ ai có thể lấy mã HTML, đáp án hoặc tài nguyên được nhúng từ nguồn công khai vẫn có thể đọc nội dung. Phương án nâng cấp là chuyển đề, đáp án và tài nguyên sang kho riêng, rồi phục vụ từng bài qua backend xác thực và kiểm tra Sheets lúc mở. Lịch sử và bản sao đã công khai có thể vẫn tồn tại sau khi chuyển.
