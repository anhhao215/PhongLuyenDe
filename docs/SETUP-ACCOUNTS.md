# Tài khoản và quản lý đề

## Cấu hình một lần

1. Tạo project Supabase. Trong SQL Editor, chạy nội dung `supabase/schema.sql`.
2. Trong Authentication, bật Email và đặt Site URL thành địa chỉ Vercel. Thêm địa chỉ localhost dùng khi phát triển vào Redirect URLs.
3. Trong Project Settings → API, lấy Project URL và publishable key (hoặc anon key). Điền vào `cloud-config.js`. Không dùng secret key hoặc service_role trong website.
4. Đăng ký tài khoản ở trang Tài khoản. Xác nhận email nếu Supabase yêu cầu. Trong Authentication → Users, lấy UUID của tài khoản và chạy lệnh thêm vào `t2_admins` ở cuối schema với UUID đó.
5. Nếu dùng domain Supabase tùy chỉnh, cập nhật `connect-src` trong `vercel.json` để trình duyệt kết nối được tới domain đó.
6. Commit và push các tệp dự án. Vercel sẽ build từ repo.

## Đề thi

Mở Tài khoản, đăng nhập bằng tài khoản quản trị rồi mở Quản lý đề. Có thể nhập JSON, chỉnh câu hỏi và đáp án, lưu bản nháp trên trình duyệt, tải JSON và xuất bản lên Supabase. Để chuyển đề có sẵn lên hệ thống, chọn đề và bấm Xuất bản. Người học thấy đề đã xuất bản sau khi tải lại trang. Gỡ xuất bản cập nhật trạng thái trên Supabase. Khi bật Supabase, website chỉ hiển thị các đề đã xuất bản trên đó.

Ảnh và PDF vẫn được thêm vào public/assets và public/pdfs rồi commit, hoặc đặt PDF tại thư mục gốc theo cấu trúc cũ. Xem docs/ADDING-EXAMS.md và docs/PROMPT-CLAUDE-CHUAN-HOA-DE.md.

## Chạy cục bộ

Chạy `npm run dev` và mở http://localhost:4173. Khi chưa cấu hình Supabase, ngân hàng tĩnh và trình biên tập JSON vẫn dùng được. Tài khoản, đồng bộ lịch sử và xuất bản trên mạng cần project Supabase đã cấu hình.

Khi đã cấu hình Supabase, người học chỉ thấy đề đã xuất bản trên Supabase. Ngân hàng trong repo được dùng làm nguồn để quản trị viên nhập và xuất bản từng đề. Hãy đăng nhập tài khoản quản trị, chọn từng đề và bấm Xuất bản để đưa đề lên website.

Lịch sử được lưu trên trình duyệt khi dùng khách. Khi đăng nhập, các lượt hoàn thành mới được gửi vào tài khoản. Đáp án của đề công khai có trong dữ liệu tải về, vì ứng dụng chấm trên trình duyệt. Không dùng chế độ này cho kỳ thi cần giữ kín đáp án hoặc chống sửa điểm.

