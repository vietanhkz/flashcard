# ReMind 4.0 Dev | Fantasy Smart Learning

> **Development branch:** `v4.0-dev`  
> **Package version:** `4.0.0-dev.1`  
> **Release status:** Chưa phát hành chính thức. Bản ổn định `v3.6.0` được giữ nguyên.

ReMind là ứng dụng học tập desktop tập trung vào Flashcards, ôn tập lặp lại ngắt quãng, quản lý tiến độ và gamification. Nhánh 4.0 phát triển thế giới Fantasy / Vườn Lửa, đấu trường sinh tồn và hệ thống sưu tầm.

## Bản nền ReMind 4.0

Nhánh này được giữ làm mốc mã nguồn để phát triển tiếp. Xem [ghi chú bản nền](docs/BASELINE_V4.md) để biết phạm vi, kết quả kiểm thử và các giới hạn còn lại. Phát triển tính năng mới trên nhánh `v4.0-dev`.

## Hướng dẫn cho người mới

Tài liệu giới thiệu đầy đủ các khu vực, cách tạo và nhập flashcards, các dạng câu hỏi, ôn tập FSRS, Challenge Mode, Endless Arena, Vườn cây, Fire Spirit, cửa hàng, trang bị, Gacha và tình trạng phát triển: [docs/USER_GUIDE_V4.md](docs/USER_GUIDE_V4.md).

## Tiến độ ReMind 4.0

| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| Bảo vệ dữ liệu | Đã mở rộng kiểm thử | Backup, ghi tạm, phục hồi gián đoạn và cách ly payload từ schema mới hơn |
| Challenge Mode hiện tại | Giữ nguyên | Không thay luật 300 câu, vật phẩm và phần thưởng cũ |
| Endless Arena | Đã tích hợp lõi chiến đấu | Kho câu hỏi riêng, 4 quái + Boss nhiều HP, câu hỏi không lặp, pause/resume |
| Đồ họa Arena | Đã tích hợp bản SVG động | Quái có hình dạng riêng, telegraph và hỗ trợ reduced-motion; còn chờ kiểm tra trực quan |
| Fire Spirit | Đã tích hợp tiến trình | Mục tiêu ngày, streak, bảo vệ, memorial/revival, relic và phản ứng cảm xúc |
| Hoạt ảnh cây tri thức | Đã tích hợp theo stage | Seedling/growing/mature/dormant và reduced-motion |
| Gacha Engine | Đã có lõi kiểm thử | Pity, thứ tự ưu tiên, chống giao dịch lặp và đổi vật phẩm trùng thành mảnh |
| Gacha UI / trang bị | Chưa hoàn thiện | Chờ cấu hình tỷ lệ, mốc pity, luật reset và danh mục trang bị |
| Kiểm thử Windows | CI đạt | Run #407 đã qua cú pháp, 137/137 test, build và cài đặt im lặng; manual gameplay còn chờ |

## Tính năng đã có trong nền tảng

- Flashcards và quản lý nhiều bộ thẻ.
- Ôn tập theo lịch và thuật toán FSRS.
- Nhập dữ liệu, tạo thẻ và các dạng câu hỏi học tập.
- Cửa hàng Fantasy / Vườn Lửa, cây tri thức, nhiệm vụ và Fire Spirit.
- Challenge Mode với các cấp độ Thường, Khó và Bất khả thi.
- Lưu dữ liệu cục bộ, sao lưu và phục hồi.

## Endless Arena (4.0 Dev)

