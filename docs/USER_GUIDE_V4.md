# ReMind 4.0 — Hướng dẫn tổng quan cho người mới

> Tài liệu giới thiệu nhánh phát triển `v4.0-dev`. Đây là bản Dev, chưa phải bản phát hành chính thức. Bản ổn định `v3.6.0` được giữ riêng.

## 1. ReMind là gì?

ReMind là ứng dụng học tập desktop chạy trên Windows, kết hợp ba phần:
- **Học và ghi nhớ:** tạo bộ thẻ, ôn tập theo lịch lặp lại ngắt quãng, theo dõi mức độ ghi nhớ.
- **Quản lý tiến độ:** thống kê, mục tiêu học, XP, chuỗi ngày học, nhiệm vụ và vật phẩm.
- **Trò chơi hóa việc học:** Vườn cây, Fire Spirit, cửa hàng, trang bị và ReMind Arena.

Mục tiêu là biến nội dung người học tự đưa vào thành một hệ thống ôn tập có lịch, có phản hồi và có động lực duy trì lâu dài. ReMind không tự cung cấp sẵn toàn bộ kiến thức môn học; chất lượng bộ thẻ và ngân hàng câu hỏi phụ thuộc vào dữ liệu người dùng nhập hoặc chọn.

## 2. Các khu vực chính

| Khu vực | Chức năng |
|---|---|
| Tổng quan | Trang bắt đầu, xem nhanh tình hình học và lối tắt tới các hoạt động. |
| Ôn tập | Mở phiên học theo bộ thẻ, số lượng và chế độ đã chọn. |
| Flashcards | Tạo, sửa, tìm kiếm, lọc và quản lý bộ thẻ; nhập/xuất dữ liệu. |
| AI tạo thẻ | Khu vực hỗ trợ tạo bản nháp thẻ từ nội dung/tài liệu; cần kiểm tra bản nháp trước khi lưu. |
| Thống kê | Theo dõi độ chính xác, số ngày hoạt động, thẻ đã học vững, khối lượng và dữ liệu lịch FSRS. |
| Challenge Mode | Bài thử thách có thời gian với ba mức độ cũ. |
| Vườn cây | Dùng tiến trình học/EXP để nuôi cây và xem các giai đoạn phát triển. |
| Bộ sưu tập cây | Xem các loài cây đã mở khóa và danh mục cây. |
| Túi đồ | Xem vật phẩm, bộ sưu tập và trang bị đang sở hữu. |
| Cửa hàng | Mua vật phẩm và các nội dung hỗ trợ bằng đơn vị tiền trong game. |
| Cài đặt | Tùy chỉnh trải nghiệm ứng dụng. Trình phát nhạc có nút nổi riêng khi được bật. |

Tên và cách bố trí một số khu vực có thể thay đổi trong các bản Dev tiếp theo.

## 3. Tạo và quản lý nội dung học

### 3.1 Bộ thẻ

Người học có thể chia nội dung thành nhiều bộ thẻ theo môn, chương hoặc chủ đề, ví dụ:
- Hóa học 12 — Ester, Lipid, Pin điện.
- Vật lí 12 — Dao động, Sóng, Điện xoay chiều.
- Toán — Hàm số, Nguyên hàm, Xác suất.
- Tiếng Anh — Từ vựng theo chủ đề.

Thư viện hỗ trợ tìm kiếm theo câu hỏi, đáp án, nhận định, lựa chọn và tag; lọc theo bộ thẻ và dạng câu hỏi. Có luồng nhập bộ thẻ cộng đồng, nhập Anki và xuất Anki.

### 3.2 Các dạng câu hỏi

