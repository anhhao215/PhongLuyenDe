# Thêm đề và cập nhật repo

## Quy trình ngắn

1. Lưu PDF đề gốc đã chuẩn hóa trong `public/pdfs/`, ví dụ `public/pdfs/tsa-toan-de-01.pdf`. Tệp PDF được giữ để đối chiếu hoặc tải xem; website chấm bài từ dữ liệu câu hỏi trong JSON. Một PDF đã ở thư mục gốc của site cũng dùng được với đường dẫn `/ten-file.pdf`.
2. Chuyển nội dung PDF thành một object theo `data/exam-template.json` và [prompt Claude](PROMPT-CLAUDE-CHUAN-HOA-DE.md). Với TSA/HSA full, dùng `sections` gồm ba phần; website tự tạo một lựa chọn đề full và các thẻ luyện riêng từng phần. Đề một phần dùng `mode: "section"`. THPTQG full dùng `mode: "full"`; bộ luyện số câu tùy ý dùng `mode: "practice"`. Thêm object vào `exams` trong `data/exams.json`, hoặc lưu riêng tại `data/ten-de.json` rồi thêm đường dẫn vào `examFiles`.
3. Nếu có hình, lưu từng ảnh trong `public/assets/` và ghi đường dẫn tương đối như `/assets/tsa-de-01-cau-5.png` vào thuộc tính `figure` của câu.
4. Chạy `npm run check:data`, xem lại toàn bộ câu hỏi và đáp án trong PDF gốc, rồi mở `npm run dev` để xem đề trên giao diện. `npm run build` tạo đầu ra tĩnh trong `dist/` cho Vercel.
5. Commit các tệp JSON, PDF và ảnh trong cùng thay đổi. Sau khi bạn push lên repo GitHub đã kết nối, Vercel sẽ triển khai bản mới theo cấu hình của repo.

Không cần tạo repo mới cho mỗi lần thêm đề. Chỉ chỉnh sửa `data/exams.json` và thêm tài nguyên liên quan trong `public/`.

## Prompt chuẩn hóa PDF

Dùng prompt Claude đã cập nhật trong [`PROMPT-CLAUDE-CHUAN-HOA-DE.md`](PROMPT-CLAUDE-CHUAN-HOA-DE.md). Prompt hỗ trợ đề full TSA/HSA gồm ba phần, đề riêng một phần, Toán THPT full hoặc bộ luyện có số câu bất kỳ. Hãy đính kèm PDF đề và đáp án, điền kỳ thi/chế độ/thời lượng rồi kiểm tra mục `CAN_XAC_NHAN` trước khi đưa JSON vào repo.

## Quy ước ngân hàng dữ liệu

- Thêm đề mới như một object trong `data/exams.json` → `exams`, hoặc file JSON riêng được liệt kê tại `examFiles`. Dùng `data/exam-template.json` làm mẫu đầy đủ.
- `exam` chỉ nhận `TSA`, `HSA`, `THPTQG`. `mode` là `full`, `section` hoặc `practice`. `subject` ghi đúng phần thi, ví dụ `Tư duy toán học`, `Tư duy đọc hiểu`, `Tư duy khoa học`, `Định lượng`, `Định tính`, `Khoa học / Tiếng Anh` hoặc `Toán`.
- `id` của đề và `id` câu hỏi phải duy nhất; dùng chữ thường không dấu, số và dấu gạch ngang.
- `duration` tính bằng phút. Với TSA/HSA full, khai báo thời lượng tổng và thời lượng riêng từng phần trong `sections`. `pdf` là đường dẫn công khai trong site, bắt đầu bằng `/`, hoặc chuỗi rỗng.
- Trong `sections`, mỗi phần cần `id`, `subject`, `duration`, `questions`, có thể có `passages`. TSA/HSA full phải đủ ba phần; HSA phần 3 là Khoa học hoặc Tiếng Anh theo đúng đề được đưa vào.
- THPTQG không giới hạn số phần tử trong `questions`. Nếu số lệnh hỏi của PDF khác số nhóm câu JSON (ví dụ câu đúng/sai có nhiều ý), khai báo `itemCount` và `itemUnit` để thẻ đề hiện đúng số liệu.
- Mọi câu cần `id`, `type`, `prompt`, `explanation` và đáp án. Một đề có thể có đoạn đọc dùng chung ở thuộc tính `passage`; nhiều ngữ liệu được khai báo trong `passages` và gắn câu hỏi qua `passageId`.
- Ảnh hình vẽ là tệp repo-local trong `public/assets/`; tham chiếu bằng `{ "src": "/assets/ten-hinh.png", "alt": "Mô tả có nhãn, trục và đơn vị" }` ở câu tương ứng. Không nhúng ảnh dưới dạng base64 vào JSON.
- Biểu thức LaTeX dùng `\\( ... \\)` và `\\[ ... \\]` trong chuỗi JSON. Ví dụ: `"prompt":"Tính \\(x^2 + 1\\)."`.
- Đáp án `single` và `multiple` là chỉ số mảng `options`, bắt đầu từ 0 (0 là lựa chọn A, 1 là B...). Không ghi chữ A/B thay cho chỉ số.
- Với `short`, đáp án số được so sánh theo `tolerance` (mặc định 0). Dấu phẩy thập phân và dấu chấm được chấp nhận tương đương. Không dùng chấm tự động để chấm câu trả lời tự luận dài.
- Với `fill`, đặt các biến thể viết được chấp nhận trong `accept`, ví dụ `"accept":["7","bảy"]`.

