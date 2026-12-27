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

## Đưa lên mạng

Trước khi mở cho người khác dùng, đặt `SUPABASE_URL` và `SUPABASE_PUBLISHABLE_KEY` để chỉ người đã đăng nhập mới dịch được, và đặt sau một địa chỉ HTTPS. Không có hai biến này thì ai vào được địa chỉ đều dùng được. Không mở cổng 8080 ra ngoài.

| Biến | Mặc định | Ý nghĩa |
| --- | --- | --- |
| `NUTI_HOST`, `NUTI_PORT` | `127.0.0.1`, `8000` | Địa chỉ máy chủ |
| `NUTI_MODEL_URL` | `http://127.0.0.1:8080` | Địa chỉ llama-server |
| `NUTI_ORIGINS` | `http://localhost:5173` | Địa chỉ web được phép gọi, cách nhau bằng dấu phẩy |
| `NUTI_PARALLEL` | `1` | Số đoạn dịch cùng lúc, đặt bằng `-np` của llama-server và tăng `-c` tương ứng |
| `NUTI_CONTEXT` | `0` | `1` để gửi kèm câu đứng trước |
| `NUTI_MAX_MB`, `NUTI_MAX_PAGES` | `20`, `100` | Giới hạn mỗi tệp |

## Giới hạn

- **Word:** giữ bảng, ảnh, danh sách, liên kết và chữ đậm, nghiêng trong câu. Nếu mô hình làm mất dấu định dạng thì cả đoạn dùng một kiểu chữ. Tệp `.doc` cần cài [LibreOffice](https://www.libreoffice.org/) và trả về `.docx`.
- **PDF:** giữ ảnh, bảng kẻ và cột; phông chữ đổi sang Noto, mỗi đoạn chỉ có một kiểu chữ, chữ có thể nhỏ lại để vừa chỗ. Bố cục phức tạp có thể lệch.
- **Bản scan và chữ trong ảnh** chưa dịch được.
- Tệp được dịch lần lượt, giữ trong thư mục tạm khoảng một giờ và mất khi tắt máy chủ.

## Kiểm tra

```
pip install pytest python-docx
python -m pytest tests
```
