# Luật của đợt 2026-12-31, lượt 2

Áp dụng toàn bộ 10 luật ở `docs/research/dot-2026-12-31/LUAT.md`, thêm các luật sau.

1. Chỉ ghi vào tệp kết quả được giao trong `docs/research/dot-2026-12-31-lan-2/`. Không sửa `public/`, `src/`, `scripts/`, `docs/backlog/`; không commit; không chạy `build_*`.
2. Nguồn duy nhất của một mục di tích (chủ dự án quyết 2026-12-31): chấp nhận báo chí, cổng nhà nước, tạp chí Phật giáo của Giáo hội hoặc của một cơ quan báo chí, trang của bảo tàng, cổng du lịch của tỉnh hoặc địa phương. Vẫn bác: Wikipedia, blog, mạng xã hội, trang bán tour, mọi tên miền trong `BAC` của `scripts/validate_nguon_cam.mjs`.
3. Mỗi dữ kiện kèm URL của trang đã mở và câu chép nguyên văn dưới 25 từ ở `bang_chung`. Dữ kiện không có trong trang đã mở thì bỏ, kể cả khi biết là đúng.
4. Ghi tệp kết quả sau mỗi 5 mục. Chạy lại thì đọc tệp kết quả và làm tiếp mục chưa có.
5. Trước khi báo cáo, mở lại trang nguồn của 20% số mục (ít nhất 5) và so từng câu; ghi số câu sai tìm được vào báo cáo.
6. Trang lỗi chứng chỉ, 403, 5xx hoặc quá giờ: thử lại một lần, rồi tìm trang khác. Không vượt trang kiểm tra người máy, không đăng nhập.
7. Tệp tạm đặt trong thư mục tạm của hệ thống, không đặt trong kho mã.
