# ReMind Desktop 2.0

ReMind là ứng dụng flashcard desktop trên Windows, tập trung vào học theo môn/bộ thẻ, ôn tập trộn, câu hỏi lý thuyết và tạo thẻ offline.

## Điểm mới trong 2.0

### 1. Ôn tập theo môn và bộ thẻ
- Nhóm bộ thẻ theo Vật lí, Hóa học, Sinh học, Toán học, Ngữ văn, Tiếng Anh và Khác.
- Có bộ minh họa SVG riêng theo môn để nhận biết nhanh bằng hình ảnh.
- Tạo/chỉnh sửa bộ thẻ: tên, môn, mô tả, màu, biểu tượng, mục tiêu ôn tập và giới hạn số thẻ mỗi phiên.
- Chọn nhiều bộ thẻ cùng lúc và trộn chúng vào một phiên ôn tập.
- Tùy chọn số câu, thứ tự ngẫu nhiên/theo bộ/ưu tiên đến hạn và chỉ ôn thẻ đến hạn.

### 2. Bốn chế độ ôn tập lý thuyết
- Flashcard: lật thẻ, chấm Again / Hard / Good / Easy.
- Nhiều lựa chọn: tạo các lựa chọn nhiễu từ đáp án trong cùng bộ thẻ.
- Điền khuyết: ẩn một từ khóa trong đáp án để người học tự điền.
- Đúng / Sai: tạo nhận định đúng hoặc dùng đáp án khác trong bộ thẻ làm nhận định sai.
- Luyện tập hỗn hợp: xoay vòng các chế độ trên.

Câu hỏi trắc nghiệm/đúng-sai/điền khuyết được sinh từ dữ liệu flashcard hiện có; người dùng nên kiểm tra nội dung và đáp án gốc trước khi ôn.

### 3. Tạo thẻ tự động và OCR
- Bộ máy offline nhận diện định nghĩa, tính chất, công thức, monomer, thành phần, ứng dụng, phản ứng, bảng và định dạng đề cương.
- Đọc PDF có lớp văn bản, DOCX, TXT, Markdown, CSV.
- OCR ảnh PNG/JPG/WEBP/BMP và trang PDF scan bằng Tesseract.js, ngôn ngữ Vietnamese + English.
- OCR dùng dữ liệu ngôn ngữ lưu trong hồ sơ ứng dụng. Lần đầu cần Internet để tải bộ dữ liệu; sau đó có thể OCR offline.
- PDF scan giới hạn OCR tối đa 20 trang không có lớp chữ trong một lần nhập để tránh treo máy.
- Thẻ được hiển thị kèm đoạn nguồn để kiểm tra trước khi lưu.
- Ollama vẫn có thể được dùng như lựa chọn AI cục bộ mã nguồn mở; không cần OpenAI API Key.

Bộ máy offline là bộ trích xuất theo quy tắc, không phải mô hình ngôn ngữ lớn. Nó không tự bịa câu trả lời nhưng chất lượng phụ thuộc cấu trúc tài liệu và chất lượng OCR. Tài liệu có chữ viết tay, ảnh mờ, bảng phức tạp có thể cần chỉnh sửa thủ công.

### 4. Hình ảnh trong flashcard
- Chèn ảnh ở mặt trước và mặt sau.
- Tự động thu nhỏ và nén ảnh để giảm dung lượng.
- Ảnh lưu cùng dữ liệu flashcard trên máy tính.

## Cài đặt AI local (tùy chọn)
1. Cài Ollama cho Windows: https://ollama.com/download/windows
2. Mở Ollama, vào ReMind → Tạo thẻ tự động → chọn AI cục bộ.
3. Kiểm tra Ollama, tải model (ví dụ `qwen2.5:1.5b`) và tạo flashcard.

Sau khi model được tải, việc tạo thẻ chạy local trên máy; không phát sinh phí API. Model cần RAM/CPU phù hợp.

## Build Windows
- Electron 45.7.0
- electron-builder 26.18.1
- Node.js 24

```bash
npm install
npm test
npm start
npm run dist:win
```

GitHub Actions chạy kiểm tra cú pháp, test bộ máy offline, rồi đóng gói NSIS `ReMind-2.0.0-Setup.exe`.

## Dữ liệu và bảo mật
- Flashcard, ảnh, lịch ôn và thống kê lưu trong hồ sơ ứng dụng cục bộ.
- Xuất/nhập backup JSON từ trang Cài đặt.
- Electron bật context isolation, sandbox và tắt Node integration trong renderer.
- OCR chạy local; model OCR tải lần đầu từ internet và được cache trên máy.
- Ollama chỉ được gọi qua loopback `127.0.0.1:11434`.

## Lưu ý
- Installer chưa ký số thương mại nên Windows SmartScreen có thể cảnh báo ứng dụng chưa nhận diện.
- PDF scan OCR chỉ xử lý tối đa 20 trang scan trong một lần nhập; PDF nhiều trang còn lại có thể chia thành nhiều phần.
- Ảnh/scan chất lượng thấp hoặc chữ viết tay không đảm bảo OCR chính xác.
