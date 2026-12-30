# Bật trợ lý thông minh (Gemini)

Trợ lý Nuti trả lời bằng model `gemini-helium` của Google. Chưa có khóa thì trợ lý vẫn chạy, nhưng chỉ trả lời theo mẫu có sẵn.

Khóa chỉ dán vào Vercel hoặc `apps\api\.env`. **Đừng dán vào chat, mã nguồn, hay `.env` của `apps/web` và `apps/mobile`.**

## Bước 1. Tạo khóa

1. Mở https://aistudio.google.com/apikey và đăng nhập Google.
2. Bấm **Create API key**, rồi sao chép khóa.

## Bước 2. Dán khóa vào Vercel

1. Mở https://vercel.com, vào dự án Nuti > **Settings** > **Environment Variables**.
2. Thêm biến tên `GEMINI_API_KEY`, giá trị là khóa vừa sao chép, chọn môi trường **Production**. Bật **Sensitive** nếu có.
3. Vào **Deployments**, bấm dấu ba chấm ở bản mới nhất > **Redeploy**. Biến mới chỉ có tác dụng sau khi deploy lại.

## Bước 3. Kiểm tra

Mở https://nutilearn.vercel.app/api/health. Thấy `"assistant":true` là máy chủ đã nhận khóa. Đăng nhập rồi hỏi thử trợ lý: "Khi nào dùng since, khi nào dùng for?".

Chạy API trên máy thì dán khóa vào dòng `GEMINI_API_KEY=` trong `apps\api\.env`.

## Cần biết

- Gói miễn phí của Google có giới hạn số lượt hỏi, và Google có thể dùng nội dung hỏi để cải thiện sản phẩm. Trợ lý và trang Quyền riêng tư đã ghi rõ điều này.
- Mỗi người hỏi tối đa 100 câu mỗi ngày (`DAILY_LIMIT` trong `apps/api/src/assistant.js`).
- Nuti không gửi tên hay email của người học, và yêu cầu Google không lưu cuộc trò chuyện (`store: false`).
- Đổi model: đặt biến `GEMINI_MODEL`. Danh sách model: https://ai.google.dev/gemini-api/docs/models
- Trợ lý báo gặp sự cố: xem **Logs** trên Vercel, tìm dòng `[Nuti Assistant]`.
- App Android cần bản phát hành mới mới có trợ lý thông minh. Web và bản .exe có ngay sau khi deploy.
