# ReMind Desktop 3.1.0

**ReMind** là ứng dụng flashcard desktop dành cho Windows, giúp tổ chức kiến thức theo môn học và bộ thẻ, ôn tập chủ động với nhiều dạng câu hỏi, theo dõi tiến độ và tạo flashcard từ tài liệu học tập.

> **Phiên bản tài liệu:** 3.1.0  
> **Nền tảng:** Windows 10/11 (x64)  
> **Công nghệ:** Electron

## Tính năng chính

### 1. Quản lý môn học và bộ thẻ
- Phân loại bộ thẻ theo Vật lí, Hóa học, Sinh học, Toán học, Ngữ văn, Tiếng Anh và Khác.
- Mỗi bộ thẻ có thể tùy chỉnh tên, môn học, mô tả, màu sắc, biểu tượng và mục tiêu học tập.
- Thiết lập riêng cho bộ thẻ: mục tiêu ôn mỗi ngày, số thẻ tối đa trong một phiên, dạng ôn mặc định, thứ tự thẻ và tùy chọn chỉ ôn thẻ đến hạn.
- Tạo, sửa và quản lý các flashcard trong từng bộ thẻ.

### 2. Chọn bộ thẻ và trộn nội dung ôn tập
- Chọn một hoặc nhiều bộ thẻ để đưa vào cùng một phiên ôn tập.
- Trộn flashcard từ các bộ đã chọn để luyện tập liên môn.
- Lưu tùy chọn ôn tập: bộ thẻ được chọn, số lượng câu, dạng câu hỏi, thứ tự và chế độ chỉ ôn thẻ đến hạn.
- Hỗ trợ thứ tự ngẫu nhiên hoặc sắp xếp theo bộ thẻ.

### 3. Nhiều chế độ ôn tập
ReMind hỗ trợ các dạng luyện tập:
- **Flashcard:** xem câu hỏi, lật thẻ và tự đánh giá mức độ ghi nhớ.
- **Trắc nghiệm:** chọn đáp án đúng từ các phương án.
- **Điền khuyết:** hoàn thành từ khóa còn thiếu trong nội dung.
- **Đúng / Sai:** xác định tính chính xác của nhận định.
- **Luyện tập hỗn hợp:** luân phiên kết hợp các dạng câu hỏi trên trong một phiên.

Các câu hỏi phụ thuộc vào dữ liệu flashcard đã có. Với câu hỏi trắc nghiệm và đúng/sai được tạo từ các thẻ khác, hãy kiểm tra nội dung và đáp án trước khi sử dụng để đánh giá kiến thức.

### 4. Tạo flashcard tự động từ tài liệu
ReMind có công cụ tạo thẻ từ văn bản, tệp học tập và hình ảnh:
- Dán trực tiếp nội dung bài học hoặc chọn tệp từ máy tính.
- Định dạng hỗ trợ: PDF, DOCX, TXT, Markdown, CSV, PNG, JPG/JPEG, WEBP và BMP.
- Bộ máy offline trích xuất các nội dung như định nghĩa, tính chất, công thức, phản ứng, bảng và gạch đầu dòng để gợi ý câu hỏi – đáp án.
- Có thể chọn môn học, bộ thẻ đích, số lượng flashcard và phương pháp tạo thẻ.
- Kết quả được đưa ra để người dùng xem lại trước khi lưu.

**Lưu ý về chất lượng:** bộ máy offline sử dụng quy tắc trích xuất nội dung, không phải mô hình ngôn ngữ lớn. Chất lượng thẻ phụ thuộc cách trình bày tài liệu; người dùng nên rà soát câu hỏi và đáp án trước khi học.

### 5. OCR tài liệu scan
- Nhận diện chữ trên ảnh và các trang PDF scan bằng Tesseract.js.
- Hỗ trợ tiếng Việt và tiếng Anh.
- Dữ liệu ngôn ngữ OCR được lưu trong hồ sơ ứng dụng; lần đầu có thể cần Internet để tải dữ liệu, những lần sau có thể sử dụng dữ liệu đã lưu.
- PDF được giới hạn số trang xử lý để tránh tiêu thụ quá nhiều tài nguyên máy tính.

