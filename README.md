# ReMind 3.6.0 | Smart Learning Desktop

## ReMind 3.6.0 · Tối ưu nền tảng và tài liệu

Bản 3.6.0 là bản tối ưu tương thích từ 3.5.3. Mục tiêu là giảm ghép nối giữa các phần logic, bổ sung kiểm thử độc lập và giữ nguyên dữ liệu học tập hiện có.

### Thay đổi trong mã nguồn
- Tách quy tắc tính hệ số giá và giá mua sang `app/economy-manager.js`; `gamification.js` sử dụng module này thay vì tự chứa công thức.
- Giữ nguyên các ngưỡng kinh tế đang có: 0–999 xu ×1, 1.000–1.999 xu ×2, 2.000–2.999 xu ×4 và từ 3.000 xu ×5. Không thay đổi giá gốc, giá trị vật phẩm hoặc dữ liệu người chơi.
- Bổ sung kiểm thử riêng cho ngưỡng giá, số dư không hợp lệ, làm tròn giá và giá trị âm.
- Cập nhật metadata ứng dụng, tiêu đề cửa sổ và phiên bản stylesheet lên 3.6.0.
- README tiếp tục lưu lịch sử các bản cũ; mục 3.6.0 được đặt lên đầu để mô tả thay đổi mới nhất.

### Kiểm thử và phát hành
- Chạy toàn bộ kiểm thử bằng `npm test`.
- Chạy ứng dụng bằng `npm start`.
- Đóng gói Windows x64 bằng `npm run dist:win`.
- Dữ liệu flashcard, bộ thẻ, lịch sử học, xu, EXP, cây và vật phẩm được giữ nguyên; vẫn nên xuất bản sao lưu JSON trước khi nâng cấp.

> Lưu ý: việc tách module không thay đổi chính sách giá. Các cải tiến sâu hơn cho Reward, Challenge, Garden và Spirit sẽ được triển khai theo từng module kèm test hồi quy, tránh thay đổi nhiều hệ thống trong một lần.


## Bản vá 3.5.3 · Nhập nhanh Đúng/Sai một dòng

- Mỗi dòng có đúng một câu gồm bốn nhận định, dùng `+` cho ý đúng và `-` cho ý sai, phân tách bằng ` | `.
- Ví dụ: `+Ý đúng | -Ý sai | +Ý đúng | -Ý sai`.
- Bộ nhập nhanh lưu sẵn đáp án của từng nhận định; vẫn tương thích cú pháp bốn ý cũ không đánh dấu.

## Bản vá 3.5.2 · Flashcards & lưu bộ thẻ

- Khắc phục danh sách Flashcards không hiện mệnh đề/nhận định và trạng thái đáp án của thẻ Đúng / Sai.
- Bổ sung tìm kiếm toàn nội dung: câu hỏi, nhận định, đáp án, lựa chọn, chương và tag.
- Thêm bộ lọc theo dạng câu hỏi: Flashcard, trắc nghiệm, điền khuyết, Đúng / Sai, Đúng / Sai nhiều ý, Đúng / Sai từng ý, trả lời ngắn và Image Occlusion.
- Khi tạo thẻ mới, ReMind ưu tiên bộ thẻ đang được chọn; nếu vừa tạo bộ thẻ mới, bộ thẻ đó được chọn ngay.
- Chuẩn hóa thao tác lưu cho nhập tay, AI, nhập nhanh, đề có cấu trúc và Anki. Ứng dụng kiểm tra bộ thẻ đích và hoàn tác thay đổi nếu không ghi được vào bộ nhớ cục bộ.
- Giữ nguyên giao diện Cửa hàng Fantasy / Vườn Lửa, Túi đồ Fantasy, linh thú và dữ liệu học tập hiện có.