| Dạng | Cách học |
|---|---|
| Flashcard | Tự nhớ câu trả lời rồi lật thẻ để đối chiếu. |
| Trắc nghiệm | Chọn đáp án trong các lựa chọn. |
| Điền khuyết | Điền phần từ/cụm từ bị ẩn trong câu. |
| Đúng / Sai | Đánh giá một nhận định. |
| Đúng / Sai nhiều ý | Chọn tất cả nhận định đúng hoặc tất cả nhận định sai. |
| Đúng / Sai từng ý | Đánh giá từng nhận định trong một nhóm. |
| Trả lời ngắn | Nhập đáp án; hỗ trợ chuẩn hóa một số cách viết số và biểu thức đơn giản. |
| Image Occlusion | Che một phần hình ảnh/sơ đồ để tự nhớ nội dung bị che. |

### 3.3 Nhập nhanh theo từng dòng

Chế độ nhập nhanh có các mẫu riêng. Mỗi dòng là một thẻ:

**Flashcard**
`-Câu hỏi -Câu trả lời -Tên chương`

**Trắc nghiệm**
`-Câu hỏi -Đáp án đúng -Đáp án sai 1 -Đáp án sai 2 -Đáp án sai 3`

Đáp án đầu tiên được dùng làm đáp án đúng trong mẫu nhập nhanh này.

**Đúng / Sai một nhận định**
`-Nhận định cần đánh giá`

Sau khi nhập, người học cần điền/chọn đáp án đúng trong bước chỉnh sửa bản nháp nếu mẫu không cung cấp đáp án.

**Đúng / Sai nhiều ý**
- Mẫu chưa gắn nhãn đúng/sai: `-Ý 1 -Ý 2 -Ý 3 -Ý 4`
- Mẫu có nhãn: `+Ý đúng | -Ý sai | +Ý đúng | -Ý sai`
- Có thể chọn mục tiêu là tìm các ý đúng hoặc tìm các ý sai.

**Điền khuyết**
Đặt phần cần ẩn giữa hai dấu gạch ngang, ví dụ:
`Nhóm chức của ester là -COO- trong phân tử.`
Phần nằm giữa hai dấu gạch ngang là đáp án; giới hạn hiện tại là tối đa 3 từ.

Sau khi phân tích, ReMind hiển thị số thẻ được nhận và các dòng bị bỏ qua kèm lý do. Hãy xem lại bản nháp trước khi lưu để tránh lỗi do dấu gạch ngang nằm trong công thức hoặc nội dung.

### 3.4 Nhập tài liệu và dữ liệu ngoài

Giao diện có luồng nhập đề có cấu trúc, nhập Anki và nhập/xuất bộ thẻ. Ứng dụng cũng tích hợp các thư viện đọc PDF, DOCX, Excel và OCR cục bộ trong gói desktop. Khả năng trích xuất thực tế phụ thuộc cấu trúc tệp, chất lượng ảnh và phiên bản importer; luôn rà soát nội dung sau khi trích xuất. Không nên coi OCR là bản chép chính xác tuyệt đối.

## 4. Ôn tập thông minh

- Chọn bộ thẻ muốn học; có thể lọc theo loại thẻ và thẻ đến hạn.
- Có thể thiết lập cách ôn riêng cho từng bộ thẻ và kết hợp nhiều bộ khi cần.
- Hệ thống có lịch lặp lại ngắt quãng FSRS (gói hiện tại dùng `ts-fsrs` 6.x; giao diện thống kê nhận diện lịch `FSRS-7`).
- Lịch ôn dựa trên phản hồi của người học để sắp xếp lần gặp lại; mục tiêu là ưu tiên nội dung cần củng cố thay vì chỉ học tuần tự.
- Phiên học có tiến trình và phần tổng kết sau khi hoàn thành.

Thuật toán chỉ hữu ích khi người học đánh giá câu trả lời trung thực. Bấm “nhớ rồi” cho một câu chưa nhớ chỉ khiến lịch ôn trở nên… lạc quan quá mức.

## 5. Challenge Mode và ReMind Arena

### 5.1 Challenge Mode truyền thống

Đây là bài kiểm tra có thời gian, sử dụng nội dung flashcard theo luật hiện có. Các mức được giữ theo cấu hình cũ:

