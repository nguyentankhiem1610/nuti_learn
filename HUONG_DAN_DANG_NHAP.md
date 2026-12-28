# Bật đăng nhập bằng Google và Facebook

Chưa làm các bước này thì Nuti vẫn chạy như cũ, chỉ là chưa hiện nút Google và Facebook. Có thể làm riêng từng bên: có khóa bên nào thì nút bên đó hiện.

Hai khóa bí mật (Client secret của Google, App secret của Facebook) chỉ dán vào Vercel hoặc `apps\api\.env`. **Đừng dán vào chat, mã nguồn hay tệp nào khác.**

## Bước 1. Đưa mã lên web trước

Gộp nhánh `feat/dang-nhap-google-facebook` vào `main` và đợi Vercel deploy xong. Mở https://nutilearn.vercel.app/privacy, thấy trang "Chính sách quyền riêng tư" là được. Google và Facebook cần địa chỉ này.

Trang đó đang ghi nơi liên hệ là GitHub của dự án. Muốn hiện email thì thêm biến `VITE_CONTACT_EMAIL` trên Vercel. Email này ai cũng xem được.

## Bước 2. Google

1. Mở https://console.cloud.google.com/auth/overview, đăng nhập Google. Tạo dự án mới tên `Nuti` nếu chưa có.
2. Bấm **Get started** và điền: tên ứng dụng `Nuti`, email hỗ trợ là email của bạn, **Audience** chọn **External**, rồi email liên hệ.
3. Vào **Branding**, điền trang chủ `https://nutilearn.vercel.app` và chính sách quyền riêng tư `https://nutilearn.vercel.app/privacy`. Chưa cần tải logo lên, vì logo có thể khiến Google yêu cầu xác minh.
4. Vào **Clients** > **Create client**, chọn **Web application** (dùng chung cho web, Android và Windows), đặt tên `Nuti`.
5. Ở **Authorized redirect URIs**, thêm đúng hai dòng sau, không thêm dấu `/` ở cuối:

   ```text
   https://nutilearn.vercel.app/api/auth/google/callback
   http://localhost:4000/api/auth/google/callback
   ```

6. Bấm **Create**. Giữ cửa sổ hiện **Client ID** và **Client secret** để dùng ở Bước 4. Secret có thể chỉ hiện một lần.
7. Vào **Audience**, bấm **Publish app** để ai có tài khoản Google cũng đăng nhập được. Nuti chỉ xin tên và email nên không thuộc nhóm quyền phải xét duyệt.

## Bước 3. Facebook

Tên nút của Meta hay thay đổi, nên chỗ nào khác một chút thì tìm mục có nghĩa tương tự.

1. Mở https://developers.facebook.com/apps/creation/ và đăng nhập.
2. Đặt tên ứng dụng `Nuti`, điền email liên hệ.
3. Ở phần Use cases, chọn **Authenticate and request data from users with Facebook Login**.
4. Ở phần Business, có thể chọn **I don't want to connect a business portfolio yet**. Bấm tiếp tới khi vào Dashboard.
5. Vào **Use cases**, mở mục Facebook Login, bấm **Add** cạnh quyền **email**. Quyền `public_profile` đã có sẵn.
6. Cũng trong mục đó, mở **Settings**, tìm ô **Valid OAuth Redirect URIs** và thêm:

   ```text
   https://nutilearn.vercel.app/api/auth/facebook/callback
   ```

7. Vào **App settings** > **Basic**:
   - Lấy **App ID** và **App secret** (bấm Show).
   - Privacy Policy URL: `https://nutilearn.vercel.app/privacy`
   - User data deletion: chọn loại địa chỉ hướng dẫn, điền `https://nutilearn.vercel.app/privacy#delete`
   - Chọn Category (Giáo dục) và tải App icon lên, dùng `apps\mobile\assets\icon.png`.
   - Nếu bắt buộc có Terms of Service URL: Nuti chưa có trang điều khoản riêng, cần làm thêm trang đó trước khi công khai.
