# Luật chung cho mọi lượt tra của đợt 2026-12-31

1. Đọc `CLAUDE.md` (bất biến nội dung) trước. Chỉ ghi vào tệp kết quả được giao trong `docs/research/dot-2026-12-31/`. KHÔNG sửa `public/`, `src/`, `scripts/`, không chạy build, không commit.
2. Tìm bằng TinyFish `search` và `fetch_content`. Hết hạn mức ngày (đặt lại 00:00 UTC) thì viết tệp `.mjs` trong thư mục tạm, dùng `fetch` của Node với User-Agent trình duyệt chung, giải mã thực thể HTML; sau đó mới tới WebSearch và WebFetch. Không gửi email, tên người dùng hay tên dự án ra ngoài.
3. Tóm tắt của máy tìm kiếm là văn sinh tự động: chỉ ghi điều đã đọc trong trang đã MỞ. Mỗi dữ kiện kèm URL và một câu chép nguyên văn dưới 25 từ ở trường `bang_chung`.
4. Wikipedia, blog và mạng xã hội không làm nguồn dữ kiện. Wikimedia Commons chỉ dùng cho ảnh. Kiểm danh sách nguồn bị bác ở `scripts/validate_nguon_cam.mjs`.
5. Không đoán ngày, số quyết định, toạ độ, số liệu. Thiếu thì để `null` và ghi lý do. Hai nguồn khác nhau thì nêu cả hai.
6. Toạ độ: vị trí đúng của đối tượng (OSM khớp đúng tên) hoặc tâm xã, phường kèm `do_tin_cay_toa_do: "thap"` và ghi rõ là tâm xã (`docs/research/tam-xa-2025.json`). Tâm huyện, tâm tỉnh không được dùng.
7. Kiểm trùng trước bằng `public/data/_index/entries-index.json` (tên và toạ độ). Trước khi viết về người hoặc sự kiện, xem `docs/section9-sensitive.json`.
8. Văn tiếng Việt trang trọng, câu ngắn, có dấu đầy đủ; người được tôn vinh gọi bằng danh hiệu hoặc họ tên.
9. Ghi kết quả dần theo từng mục để lượt chạy lại tiếp tục được. Báo cáo cuối dưới 250 từ: số mục xong, số mục thiếu kèm lý do, điều cần chủ dự án quyết.
10. Lệnh hoặc tập lệnh nào cũng xong trong khoảng một phút; không chạy Chrome, không chạy quá hai tiến trình cùng lúc.
