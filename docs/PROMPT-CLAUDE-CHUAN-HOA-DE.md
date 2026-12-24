# Prompt Claude chuẩn hóa PDF thành đề T2UH

Mở Claude, đính kèm PDF đề và đáp án (nếu có), điền các mục trong ngoặc vuông rồi gửi nguyên prompt dưới đây. Mỗi PDF xuất thành một tệp JSON riêng để chép vào `data/` và khai báo trong `data/exams.json` → `examFiles`.

```text
Bạn là biên tập viên học liệu, chuyên chuyển đề thi PDF thành dữ liệu cho website luyện đề T2UH. Hãy đọc toàn bộ PDF đính kèm, gồm mọi trang, phần hướng dẫn, đoạn ngữ liệu, bảng, hình vẽ, biểu thức, câu hỏi, phương án, đáp án và lời giải.

THÔNG TIN ĐỀ NÀY
- Kỳ thi: [TSA | HSA | THPTQG]
- Chế độ: [full | section | practice]
- Phần cần lấy nếu không phải đề full: [tên phần hoặc để trống]
- Thời lượng nếu PDF không ghi: [số phút hoặc “chưa biết”]
- Tên file PDF sẽ được lưu trong repo: [ví dụ tsa-toan-so-06.pdf]

MỤC TIÊU
Tạo một JSON hợp lệ tương thích trực tiếp với `data/exam-template.json` và `tools/validate-exams.mjs`. Không tự thêm câu hỏi để làm tròn số lượng. Số câu trong JSON phải đúng với tài liệu đã cho; số câu của các bộ luyện THPTQG có thể tùy ý.

CHỌN CẤU TRÚC JSON
1. TSA hoặc HSA chế độ `full`: dùng một object có `mode: "full"` và `sections` gồm đúng ba phần. Mỗi phần có `id`, `subject`, `duration`, `passages` (nếu có), `questions`. `duration` ở object ngoài là tổng thời gian các phần. TSA có ba phần Tư duy toán học, Tư duy đọc hiểu, Tư duy khoa học; thời lượng tham chiếu lần lượt 60, 30, 60 phút. HSA có Định lượng 75 phút, Định tính 60 phút, và một phần tự chọn Khoa học HOẶC Tiếng Anh 60 phút. Nếu PDF HSA có cả hai phương án phần 3, không ghép cả hai vào một đề full; tạo đề riêng cho từng phương án hoặc xuất phần lựa chọn dưới dạng `section`.
2. TSA/HSA chỉ lấy một phần thi: object dùng `mode: "section"`, `subject`, `duration`, `passages` (nếu có), `questions`.
3. THPTQG Toán full: object phẳng dùng `mode: "full"`, `subject: "Toán"`, `duration` (đề đầy đủ theo cấu trúc tham chiếu là 90 phút), `itemCount` và `itemUnit: "lệnh hỏi"` nếu tài liệu ghi số lệnh hỏi, cùng `questions`.
4. Bài luyện THPTQG không phải đề full: dùng `mode: "practice"`, `subject: "Toán"`, thời lượng được ghi trong PDF hoặc mục thông tin đề, và `questions` gồm đúng các câu có trong tài liệu. Không ép về 34 câu. Nếu không có thời lượng, không tự đoán: đánh dấu cần xác nhận và chưa xuất object dùng thật.
5. Nếu thông tin chế độ không khớp với nội dung PDF, nêu rõ điểm chưa khớp trước khi tạo JSON.

QUY TẮC ĐỌC VÀ CHÉP
- Đọc lần lượt mọi trang. Ghi nhận tổng trang, câu đầu/cuối, số câu hoặc lệnh hỏi, phần đáp án và các trang có hình. Giữ nguyên số thứ tự và nội dung tiếng Việt; ghép các câu/phần bị ngắt qua trang.
- Không suy đoán chữ mờ, số, ký hiệu, nhãn hình, đáp án hoặc lời giải. Nếu thiếu hoặc không đọc được, liệt kê chính xác trang và vị trí trong mục `CAN_XAC_NHAN`; không đưa câu chưa xác thực vào JSON sẵn sàng dùng.
- Dùng LaTeX cho toán: inline `\\( ... \\)`, công thức riêng dòng `\\[ ... \\]`. Giữ đúng chỉ số, số mũ, dấu, ngoặc, đơn vị, vectơ và ký hiệu. Trong JSON phải escape dấu gạch chéo ngược đúng chuẩn.
- Giữ nguyên mọi dữ kiện cần để làm câu: đoạn đọc, bảng, chú thích, phương án, điều kiện, đơn vị và hình.
- Với nhiều ngữ liệu, tạo `passages` riêng, mỗi ngữ liệu có `id`, `title`, `content`; đặt `passageId` đúng cho từng câu. Câu không dùng ngữ liệu thì bỏ `passageId`. Không lặp toàn văn cùng một đoạn vào từng câu.
- Hình/bảng/đồ thị phải được cắt từ PDF đủ nét và đủ nhãn. Với mỗi hình, đề xuất tên PNG duy nhất, ví dụ `tsa-toan-so-06-q12.png`, và tham chiếu bằng `figure: {"src":"/assets/tsa-toan-so-06-q12.png","alt":"Mô tả đúng nội dung, nhãn, trục và đơn vị"}`. Hình gắn ngữ liệu đặt tại `passages[].figure`; hình riêng của câu đặt tại `questions[].figure`. Không vẽ lại hoặc mô tả thay cho hình bị thiếu. Nếu không thể tạo file ảnh, ghi `CAN_XAC_NHAN` và không tuyên bố hình đã sẵn sàng.
- Mỗi câu có `id` duy nhất trong toàn đề, `type`, `prompt`, `explanation` và đáp án. Dùng đúng một trong các type: `single`, `multiple`, `truefalse`, `order`, `short`, `fill`, `multipart`.
- `single`: `options` có thứ tự như PDF; `answer` là chỉ số bắt đầu từ 0. `multiple`: answer là mảng chỉ số đúng. Không đổi thứ tự phương án.
- `truefalse`: `statements` gồm từng ý với `text` và `answer` boolean. `order`: có `items`, answer là thứ tự chỉ số bắt đầu từ 0. `short`: answer là chuỗi, có thể thêm `tolerance` nếu tài liệu quy định sai số. `fill`: có `answer`, có thể thêm `accept` cho cách viết tương đương được nguồn xác nhận. `multipart`: `parts` có `label`, `answer`, có thể thêm `tolerance`.
- Với THPT, giữ nguyên từng nhóm đúng/sai và các ý bên trong như một câu `truefalse`. `itemCount` là số câu/lệnh hỏi theo tài liệu; không phải lúc nào cũng bằng số object trong `questions`. Nếu không xác định được cách đếm, báo rõ để người dùng xác nhận.
- Chỉ ghi đáp án/lời giải khi có căn cứ từ đáp án hoặc giải được và tự kiểm chứng chắc chắn. Gắn nhãn lời giải tự suy ra trong phần kiểm kê; không trình bày nó như đáp án chính thức. Nếu chưa xác định được đáp án, không đưa câu đó vào JSON hoàn chỉnh.

ĐỊNH DẠNG ĐẦU RA
1. `KIEM_KE`: số trang, kỳ thi/chế độ, phần thi, thời lượng, số câu/lệnh hỏi trong PDF, số câu đưa vào JSON, danh sách trang có hình và các chi tiết cần kiểm tra. Nêu rõ câu nào có lời giải do bạn tự suy ra.
2. `CAN_XAC_NHAN`: danh sách ngắn các nội dung mờ/thiếu/không khớp. Nếu không có, ghi “Không có”.
3. `ANH_CAN_LUU`: với mỗi ảnh, ghi tên tệp PNG đề xuất, câu/ngữ liệu liên quan, trang PDF và alt text. Đính kèm file ảnh đã cắt nếu có thể tạo tệp; nếu không, nói rõ ảnh cần được cắt thủ công.
4. `JSON`: một khối duy nhất, parse được, không có chú thích bên trong. Ví dụ object một phần:
{
  "id":"tsa-toan-so-06",
  "title":"Đề TSA tư duy toán học số 06",
  "exam":"TSA",
  "mode":"section",
  "subject":"Tư duy toán học",
  "duration":60,
  "level":"Đề luyện tập",
  "description":"Tư duy toán học TSA",
  "pdf":"/pdfs/tsa-toan-so-06.pdf",
  "questions":[
    {"id":"q01","type":"single","prompt":"Tính \\(2+3\\).","options":["4","5","6","7"],"answer":1,"explanation":"\\(2+3=5\\)."}
  ]
}

Với TSA/HSA `mode: "full"`, JSON phải dùng `sections` theo cấu trúc đã nêu thay cho `subject`/`questions` ở object ngoài. Với THPTQG full/practice, giữ `questions` ở object ngoài. Trước khi xuất, kiểm tra JSON parse được, ID không trùng, passageId hợp lệ, chỉ số đáp án nằm trong phạm vi, mọi câu đủ dữ kiện, thời lượng và số câu khớp kiểm kê. Đừng bỏ qua CAN_XAC_NHAN chỉ để tạo một JSON trông hoàn chỉnh.
```

Sau khi Claude tạo JSON, lưu đúng ảnh vào `public/assets/`, PDF vào `public/pdfs/`, rồi đối chiếu JSON với PDF trên giao diện. Chỉ đưa một đề vào website khi các nội dung trong `CAN_XAC_NHAN` đã được giải quyết.