8. Làm Bước 4 rồi thử bằng chính tài khoản Facebook của bạn. Khi chưa công khai, chỉ người có vai trò trong ứng dụng (App roles) đăng nhập được.
9. Để mọi người dùng được: vào **Publish** và bấm **Go live**. Xem trạng thái cạnh quyền `email` và `public_profile`. Tài liệu của Meta có chỗ nói hai quyền này không cần xét duyệt, có chỗ nói muốn mức Advanced Access thì phải xác minh doanh nghiệp. Nếu Meta đòi xác minh mà bạn không có doanh nghiệp, cứ dùng Google trước.

## Bước 4. Đưa khóa vào Vercel

1. Mở https://vercel.com, vào dự án Nuti > **Settings** > **Environment Variables**.
2. Thêm các biến sau cho môi trường **Production**:

   | Tên | Giá trị |
   |---|---|
   | `GOOGLE_CLIENT_ID` | Client ID của Google |
   | `GOOGLE_CLIENT_SECRET` | Client secret của Google |
   | `FACEBOOK_APP_ID` | App ID của Facebook |
   | `FACEBOOK_APP_SECRET` | App secret của Facebook |

3. Kiểm tra `WEB_ORIGIN`: nếu đã có thì phải là `https://nutilearn.vercel.app`. Chưa có thì để vậy, Nuti tự lấy địa chỉ của Vercel.
4. Vào **Deployments**, bấm dấu ba chấm ở bản mới nhất > **Redeploy**. Biến mới chỉ có tác dụng sau khi deploy lại.
5. Mở https://nutilearn.vercel.app/api/auth/providers. Thấy `google` hoặc `facebook` trong danh sách là máy chủ đã nhận khóa. Mở trang đăng nhập và bấm thử.

## Bước 5. Phát hành app Android và Windows

Web có nút ngay, còn app cần bản mới. Đẩy tag phiên bản mới theo [HUONG_DAN_PHAT_HANH.md](./HUONG_DAN_PHAT_HANH.md). Bản Windows cũ sẽ không hiện nút cho tới khi cập nhật.

Trên Android và Windows, nút sẽ mở trình duyệt vì Google chặn đăng nhập trong cửa sổ nhúng. Đăng nhập xong, trình duyệt hỏi mở Nuti thì chọn đồng ý. Nút này không chạy được trong Expo Go, cần bản cài thật.

## Điều người dùng sẽ thấy

- **Email chưa có tài khoản**: Nuti tạo tài khoản mới, vào học luôn.
- **Email đã có tài khoản dùng mật khẩu**: nhập mật khẩu Nuti một lần để nối. Cần bước này vì Nuti chưa kiểm tra email lúc đăng ký, nên có thể ai đó đã lập tài khoản bằng email của người khác.
- **Quên mật khẩu**: với Gmail hoặc email Google Workspace, có thể chọn "Tôi quên mật khẩu" để gỡ mật khẩu cũ và chỉ dùng Google. Dữ liệu học vẫn giữ.
- **Facebook không có email** (đăng ký bằng số điện thoại): Nuti báo chọn cách khác.

## Khi gặp lỗi

| Lỗi | Cách sửa |
|---|---|
| Google báo `redirect_uri_mismatch` | Địa chỉ ở Bước 2.5 chưa khớp từng ký tự. Sửa xong đợi vài phút. |
| Facebook báo URL bị chặn hoặc chưa cho phép | Kiểm tra lại Bước 3.6. |
| Không thấy nút | Chưa Redeploy, hoặc sai tên biến. Xem lại Bước 4.5. |
| "Chưa đăng nhập được" | Thường là sai secret. Xem **Logs** trên Vercel, tìm dòng `[Nuti Auth]`. |
| "Lượt đăng nhập này đã hết hạn" | Để quá lâu hoặc bấm quay lại. Bấm nút đăng nhập lại. |

## Chạy thử trên máy

Điền các khóa vào `apps\api\.env`, đặt `VITE_API_URL=http://localhost:4000` trong `apps\web\.env`, rồi chạy `npm run api` và `npm run web`. Đây là dữ liệu trên máy, không phải dữ liệu thật.
