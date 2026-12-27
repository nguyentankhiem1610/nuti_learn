# Hướng dẫn chi tiết cài đặt và vận hành Nuti với MongoDB

Tài liệu này hướng dẫn từng bước thiết lập, nạp dữ liệu mẫu, phân quyền quản trị và vận hành hệ thống **Nuti** sau khi chuyển đổi cơ sở dữ liệu từ **Supabase (PostgreSQL)** sang **MongoDB**.

---

## 1. Kiến trúc hệ thống sau khi chuyển sang MongoDB

Khác với Supabase (cho phép trình duyệt gọi trực tiếp qua khóa công khai `anon/publishable`), **MongoDB sử dụng kết nối TCP trực tiếp kèm thông tin đăng nhập quản trị cơ sở dữ liệu**, vì vậy tuyệt đối không kết nối trực tiếp từ trình duyệt hoặc ứng dụng di động tới MongoDB.

Hệ thống hiện hoạt động theo mô hình 3 lớp chuẩn:

```text
┌──────────────────────┐       ┌────────────────────────┐       ┌──────────────────────┐
│  @nuti/web (Vite)    │       │  @nuti/api (Node HTTP) │       │  MongoDB             │
│  @nuti/mobile (Expo) │ ────► │  - Xác thực JWT/scrypt │ ────► │  - Local (cổng 27017)│
│  qua @nuti/shared    │ HTTP  │  - Phân quyền RBAC     │  TCP  │  - Hoặc MongoDB Atlas│
└──────────────────────┘       └────────────────────────┘       └──────────────────────┘
```

- **Chế độ MongoDB (`mode === 'mongodb'`)**: Kích hoạt khi khai báo `VITE_API_URL` (trên Web) hoặc `EXPO_PUBLIC_API_URL` (trên Mobile).
- **Chế độ Demo (`mode === 'demo'`)**: Kích hoạt khi để trống hai biến trên — dữ liệu mẫu chạy hoàn toàn cục bộ trên trình duyệt/thiết bị như trước.

### Các thay đổi chính trong mã nguồn
| Thành phần | Trước đây (Supabase) | Hiện tại (MongoDB) |
| --- | --- | --- |
| Máy chủ Backend | Không có (dùng PostgREST + GoTrue của Supabase) | `apps/api` (`@nuti/api`) dùng driver `mongodb` chính thức |
| Driver dữ liệu | `packages/shared/src/services/supabaseDriver.js` | `packages/shared/src/services/mongoDriver.js` + `apiClient.js` |
| Xác thực (Auth) | `createSupabaseAuth` (`@supabase/supabase-js`) | `createMongoAuth` (JWT HS256 + mã hóa mật khẩu `crypto.scrypt`) |
| Khởi tạo chỉ mục & dữ liệu | `supabase/migrations/0001_init.sql` & `supabase/seed.sql` | Tự động qua `apps/api/src/db.js` + lệnh `npm run seed` (kèm tệp tham chiếu `mongodb/init-indexes.mongosh.js`) |

---

## 2. Bước 1: Chuẩn bị cơ sở dữ liệu MongoDB

Bạn có thể chọn **một trong hai cách** dưới đây:

### Cách A: Chạy MongoDB ngay trên máy tính (Local)

1. **Nếu đã cài MongoDB Community Server trên Windows**:
   Mở PowerShell kiểm tra xem dịch vụ MongoDB đã chạy chưa:
   ```powershell
   Get-Service MongoDB
   # Nếu trạng thái là Stopped, khởi động dịch vụ (cần PowerShell quyền Administrator):
   Start-Service MongoDB
   ```
   Chuỗi kết nối mặc định là:
   ```text
   mongodb://127.0.0.1:27017
   ```

2. **Hoặc chạy nhanh bằng Docker** (nếu máy có Docker Desktop):
   ```powershell
   docker run -d --name nuti-mongo -p 27017:27017 -v nuti_mongo_data:/data/db mongo:7
   ```

### Cách B: Dùng MongoDB Atlas (Đám mây miễn phí)