Ảnh mờ, lệch, chữ viết tay hoặc bảng phức tạp có thể khiến OCR nhận diện sai. Hãy kiểm tra văn bản trích xuất trước khi tạo thẻ.

### 6. AI cục bộ với Ollama (tùy chọn)
- Có thể kết nối Ollama để tạo flashcard bằng mô hình AI chạy trên máy tính.
- Kiểm tra trạng thái Ollama, tải mô hình và gửi nội dung học tập để tạo thẻ.
- Không cần OpenAI API Key.
- Khi dùng mô hình đã tải, việc sinh nội dung được thực hiện cục bộ qua Ollama; hiệu năng phụ thuộc cấu hình máy và mô hình được chọn.

Cài Ollama cho Windows: https://ollama.com/download/windows

### 7. Hình ảnh trong flashcard
- Thêm ảnh riêng cho mặt trước và mặt sau của thẻ.
- Ứng dụng tự thu nhỏ và nén ảnh trước khi lưu để hạn chế dung lượng.
- Hình ảnh được lưu cùng dữ liệu flashcard trên máy tính.

### 8. Thống kê và theo dõi học tập
- Theo dõi tổng số flashcard và số bộ thẻ.
- Xem tiến độ ghi nhớ theo bộ thẻ.
- Theo dõi hoạt động ôn tập, độ chính xác và chuỗi ngày học dựa trên lịch sử phiên ôn.

## Cài đặt và chạy từ mã nguồn

### Yêu cầu
- Windows 10/11 64-bit.
- Node.js tương thích với phiên bản Electron được khai báo trong `package.json`.
- npm.

### Các lệnh cơ bản

```bash
npm install
npm test
npm start
```

### Đóng gói ứng dụng Windows

```bash
npm run dist:win
```

Bản cài đặt NSIS được xuất vào thư mục `release`. Tên file được tạo theo cấu hình `artifactName` trong `package.json`.

## Công nghệ
- Electron
- HTML, CSS và JavaScript
- Tesseract.js cho OCR
- PDF.js để đọc PDF
- Mammoth để trích xuất nội dung DOCX
- Ollama tùy chọn cho AI cục bộ
- electron-builder để đóng gói ứng dụng Windows

Phiên bản thư viện cụ thể được quản lý trong `package.json`.

## Dữ liệu, sao lưu và quyền riêng tư
- Dữ liệu flashcard, bộ thẻ, lịch sử ôn tập và hình ảnh được lưu trong hồ sơ ứng dụng trên máy tính.
- Có chức năng xuất và nhập bản sao lưu JSON trong mục Cài đặt.
- OCR được thực hiện trên máy sau khi có dữ liệu ngôn ngữ cần thiết.
- Tính năng Ollama kết nối dịch vụ cục bộ trên máy tính; không cần gửi nội dung tới OpenAI API.
- Không gỡ cài đặt ứng dụng khi chưa sao lưu dữ liệu quan trọng.

## Bảo mật ứng dụng
Ứng dụng Electron cấu hình context isolation, sandbox và tắt Node integration trong renderer. Các thao tác đặc quyền được xử lý qua preload và tiến trình chính.

## Kiểm thử và CI
Dự án có script `npm test` để chạy kiểm thử bằng Node.js và workflow GitHub Actions để kiểm tra, đóng gói bản Windows.

## Lưu ý
- Installer chưa ký số thương mại nên Windows SmartScreen có thể hiển thị cảnh báo.
- OCR không đảm bảo chính xác với ảnh chất lượng thấp, chữ viết tay hoặc bố cục phức tạp.
- Nội dung flashcard sinh tự động chỉ là bản nháp học tập; cần kiểm tra lại tính chính xác trước khi ôn.
- Nên thường xuyên xuất bản sao lưu JSON để tránh mất dữ liệu.

## Repository
https://github.com/vietanhkz/flashcard