## ReMind 3.5.1 · Fantasy / Vườn Lửa
- Thiết kế lại riêng trang Cửa hàng theo chủ đề Fantasy / Vườn Lửa với nền minh họa, banner linh thú, ví xu và bốn tab danh mục.
- Giữ nguyên danh mục, ID, giá, số dư và số lượng vật phẩm; không thêm sản phẩm demo.
- Làm mới 13 biểu tượng vật phẩm hiện có và thiết kế 16 hình thái linh thú Fantasy.
- Hoàn thiện thư viện hình thái, bia tưởng niệm, hồi sinh không xóa lịch sử.
- Challenge phân biệt lượt thuần kỹ năng và lượt mang/sử dụng vật phẩm hỗ trợ.

# ReMind 3.3.2 | Smart Learning Desktop

## Bản cập nhật 3.3.2

- Thiết kế lại Cửa hàng theo ba nhóm: hạt giống, trang bị Challenge và vật phẩm học tập; bổ sung số dư, hệ số giá, số lượng sở hữu và thẻ mua hàng rõ ràng hơn.
- Thiết kế lại Túi đồ theo nhóm tài nguyên; thẻ hạt giống hiển thị hình riêng, độ hiếm, số lượng và nút gieo trồng; vật phẩm Challenge và học tập có ghi rõ nơi/cách sử dụng.
- Thay icon dạng ký tự bằng SVG đồng bộ cho Tổng quan, Ôn tập, Flashcards, AI, Thống kê và Challenge Mode.
- Bổ sung biểu đồ đa giác tương tác từ tam giác đến lục giác trong Thống kê. Các trục dùng log ôn tập, ngày học, số thẻ đã vững, độ phủ FSRS, khối lượng ôn và điểm tự đánh giá.
- Giữ nguyên hành vi mua vật phẩm, gieo hạt, dùng vật phẩm Challenge, kích hoạt boost, giá cả và dữ liệu người chơi.


## Bản cập nhật 3.3.1

- Thiết kế lại toàn bộ 119 trạng thái của 17 cây cấp Hiếm (7 giai đoạn/cây), với nền xanh rêu-tím, ánh trăng, họa tiết tinh thể và bảng màu hoa/lá riêng từng loài.
- Thiết kế lại toàn bộ 108 trạng thái của 12 cây cấp Sử thi (9 giai đoạn/cây), với nền vàng tím, vòng rune, hào quang và hiệu ứng trưởng thành cao cấp.
- Giai đoạn phát triển từ hạt giống đến cây hoàn thiện có hình dáng và độ phủ tán tăng dần; các loài liễu, tùng, ngân hạnh, ô liu, hoa giấy, hoa anh đào và phong có dáng riêng.
- Đồng bộ hình trong Cây Tri Thức đang trồng, Vườn cây và Bộ sưu tập; giữ nguyên dữ liệu, EXP, số giai đoạn, giá hạt giống và phần thưởng.


## Bản cập nhật 3.3.0

- Bổ sung khung viền cây theo độ hiếm: Thường đơn giản, Đặc biệt xanh bạc, Hiếm tím, Sử thi vàng tím, Huyền thoại vàng-cosmic có phát sáng.
- Làm mới toàn bộ 11 hình giai đoạn cho 6 cây Huyền thoại (66 trạng thái), mỗi cây có nền cảnh riêng: thiên hà, rừng sinh mệnh, vườn vạn hoa, thư viện tri thức, cực quang linh quang và thung lũng vĩnh hằng.
- Đồng bộ khung ở Bộ sưu tập, Vườn cây, chi tiết cây và cây đang trồng.
- Giữ nguyên số giai đoạn, EXP, giá hạt giống, phần thưởng và dữ liệu tiến trình.


## Bản cập nhật 3.2.9

- Thay minh họa 3 giai đoạn cho toàn bộ 20 cây cấp Thường theo mẫu cây riêng của từng loài (60 trạng thái minh họa).
- Mỗi loài có hạt giống, chồi/mầm và dáng cây trưởng thành riêng, phù hợp màu lá, kiểu tán và đặc trưng hoa/quả trong ảnh tham khảo.
- Giữ nguyên giai đoạn 3 của cấp Thường, dữ liệu cây, EXP, giá hạt giống và tiến trình người chơi.


