# Phòng luyện đề T2UH

Trên Windows, mở `Mo-ung-dung-tai-de.cmd` để thêm JSON và đồng bộ GitHub. Xem [hướng dẫn ứng dụng](docs/EXAM-UPLOADER.md).

Hướng dẫn triển khai GitHub và Vercel nằm trong [docs/DEPLOY-GITHUB-VERCEL.md](docs/DEPLOY-GITHUB-VERCEL.md).

Giao diện quản lý đề và tài khoản có hướng dẫn cấu hình trong [docs/SETUP-ACCOUNTS.md](docs/SETUP-ACCOUNTS.md). Sau khi tạo project Supabase, chạy schema và điền thông tin project để bật đăng ký, đăng nhập và xuất bản đề.

Website luyện TSA, HSA và Toán THPT có thể chạy với ngân hàng JSON hoặc kết nối Supabase để bật tài khoản và quản trị trực tuyến. Vercel có thể triển khai tự động từ repo GitHub bạn kết nối.

## Chạy trên máy

Cần Node.js 22. Tại thư mục dự án, chạy:

```sh
npm run dev
```

Mở `http://localhost:4173`. Không mở `index.html` bằng `file://`, vì trình duyệt chặn tải dữ liệu JSON trong chế độ đó. Sau khi sửa đề, làm mới trang. Để kiểm tra cấu trúc dữ liệu trước commit:

```sh
npm run check:data
```

Để tạo thư mục tĩnh mà Vercel deploy, chạy `npm run build`. Lệnh này đặt trang, JSON, PDF và ảnh vào `dist/`.

Hướng dẫn cập nhật đề và commit nằm trong [`docs/ADDING-EXAMS.md`](docs/ADDING-EXAMS.md). Prompt dùng với Claude để định dạng PDF thành đề T2UH là [`docs/PROMPT-CLAUDE-CHUAN-HOA-DE.md`](docs/PROMPT-CLAUDE-CHUAN-HOA-DE.md). Cách chia nhiều ngữ liệu và nhóm câu hỏi xem tại [`docs/MULTI-PASSAGE-EXAMS.md`](docs/MULTI-PASSAGE-EXAMS.md).

## Cấu trúc repo

```text
index.html                 Trang ứng dụng
styles.css, app.js         Giao diện và thao tác làm bài
data/exams.json            Ngân hàng đề hiển thị trên website
data/*.json                Các đề riêng được liệt kê trong examFiles
data/exam-template.json    Mẫu kiểu câu hỏi
Logo.png                   Logo T2UH
public/pdfs/               PDF đề gốc (nếu cần đính kèm)
public/assets/             Hình vẽ, sơ đồ và ảnh trong đề
docs/ADDING-EXAMS.md       Prompt xử lý PDF và quy trình cập nhật
tools/                     Máy chủ xem trước và kiểm tra JSON
vercel.json                Cấu hình deploy website tĩnh
```

## Các tính năng hiện có

- Lọc đề theo TSA, HSA, Toán THPT; tìm theo tên đề hoặc môn.
- Trắc nghiệm một lựa chọn, nhiều lựa chọn, đúng/sai theo từng ý, sắp xếp kéo thả, trả lời ngắn và điền từ.
- TSA/HSA có thể lưu đề full ba phần để làm trọn bài hoặc tự sinh lựa chọn luyện riêng từng phần; THPTQG hỗ trợ đề Toán full và các bộ luyện có số câu tùy ý.
- Đồng hồ, bản đồ câu hỏi, chấm điểm, giải thích đáp án và lịch sử làm bài trên thiết bị hiện tại.
- Hiển thị công thức bằng LaTeX qua MathJax khi có kết nối internet; đề vẫn dùng được khi MathJax không tải được.
- Đề PDF và hình vẽ được lưu cùng repo để Vercel phục vụ như tài nguyên tĩnh.

Đây là website frontend không có tài khoản đồng bộ. Lịch sử chỉ lưu trong local storage của trình duyệt và không tự chuyển sang thiết bị khác.

## Bảo mật và quyền riêng tư

- Đây là website tĩnh, không có máy chủ đăng nhập hay cơ sở dữ liệu. Đề và đáp án trong các tệp JSON được gửi xuống trình duyệt nên người truy cập có thể xem chúng; không đưa mật khẩu, API key hoặc dữ liệu cá nhân vào repo.
- Lịch sử làm bài lưu trên thiết bị hiện tại, tối đa 100 lượt gần nhất. Không nhập thông tin định danh của học sinh vào đề hoặc tệp ngân hàng.
- Vercel áp dụng Content Security Policy và các HTTP security headers trong `vercel.json`. MathJax và phông chữ tải từ jsDelivr/Google Fonts; trình duyệt sẽ kết nối tới các nhà cung cấp này để hiển thị công thức và phông chữ.
- `.env*`, `node_modules/` và `dist/` được loại khỏi Git. Không lưu bí mật trong tệp đề, HTML, JavaScript hoặc thư mục `public/` vì các nội dung này có thể tải công khai.

## Cấu trúc các phần thi

- **TSA:** Tư duy toán học 40 câu/60 phút; Đọc hiểu 20 câu/30 phút; Khoa học 40 câu/60 phút. Tổng 100 câu/150 phút.
- **HSA 2026:** Định lượng 50 câu/75 phút; Định tính 50 câu/60 phút; Khoa học hoặc Tiếng Anh 50 câu/60 phút.
- **Toán THPT:** 34 lệnh hỏi/90 phút theo cấu trúc từ năm 2025; chọn đáp án, đúng/sai và trả lời ngắn.

Nguồn tham khảo: [TSA – ĐHBK Hà Nội](https://ts.hust.edu.vn/vi/tin-tuc/gioi-thieu-ve-ky-thi-danh-gia-tu-duy-tsa), [HSA 2026 – ĐHQG Hà Nội](https://www.hsa.edu.vn/huong-dan/dang-thuc-bai-thi), [Toán THPT – Cục Quản lý chất lượng, Bộ GD&ĐT](https://vqa.moet.gov.vn/vi/news/thong-bao/cau-truc-dinh-dang-de-thi-tot-nghiep-thpt-tu-nam-2025-74.html).
# Bộ đề mô phỏng T2UH

Ngân hàng có 5 đề TSA và 5 đề HSA tự biên soạn. Mỗi đề có ba phần, đáp án và lời giải. Có thể mở đề đầy đủ hoặc từng phần trong Ngân hàng đề. HSA số 02 và 04 dùng nhánh Tiếng Anh, các đề còn lại dùng nhánh Khoa học.

Các đề là bài luyện mô phỏng, chưa được đơn vị tổ chức thẩm định độ khó. Một số dạng và ngữ liệu được dùng lại giữa các đề. Hệ thống hiện tính tỷ lệ câu đúng và dùng một đồng hồ cho đề đầy đủ.

Mục Ngân hàng đề còn có liên kết đến các đề Toán THPT trên ToanMath. Các liên kết mở trang nguồn. Nội dung đề bên ngoài chưa được nhập vào hệ thống chấm điểm. Chỉ nhập và công bố nội dung khi có quyền sử dụng.

Chạy `npm run check:data` để kiểm tra dữ liệu và `npm run build` để tạo bản triển khai. Các tệp JSON đã được tạo sẵn trong `data/tsa/full` và `data/hsa/full`. Mã tạo đề nằm trong `tools/generate-original-exams.mjs`. Chạy lại mã sẽ ghi đè các đề mô phỏng cùng tên.

