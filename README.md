# Nuti

*Learn More. Grow Further.* Nền tảng học tiếng Anh cho người Việt, gồm trang web, trang quản trị và ứng dụng Android.

## Chạy thử

Cần Node.js 20.19 trở lên. Chạy các lệnh ở thư mục gốc này.

```bash
npm install
npm run web        # trang web, mở http://localhost:5173
npm run mobile     # ứng dụng Android, quét mã QR bằng Expo Go
```

Khi chưa cấu hình Supabase, cả hai ứng dụng chạy **chế độ demo**: dữ liệu mẫu nằm ngay trên thiết bị, mật khẩu không được kiểm tra và không được lưu. Trang đăng nhập có nút vào thẳng với vai trò người học. Bản web có thêm nút vào trang quản trị (`/admin`).

Expo Go phải hỗ trợ Expo SDK 58. Nếu không, hoặc khi cần thử đầy đủ thông báo nhắc học, hãy cài Android Studio rồi chạy `npm run android` để dựng ứng dụng riêng.

| Lệnh | Việc |
| --- | --- |
| `npm run web:build` | Đóng gói web vào `apps/web/dist` |
| `npm test` | Kiểm tra logic dùng chung |
| `npm run lint` | Kiểm tra mã nguồn |
| `npm run tokens` | Tạo lại CSS sau khi sửa màu trong `packages/design-system` |
| `npm run seed:sql` | Tạo lại `supabase/seed.sql` sau khi sửa dữ liệu mẫu |

## Cấu trúc

```
apps/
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
supabase/             Bảng, quyền truy cập, dữ liệu mẫu
```

Mã trong `packages/` không dùng DOM hay React Native. Hai ứng dụng không dùng chung thư viện giao diện.

## Kết nối Supabase

1. Tạo dự án Supabase. Trong SQL Editor, chạy lần lượt `supabase/migrations/0001_init.sql` rồi `supabase/seed.sql`.
2. Chép `.env.example` thành `.env` trong `apps/web` và `apps/mobile`, điền URL và khóa **publishable** (hoặc anon) của cùng dự án. Khởi động lại ứng dụng.
3. Trong Authentication, thêm địa chỉ web của bạn vào danh sách Redirect URLs. Muốn đăng nhập Google thì bật thêm Google provider.
4. Đăng ký một tài khoản trong ứng dụng, rồi cấp quyền quản trị đầu tiên bằng SQL Editor:

   ```sql
   update public.profiles set role = 'admin' where email = 'email-cua-ban';
   ```

Không đặt khóa `service_role` hay khóa dịch vụ khác vào `.env` của hai ứng dụng, vì mọi giá trị ở đó đều nằm trong bản phát hành. Tệp `.env` đã được Git bỏ qua.

### Hai hàm máy chủ cần tự thêm

Dịch tự do và đọc chữ trong ảnh cần nhà cung cấp dịch vụ và khóa bí mật, nên phải chạy ở Supabase Edge Functions. Ứng dụng đã gọi sẵn hai hàm sau, nhưng **mã của chúng chưa có trong dự án**:

| Hàm | Nhận | Trả về |
| --- | --- | --- |
| `translate` | `{ "text", "from": "en" hoặc "vi", "to" }` | `{ "text" }` |
| `ocr` | `{ "image": "<base64>" }` | `{ "text" }` |

## Giới hạn hiện tại

- Bộ dịch demo chỉ dịch được từ và câu có trong dữ liệu mẫu, phần không biết được báo rõ.
- Ở chế độ demo, màn hình quét chữ không tự đọc ảnh mà cho nhập lại nội dung.
- Số liệu toàn hệ thống trong trang quản trị là số minh họa và có ghi chú.
- Ở chế độ Supabase, tạo hoặc xóa tài khoản thực hiện trong trang quản lý Supabase. Trang quản trị Nuti chỉ phân quyền và khóa.