## Sáu loại câu hỏi

| `type` | Nội dung cần khai báo | Cách chấm |
|---|---|---|
| `single` | `options`, `answer` là một chỉ số | Một lựa chọn đúng |
| `multiple` | `options`, `answer` là mảng chỉ số | Phải chọn đúng và đủ |
| `truefalse` | `statements`: mỗi ý có `text`, `answer` boolean | Phải đánh giá đúng mọi ý |
| `order` | `items`, `answer` là thứ tự các chỉ số | Phải xếp đúng toàn bộ thứ tự |
| `short` | `answer` chuỗi, tùy chọn `tolerance` | So sánh chuỗi hoặc giá trị số |
| `fill` | `answer`, tùy chọn mảng `accept` | So khớp nội dung, không phân biệt hoa thường |
| `multipart` | `parts`: mỗi ý có `label`, `answer`, tùy chọn `tolerance` | Phải điền đúng mọi ô |

## Kiểm tra trước khi commit

```sh
npm run check:data
npm run dev
npm run build
```

Trong website, mở đề vừa thêm và lần lượt kiểm tra số câu, phương án, hình, công thức, đáp án, lời giải, đồng hồ và đường dẫn PDF. `check:data` phát hiện lỗi cấu trúc, ID, đáp án và dấu mở/đóng LaTeX không cân bằng; vẫn cần đối chiếu nội dung và đáp án với PDF gốc.

## Commit và đồng bộ lên Vercel

Thư mục dự án hiện tại chưa có thư mục `.git`. Chọn đúng trường hợp:

### Lần đầu đẩy bộ mã này lên repo GitHub đã tạo sẵn nhưng còn trống

Tại thư mục dự án, gắn repo hiện có rồi commit lần đầu. Thay URL bằng URL của repo bạn đã tạo; không tạo repo GitHub mới cho mỗi lần thêm đề.

```sh
git init -b main
git remote add origin https://github.com/USERNAME/REPOSITORY.git
git add .
git commit -m "Initial T2UH exam practice site"
git push -u origin main
```

Nếu repo GitHub đã có commit (ví dụ README được tạo trên GitHub), hãy clone repo đó trước rồi chép các tệp dự án vào thư mục clone, giữ nguyên thư mục `.git`; sau đó dùng quy trình cập nhật bên dưới. Không khởi tạo repo lồng bên trong một repo đã clone.

### Các lần thêm hoặc sửa đề tiếp theo

```sh
git status
git add data/exams.json data/ten-de.json public/pdfs/ten-de.pdf public/assets/
git commit -m "Add TSA practice exam: ten-de"
git push
```

Thay `data/ten-de.json` và `public/pdfs/ten-de.pdf` bằng đúng đường dẫn của đề đang thêm; nếu PDF nằm ở thư mục gốc thì ghi tên file PDF đó. Chỉ stage đúng PDF/hình liên quan khi repo có nhiều tệp chưa commit. Nếu Vercel đã kết nối với repo và nhánh deploy, `git push` sẽ kích hoạt triển khai mới. Không chạy `git init` lại sau lần đầu. Nếu sửa giao diện/công cụ cùng lúc, thêm các tệp đó vào `git add` sau khi xem `git status`.
