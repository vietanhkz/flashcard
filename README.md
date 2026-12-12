# ReMind 3.2.2 | Smart Learning Desktop

Ứng dụng desktop flashcard, lặp lại ngắt quãng và tạo thẻ học tập trên máy tính. Dữ liệu bộ thẻ, tiến độ và ảnh được lưu cục bộ trên PC.

## Bản vá 3.1.1

- Tăng độ tương phản của khu vực Cây Tri Thức khi dùng giao diện tối.
- Làm rõ chữ và số lượng thẻ trên các ô môn học, đồng thời nhấn mạnh môn đang được chọn.
- Giữ nguyên bố cục và dữ liệu học tập.

## Nâng cấp trong 2.1.0

- Phân loại bộ thẻ theo môn học, biểu tượng, màu sắc và tên bộ.
- Mỗi bộ thẻ có chế độ ôn mặc định, thứ tự, giới hạn câu hỏi, mục tiêu ngày, lọc thẻ đến hạn và thẻ còn yếu.
- Chọn nhiều bộ thẻ để trộn kiến thức trong cùng một phiên. Bỏ chọn hết được xử lý rõ ràng, không tự đổi thành chọn tất cả.
- Flashcard, trắc nghiệm nhiều lựa chọn, điền khuyết, đúng/sai và luyện tập hỗn hợp.
- MCQ lấy đáp án nhiễu từ các bộ thẻ đang chọn, ưu tiên cùng bộ/cùng môn; không bịa đáp án nếu thiếu nguồn.
- Nhận định sai chỉ được tạo khi có phép biến đổi từ khóa/số liệu có quy tắc. Nếu không đủ căn cứ, phiên tự chuyển sang điền khuyết.
- Chuẩn hóa câu trả lời có giữ dấu +, −, dấu thập phân và ký hiệu công thức.
- Flashcard hỗ trợ ảnh riêng cho mặt trước và mặt sau; ảnh được thu nhỏ/nén trước khi lưu.
- Đọc PDF có tái dựng dòng/cột theo tọa độ chữ; đọc DOCX giữ lại dòng trong bảng để bộ máy trích thẻ có thể hiểu cặp tiêu đề–giá trị.

## Tạo flashcard tự động

### 1. Offline miễn phí, không cần API

- Chọn **AI tạo thẻ** trong ReMind.
- Chọn **Tự động miễn phí – chạy offline**.
- Dán nội dung hoặc chọn PDF, DOCX, TXT, MD, CSV.
- Bộ trích xuất nhận diện định nghĩa, tính chất, công thức, số oxi hóa, đơn vị, ứng dụng, monomer và bảng có cấu trúc.
- Kết quả có trích đoạn nguồn để kiểm tra trước khi lưu.

Lưu ý: đây là bộ trích xuất theo quy tắc, không phải mô hình ngôn ngữ. Nó không hiểu mọi cách trình bày tài liệu; PDF scan/ảnh cần OCR. Hãy kiểm tra nội dung, đặc biệt là công thức và bảng, trước khi lưu bộ thẻ.

### 2. AI mã nguồn mở chạy cục bộ bằng Ollama

1. Cài Ollama cho Windows tại https://ollama.com/download/windows.
2. Mở Ollama để dịch vụ local khởi động.
3. Mở ReMind → **AI tạo thẻ** → chọn **AI mã nguồn mở – Ollama**.
4. Bấm **Kiểm tra Ollama**. Model mặc định là `qwen2.5:1.5b`.
5. Nếu chưa có model, bấm **Tải model về máy**.
6. Khi model đã sẵn sàng, chọn số thẻ và bấm Tạo.

Ollama chạy model tại `127.0.0.1:11434`. Việc tải ứng dụng/model cần Internet lần đầu; sau khi cài đặt xong, khâu sinh thẻ có thể chạy local. Model cần RAM/CPU phù hợp.

## Công nghệ và bảo mật

- Electron 45, Chromium/Node.js tích hợp theo bản Electron.
- PDF.js, Mammoth và Tesseract.js để đọc tài liệu/OCR.
- Không tải JavaScript/CSS từ CDN trong renderer.
- Renderer chạy với `nodeIntegration: false`, `contextIsolation: true`, `sandbox: true`, CSP hạn chế.
- IPC kiểm tra sender frame trước khi xử lý. External navigation bị chặn; chỉ link trang tải Ollama chính thức được mở ngoài.
- Dữ liệu học tập lưu trong localStorage của ứng dụng; nên xuất bản sao lưu JSON định kỳ.

## Build và kiểm thử

Yêu cầu Node.js 24:

```bash
npm install
npm test
npm start
npm run dist:win
```

GitHub Actions kiểm tra cú pháp JavaScript, chạy unit test và tạo Windows NSIS installer cho nhánh nâng cấp.

## Lưu ý về OCR và độ chính xác

OCR tiếng Việt có thể cần tải dữ liệu ngôn ngữ lần đầu. Văn bản viết tay, ảnh mờ, bố cục nhiều cột hoặc bảng phức tạp có thể được nhận dạng sai. Các câu hỏi tự động luôn cần được rà soát với tài liệu gốc.


## ReMind 3.1.0

ReMind 3.1.0 tập trung vào trải nghiệm ôn tập nâng cao và động lực học tập thông qua XP, Cây Tri Thức và cửa hàng vật phẩm.

