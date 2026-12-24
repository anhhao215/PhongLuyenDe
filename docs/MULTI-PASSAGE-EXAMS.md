# Ngữ liệu và nhóm câu hỏi

Khi một đề có vài đoạn đọc, biểu đồ hoặc bộ dữ kiện kèm theo các nhóm câu hỏi, khai báo mỗi ngữ liệu riêng trong thuộc tính `passages`. Gắn câu hỏi vào đúng ngữ liệu qua `passageId`. Trong lúc luyện, website đặt ngữ liệu bên trái và câu hỏi bên phải; chuyển sang câu thuộc ngữ liệu khác sẽ tự đổi khung bên trái. Câu hỏi độc lập không cần `passageId`.

Trong đề full TSA/HSA, đặt `passages` và `questions` bên trong từng object của `sections`. Website ghép phần đó khi tạo thẻ luyện riêng, đồng thời prefix ID ngữ liệu để không đụng ID giữa các phần.

```json
{
  "duration": 30,
  "passages": [
    {"id":"doc1","title":"Ngữ liệu 1","content":"Đoạn đọc thứ nhất..."},
    {"id":"doc2","title":"Ngữ liệu 2","content":"Đoạn đọc thứ hai...","figure":{"src":"/assets/tsa-doc2.png","alt":"Biểu đồ gồm ..."}}
  ],
  "questions": [
    {"id":"q1","passageId":"doc1","type":"single","prompt":"Câu hỏi thứ nhất...","options":["A","B","C","D"],"answer":0,"explanation":"..."},
    {"id":"q2","passageId":"doc1","type":"short","prompt":"Câu hỏi thứ hai...","answer":"12","explanation":"..."},
    {"id":"q3","passageId":"doc2","type":"multiple","prompt":"Câu hỏi về ngữ liệu thứ hai...","options":["A","B","C","D"],"answer":[1,3],"explanation":"..."}
  ]
}
```

Ở màn hình rộng hai khung nằm cạnh nhau; trên điện thoại chúng xếp dọc và ngữ liệu có thể cuộn riêng. Hình thuộc ngữ liệu đặt trong `passages[].figure`; hình riêng của câu đặt trong `questions[].figure`.

Thời lượng và số câu phải khớp đề gốc. Với các phần TSA đã nêu: tư duy toán học 60 phút/40 câu; tư duy đọc hiểu 30 phút/20 câu; tư duy khoa học 60 phút/40 câu. `duration` là số phút; số câu lấy từ số phần tử trong `questions`.

PDF gốc là nguồn để đối chiếu, còn đề chạy trong website phải được chuyển thành JSON theo `data/exam-template.json`. Đọc đầy đủ PDF trước khi nhập; giữ nguyên đoạn đọc, bảng, chú thích, câu hỏi và đáp án. Đừng tạo các câu chưa kiểm chứng chỉ để đủ số lượng.