1. Đăng nhập [MongoDB Atlas](https://cloud.mongodb.com/) và tạo một Cluster miễn phí (**M0 Free**).
2. Vào mục **Database Access** → **Add New Database User** → Tạo tài khoản (ví dụ `nuti_app`) với quyền **Read and write to any database**.
3. Vào mục **Network Access** → **Add IP Address** → Chọn **Add Current IP Address** (hoặc `0.0.0.0/0` khi thử nghiệm).
4. Bấm **Connect** trên Cluster → **Drivers** → **Node.js** → Sao chép chuỗi kết nối dạng:
   ```text
   mongodb+srv://nuti_app:<mat-khau>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
   *(Lưu ý: Nếu mật khẩu có ký tự đặc biệt như `@`, `:`, `/`, `#`, hãy mã hóa URL — ví dụ `@` thành `%40`).*

---

## 3. Bước 2: Cấu hình biến môi trường (`.env`)

Tất cả các tệp `.env` đã được `.gitignore` bỏ qua để bảo mật khóa bí mật.

### 3.1. Cấu hình máy chủ API (`apps/api/.env`)

Sao chép tệp mẫu ở thư mục gốc dự án:

```powershell
Copy-Item apps/api/.env.example apps/api/.env
```

Mở `apps/api/.env` và chỉnh sửa các thông số:

```dotenv
# Chuỗi kết nối MongoDB (Local hoặc MongoDB Atlas)
MONGODB_URI=mongodb://127.0.0.1:27017
MONGODB_DB_NAME=nuti

# Cổng chạy máy chủ API
PORT=4000

# Khóa bí mật ký token đăng nhập JWT (đổi sang chuỗi ngẫu nhiên >= 32 ký tự khi triển khai thật)
JWT_SECRET=thay-bang-chuoi-bi-mat-dai-it-nhat-32-ky-tu

# Nguồn web được phép gọi API (nhiều địa chỉ ngăn cách bằng dấu phẩy, hoặc * khi phát triển)
CORS_ORIGIN=http://localhost:5173

# Địa chỉ trang web để tạo liên kết đặt lại mật khẩu
WEB_ORIGIN=http://localhost:5173

# (Tùy chọn) Email sẽ tự động nhận quyền admin ngay khi đăng ký tài khoản
ADMIN_EMAIL=admin@example.com
```

### 3.2. Cấu hình ứng dụng Web (`apps/web/.env`)

```powershell
Copy-Item apps/web/.env.example apps/web/.env
```

Điền địa chỉ máy chủ API vào `apps/web/.env`:

```dotenv
VITE_API_URL=http://localhost:4000
```

### 3.3. Cấu hình ứng dụng Android (`apps/mobile/.env`)

```powershell
Copy-Item apps/mobile/.env.example apps/mobile/.env
```

Tùy thiết bị bạn dùng để chạy thử ứng dụng Android, điền `EXPO_PUBLIC_API_URL` tương ứng vào `apps/mobile/.env`:

- **Nếu chạy trên máy ảo Android Emulator** (`10.0.2.2` trỏ về `localhost` của máy tính):
  ```dotenv
  EXPO_PUBLIC_API_URL=http://10.0.2.2:4000
  ```
- **Nếu chạy trên điện thoại Android thật qua Expo Go** (điện thoại và máy tính cùng mạng Wi-Fi):
  1. Lấy địa chỉ IPv4 LAN của máy tính trong PowerShell:
     ```powershell
     (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.InterfaceAlias -match 'Wi-Fi|Ethernet' }).IPAddress
     ```
  2. Điền IP vừa lấy được (ví dụ `192.168.1.15`) vào `apps/mobile/.env` và cập nhật thêm `CORS_ORIGIN=*` trong `apps/api/.env`:
     ```dotenv
     EXPO_PUBLIC_API_URL=http://192.168.1.15:4000
     ```

---

## 4. Bước 3: Nạp dữ liệu mẫu và khởi chạy hệ thống

Chạy các lệnh sau tại **thư mục gốc `d:\nuti`**:

### 1. Cài đặt phụ thuộc
```powershell
npm install
```

### 2. Tạo chỉ mục (Indexes) và nạp dữ liệu học mẫu vào MongoDB
```powershell
npm run seed
```
- Lệnh này tự động tạo toàn bộ chỉ mục duy nhất (`unique`), chỉ mục sắp xếp và chỉ mục tự hủy (`TTL`) cho token đặt lại mật khẩu, đồng thời nạp từ điển, bộ từ vựng, khóa học, chương, bài học và câu hỏi bài tập mẫu vào database `nuti`.
- Lệnh sử dụng `upsert` theo `id` nên **chạy lại nhiều lần hoàn toàn an toàn**, không làm trùng hay ghi đè dữ liệu bạn đã chỉnh sửa.

### 3. Khởi động máy chủ API và ứng dụng

Mở **2 cửa sổ Terminal** tại thư mục gốc `d:\nuti`:

- **Terminal 1 — Chạy máy chủ MongoDB API**:
  ```powershell
  npm run api
  ```
  Bạn sẽ thấy thông báo:
  `[Nuti API] Đã kết nối MongoDB (nuti) và lắng nghe tại http://localhost:4000`
  *(Có thể mở `http://localhost:4000/api/health` trên trình duyệt để kiểm tra kết nối: `{"ok":true,"database":"mongodb"}`).*

- **Terminal 2 — Chạy giao diện Web (hoặc Mobile)**:
  ```powershell
  npm run web
  ```
  Mở `http://localhost:5173` để đăng ký tài khoản và bắt đầu sử dụng.
  *(Hoặc chạy `npm run mobile` để mở ứng dụng Android trên Expo).*

---

## 5. Bước 4: Cấp quyền Quản trị viên (Admin)

Tài khoản mới đăng ký mặc định có vai trò `learner` (học viên). Để vào trang quản trị tại `http://localhost:5173/admin`, bạn có **3 cách cấp quyền `admin`**:

### Cách 1: Khai báo sẵn `ADMIN_EMAIL` trước khi đăng ký
Điền email của bạn vào biến `ADMIN_EMAIL` trong `apps/api/.env`, khởi động lại API rồi đăng ký tài khoản với đúng email đó trên ứng dụng.

### Cách 2: Dùng lệnh CLI có sẵn (Khuyên dùng)
Sau khi đăng ký tài khoản trên giao diện Web hoặc Mobile, chạy lệnh sau ở thư mục gốc:
```powershell
npm run make-admin -- email-cua-ban@example.com
```
Sau đó tải lại trang Web (`F5`), tài khoản của bạn sẽ có quyền `admin` ngay lập tức.

### Cách 3: Chỉnh trực tiếp trên MongoDB Compass hoặc `mongosh`
- Mở **MongoDB Compass** → Database `nuti` → Collection `users` → Tìm tài khoản theo `email` và sửa trường `role` thành `"admin"`.
- Hoặc chạy trong `mongosh`:
  ```javascript
  use nuti
  db.users.updateOne({ email: "email-cua-ban@example.com" }, { $set: { role: "admin", status: "active" } })
  ```

---

## 6. Cấu trúc Collections và Phân quyền trên MongoDB

Thay cho Row Level Security (RLS) của PostgreSQL/Supabase, toàn bộ quy tắc bảo mật và toàn vẹn dữ liệu được thực thi tập trung tại `apps/api/src/app.js` và `apps/api/src/db.js`:

### 6.1. Nhóm tài khoản & xác thực
| Collection MongoDB | Khóa duy nhất (Unique Index) | Mô tả |
| --- | --- | --- |
| `users` | `{ id: 1 }`, `{ email: 1 }` | Lưu hồ sơ, `passwordHash` (`scrypt`), `role` (`learner` / `editor` / `admin`), `status` (`active` / `suspended`), `level`. Trường `passwordHash` luôn bị loại bỏ trước khi trả về API. |
| `password_resets` | `{ tokenHash: 1 }` + TTL `{ expiresAt: 1 }` | Lưu mã băm SHA-256 của liên kết đặt lại mật khẩu; MongoDB tự động xóa bản ghi khi hết hạn (30 phút). |

### 6.2. Nhóm nội dung học tập hệ thống
Gồm 7 collections: `words`, `word_sets`, `courses`, `chapters`, `lessons`, `exercises`, `questions` (khóa duy nhất `{ id: 1 }`).
- **Học viên (`learner`)**: Chỉ được đọc (`GET`) các mục có `status: "published"` (chương, bài học và câu hỏi chỉ hiển thị khi khóa học hoặc bộ bài tập cha đã `published`). Mọi thao tác thêm/sửa/xóa đều bị chặn (`403`).
- **Biên tập viên & Quản trị viên (`editor`, `admin`)**: Toàn quyền xem cả bản nháp (`draft`), thêm, sửa, xuất bản và xóa (tự động xóa dây chuyền chương/bài học/câu hỏi con khi xóa khóa học hoặc bộ bài tập).

### 6.3. Nhóm dữ liệu cá nhân của từng người học
Gồm 8 collections: `folders`, `vocabulary`, `activities`, `lesson_progress`, `translations`, `exercise_results`, `notifications`, `settings`.
- **Khóa duy nhất tổ hợp**: `{ userId: 1, id: 1 }`. Nhờ chỉ mục tổ hợp này, nhiều người dùng có thể cùng hoàn thành một bài học (`id: "progress-..."`) hoặc lưu cài đặt (`id: "settings"`) mà hoàn toàn tách biệt.
- **Cô lập dữ liệu**: Máy chủ API luôn gắn và lọc `userId` trực tiếp từ JWT của phiên đăng nhập, bỏ qua mọi `userId` giả mạo từ client.

---

## 7. Danh sách REST API Endpoints (`@nuti/api`)

| Phương thức & Đường dẫn | Mô tả |
| --- | --- |
| `GET /api/health` | Kiểm tra trạng thái máy chủ API và kết nối `ping` tới MongoDB |
| `POST /api/auth/register` | Đăng ký tài khoản mới, tạo thư mục từ vựng mặc định, trả về `{ token, user }` |
| `POST /api/auth/login` | Đăng nhập bằng email & mật khẩu, kiểm tra trạng thái khóa tài khoản |
| `GET /api/auth/me` | Kiểm tra phiên đăng nhập hiện tại và đồng bộ vai trò mới nhất từ MongoDB |
| `PATCH /api/auth/profile` | Cập nhật tên hiển thị của người dùng |
| `POST /api/auth/change-password` | Đổi mật khẩu cho người dùng đang đăng nhập |
| `POST /api/auth/forgot-password` | Yêu cầu đặt lại mật khẩu (trong môi trường phát triển, liên kết đặt lại mật khẩu sẽ được in trực tiếp ra cửa sổ Terminal chạy `npm run api`) |
| `POST /api/auth/verify-reset` | Xác thực mã `reset_token` một lần và cấp phiên đặt mật khẩu mới |
| `GET /api/collections/:name` | Lấy danh sách mục trong tập dữ liệu `:name` theo quyền của người dùng |
| `POST /api/collections/:name` | Tạo mục mới trong tập dữ liệu `:name` |
| `PATCH /api/collections/:name/:id` | Cập nhật mục `:id` trong tập dữ liệu `:name` |
| `DELETE /api/collections/:name/:id` | Xóa mục `:id` (hỗ trợ xóa dây chuyền với khóa học, chương, bộ bài tập, người dùng) |
| `DELETE /api/collections/:name` | Xóa toàn bộ dữ liệu cá nhân trong một tập dữ liệu học của người dùng hiện tại |
| `POST /api/functions/translate` | Dịch câu Anh ↔ Việt (mặc định tra từ dữ liệu MongoDB, có thể tích hợp API dịch máy tại `apps/api/src/app.js`) |
| `POST /api/functions/ocr` | Điểm mở rộng nhận dạng chữ trong ảnh (OCR) tại `apps/api/src/app.js` |

---

## 8. Xử lý các lỗi thường gặp

1. **`MongoServerSelectionError: connect ECONNREFUSED 127.0.0.1:27017`**
   - Dịch vụ MongoDB trên máy chưa chạy. Hãy khởi động dịch vụ `MongoDB` trong Windows Services (`services.msc` hoặc `Start-Service MongoDB`), hoặc kiểm tra lại `MONGODB_URI` trong `apps/api/.env`.

2. **`Không kết nối được máy chủ dữ liệu` trên Web hoặc Mobile**
   - Kiểm tra xem bạn đã chạy `npm run api` ở một cửa sổ Terminal riêng chưa.
   - Nếu chạy trên điện thoại Android thật, không dùng `localhost` trong `apps/mobile/.env` mà phải dùng địa chỉ IP Wi-Fi của máy tính (ví dụ `http://192.168.1.15:4000`) và đảm bảo Windows Firewall không chặn cổng `4000`.

3. **Web vẫn hiện giao diện "Bản dùng thử" (Chế độ Demo) dù đã tạo `.env`**
   - Vite và Expo chỉ đọc tệp `.env` lúc khởi động. Sau khi sửa `apps/web/.env` hoặc `apps/mobile/.env`, hãy tắt (`Ctrl + C`) và chạy lại `npm run web` / `npm run mobile`.

4. **Thử tính năng Quên mật khẩu khi phát triển trên máy (Local)**
   - Nhập email đã đăng ký tại trang `/forgot-password` rồi bấm **Gửi liên kết**.
   - Xem cửa sổ Terminal đang chạy `npm run api`, bạn sẽ thấy dòng log:
     `[Nuti Auth] Liên kết đặt lại mật khẩu cho ...: http://localhost:5173/reset-password?reset_token=...`
   - Mở đường dẫn đó trên trình duyệt để đặt mật khẩu mới. Khi triển khai thực tế, bạn chỉ cần truyền hàm gửi email (Nodemailer / Resend) vào tham số `onResetLink` trong `apps/api/src/server.js`.