### Điểm mới trong 3.1.0
- Cây Tri Thức hiển thị tiến trình phát triển theo XP, tối đa 20 giai đoạn.
- Mỗi câu trả lời đúng cộng XP; hệ số XP được áp dụng khi kích hoạt vật phẩm tăng XP.
- Cửa hàng riêng với số dư xu, giá vật phẩm và kho vật phẩm đã mua.
- Hoàn thành một phiên ôn tập nhận 10 xu cơ bản; vật phẩm Nhân đôi vàng tăng phần thưởng phiên tiếp theo.
- Giá vật phẩm được làm mới sau mỗi phiên hoàn thành, trong khoảng từ giá gốc đến giá gốc +30 xu.
- Vật phẩm hỗ trợ: Nhân đôi vàng, tăng 1,5× XP, tăng 3× XP và Khiên bảo vệ streak.
- Tiếp tục duy trì các tính năng học tập nâng cao: FSRS-7, tự đánh giá, trộn nhiều bộ thẻ, dạng câu hỏi phong phú, nhập thẻ và tạo flashcard offline/local Ollama.

### Phiên bản
- Phiên bản ứng dụng: **3.1.0**
- Nền tảng đóng gói mục tiêu: Windows x64 (NSIS installer).
- Dữ liệu flashcard và tiến độ học được lưu cục bộ. Hãy xuất bản sao lưu JSON trước khi nâng cấp phiên bản.

## ReMind 2.2.0 follow-up

- Study mode fixes keep the active question separate from the submitted answer, so MCQ, fill-in-the-blank and true/false questions no longer reveal the answer on first render.
- Flashcards use self-assessment after revealing the answer: Chưa nhớ = 0, Còn khó = 1, Đã nhớ = 2, Rất dễ = 3 points. The session summary shows earned/max points and a percentage.
- Offline import supports `.xlsx` workbooks. ReMind reads the first worksheet and maps column A to Question and column B to Answer, optionally skipping a matching header row. Extra columns are ignored. The imported cards are previewed for editing before saving.
- Multi-deck study displays the selected deck/card count and explicit Select All / Clear controls. Random order mixes cards from all selected decks in one session.
- XLSX parsing uses `read-excel-file` 9.3.25 (MIT). The importer reads locally, limits XLSX input to 20 MB and imports at most 2,000 cards per workbook.


## ReMind 2.3.0

### Smart scheduling
- Uses `ts-fsrs` 6.0.1 with FSRS-7, 90% desired retention, short learning steps and a 100-year maximum interval.
- Each card persists its own FSRS memory state (stability, difficulty, due date, review counts and lapses). Legacy cards begin their FSRS history on the next review; no synthetic historical reviews are invented.
- Ratings are recorded after the learner reveals/answers the card. Quiz modes also ask for a separate confidence rating before moving on. Manual rating points: 0–3.

### Image Occlusion
- Upload a diagram and draw multiple rectangular masks. One card is created per masked region, while the source image is stored once locally and shared by those cards.
- Each card displays the hidden region during recall and reveals the full image after flipping.

### Weakness analysis and goals
- Statistics group review logs by chapter/tag and question type, show accuracy and average response time, and include level, XP and badges.
- Goals support a card count, an overall time limit, weak-card filtering, and Pomodoro 25/5 or 50/10 cycles with a 15-minute long break after four focus rounds.

### Creation and sharing
- Offline and local-Ollama generation can segment by chapter, infer question type and estimate difficulty, or use a user-selected type/difficulty.
- ReMind deck files (`.remind.json`) can be shared and imported. Anki-compatible text/TSV export and TSV import are available; media files are not embedded in Anki TSV exports.
- The bundled public community catalogue starts with Hóa học 12 · Oxi hóa khử, Vật lí 12 · Điện học cơ bản, and Toán TSA · Hàm số và đạo hàm. The catalogue is read-only inside the app; contributions are reviewed through GitHub pull requests.

### Limitations
- The learning algorithm is local FSRS-7, not personalized parameter training from a large history yet. FSRS parameters use a safe default preset.
- Chapter analysis depends on tags/chapter metadata. Old logs without question type or duration are marked unclassified.
- The community catalogue has no accounts, user uploads, moderation dashboard, or class/school leaderboard. Shared files should only contain content the sender has rights to distribute.
- Image Occlusion currently uses rectangular masks, not free-form polygons or OCR-generated label masks.


## ReMind 3.2.1 · Tree economy

- Each of the 70 tree species has its own base price. Rarer rarity tiers are always more expensive than every tier below them.
- Completing a tree's growth grants a one-time reward of 2× its base tree price.
- Harvested trees can be sold once for a randomly generated 1.50×–10.00× base-price payout. Sold records remain in the Garden history.


## ReMind 3.2.2 · Tree effects and shop price cap

- Every newly planted tree receives exactly one permanent effect: Rainbow 0.1%, Silver 5%, Gold 4%, Diamond 3%, Crystal 2.5%, Emerald 2%, Quartz 1.5%, Ruby 1%, Withered 1%, Dead 1%, or Normal 78.9%.
- Rainbow multiplies the final tree sale payout by 100. Mineral effects multiply tree value and maturity reward; Withered halves value and earned growth EXP; Dead trees cannot grow or be sold.
- The existing random market sale multiplier remains 1.50×–10.00×. Rainbow's ×100 sale effect is separate from that market multiplier.
- Store purchase price scaling is capped at ×5 for every shop item, including seeds, challenge items and study boosters.
- The seed shop displays the complete effect odds table. Legacy trees are migrated as Normal; already planted trees are not rerolled.
