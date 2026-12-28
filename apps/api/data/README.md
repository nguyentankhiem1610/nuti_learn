# Từ điển Anh – Việt

`en-vi.jsonl.gz`: mỗi dòng là một mục từ dạng JSON, nén gzip. Nạp vào MongoDB bằng `npm run dictionary`.

- **Nguồn:** [Wiktionary tiếng Việt](https://vi.wiktionary.org) (nghĩa, từ loại, phiên âm) và bảng dịch tiếng Việt của [Wiktionary tiếng Anh](https://en.wiktionary.org) (chọn nghĩa thông dụng nhất cho từ nhiều nghĩa). Phần tiếng Việt lấy từ bản trích của [kaikki.org](https://kaikki.org/viwiktionary/rawdata.html) ngày 19/12/2026.
- **Giấy phép:** [Creative Commons Ghi công – Chia sẻ tương tự 4.0 (CC BY-SA 4.0)](https://creativecommons.org/licenses/by-sa/4.0/deed.vi). Được dùng cho mục đích thương mại. Phải ghi nguồn, và nếu phát hành lại tệp từ điển này (kể cả bản đã sửa) thì phải giữ cùng giấy phép. Giấy phép này chỉ áp dụng cho tệp từ điển, không áp dụng cho mã của Nuti.
- **Đã thay đổi:** bỏ ví dụ, từ nguyên và âm thanh; gọn lại cách viết; giữ tối đa 5 từ loại và 6 nghĩa mỗi từ loại; dạng biến đổi như "went" lấy nghĩa của từ gốc.

Trong ứng dụng, dòng ghi nguồn hiện dưới mỗi mục từ. Đừng bỏ dòng đó.

## Việt – Anh

`vi-en.jsonl.gz` cùng dạng, từ thông dụng xếp trước. Tệp này không nạp vào MongoDB, chỉ đóng gói cho máy người dùng bằng `npm run dictionary:offline`.

- **Nguồn:** mục từ tiếng Việt và bảng dịch tiếng Việt của [Wiktionary tiếng Anh](https://en.wiktionary.org), cùng bảng dịch tiếng Anh của [Wiktionary tiếng Việt](https://vi.wiktionary.org), lấy ngày 28/12/2026. Cùng giấy phép CC BY-SA 4.0 như trên.
- **Đã thay đổi:** gộp các nguồn, chọn một nghĩa chính theo mức trùng khớp và độ thông dụng, chỉnh tay khoảng 60 từ rất hay gặp. Từ không đủ chắc chắn thì không có nghĩa chính, để máy chủ dịch làm.

`en-popular.txt`: các từ tiếng Anh xếp theo độ thông dụng (số ngôn ngữ có bản dịch trong Wiktionary tiếng Anh), dùng để xếp gợi ý khi tìm.
