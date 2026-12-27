# Xuất Nuti thành ứng dụng

Để phát hành cho người khác và cho app tự báo cập nhật, dùng [HUONG_DAN_PHAT_HANH.md](HUONG_DAN_PHAT_HANH.md). Trang này dành cho việc tự dựng một bản trên máy hoặc trên Expo.

Các lệnh dưới đây chạy trong PowerShell. Mọi bản cài đều dùng chung dữ liệu với https://nutilearn.vercel.app và cần có mạng. Khi mất mạng, sau ít nhất một lần đăng nhập, vẫn tra và dịch được các từ có trong từ điển.

| Thiết bị | Cách làm | Chi phí |
|---|---|---|
| PC Windows | Tệp `.exe`, dựng ngay trên máy | Miễn phí |
| Android | Tệp `.apk`, dựng trên máy chủ của Expo | Miễn phí, tối đa 15 bản mỗi tháng |
| iPhone | Thêm web vào màn hình chính bằng Safari | Miễn phí |

## 1. PC: tệp .exe

```powershell
cd D:\nuti\desktop
npm install
npm run build
```

Tệp cài nằm ở `D:\nuti\desktop\dist\Nuti-Setup-1.0.0.exe`. Bấm đúp để cài, hoặc gửi tệp cho người khác.

- Tệp chưa mua chữ ký số nên Windows có thể hiện "Windows protected your PC". Bấm **More info**, rồi **Run anyway**.
- Bản .exe mở trang web đã deploy. Sửa web rồi deploy là bản .exe tự có giao diện mới, không cần dựng lại.
- Chỉ dựng lại khi sửa thứ gì trong thư mục `desktop`. Cách nhanh nhất là tạo tag phát hành mới.
- Nếu đổi địa chỉ web, sửa `APP_URL` trong `desktop\main.js` và liên kết trong `desktop\offline.html`, rồi dựng lại.

## 2. Android: tệp .apk

1. Tạo tài khoản miễn phí tại https://expo.dev/signup.
2. Đăng nhập trên máy:

   ```powershell
   cd D:\nuti\apps\mobile
   npx eas-cli@latest login
   ```

3. Dựng bản cài:

   ```powershell
   npx eas-cli@latest build --platform android --profile apk
   ```

   Lần đầu lệnh sẽ hỏi có tạo dự án trên Expo và có tạo Android Keystore không. Trả lời **Y** cho cả hai.
4. Chờ xong, lệnh in ra liên kết và mã QR. Mở bằng điện thoại, tải tệp `.apk` rồi cài.

- Samsung có thể chặn cài ngoài cửa hàng. Vào **Cài đặt > Bảo mật và quyền riêng tư > Trình chặn tự động** để tắt tạm, cài xong bật lại.
- Bản dựng bằng Expo ký bằng khóa khác với bản trên GitHub Releases, nên hai bản không cài đè lên nhau được. Chỉ dùng một nguồn, nên chọn GitHub Releases.
- Sau lần đầu, `apps/mobile/app.json` có thêm mã dự án Expo (`projectId`). Hãy commit thay đổi đó.
- Địa chỉ API và máy dịch của bản cài nằm trong `apps/mobile/eas.json`, không lấy từ `.env`. Đổi địa chỉ thì sửa ở đó.

## 3. iPhone

1. Mở https://nutilearn.vercel.app bằng **Safari**.
2. Bấm nút **Chia sẻ**, chọn **Thêm vào MH chính**, rồi bấm **Thêm**.

Muốn có ứng dụng iPhone thật thì cần Apple Developer Program, 99 USD mỗi năm. Tài khoản Apple miễn phí chỉ cài thử được bằng Xcode trên máy Mac, và bản cài hết hạn sau 7 ngày. Dự án hiện cũng mới khai báo cho Android.

## Không đưa khóa vào bản cài

Mọi giá trị trong `eas.json`, `EXPO_PUBLIC_*` và `VITE_*` đều có thể bị người khác đọc được từ bản cài. Chỉ để địa chỉ công khai ở đó, không để `MONGODB_URI` hay `JWT_SECRET`.
