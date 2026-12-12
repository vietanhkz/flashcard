# ReMind Desktop 3.5.0

**ReMind** là ứng dụng flashcard desktop dành cho Windows, giúp tổ chức kiến thức theo môn học và bộ thẻ, ôn tập chủ động với nhiều dạng câu hỏi, theo dõi tiến độ và tạo flashcard từ tài liệu học tập.

> **Phiên bản tài liệu:** 3.5.0  
> **Nền tảng:** Windows 10/11 (x64)  
> **Công nghệ:** Electron


> **Tải bản cài đặt Windows x64:** [ReMind-3.2.2-Setup.exe](https://github.com/vietanhkz/flashcard/releases/download/v3.2.2/ReMind-3.2.2-Setup.exe) · [Trang phát hành và ghi chú phiên bản](https://github.com/vietanhkz/flashcard/releases/tag/v3.2.2)

## Điểm mới trong ReMind 3.5.0

- Bổ sung cấu trúc dữ liệu và giao diện ôn tập cho chọn ý đúng, chọn ý sai, đúng/sai từng nhận định và trả lời ngắn.
- Bổ sung cài đặt thời gian theo dạng câu hỏi.
- Bổ sung trang hồ sơ người dùng và Fire Spirit (nền tảng mục tiêu học tập, hồ sơ linh vật, kho vật phẩm).
- Bổ sung thư viện nhạc cá nhân MP3/WAV/M4A/OGG và ghi chú nhanh.
- Các hoạt ảnh 16 hình thái, giao dịch shop và quy trình hồi sinh đầy đủ tiếp tục là phần cần hoàn thiện trong các bản vá kế tiếp.

## Điểm mới trong ReMind 3.5.0
- Bổ sung nhập câu hỏi có cấu trúc: chọn ý đúng/sai, đúng/sai từng nhận định và trả lời ngắn.
- Bổ sung hồ sơ người dùng, mục tiêu học tập và nền tảng Fire Spirit.
- Bổ sung nhạc nền cá nhân và ghi chú nhanh.
- Hoạt ảnh 16 hình thái, cửa hàng giao dịch đầy đủ và luồng hồi sinh tiếp tục cần hoàn thiện trong các bản vá tiếp theo.

## Điểm mới trong ReMind 3.2.2

### 1. Cây Tri Thức và hệ thống kinh tế
- Phát triển cây bằng EXP nhận được từ hoạt động học tập. Danh mục có 70 loài cây thuộc 5 bậc hiếm: Thường, Đặc biệt, Hiếm, Sử thi và Huyền thoại; mỗi loài có giá hạt giống và số giai đoạn phát triển riêng.
- Cây trưởng thành nhận thưởng một lần bằng 2 lần giá gốc của cây, có tính hệ số hiệu ứng nếu cây có đột biến.
- Chặt cây để lưu vào Vườn cây; cây đã thu hoạch có thể bán một lần. Hệ số thị trường ngẫu nhiên khi bán vẫn là ×1,50–×10,00.
- Cửa hàng có 3 hạt giống được chọn ngẫu nhiên; quầy hạt giống làm mới sau mỗi 100 câu hỏi khác nhau được hoàn thành.
- Giá mua vật phẩm tăng theo số dư xu: dưới 1.000 xu ×1; từ 1.000 xu ×2; từ 2.000 xu ×4; từ 3.000 xu trở lên ×5. Mức tăng giá mua tối đa là ×5 và áp dụng cho hạt giống, vật phẩm Challenge và vật phẩm học tập.

### 2. Hiệu ứng đột biến khi gieo hạt
Mỗi cây mới chỉ nhận một hiệu ứng tại thời điểm gieo. Hiệu ứng được lưu cố định trong suốt vòng đời cây.

| Hiệu ứng | Tỷ lệ | Tác động |
|---|---:|---|
| 🌈 Rainbow | 0,1% | Nhân ×100 tiền bán cuối cùng; không nhân thưởng trưởng thành |
| 🥈 Bạc | 5% | Giá trị cây và thưởng trưởng thành ×1,5 |
| 🥇 Vàng | 4% | Giá trị cây và thưởng trưởng thành ×2 |
| 💎 Kim cương | 3% | Giá trị cây và thưởng trưởng thành ×5 |
| 🔮 Pha lê | 2,5% | Giá trị cây và thưởng trưởng thành ×3 |
| 💚 Lục bảo | 2% | Giá trị cây và thưởng trưởng thành ×4 |
| 🤍 Thạch anh | 1,5% | Giá trị cây và thưởng trưởng thành ×2,5 |
| ❤️ Ruby | 1% | Giá trị cây và thưởng trưởng thành ×4,5 |
| 🥀 Héo | 1% | Giảm 50% giá trị và EXP phát triển nhận được |
| ☠️ Chết | 1% | Không thể phát triển, nhận thưởng hoặc bán |
| 🌱 Bình thường | 78,9% | Không thay đổi giá trị hoặc tốc độ phát triển |

Tổng xác suất là **100%**. Rainbow là hiệu ứng đặc biệt chỉ tác động đến tiền bán; hệ số thị trường ×1,50–×10,00 vẫn được giữ riêng. Các hệ số tăng giá trị của hiệu ứng khoáng vật tối đa là ×5. Tên cây và nhãn hiệu ứng có màu/biểu tượng riêng. Dữ liệu cây từ phiên bản cũ được chuyển thành Bình thường, không quay lại hiệu ứng.

### 3. Challenge Mode và nhiệm vụ hằng ngày
- Challenge Mode mở khóa khi có ít nhất 300 câu hỏi flashcard hợp lệ.
- Ba mức thử thách: Thường (100 câu, 30 phút), Khó (150 câu, 30 phút) và Bất khả thi (200 câu, thời gian ngẫu nhiên 10–20 phút).
- Có giới hạn tim, đồng hồ đếm ngược, lịch sử kết quả và lựa chọn vật phẩm trước khi bắt đầu. Vật phẩm chỉ bị trừ khi sử dụng.
- Thưởng khi hoàn thành phụ thuộc vào vật phẩm đã dùng; thất bại không nhận thưởng.
- Mỗi ngày chọn 3 nhiệm vụ ngẫu nhiên từ danh sách nhiệm vụ học tập.

### 4. Bản phát hành
- Phiên bản: **3.2.2** · Windows 10/11 (x64) · Electron.
- Installer: [ReMind-3.2.2-Setup.exe](https://github.com/vietanhkz/flashcard/releases/download/v3.2.2/ReMind-3.2.2-Setup.exe).
- Nên xuất bản sao lưu JSON trong mục Cài đặt trước khi nâng cấp hoặc cài đặt lại ứng dụng.

---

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
