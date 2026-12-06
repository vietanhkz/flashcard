# ReMind Desktop

Ứng dụng học bằng flashcard, lịch ôn tập lặp lại ngắt quãng và AI tạo thẻ từ PDF/DOCX/TXT.

## Tải ứng dụng Windows
1. Mở tab **Actions**.
2. Chọn workflow **Build ReMind for Windows**.
3. Bấm **Run workflow** và chờ trạng thái xanh.
4. Mở lần chạy vừa xong, tải artifact **ReMind-Windows-Installer**.
5. Giải nén ZIP artifact và chạy file **ReMind-1.0.0-Setup.exe**.

## Tính năng
- Dashboard, flashcards, bộ thẻ, thống kê.
- Ôn tập Again / Hard / Good / Easy theo lịch SM-2-inspired.
- Dữ liệu học tập lưu cục bộ.
- Nhập/xuất bản sao lưu JSON.
- AI tạo thẻ qua OpenAI API.
- Đọc PDF, DOCX, TXT, Markdown và CSV bằng hộp thoại chọn tệp Windows.
- Electron context isolation, sandbox và IPC giới hạn.

## Phát triển
Node.js 20+:
```bash
npm install
npm start
npm run dist:win
```

AI yêu cầu OpenAI API key và có thể tính phí API riêng. Windows installer chưa ký số thương mại nên SmartScreen có thể cảnh báo ứng dụng chưa nhận diện.
