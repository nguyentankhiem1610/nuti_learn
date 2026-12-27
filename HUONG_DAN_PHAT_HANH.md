# Phát hành bản mới của Nuti

Mỗi lần đẩy một tag dạng `1.0.1`, GitHub Actions dựng bản Windows và Android rồi đăng lên [GitHub Releases](https://github.com/nguyentankhiem1610/nuti_learn/releases). Ai mở app sẽ thấy thông báo có bản mới và bấm **Cập nhật**.

| Thiết bị | Người dùng làm gì |
|---|---|
| Windows | Bấm **Cập nhật**. App tự tải, tự cài và tự mở lại. |
| Android | Bấm **Cập nhật**, rồi bấm **Cập nhật** thêm lần nữa trên màn hình của Android. Lần đầu phải cho phép Nuti cài ứng dụng. |
| iPhone, web | Không làm gì. Trang web có bản mới ngay khi bạn deploy. |

Các lệnh dưới đây chạy trong PowerShell.

## Phần A. Chuẩn bị, chỉ làm một lần

### 1. Tạo khóa

```powershell
cd D:\nuti
npm run release:keys
```

Lệnh tạo thư mục `D:\nuti-khoa` chứa khóa bí mật, và tệp `desktop\update-key.pub.pem` là khóa công khai đi kèm app.

**Sao lưu ngay cả thư mục `D:\nuti-khoa`** vào USB hoặc trình quản lý mật khẩu. Mất khóa thì không phát hành được bản cập nhật cho các máy đã cài, mọi người phải gỡ ra cài lại. Không gửi khóa cho ai, không dán vào chat, không chép vào `D:\nuti`.

### 2. Đưa khóa vào GitHub Secrets

Mở https://github.com/nguyentankhiem1610/nuti_learn/settings/secrets/actions và bấm **New repository secret**. Làm ba lần, mỗi lần chạy một lệnh để chép giá trị, rồi dán vào ô **Secret** bằng Ctrl+V.

Name là `ANDROID_KEYSTORE_BASE64`:

```powershell
Get-Content D:\nuti-khoa\ANDROID_KEYSTORE_BASE64.txt | Set-Clipboard
```

Name là `ANDROID_KEYSTORE_PASSWORD`:

```powershell
Get-Content D:\nuti-khoa\ANDROID_KEYSTORE_PASSWORD.txt | Set-Clipboard
```

Name là `UPDATE_PRIVATE_KEY`:

```powershell
Get-Content D:\nuti-khoa\UPDATE_PRIVATE_KEY.txt | Set-Clipboard
```

## Phần B. Mỗi lần phát hành

### 1. Commit trên nhánh mới

Đổi `feature/ten-nhanh` thành tên ngắn nói về thay đổi, ví dụ `feature/auto-update`.

```powershell
cd D:\nuti
git switch -c feature/ten-nhanh
git add .
git commit -m "Describe your change here"
git push -u origin feature/ten-nhanh
```

### 2. Merge vào main

```powershell
git switch main
git pull
git merge feature/ten-nhanh
git push
```

### 3. Tạo tag trên main và đẩy lên

Số sau phải lớn hơn số trước: `1.0.1`, `1.0.2`, rồi `1.1.0`. Không thêm chữ `v`.

```powershell
git tag 1.0.1
git push origin 1.0.1
```

### 4. Chờ và kiểm tra

Xem tiến độ tại https://github.com/nguyentankhiem1610/nuti_learn/actions. Khi mọi bước có dấu xanh, bản mới nằm ở trang Releases. Không cần tự sửa số phiên bản trong mã, workflow lấy số đó từ tag.

Nếu có bước báo đỏ, bấm vào để đọc lỗi. Lỗi do mạng thì bấm **Re-run failed jobs**. Phải sửa mã thì làm lại từ bước 1 và tạo tag với số tiếp theo.

## Lần đầu tiên

Bản 1.0.0 cài trước đây chưa có tính năng kiểm tra cập nhật. Mọi người cần tự tải và cài bản phát hành đầu tiên một lần từ trang Releases. Từ bản sau đó mới có thông báo.

- **Windows:** cài đè lên bản cũ. Nếu hiện "Windows protected your PC", bấm **More info**, rồi **Run anyway**.
- **Android:** nếu máy đang có bản Nuti dựng bằng Expo thì phải gỡ trước, vì bản đó ký bằng khóa khác.

## App nhận ra bản thật bằng cách nào

- App so số phiên bản đang cài với số của bản mới nhất trên GitHub. Lớn hơn thì mới báo.
- **Windows:** workflow ký danh sách tệp bằng `UPDATE_PRIVATE_KEY`. App kiểm tra chữ ký bằng khóa công khai có sẵn, sai thì không cài.
- **Android:** hệ điều hành chỉ cho cài đè khi bản mới ký cùng keystore với bản đang có.

App chỉ chứa khóa công khai, nên người khác mở app ra xem cũng không làm giả được bản cập nhật.

## Giới hạn cần biết

- GitHub Actions miễn phí với repo công khai. Nếu chuyển repo sang riêng tư, app sẽ không tải được bản mới từ GitHub Releases.
- Google có kế hoạch mở rộng việc xác minh nhà phát triển ra toàn cầu trong năm 2027. Khi áp dụng, APK cài ngoài cửa hàng có thể cần đăng ký với Google. Xem https://developer.android.com/developer-verification.
