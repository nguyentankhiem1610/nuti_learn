# Máy chủ dịch Nuti

Dịch Anh – Việt hai chiều cho văn bản và tệp PDF, Word (.docx, .doc), .txt. Web và ứng dụng Android cùng gọi máy chủ này.

```
Web / Android  →  app.py (cổng 8000)  →  llama-server (cổng 8080)  →  tệp mô hình .gguf
```

## Chạy trên Windows

1. Cài [Python](https://www.python.org/downloads/) 3.10 trở lên (đánh dấu "Add to PATH") và llama.cpp:

   ```
   winget install llama.cpp
   ```

2. Đã train xong thì chép `nuti-translate-q4_k_m.gguf` tải từ Kaggle vào `server\models\`. Chưa train thì bỏ qua: máy chủ tự tải mô hình gốc Qwen3 4B, khoảng 2,5 GB.
3. Mở `server\start.bat`. Giữ cả hai cửa sổ trong lúc dùng.
4. Mở http://localhost:8000/health. Thấy `{"model":true}` là mô hình đã sẵn sàng.

Trên Linux hoặc macOS, chạy `llama-server` với cùng tham số trong `start.bat`, rồi `pip install -r requirements.txt` và `python app.py`.

## Nối web

Thêm vào `apps/web/.env` rồi chạy lại `npm run web`:

```
VITE_TRANSLATE_URL=http://localhost:8000
```

## Nối ứng dụng Android

Điện thoại không hiểu `localhost` của máy tính, nên dùng địa chỉ IP trong mạng nhà (xem bằng lệnh `ipconfig`, dòng IPv4).

1. Trong Command Prompt, cho máy chủ nhận kết nối từ mạng nhà rồi chạy:

   ```
   set NUTI_HOST=0.0.0.0
   server\start.bat
   ```

   Khi Windows hỏi tường lửa, chỉ cho phép mạng riêng (Private).
2. Thêm vào `apps/mobile/.env`, thay bằng IP của bạn:

   ```
   EXPO_PUBLIC_TRANSLATE_URL=http://192.168.1.10:8000
   ```

3. Chạy `npm install`, rồi `npm run mobile`. Nếu dùng bản dựng riêng thì chạy lại `npm run android`, vì có thêm thư viện chọn và chia sẻ tệp.

Bản phát hành (release) của Android mặc định chặn `http://`, nên khi phát hành cần địa chỉ `https://`.

## Sau khi train

Khi điểm của mẫu có Context đạt, đặt `NUTI_CONTEXT=1` để gửi kèm tối đa 3 câu đứng trước mỗi đoạn. Đừng bật với mô hình gốc: khi thử, nó dịch luôn cả phần Context.

Lời nhắc trong `engine.py` phải trùng từng chữ với mẫu train trong `training/`.

## Chạy trên Modal, không cần bật máy

`modal_app.py` chạy cả mô hình lẫn máy chủ dịch trên [Modal](https://modal.com/pricing). Máy tự bật khi có người dịch và tự tắt sau 2 phút không ai dùng. Modal yêu cầu có thẻ thanh toán; gói Starter tặng 30 USD mỗi tháng, đủ khoảng 48 giờ máy bật trên card T4 (28 giờ nếu Modal hết T4 và chuyển sang A10). Đặt Workspace budget không quá 30 USD ở [Usage & Billing](https://modal.com/settings/usage) trước khi triển khai.

```
cd /d D:\nuti
set PYTHONUTF8=1
python -m venv server\.venv-modal
server\.venv-modal\Scripts\python -m pip install modal
server\.venv-modal\Scripts\modal setup
server\.venv-modal\Scripts\modal volume create nuti-models
server\.venv-modal\Scripts\modal volume put nuti-models server\models\nuti-translate-q4_k_m.gguf /
server\.venv-modal\Scripts\modal deploy server\modal_app.py
```

Lệnh cuối in ra địa chỉ dạng `https://<workspace>--nuti-dich.modal.run`. Đặt địa chỉ này vào `VITE_TRANSLATE_URL` trên Vercel và `EXPO_PUBLIC_TRANSLATE_URL` trong `apps/mobile/.env`.

- Sửa mã trong `server/` thì chạy lại lệnh `modal deploy`. Xem lỗi bằng `modal app logs nuti`, gỡ hẳn bằng `modal app stop nuti`.
- Lần bật đầu tiên trên card T4 mất khoảng 2 phút để biên dịch mã GPU, rồi lưu vào volume. Các lần sau chỉ mất vài giây.
- Tệp đang dịch chỉ nằm trên máy đang chạy, nên giữ `max_containers=1`. Đóng trang giữa chừng quá 2 phút hoặc Modal đổi máy thì phải tải tệp lên lại.

## Đưa lên mạng từ máy này

Mô hình vẫn chạy trên máy tính này, nên máy phải bật và `start.bat` phải đang chạy thì người khác mới dịch được. [Tailscale Funnel](https://tailscale.com/docs/features/tailscale-funnel) cho máy một địa chỉ HTTPS cố định:

1. Cài [Tailscale cho Windows](https://tailscale.com/download/windows) và đăng nhập.
2. Chạy `server\start.bat`, rồi mở một cửa sổ Command Prompt khác:

   ```
   tailscale funnel --bg 8000
   ```

   Lần đầu, lệnh mở trang web để bạn cho phép dùng Funnel. Địa chỉ có dạng `https://ten-may.ten-mang.ts.net`, xem lại bằng `tailscale funnel status`.
3. Trên Vercel, thêm biến `VITE_TRANSLATE_URL` là địa chỉ đó rồi Redeploy.
4. Trong `apps/mobile/.env`, đặt `EXPO_PUBLIC_TRANSLATE_URL` là địa chỉ đó rồi chạy `npm run mobile -- --clear`.

Tắt bằng `tailscale funnel reset`. Không mở cổng 8080 ra ngoài.

Máy chủ dịch chỉ nhận người đã đăng nhập Nuti. Nó hỏi `NUTI_API_URL` xem token còn dùng được không, nên địa chỉ này phải là API mà web và ứng dụng đang dùng. Đừng đặt `off` khi đã đưa lên mạng.

| Biến | Mặc định | Ý nghĩa |
| --- | --- | --- |
| `NUTI_HOST`, `NUTI_PORT` | `127.0.0.1`, `8000` | Địa chỉ máy chủ |
| `NUTI_MODEL_URL` | `http://127.0.0.1:8080` | Địa chỉ llama-server |
| `NUTI_API_URL` | `https://nutilearn.vercel.app` | API dùng để kiểm tra đăng nhập. Dùng `npm run api` thì đặt `http://localhost:4000`; `off` để bỏ kiểm tra (chế độ demo) |
| `NUTI_ORIGINS` | `https://nutilearn.vercel.app` và `http://localhost:5173` | Địa chỉ web được phép gọi, cách nhau bằng dấu phẩy |
| `NUTI_PARALLEL` | `1` | Số đoạn dịch cùng lúc, đặt bằng `-np` của llama-server và tăng `-c` tương ứng |
| `NUTI_CONTEXT` | `0` | `1` để gửi kèm câu đứng trước |
| `NUTI_MAX_MB`, `NUTI_MAX_PAGES` | `20`, `100` | Giới hạn mỗi tệp |

## Giới hạn

- **Word:** giữ bảng, ảnh, danh sách, liên kết và chữ đậm, nghiêng trong câu. Nếu mô hình làm mất dấu định dạng thì cả đoạn dùng một kiểu chữ. Tệp `.doc` cần cài [LibreOffice](https://www.libreoffice.org/) và trả về `.docx`.
- **PDF:** giữ ảnh, bảng kẻ và cột; phông chữ đổi sang Noto, mỗi đoạn chỉ có một kiểu chữ, chữ có thể nhỏ lại để vừa chỗ. Bố cục phức tạp có thể lệch.
- **Chữ trong ảnh:** màn hình Quét chữ của ứng dụng Android đọc được chữ tiếng Anh. Chữ tiếng Việt có dấu chưa đọc đúng. Cần Python từ 3.10 đến 3.12.
- **PDF là bản scan** chưa dịch được.
- Tệp được dịch lần lượt, giữ trong thư mục tạm khoảng một giờ và mất khi tắt máy chủ.

## Kiểm tra

```
pip install pytest python-docx
python -m pytest tests
```
