# Triển khai GitHub và Vercel

## 1. Chuẩn bị repo

Máy cần Node.js 22 và Git. Mở PowerShell tại thư mục chứa `package.json`.

```powershell
npm run check:data
npm run build
```

`dist/` được tạo tự động và được bỏ qua trong Git. Commit mã nguồn, `data/`, `public/`, các tệp ở thư mục gốc, `tools/`, `docs/`, `supabase/` và `.github/`.

### Repo GitHub mới, còn trống

Tạo repo trên GitHub và để trống. Thay URL bên dưới bằng URL repo của bạn.

```powershell
git init -b main
git remote add origin https://github.com/USERNAME/REPOSITORY.git
git add .
git commit -m "Initialize T2UH practice platform"
git push -u origin main
```

Nếu repo đã có commit, clone repo vào một thư mục mới rồi chép nội dung dự án vào đó, giữ `.git` của bản clone. Sau đó chạy `git add .`, `git commit` và `git push` trong bản clone.

## 2. Kết nối Vercel

1. Trong Vercel chọn **Add New → Project**, nhập repo GitHub.
2. Chọn Framework Preset **Other**, Root Directory là thư mục chứa `package.json`.
3. Build Command là `npm run build`, Output Directory là `dist`. Các giá trị này đã có trong `vercel.json`.
4. Chọn Node.js 22 và nhấn **Deploy**.
5. Mở địa chỉ Vercel để xem ngân hàng đề. Khi chưa cấu hình Supabase, website chạy với đề trong repo và lịch sử trên trình duyệt.

## 3. Bật tài khoản và quản trị trực tuyến

Làm theo [SETUP-ACCOUNTS.md](SETUP-ACCOUNTS.md) để tạo Supabase, chạy SQL và điền Project URL cùng publishable key trong `cloud-config.js`. Commit và push cấu hình để Vercel cập nhật. Chỉ dùng publishable/anon key ở trình duyệt.

Sau khi đăng ký và cấp quyền quản trị, mở trang Tài khoản, đăng nhập rồi mở Quản lý đề. Chọn từng đề có sẵn và bấm Xuất bản. Khi Supabase được bật, người học chỉ thấy các đề đã xuất bản trên Supabase.

## 4. Cập nhật sau này

```powershell
git status
git add .
git commit -m "Update T2UH exams"
git push
```

Push lên nhánh production của Vercel sẽ tạo bản triển khai mới. GitHub Actions chạy kiểm tra dữ liệu và build khi push lên `main` hoặc mở pull request. Xem kết quả tại tab Actions và Deployments của Vercel.

Với đề mới, thêm JSON vào `data/` và khai báo trong `data/exams.json`. Hướng dẫn chi tiết và prompt chuẩn hóa PDF nằm trong [ADDING-EXAMS.md](ADDING-EXAMS.md). Đề xuất bản trên Supabase có thể cập nhật ngay trong trang quản trị.