- Arena có kho câu hỏi riêng, nhập từ JSON hoặc CSV; không lấy flashcard làm nguồn câu hỏi cho trận mới.
- Để mở trận cần ít nhất 10 câu trắc nghiệm hợp lệ; mỗi đợt lấy tối đa 20 câu chưa dùng. Câu không có lựa chọn hoặc đáp án không nằm trong lựa chọn bị loại.
- Mỗi đợt có 4 quái thường với hình dạng/đòn đánh riêng và 1 Boss; HP Boss tăng theo đợt, có telegraph báo trước đòn phản công.
- Trả lời đúng gây sát thương, trả lời sai bị phản công; câu đã trả lời không xuất hiện lại trong toàn bộ lượt sinh tồn. Boss cần nhiều câu đúng để bị hạ.
- Có HP người chơi, HP kẻ địch, Tempo, Spark, debuff và phần thưởng theo từng kẻ địch.
- Có thể tạm rời trận rồi tiếp tục; chuyển đợt giữ sinh lực và thành tích tích lũy. Nếu kho không còn đủ câu mới cho đợt kế tiếp, lượt sinh tồn kết thúc thay vì lặp câu.
- Chế độ Challenge tính giờ cũ vẫn dùng flashcard và giữ nguyên luật hiện tại.

Đây là chế độ sinh tồn mới, tách biệt với Challenge Mode dạng bài kiểm tra có thời gian. Cả hai không ghi đè lẫn nhau.

### Định dạng kho câu hỏi Arena

JSON mẫu (mỗi câu phải có ít nhất hai lựa chọn và đáp án phải trùng một lựa chọn):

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

CSV dùng các cột: `question,choice1,choice2,choice3,choice4,answer`; bộ nhập cũng nhận diện tiêu đề tiếng Việt có dấu như `Câu hỏi`, `Lựa chọn 1`, `Phương án A`, `Đáp án`. Tệp CSV UTF-8 có BOM được hỗ trợ. Arena cần tối thiểu 10 câu hợp lệ để mở trận. Câu điền khuyết không có danh sách lựa chọn sẽ bị loại khi nhập.

## Gacha Engine (4.0 Dev)

Lõi Gacha hỗ trợ:
- Trọng số rarity có thể cấu hình.
- Bộ đếm pity riêng và thứ tự ưu tiên khi nhiều pity cùng đạt ngưỡng.
- Cấu hình rõ ràng quy tắc reset pity theo rarity.
- Đổi vật phẩm trùng thành mảnh theo cấu hình.
- Transaction ID để ngăn nhận thưởng hai lần.

**Chưa áp dụng tỷ lệ rơi hoặc mốc pity mặc định trong sản phẩm.** Các thông số cần được chốt trước khi mở giao diện quay thưởng, nhằm tránh tự ý đặt luật kinh tế trong game.

## Bảo vệ dữ liệu

- Giữ nguyên khóa dữ liệu cục bộ hiện có.
- Sao lưu dữ liệu gốc trước khi chuyển đổi.
- Ghi dữ liệu mới vào vùng tạm và xác minh trước khi thay thế.
- Có thể khôi phục payload tạm hợp lệ sau khi ứng dụng bị dừng giữa quá trình lưu.
- Payload tạm của schema mới hơn được cách ly, không bị bản cũ ghi đè; phiên bản tương thích sau này có thể tiếp nhận lại payload đó.
- Không tự xóa flashcards, bộ thẻ, lịch sử học, XP, xu, vật phẩm hoặc tiến độ cây.

Dù có cơ chế bảo vệ, người dùng vẫn nên xuất một bản sao lưu JSON trước khi cài bản Dev.

## Phát triển và kiểm thử

Yêu cầu: Node.js 24 và npm.

```bash
npm install
npm test
npm start
npm run dist:win
```

Windows x64 installer được tạo tại thư mục `release/`. GitHub Actions kiểm tra cú pháp JavaScript, chạy bộ test và đóng gói installer.

## Phiên bản ổn định

- `v3.6.0`: bản ổn định hiện tại, không bị ghi đè bởi nhánh 4.0 Dev.
- `v4.0-dev`: nhánh phát triển tính năng mới.
- Chỉ phát hành ReMind 4.0 sau khi hoàn tất tích hợp UI, kiểm thử hồi quy, kiểm tra dữ liệu cũ và xác minh chất lượng installer.

## Kế hoạch ưu tiên ReMind 4.0

Theo dõi 6 hạng mục đã chọn, mức hoàn thiện ban đầu và các phiên làm việc 30–60 phút tại [docs/PRIORITY_ROADMAP_V4.md](docs/PRIORITY_ROADMAP_V4.md).

## Repository

https://github.com/vietanhkz/flashcard