## Bản cập nhật 3.2.8

- Đồng bộ số trạng thái hiển thị ở Bộ sưu tập cây theo tổng mới 428.
- Dựa trên EXP đã đạt để xác định cây lịch sử đã trưởng thành, tránh hiểu nhầm từ chỉ số giai đoạn cũ.


## Bản cập nhật 3.2.7

- Rút gọn giai đoạn phát triển cây: Thường 3, Đặc biệt 5, Hiếm 7, Sử thi 9 và Huyền thoại 11.
- Tổng danh mục giảm từ 605 xuống 428 trạng thái phát triển.
- Cập nhật tên các giai đoạn trong Bộ sưu tập cây và Vườn cây.
- Chuyển đổi tiến trình đã lưu một lần theo EXP và tỷ lệ giai đoạn cũ, tránh tự đánh dấu cây chưa đủ EXP thành trưởng thành.
- Giữ nguyên tổng EXP trưởng thành, giá hạt giống, phần thưởng, tên cây và hiệu ứng cây.
- Danh mục cây đã cập nhật tại [TREE_CATALOG.md](TREE_CATALOG.md).


## Bản cập nhật 3.2.6

- Thay bộ minh họa 5 giai đoạn phát triển cho toàn bộ 15 cây cấp Đặc biệt (75 trạng thái hình ảnh riêng theo loài và giai đoạn).
- Mỗi loài có dáng tán, màu lá, màu hoa và kiểu phát triển riêng; các cấp Thường, Hiếm, Sử thi và Huyền thoại giữ nguyên cách minh họa trước đó.
- Giữ nguyên tên cây, cấp hiếm, số giai đoạn, tổng EXP, giá hạt giống và dữ liệu tiến trình cây.


## Bản cập nhật 3.2.5

- Bổ sung nền minh họa theo chủ đề cho các trang học tập, thống kê, cài đặt, cửa hàng, vườn cây, bộ sưu tập và túi đồ.
- Sắp xếp lại trang Tổng quan: banner chính, chọn môn học, thống kê nhanh, bộ thẻ, chế độ ôn tập và tiện ích bên cạnh.
- Giữ nguyên dữ liệu flashcard, dữ liệu cây, giá vật phẩm, số dư xu và cơ chế sử dụng vật phẩm.
- Danh mục 70 loài cây và các giai đoạn phát triển: [TREE_CATALOG.md](TREE_CATALOG.md).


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
```

### Đóng gói ứng dụng Windows

```bash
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


## ReMind 3.2.2 · Cây đột biến và cân bằng kinh tế

### Hiệu ứng khi gieo cây

Mỗi lần gieo một hạt giống mới, ReMind quay xác suất đúng một lần và gắn cố định một hiệu ứng cho cây đó. Hiệu ứng được giữ nguyên khi thoát ứng dụng, phát triển, chặt cây và lưu vào Vườn cây.

| Hiệu ứng | Tỷ lệ | Tác động |
|---|---:|---|
| 🌈 Rainbow | 0,1% | Nhân **×100 tiền bán cuối cùng** |
| 🥈 Bạc | 5% | Giá trị cây và thưởng trưởng thành ×1,5 |
| 🥇 Vàng | 4% | Giá trị cây và thưởng trưởng thành ×2 |
| 💎 Kim cương | 3% | Giá trị cây và thưởng trưởng thành ×5 |
| 🔮 Pha lê | 2,5% | Giá trị cây và thưởng trưởng thành ×3 |
| 💚 Lục bảo | 2% | Giá trị cây và thưởng trưởng thành ×4 |
| 🤍 Thạch anh | 1,5% | Giá trị cây và thưởng trưởng thành ×2,5 |
| ❤️ Ruby | 1% | Giá trị cây và thưởng trưởng thành ×4,5 |
| 🥀 Héo | 1% | Giảm 50% giá trị và EXP phát triển nhận được |
| ☠️ Chết | 1% | Không thể phát triển, không nhận thưởng và không thể bán |
| 🌱 Bình thường | 78,9% | Không thay đổi giá trị hoặc tốc độ phát triển |

