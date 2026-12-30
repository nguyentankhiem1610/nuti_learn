# Hướng dẫn cài đặt và chạy Nuti

Trang này dành cho người muốn chạy hoặc sửa mã nguồn. Phần giới thiệu tính năng và ảnh giao diện nằm trong [README.md](./README.md).

## Chạy thử

Cần Node.js 20.19 trở lên. Chạy các lệnh ở thư mục gốc này.

```bash
npm install
npm run web        # trang web, mở http://localhost:5173
npm run mobile     # ứng dụng Android, quét mã QR bằng Expo Go
```

Khi chưa cấu hình địa chỉ máy chủ API (`VITE_API_URL` / `EXPO_PUBLIC_API_URL`), cả hai ứng dụng chạy **chế độ demo**: dữ liệu mẫu nằm ngay trên thiết bị, mật khẩu không được kiểm tra và không được lưu. Trang đăng nhập có nút vào thẳng với vai trò người học. Bản web có thêm nút vào trang quản trị (`/admin`).

Expo Go phải hỗ trợ Expo SDK 58. Nếu không, hoặc khi cần thử đầy đủ thông báo nhắc học, hãy cài Android Studio rồi chạy `npm run android` để dựng ứng dụng riêng.

| Lệnh | Việc |
| --- | --- |
| `npm run api` | Chạy máy chủ REST API kết nối MongoDB (tự khởi động lại khi sửa mã) |
| `npm run api:start` | Chạy máy chủ REST API ở chế độ vận hành |
| `npm run seed` | Tạo chỉ mục (indexes) và nạp dữ liệu học mẫu vào MongoDB |
| `npm run lessons` | Thêm khóa "Tiếng Anh cho người mới bắt đầu" vào MongoDB, không đụng tới dữ liệu đã có |
| `npm run toeic` | Thêm bài học và bài tập vào khóa "TOEIC Cấp Tốc" đã tạo trên web, để ở bản nháp, và bổ sung ảnh cùng giải thích từng đáp án cho câu đã nạp trước đó. Câu bạn đã sửa thì giữ nguyên. Thêm `-- --publish` để xuất bản khóa, bài học và bài tập |
| `node scripts/toeic-images.mjs` | Vẽ lại ảnh Part 1 trong `apps/web/public/toeic`, cần có Microsoft Edge |
| `npm run dictionary` | Nạp từ điển Anh – Việt (`apps/api/data`) vào MongoDB |
| `npm run dictionary:offline` | Đóng gói lại hai bộ từ điển nằm trên máy người dùng, chỉ cần khi `apps/api/data` thay đổi |
| `npm run make-admin -- <email>` | Cấp quyền quản trị viên (`admin`) cho tài khoản theo email |
| `npm run web:build` | Đóng gói web vào `apps/web/dist` |
| `npm test` | Kiểm tra logic dùng chung và luồng tích hợp MongoDB API |
| `npm run lint` | Kiểm tra mã nguồn |
| `npm run tokens` | Tạo lại CSS sau khi sửa màu trong `packages/design-system` |

## Cấu trúc

```
apps/
  api/                Máy chủ Node.js kết nối MongoDB, xác thực JWT và phân quyền RBAC
  web/                React, Vite, Tailwind, React Router
    src/pages/          public (trang ngoài), app (học), admin (quản trị)
    src/layouts/        MainLayout, AuthLayout, AdminLayout
    src/components/     ui, charts, navigation, learning, admin
    src/routes/         địa chỉ trang và kiểm tra quyền vào
  mobile/             React Native, Expo Router, chỉ Android
    src/app/            mỗi tệp là một màn hình
    src/components/     giao diện native
    src/services/       giọng đọc, nhắc học, kết nối dữ liệu
packages/
  shared/             Logic, dữ liệu mẫu, kiểm tra biểu mẫu, dịch vụ, React hook
  design-system/      Màu, cỡ chữ, bo góc, chuyển động
  assets/             Linh vật, ảnh bìa, chuyển động dạng SVG và dữ liệu
server/               Máy chủ dịch văn bản và tệp PDF, Word (Python)
mongodb/              Tệp tham chiếu tạo chỉ mục MongoDB trên mongosh
```

Mã trong `packages/` không dùng DOM hay React Native. Hai ứng dụng không dùng chung thư viện giao diện.

## Kết nối MongoDB

Đăng nhập bằng Google và Facebook: xem **[HUONG_DAN_DANG_NHAP.md](./HUONG_DAN_DANG_NHAP.md)**.

Xem hướng dẫn từng bước đầy đủ (cả MongoDB cài trên máy lẫn MongoDB Atlas) trong tệp **[HUONG_DAN_MONGODB.md](./HUONG_DAN_MONGODB.md)**. Tóm tắt nhanh:

1. Chép `apps/api/.env.example` thành `apps/api/.env`, cấu hình `MONGODB_URI`, `MONGODB_DB_NAME` và `JWT_SECRET`.
2. Chạy `npm run seed` để tạo chỉ mục và nạp dữ liệu mẫu vào MongoDB, sau đó chạy `npm run api` (mặc định ở `http://localhost:4000`).
3. Chép `.env.example` thành `.env` trong `apps/web` (`VITE_API_URL=http://localhost:4000`) và `apps/mobile` (`EXPO_PUBLIC_API_URL=http://10.0.2.2:4000` cho máy ảo Android hoặc IP LAN cho máy thật), rồi khởi động lại ứng dụng.
4. Đăng ký một tài khoản trong ứng dụng, rồi cấp quyền quản trị đầu tiên bằng lệnh:

   ```bash
   npm run make-admin -- email-cua-ban@example.com
   ```

Trợ lý trả lời bằng Gemini: xem **[HUONG_DAN_TRO_LY.md](./HUONG_DAN_TRO_LY.md)**.

Không bao giờ đặt `MONGODB_URI`, `JWT_SECRET` hay `GEMINI_API_KEY` vào `.env` của `apps/web` hoặc `apps/mobile`.

## Dịch văn bản và tệp

Chạy máy chủ trong [server/](server/README.md) rồi đặt `VITE_TRANSLATE_URL=http://localhost:8000` trong `apps/web/.env` (ứng dụng Android dùng `EXPO_PUBLIC_TRANSLATE_URL`). Khi đã đặt, ứng dụng dùng máy chủ này ở cả chế độ demo lẫn MongoDB thay cho `/api/functions/translate`.

### Từ điển, bản dịch dùng chung và báo dịch sai

Khi có API, mỗi lần dịch sẽ tra theo thứ tự: bản đã duyệt, từ điển, bản máy dịch đã lưu cho mọi người, lịch sử dịch của chính người đó, rồi mới gọi máy chủ dịch.

- Chiều Việt → Anh luôn tra `packages/assets/data/vi-en.db` ngay trên máy người dùng, không cần nạp vào MongoDB. Gõ thiếu dấu như "đăng nhâp" vẫn tra được, và màn hình ghi rõ đã hiểu là từ nào. Từ không chắc thì để máy chủ dịch làm.
- Trang Từ điển và ô Tra từ nhanh tìm trong hai bộ từ điển trên máy, từ do quản trị viên soạn đứng trước.
- Câu dài chỉ được lấy lại từ lịch sử của chính người đã dịch. Muốn máy dịch lại thì xóa câu đó khỏi lịch sử.
- `/api/health` trả về `translator: false` nghĩa là API chưa biết địa chỉ máy chủ dịch (`TRANSLATE_URL` hoặc `VITE_TRANSLATE_URL`), nên từ mới không được lưu lại.
- Mất mạng thì chiều Anh → Việt tra `packages/assets/data/en-vi.db`. App mobile đóng sẵn cả hai bộ trong bản cài, web và bản .exe tải một lần sau khi đăng nhập. Bản đã duyệt (chỉ từ và cụm ngắn) được cập nhật về máy khi có mạng. Web mở được khi mất mạng nhờ `sw.js`, tạo lúc build từ `apps/web/sw.template.js`.
- `npm run dictionary` nạp từ điển vào tập `dictionary`. Chạy lại vẫn an toàn. Nguồn và giấy phép nằm trong [apps/api/data/README.md](apps/api/data/README.md).
- Từ và cụm từ tối đa 5 từ mà từ điển chưa có thì được lưu vào `translation_memory`. Câu dài, số, email và cụm có chữ hoa ở giữa (thường là tên riêng) không được lưu. API tự hỏi máy chủ dịch để lấy bản dịch, không nhận bản dịch do ứng dụng gửi lên.
- API lấy địa chỉ máy chủ dịch từ `TRANSLATE_URL`, không có thì dùng `VITE_TRANSLATE_URL`. Thiếu cả hai thì vẫn dịch được nhưng không lưu từ mới.
- Báo dịch sai nằm trong `translation_reports`. Quản trị viên duyệt ở `/admin/reports`, và có thể gỡ bản đã duyệt.

## Giới hạn hiện tại

- Endpoint `/api/functions/translate` mặc định dịch từ kho câu và từ điển trong MongoDB; có thể gắn thêm nhà cung cấp dịch máy trong `apps/api/src/app.js`.
- Nhận dạng chữ trong ảnh dùng `/ocr` của máy chủ dịch khi đã đặt địa chỉ máy chủ dịch. Chưa đặt thì dùng `/api/functions/ocr`, mặc định trả về `null` để người dùng tự nhập lại chữ từ ảnh.
- Số liệu toàn hệ thống trong trang quản trị là số minh họa và có ghi chú.
