<div align="center">
  <img src="apps/web/public/logo.png" alt="Logo Nuti" width="120">
  <h1>Nuti</h1>
  <p><em>Learn More. Grow Further.</em></p>
  <p>Ứng dụng học tiếng Anh cho người Việt, gom từ điển, dịch thuật, flashcard, khóa học và bài tập vào một nơi.</p>
  <p>
    <a href="https://nutilearn.vercel.app"><strong>Mở bản web</strong></a> ·
    <a href="https://github.com/nguyentankhiem1610/nuti_learn/releases/latest"><strong>Tải cho Windows và Android</strong></a> ·
    <a href="./HUONG_DAN.md"><strong>Hướng dẫn cài đặt</strong></a>
  </p>
</div>

![Trang học của Nuti với mục tiêu ngày, chuỗi ngày học và lộ trình bài học](docs/images/trang-hoc.png)

## Tính năng

### Học theo lộ trình

- Mỗi khóa là một đường học chia theo chương, có nút học tiếp ở bài đang dừng.
- Các khóa trải từ cơ bản đến nâng cao: giao tiếp công sở, IELTS Speaking, ngữ pháp, du lịch, hội thoại hằng ngày. Có thêm khóa cho người mới bắt đầu gồm 12 bài.
- Mục tiêu số phút mỗi ngày, chuỗi ngày học, điểm XP và biểu đồ 7 ngày giúp bạn theo dõi việc học.

![Danh sách khóa học kèm tiến độ](docs/images/khoa-hoc.png)

### Bài tập có giải thích

Sáu dạng bài: trắc nghiệm, điền từ, nối từ, sắp xếp câu, nghe và dịch câu. Mỗi câu được chấm ngay kèm lời giải thích bằng tiếng Việt, cuối bài có phần xem lại.

![Câu trắc nghiệm vừa trả lời đúng](docs/images/bai-tap.png)

### Flashcard và từ vựng cá nhân

- Lưu từ vào bộ từ vựng của riêng bạn, chia theo thư mục, hoặc thêm cả bộ từ gợi ý.
- Sau mỗi thẻ, bạn chọn **Lại**, **Khó**, **Tốt** hay **Dễ**. Nuti dựa vào đó để tính ngày ôn tiếp theo (phương pháp lặp lại ngắt quãng).

![Ôn flashcard với bốn mức đánh giá](docs/images/flashcard.png)

### Dịch Anh – Việt hai chiều

- Dịch văn bản tối đa 5.000 ký tự, kèm giải thích ngữ pháp và các từ đáng chú ý trong câu.
- Dịch tệp PDF, Word (.docx, .doc) và .txt, giữ bố cục gần giống bản gốc.
- Lưu lại lịch sử dịch. Gặp bản dịch sai thì bấm **Báo dịch sai** để quản trị viên sửa cho mọi người.

![Dịch một câu và xem giải thích ngữ pháp](docs/images/dich-thuat.png)

### Từ điển

- Tra bằng tiếng Anh hoặc tiếng Việt, nghe phát âm. Các từ do Nuti biên soạn có thêm phiên âm, ví dụ, từ đồng nghĩa và trái nghĩa.
- Tra trong hơn 117 nghìn từ Anh – Việt và hàng chục nghìn từ Việt – Anh, kể cả khi mất mạng.

![Trang chi tiết của từ resilient](docs/images/tu-dien.png)

### Trên điện thoại

Ứng dụng Android có đủ phần học, từ điển, từ vựng và dịch, cùng hai tính năng riêng:

- **Quét chữ:** chụp biển báo, thực đơn hoặc trang sách tiếng Anh rồi dịch.
- **Nhắc học:** thông báo mỗi ngày vào giờ bạn chọn.

| Trang học | Từ điển | Từ vựng, giao diện tối |
| :---: | :---: | :---: |
| <img src="docs/images/mobile-hoc.png" alt="Trang học trên điện thoại" width="240"> | <img src="docs/images/mobile-tu-dien.png" alt="Từ điển trên điện thoại" width="240"> | <img src="docs/images/mobile-tu-vung-toi.png" alt="Từ vựng trên điện thoại, giao diện tối" width="240"> |

### Và còn nữa

- Trợ lý Nuti ở góc màn hình trả lời câu hỏi tiếng Anh bằng Gemini, tra từ, dịch nhanh và mở đúng trang cần học.
- Giao diện sáng, tối hoặc theo máy.
- Đăng nhập bằng email hoặc tài khoản Google, tiến độ dùng chung giữa web, Windows và Android.
- Bản Windows và Android tự báo khi có phiên bản mới.

### Trang quản trị

Quản trị viên và biên tập viên soạn khóa học, bài học, bài tập, từ điển và bộ từ vựng, rồi xuất bản khi sẵn sàng. Quản trị viên còn quản lý người dùng và duyệt các báo cáo dịch sai.

![Trang tổng quan quản trị với số liệu minh họa](docs/images/quan-tri.png)

## Dùng Nuti ở đâu

| Thiết bị | Cách dùng |
| --- | --- |
| Trình duyệt | Mở [nutilearn.vercel.app](https://nutilearn.vercel.app) |
| Windows | Tải tệp `.exe` ở trang [Releases](https://github.com/nguyentankhiem1610/nuti_learn/releases/latest) |
| Android | Tải tệp `.apk` ở trang [Releases](https://github.com/nguyentankhiem1610/nuti_learn/releases/latest) |
| iPhone | Mở bản web bằng Safari, bấm **Chia sẻ** rồi **Thêm vào MH chính** |

## Dành cho người phát triển

Nuti dùng React và Vite cho web, React Native (Expo) cho Android, Electron cho Windows, Node.js và MongoDB cho máy chủ API, Python cho máy chủ dịch.

| Tài liệu | Nội dung |
| --- | --- |
| [HUONG_DAN.md](./HUONG_DAN.md) | Chạy thử, các lệnh, cấu trúc mã nguồn, giới hạn hiện tại |
| [HUONG_DAN_MONGODB.md](./HUONG_DAN_MONGODB.md) | Kết nối MongoDB trên máy hoặc Atlas |
| [HUONG_DAN_DANG_NHAP.md](./HUONG_DAN_DANG_NHAP.md) | Bật đăng nhập bằng Google và Facebook |
| [HUONG_DAN_XUAT_APP.md](./HUONG_DAN_XUAT_APP.md) | Tự dựng bản Windows và Android |
| [HUONG_DAN_PHAT_HANH.md](./HUONG_DAN_PHAT_HANH.md) | Phát hành phiên bản mới |
| [server/README.md](./server/README.md) | Máy chủ dịch văn bản và tệp |

Ảnh trong trang này chụp bằng dữ liệu mẫu. Từ điển Anh – Việt lấy từ Wiktionary, xem [nguồn và giấy phép](./apps/api/data/README.md).
