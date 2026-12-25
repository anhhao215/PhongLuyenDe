# Ứng dụng tải đề T2UH cho Windows

Mở `Mo-ung-dung-tai-de.cmd` trong thư mục repo. Máy cần Git và Node.js 22 trong PATH.

1. Chọn tệp JSON chứa một đề theo mẫu `data/exam-template.json`.
2. Nhập tên hiển thị, chọn kỳ thi, chế độ và phần thi.
3. Bấm **Tải lên GitHub** và xác nhận. Ứng dụng lưu đề trong `data/<kỳ-thi>/<phần>/`, cập nhật `data/exams.json`, kiểm tra dữ liệu, commit và push lên `origin/main`.
4. Theo dõi kết quả trong cửa sổ ứng dụng. Vercel sẽ triển khai khi nhận commit nếu đã liên kết nhánh `main`.

Repo cần ở nhánh `main`. Danh mục `data/exams.json` cần không có thay đổi chưa commit. Các thay đổi khác được giữ nguyên và không đưa vào commit của ứng dụng. Nếu push thất bại sau commit, mở PowerShell trong repo và chạy `git push origin main`. Nếu commit thất bại, các tệp đã chuẩn bị vẫn nằm trong repo để bạn xử lý. Ứng dụng không lưu mật khẩu GitHub. Đăng nhập qua Git Credential Manager khi Git yêu cầu.

Ảnh và PDF được tham chiếu trong JSON cần được đặt sẵn vào `public/assets/` và `public/pdfs/` rồi commit trước khi sử dụng ứng dụng. Với đề full TSA/HSA, JSON cần có `sections` đúng cấu trúc. Xem [ADDING-EXAMS.md](ADDING-EXAMS.md).

Với bộ luyện tự do có `meta`, `sections` gồm `id` và `title`, cùng mảng `questions` riêng, chọn **Bộ luyện**. Ứng dụng chuyển nhóm chủ đề thành tên nhóm câu hỏi. Câu `essay` dùng `statement`, `answer`, `hint` và được đối chiếu với lời giải mẫu. Bộ luyện không có thời lượng sẽ chạy không giới hạn thời gian.