| Mức | Số câu | Thời gian | Thưởng cơ bản |
|---|---:|---:|---:|
| Thường | 100 | 30 phút | 300 EXP + 30 xu |
| Khó | 150 | 30 phút | 500 EXP + 100 xu |
| Bất khả thi | 200 | Cấu hình hiện tại cần được kiểm tra trong app; không suy diễn thời gian từ giá trị cũ | 2.000 EXP + 500 xu |

Challenge Mode cũ không bị thay luật bởi Endless Arena.

### 5.2 Endless Arena — chế độ sinh tồn mới

Endless Arena là trận chiến riêng, không dùng flashcard làm nguồn câu hỏi cho trận mới.

**Chuẩn bị ngân hàng câu hỏi**
- Nhập tệp JSON hoặc CSV.
- Cần tối thiểu 10 câu hợp lệ để bắt đầu.
- Mỗi câu phải có nội dung, ít nhất 2 lựa chọn và đáp án trùng với một lựa chọn.
- Câu trùng, câu thiếu lựa chọn hoặc đáp án không khớp sẽ bị loại.
- Một câu đã dùng không xuất hiện lại trong cùng lượt sinh tồn.
- Nếu không còn đủ câu mới cho đợt tiếp theo, lượt chơi kết thúc thay vì lặp câu.

**Diễn biến trận**
- Mỗi đợt lấy tối đa 20 câu chưa dùng.
- Đợt chiến đấu có 4 quái thường và một Boss theo cấu hình encounter.
- Trả lời đúng gây sát thương; trả lời sai khiến kẻ địch phản công.
- Boss có nhiều HP và cần nhiều lượt đánh trúng.
- Người chơi theo dõi HP, Tempo, Spark/streak và debuff.
- Có thể tạm dừng rồi tiếp tục; HP và phần thưởng tích lũy được bảo toàn theo trạng thái trận.
- Phần thưởng của kẻ địch được ghi nhận bằng ID giao dịch để tránh nhận trùng.

**Trang bị trong Arena**
- Có bốn ô trang bị: vũ khí, giáp, bùa và bạn đồng hành.
- Chỉ trang bị đã sở hữu mới được mặc.
- Chỉ số được chụp tại thời điểm bắt đầu trận; thay đồ giữa trận không làm thay đổi chỉ số của lượt đang chơi.
- Các chỉ số đang được Arena áp dụng: attack/fire tăng sát thương gây ra; defense giảm sát thương phản công; hp tăng máu tối đa/khởi điểm.
- Chỉ số chưa có luật chiến đấu rõ ràng vẫn chỉ hiển thị, không tự động tạo tác dụng.

**Mẫu JSON**
```json
{
  "questions": [
    {
      "id": "q-001",
      "question": "2 + 2 bằng bao nhiêu?",
      "choices": ["3", "4", "5", "6"],
      "answer": "4"
    }
  ]
}
```

**Mẫu CSV**

Các cột: `question,choice1,choice2,choice3,choice4,answer`. Importer cũng nhận diện một số tiêu đề tiếng Việt như `Câu hỏi`, `Lựa chọn 1`, `Phương án A`, `Đáp án`. CSV UTF-8 có BOM được hỗ trợ.

## 6. Hệ thống tiến trình và Fantasy

### 6.1 XP và cấp độ

XP ghi nhận hoạt động học và phần thưởng từ các hoạt động trong app. Hồ sơ hiển thị cấp độ và tiến trình. Một số phần thưởng Arena và Fire Spirit được ghi nhận riêng theo giao dịch để tránh cộng lặp khi tải lại.

### 6.2 Vườn cây và bộ sưu tập

Danh mục hiện có **70 loài cây**, chia thành năm bậc:
- Thường: 20 loài, 3 giai đoạn mỗi cây.
- Đặc biệt: 15 loài, 5 giai đoạn.
- Hiếm: 17 loài, 7 giai đoạn.
- Sử thi: 12 loài, 9 giai đoạn.
- Huyền thoại: 6 loài, 11 giai đoạn.