Tổng tỷ lệ là **100%**. Các hệ số khoáng vật tối đa là ×5. Rainbow là ngoại lệ chỉ tác động vào tiền bán, không tăng giá hạt giống hoặc thưởng trưởng thành. Mỗi cây chỉ có một hiệu ứng, không cộng dồn.

### Giá cửa hàng

Hệ số tăng giá mua vật phẩm phụ thuộc số dư xu và có giới hạn tối đa **×5**:

| Số dư xu | Hệ số giá mua |
|---:|---:|
| 0–999 | ×1 |
| 1.000–1.999 | ×2 |
| 2.000–2.999 | ×4 |
| Từ 3.000 trở lên | **×5 (tối đa)** |

Giới hạn này áp dụng cho tất cả mặt hàng trong Cửa hàng: hạt giống, vật phẩm Challenge và vật phẩm học tập. Hệ số được tính lại theo số dư hiện tại, nên có thể giảm khi số xu giảm.

### Bán cây và thưởng trưởng thành

- Hệ số thị trường ngẫu nhiên khi bán cây vẫn giữ nguyên **×1,50–×10,00**. Đây là hệ số riêng, không bị giới hạn bởi mức tăng giá mua vật phẩm trong Cửa hàng.
- Tiền bán được tính theo giá gốc của cây × hệ số thị trường × hệ số hiệu ứng. Với Rainbow, tiền bán cuối cùng được nhân thêm ×100.
- Khi trưởng thành, cây nhận thưởng một lần bằng **2 × giá gốc × hệ số giá trị của hiệu ứng**. Rainbow không nhân thưởng trưởng thành.
- Cây Héo nhận một nửa EXP phát triển và có một nửa giá trị kinh tế. Cây Chết có thể được chặt để dọn chỗ nhưng không thể bán.
- Cây đã bán vẫn được lưu trong lịch sử Vườn cây. Cây từ dữ liệu phiên bản cũ được chuyển thành Bình thường, không quay lại hiệu ứng và không làm mất lịch sử.

### Hiển thị trong ứng dụng

- Bảng tỷ lệ hiệu ứng được đặt ngay dưới danh sách hạt giống tại **Cửa hàng → Quầy hạt giống**.
- Tên cây và nhãn hiệu ứng có màu/biểu tượng riêng để phân biệt cây thường, cây đột biến và cây bất lợi.


## ReMind 3.2.3 · Ổn định khởi động

- Chuẩn hóa các mảng dữ liệu nhiệm vụ và hồ sơ cây cũ trước khi dựng giao diện, tránh lỗi khi dữ liệu localStorage từ phiên bản trước thiếu trường hoặc có bản ghi không hợp lệ.
- Bổ sung vùng hiển thị lỗi khi render trang thất bại, thay vì để nội dung chính trắng hoàn toàn.
- Không xóa flashcard, bộ thẻ hoặc lịch sử học tập khi chuẩn hóa dữ liệu tùy chọn.


## ReMind 3.2.4 · Chẩn đoán khởi động

- Nạp bộ chẩn đoán trước các module ứng dụng. Nếu một script lỗi, Promise bị từ chối hoặc renderer không hoàn tất lần dựng giao diện đầu tiên, vùng nội dung hiển thị giai đoạn và chi tiết lỗi thay vì để trắng.
- Ghi nhận các mốc khởi động: renderer, đọc localStorage, tạo module Gamification, migration và render đầu tiên.
- Bảo vệ trường hợp dữ liệu localStorage không phải object JSON hợp lệ; tránh lỗi khi gán thuộc tính vào chuỗi, số hoặc mảng.
- Thêm smoke test cho khởi tạo Gamification và các khối giao diện được dùng trên màn hình Tổng quan.
