# ReMind Desktop 1.1.0

Ứng dụng desktop flashcard với lặp lại ngắt quãng, tạo thẻ tự động từ tài liệu, lưu dữ liệu cục bộ.

## Hai cách tự động tạo flashcard

### 1. Offline miễn phí, không cần AI / API
- Chọn **AI tạo thẻ** trong ReMind.
- Để phương pháp là **Tự động miễn phí – chạy offline**.
- Dán nội dung hoặc chọn PDF, DOCX, TXT, MD, CSV.
- Bộ máy tại máy nhận diện câu định nghĩa, tính chất, thành phần, ứng dụng, phương trình và tạo thẻ điền khuyết.
- Kết quả có đoạn trích nguồn để kiểm tra trước khi lưu.

Đây là bộ trích xuất theo quy tắc, không phải LLM. Chất lượng phụ thuộc cách tài liệu được trình bày; PDF scan cần OCR riêng.

### 2. AI mã nguồn mở chạy cục bộ bằng Ollama
1. Cài Ollama cho Windows tại https://ollama.com/download/windows.
2. Mở Ollama một lần để dịch vụ local khởi động.
3. Mở ReMind → **AI tạo thẻ** → chọn **AI mã nguồn mở – Ollama**.
4. Bấm **Kiểm tra Ollama**. Nhập model mặc định `qwen2.5:1.5b`.
5. Nếu chưa có model, bấm **Tải model về máy**. ReMind hiển thị tiến độ tải.
6. Khi trạng thái báo đã có model, chọn số thẻ và bấm Tạo.

Ollama phục vụ model qua API local tại `127.0.0.1:11434`. Nội dung không gửi đến ChatGPT hoặc API đám mây. Việc tải model cần Internet lần đầu; sau khi tải xong, việc sinh thẻ chạy cục bộ. Model cần RAM/CPU phù hợp và có thể chậm trên máy cấu hình thấp.

## Tính năng còn lại
- Quản lý môn học, bộ thẻ và flashcards.
- Ôn tập Again / Hard / Good / Easy theo lịch SM-2-inspired.
- Thống kê, giao diện sáng/tối.
- Nhập tài liệu PDF, DOCX, TXT, Markdown, CSV.
- Xuất/nhập bản sao lưu JSON.
- Dữ liệu học tập lưu cục bộ trên PC.

## Công nghệ và bảo mật
- Electron, renderer không có Node integration; context isolation và sandbox bật.
- Cầu nối IPC chỉ phơi bày các hành động cần thiết.
- Bộ máy offline không gọi mạng.
- Ollama được gọi qua loopback `127.0.0.1`.
- Không cần OpenAI API Key; tính năng OpenAI API cũ được thay bằng offline/Ollama.

## Build và kiểm thử
Node.js 20+:
```bash
npm install
npm test
npm start
npm run dist:win
```
GitHub Actions chạy kiểm thử offline trước khi tạo Windows NSIS installer.

## Lưu ý
- Model mặc định `qwen2.5:1.5b` cần tải về một lần; dung lượng có thể thay đổi theo bản phát hành của model.
- Model local không mất phí API, nhưng sử dụng tài nguyên máy tính và điện năng.
- Windows installer chưa ký số thương mại; SmartScreen có thể hiển thị cảnh báo.