Tổng cộng 428 trạng thái phát triển được mô tả trong danh mục. Cây phát triển qua các mốc tiến trình; hiệu ứng chuyển động có chế độ giảm chuyển động để hỗ trợ người dùng nhạy cảm với hoạt ảnh.

### 6.3 Fire Spirit — Linh thú lửa

Fire Spirit là bạn đồng hành gắn với chuỗi học tập:
- Theo dõi mục tiêu ngày và tiến trình câu hỏi/thời gian học.
- Ghi nhận streak hiện tại và streak tốt nhất.
- Có bốn loài hình thái: mèo lửa, chó lửa, rồng lửa và phượng hoàng.
- Mỗi loài có bốn stage hình ảnh.
- Có cơ chế bảo vệ chuỗi, memorial khi chuỗi bị đứt và hồi sinh linh thú.
- Có relic/phần thưởng như Hỏa phù bảo vệ, Lông phượng hoàng và Trái tim lửa.
- Linh thú có phản ứng theo trạng thái học; hình ảnh hiện tại vẫn là SVG/hoạt ảnh nhẹ, chưa phải bộ nhân vật hoạt họa chất lượng cao cuối cùng.

### 6.4 Nhiệm vụ

Nhiệm vụ đưa ra mục tiêu như hoàn thành số câu hoặc duy trì hoạt động học. Theo dõi tiến trình giúp người học biết còn thiếu bao nhiêu để đạt mục tiêu. Phần thưởng và điều kiện nhận cần được xác nhận trong giao diện của đúng phiên bản đang dùng.

## 7. Cửa hàng, tiền tệ và vật phẩm

Cửa hàng Fantasy/Vườn Lửa là nơi sử dụng tiền trong game để mua vật phẩm hỗ trợ. Nhóm vật phẩm hiện có hình minh họa gồm:
- Trái tim: hỗ trợ sinh tồn/HP theo chế độ sử dụng.
- Trợ giúp: hỗ trợ loại bỏ lựa chọn sai trong chế độ có áp dụng.
- Bỏ qua: bỏ qua câu hỏi theo giới hạn của chế độ.
- Vật phẩm cộng thời gian: +30 giây, +1 phút, +5 phút.
- Hỏa phù bảo vệ: bảo vệ chuỗi học theo điều kiện kích hoạt.
- Lông phượng hoàng: vật phẩm tăng XP theo cơ chế được kích hoạt.
- Trái tim lửa: vật phẩm hồi sinh theo cơ chế của Fire Spirit.
- Các vật phẩm tăng XP/tiền thưởng khác tùy cấu hình cửa hàng.

Giá, giới hạn sử dụng và hiệu lực có thể phụ thuộc chế độ. Đọc mô tả và số lượng còn lại trước khi vào trận.

## 8. Trang bị và Gacha

### Trang bị
Hệ thống trang bị có bốn slot: vũ khí, giáp, bùa và bạn đồng hành. Túi đồ có thể hiển thị số lượng, độ hiếm, mô tả, chỉ số, trạng thái đang trang bị và cả vật phẩm cũ chưa có trong danh mục mới. Hệ thống không tự xóa vật phẩm chưa nhận diện.

### Gacha
Lõi Gacha đã có khả năng:
- Chọn rarity theo trọng số cấu hình.
- Pity riêng cho từng rarity và thứ tự ưu tiên khi nhiều mốc cùng đạt.
- Cấu hình các rarity được reset pity sau mỗi lượt.
- Chuyển vật phẩm trùng thành mảnh.
- Chống nhận thưởng hai lần bằng transaction ID.

**Lưu ý quan trọng:** giao diện Gacha và cấu hình tỷ lệ/mốc pity chính thức chưa hoàn thiện. Không có tỷ lệ rơi hay mốc bảo đảm mặc định được công bố trong bản Dev. Không nên xem Gacha là tính năng đã sẵn sàng để sử dụng.

