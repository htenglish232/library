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

## Cấp một tài khoản thí điểm

Mở trang `admin.html` trên GitHub Pages bằng tài khoản admin thư viện, rồi chạy đoạn sau trong Console của trình duyệt sau khi triển khai Cloud Function. Nhập đúng Student ID thí điểm khi được hỏi. Kết quả cho biết tài khoản đã tạo, đã có sẵn hoặc dòng cần kiểm tra trong bảng.

```js
const { auth } = await import(new URL('./assets/firebase-client.js', location.href));
await auth.authStateReady();
if (!auth.currentUser) throw new Error('Hãy đăng nhập admin thư viện trước.');
const studentId = prompt('Nhập Student ID của tài khoản thí điểm')?.trim();
if (!studentId) throw new Error('Cần nhập Student ID.');
const response = await fetch('https://asia-southeast1-ht-english-library.cloudfunctions.net/studentAccess', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${await auth.currentUser.getIdToken()}`
  },
  body: JSON.stringify({ data: { action: 'provision', studentId } })
});
const reply = await response.json();
if (!response.ok || !reply.result) throw new Error(reply.error?.message ?? 'Không cấp được tài khoản.');
console.info(reply.result);
```

Cloud Function chỉ cấp tài khoản khi Student ID khớp duy nhất, hồ sơ đủ điều kiện và trạng thái hiện tại là `Đang học`. Chạy lại lệnh cấp giữ nguyên mật khẩu của tài khoản đã có. Kiểm tra `skippedRows` nếu hồ sơ chưa đủ điều kiện, `failedRows` nếu Firebase tạo tài khoản thất bại, hoặc tra lại Student ID nếu cả hai số đếm đều bằng 0 và danh sách dòng trống.

Mật khẩu được chuẩn hóa thành **số điện thoại Việt Nam dạng nội địa có số `0` đầu**. Cloud Function đọc giá trị thực của ô C để tránh cách hiển thị làm tròn hoặc thêm dấu phân cách. Nếu Sheets lưu số dưới dạng số nguyên và mất `0` đầu, hàm thêm lại `0` khi phần còn lại có đúng độ dài và đầu số hợp lệ. Dạng `+84`, `84` và `0084` được chuyển về dạng nội địa. Lúc đăng nhập áp dụng cùng quy tắc. Các ô trống, có nhiều số hoặc sai độ dài cần được đối chiếu trước khi cấp. Phiên trình duyệt dùng một tài khoản Firebase riêng và mật khẩu Student ID do hệ thống cấp. [Quy hoạch kho số Việt Nam](https://www.itu.int/dms_pub/itu-t/oth/02/02/T02020000E40005PDFE.pdf)

Giữ `STUDENT_BULK_ENROLLMENT_ENABLED=false` trong đợt thử. Chỉ bật cấp theo lô sau khi người phụ trách duyệt kết quả thí điểm. Mỗi lượt cấp theo lô sẽ xử lý tối đa 20 dòng đang học.

Trong đợt thử, giữ PR mở để duyệt và thử trên bản xem thử của nhánh. Đăng nhập trên bài lớp 5 với tùy chọn ghi nhớ rồi mở đề lớp 8. Đề phải nhận ra cùng học sinh, hiển thị đúng họ tên và lớp, và kiểm tra lại quyền trước khi cho làm bài. Dùng dữ liệu giả lập cho tình huống chuyển trạng thái sang `Đã nghỉ`, để bản ghi nguồn của học sinh thật được giữ nguyên. Mỗi trang chỉ kiểm tra quyền lúc mở bài hoặc khi người dùng chủ động yêu cầu kiểm tra lại.

Sau khi thí điểm đạt và người phụ trách duyệt, đưa thay đổi vào `main` và chạy workflow GitHub Actions **Publish reviewed library to GitHub Pages (manual only)** với giá trị xác nhận `DEPLOY HT ENGLISH LIBRARY`.

## Cách kiểm tra trạng thái

Mỗi yêu cầu mở bài đã xác thực đọc một lần các cột B, D, H và I ở tab `Thông tin học sinh` rồi tra Student ID duy nhất. Nếu cột H có nhiều lớp, hệ thống ưu tiên mục có dạng `_Grade` và dùng mục đầu tiên nếu không có lớp dạng đó. Cột C chỉ được đọc cho các dòng đủ điều kiện khi cấp tài khoản. Trạng thái `Đang học` cùng hồ sơ hợp lệ mới mở bài. Trạng thái `Đã nghỉ`, ID trùng, thiếu thông tin xác minh hoặc lỗi Sheets đều giữ cổng đóng. Khi một bài đã bắt đầu, cổng giữ nguyên phiên làm bài. Với phiên đã ghi nhớ, link mới vẫn kiểm tra Sheets trước khi mở.

Nếu nhiều lớp mở đề cùng phút, theo dõi hạn mức đọc của Google Sheets API. Mức mặc định là 60 yêu cầu/phút mỗi người dùng trong một dự án, và các yêu cầu của service account được tính chung. [Hạn mức Google Sheets API](https://developers.google.com/workspace/sheets/api/limits)

## Giới hạn và phương án nâng cấp

GitHub Pages và repository xuất bản HTML tĩnh công khai. Cổng ngăn truy cập qua giao diện thông thường. Bất cứ ai có thể lấy mã HTML, đáp án hoặc tài nguyên được nhúng từ nguồn công khai vẫn có thể đọc nội dung. Phương án nâng cấp là chuyển đề, đáp án và tài nguyên sang kho riêng, rồi phục vụ từng bài qua backend xác thực và kiểm tra Sheets lúc mở. Lịch sử và bản sao đã công khai có thể vẫn tồn tại sau khi chuyển.