## 9. Dữ liệu và quyền riêng tư

- ReMind là ứng dụng desktop; dữ liệu học được lưu cục bộ trong hồ sơ ứng dụng.
- Nhánh 4.0 có lớp bảo vệ dữ liệu: sao lưu dữ liệu cũ, ghi payload vào vùng tạm, xác minh trước khi thay thế và phục hồi payload hợp lệ sau gián đoạn.
- Payload có schema mới hơn được cách ly để bản cũ không ghi đè dữ liệu tương lai.
- Hệ thống được thiết kế để giữ lại bộ thẻ, thẻ, lịch sử ôn tập, XP, xu, vật phẩm và tiến trình đã có.
- Dù có bảo vệ, hãy xuất bản sao lưu JSON trước khi cài bản Dev hoặc nâng cấp lớn.
- Không đưa dữ liệu cá nhân nhạy cảm vào bộ thẻ chia sẻ cộng đồng.

## 10. Tình trạng phát triển của ReMind 4.0

| Hạng mục | Trạng thái theo roadmap |
|---|---|
| Bảo vệ dữ liệu và kiểm thử hồi quy | 75%; CI đã qua, còn kiểm tra khôi phục trực tiếp trong app |
| Arena combat | 75%; lõi và tích hợp đã có, còn manual playthrough |
| Quái và Boss | 75%; profile, SVG, telegraph và test đã có, còn kiểm tra trực quan |
| Fire Spirit | 75%; tiến trình và test đã có, còn kiểm tra UI/lưu trạng thái |
| Hoạt ảnh bạn đồng hành | 75%; chuyển động cơ bản và reduced-motion đã có, còn kiểm tra trực quan |
| Hoạt ảnh cây tri thức | 75%; stage motion và reduced-motion đã có, còn kiểm tra trực quan |
| Gacha UI và danh mục trang bị hoàn chỉnh | Chưa hoàn thiện |
| Bộ artwork fantasy chất lượng cao cuối cùng | Chưa hoàn thiện; asset hiện tại phần lớn là SVG placeholder |

CI run #407 đã hoàn tất thành công trên commit được kiểm thử: kiểm tra cú pháp, 137/137 bài test, đóng gói Windows và smoke test cài đặt im lặng. Đây không thay thế việc mở ứng dụng và chơi thử thủ công trên Windows. Vì vậy ReMind 4.0 vẫn là bản Dev, chưa phát hành chính thức.

## 11. Bắt đầu sử dụng — lộ trình 5 bước

1. Tạo bộ thẻ theo môn học/chủ đề.
2. Thêm vài thẻ mẫu hoặc nhập dữ liệu từ tệp.
3. Mở bản nháp, sửa câu hỏi/đáp án và kiểm tra dạng câu hỏi.
4. Vào Ôn tập, chọn bộ thẻ và phản hồi trung thực sau mỗi câu.
5. Xem Thống kê, hoàn thành mục tiêu ngày rồi dùng XP/phần thưởng để phát triển Vườn cây và Fire Spirit.

Khi đã quen với học tập cơ bản, thử Challenge Mode. Chỉ vào Endless Arena sau khi đã chuẩn bị ngân hàng câu hỏi trắc nghiệm riêng và kiểm tra đáp án.

## 12. Phiên bản và liên kết

- Nhánh phát triển: `v4.0-dev`
- Package: `4.0.0-dev.1`
- Bản ổn định được giữ riêng: `v3.6.0`
- Repository: https://github.com/vietanhkz/flashcard
- Roadmap: [PRIORITY_ROADMAP_V4.md](./PRIORITY_ROADMAP_V4.md)
- Danh mục cây: [TREE_CATALOG.md](../TREE_CATALOG.md)

**Đây là tài liệu mô tả những gì đã được xác nhận trong mã nguồn và roadmap tại thời điểm cập nhật. Các tính năng được đánh dấu đang phát triển không nên được hiểu là đã hoàn tất hoặc đã phát hành.**
