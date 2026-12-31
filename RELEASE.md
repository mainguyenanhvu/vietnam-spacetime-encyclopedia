# RELEASE — việc đã hoàn thành

Nhật ký những gì ĐÃ XONG, có bằng chứng. Việc còn lại nằm ở [`PLAN.md`](PLAN.md) — file kế hoạch duy nhất của dự án.

Quy tắc: một hạng mục chỉ được chuyển từ `PLAN.md` sang đây khi có **bằng chứng kiểm chứng được** — số commit, cổng validator xanh, hoặc kết quả đo. "Trông có vẻ xong" không đủ.

Tổng hợp từ 17 file kế hoạch rời rạc của các phiên 2026-07-17 → 2026-07-26, gộp ngày **2026-08-03**.

---

## 2026-12-31 (đợt 2) — Tô vùng các triều đại · tờ bản đồ địa hình · 155 di tích · đối chiếu nguồn

✅ **Đã đăng trên trang công khai 2026-12-31**; lượt `deploy.yml` 52937226706 đạt. Đã xem trang công khai 1536×730, nhà Trần, không WebGL: đủ nhãn Hoàng Sa và Trường Sa.

**Chủ dự án yêu cầu 2026-12-31:** làm hết việc trong `PLAN.md`, tự làm lại những phần vướng bản quyền, gộp và xoá nhánh cũ, đăng lên trang công khai.

| Việc | Trước | Sau |
|---|---|---|
| Đơn vị hành chính xưa | 54 đơn vị | 162 đơn vị, 156 được tô vùng; chọn riêng Lý, Trần, Hồ, Lê sơ, Mạc, Lê trung hưng, 1802–1831, 1838, 1876–1886 |
| Hoàng Sa, Trường Sa ở các thời kỳ trước 1887 | — | hai quần đảo vẽ ở mọi thời kỳ trên cả hai bản đồ, nhãn được xếp chỗ trước mọi nhãn khác |
| Bản đồ không WebGL | không có «Đối chiếu», Nam tiến | có cả hai |
| Tờ bản đồ địa hình | chờ giấy phép CartoMundi | danh mục riêng 802 tờ từ siêu dữ liệu Sudoc và BnF (Licence Ouverte) |
| Bản đồ cổ | 5 ảnh nhúng từ Gallica | ảnh phạm vi công cộng; 5 mục không có ảnh dùng sơ đồ chữ tự vẽ |
| Kho ảnh bản đồ xưa | 125 tờ | 131 tờ; 19 tờ giữ lại theo quyết định của chủ dự án |
| Di tích cấp quốc gia và cấp tỉnh | 917 mục | 1.072 mục |

- **Đối chiếu nguồn:** 92 di tích cập nhật cấp, năm hoặc số quyết định xếp hạng; 46 nhân vật đối chiếu lại, 17 mục sửa lời; 5 trận có dòng nêu nguồn ghi khác nhau; 4 nhân vật nguồn yếu được thêm nguồn.
- **Toạ độ:** 12 trận dời về tâm xã có trận theo nguồn, nền địa hình phim dựng lại; Chư Tan Kra đặt ở Điểm cao 995; 76 trong 186 điểm thành phần của di tích quốc gia đặc biệt có toạ độ.
- **Cổng kiểm:** thêm `validate_to_dia_hinh.mjs`; `verify:tuongphan` đo thêm 5 trạng thái. `validate_don_vi_xua.mjs` chấp nhận lỵ sở chưa rõ toạ độ khi đơn vị đã có vùng tô và mức tin cậy khác «cao».
- **Sửa sau khi đăng:** trên bản đồ không WebGL, dòng chú thích che nhãn «Quần đảo Trường Sa» ở 9 triều đại và mốc năm (`a91992c`, khoảng 15 phút trên trang công khai). Dòng này nay nằm ở góc trên bên phải; `verify:bienhinh` đo khung của hai nhãn ở 20 trang và đỏ khi chạy với CSS cũ.
- **Nhánh git:** xoá 4 nhánh cũ, không nhánh nào có commit ngoài `main`.
- **Kiểm chứng:** `npm run validate` 34/34 · `npm run build` rc=0 · smoke 17 đạt, 0 hỏng (sau lần sửa CSS cuối, hai lượt chạy trọn bị treo khi máy còn khoảng 2,4 GB bộ nhớ trống; 9 kịch bản đầu đạt ở lượt đó, 8 kịch bản còn lại đạt khi chạy riêng theo nhóm) · `verify:chuquyen` 13/13 thời kỳ và 36 lớp phủ · `verify:bienhinh` đạt · `verify:tuongphan` ba chế độ, 0 trượt · `verify:nhanphim` 17 trận có dữ liệu thay đổi, cả bản đầy đủ, bản một phút và sa đồ, không có chữ đè nhau.

---

## 2026-12-31 — «Vì sao?» · loạt phim · biến đổi ranh giới · trang phục 54 dân tộc · 316 di tích

✅ **Đã đăng trên trang công khai 2026-12-31**: `main` = `ba02f34`; lượt `deploy.yml` 52871289195 đạt. Chrome thật 1536×730: màn Trang phục, màn Bản đồ có Hoàng Sa và Trường Sa.

**Chủ dự án yêu cầu 2026-12-31:** đăng hồ sơ Nguyễn Thị Năm; chuyển hình ranh giới dần dần; làm phần chưa làm được; hỏi về tên trường nguồn, khoá GeoJSON và câu 2–8; tìm hiểu các kênh lịch sử trên Facebook, TikTok, YouTube để cải thiện trang.

| Việc | Trước | Sau |
|---|---|---|
| Ranh giới giữa các thời kỳ | đổi tức thời | biến đổi dần trên cả hai bản đồ, kèm dòng ghi rõ khung trung gian là minh hoạ |
| «Vì sao?» (`#vi-sao`) | chưa có | 12 câu hỏi, 75 bước có bản đồ, nguồn và câu kiểm tra |
| Sử liệu ghi khác nhau (`#vi-sao/nguon-khac`) | nằm rải trong từng mục | một trang gồm 57 mục |
| Phim sa bàn | 290 phim rời | 291 phim, 16 loạt, có bản một phút (`npm run phim -- <id> --ngan`) |
| Trang phục 54 dân tộc (`#trang-phuc`) | chưa có | 54 dân tộc, chủ dự án duyệt cả 54 trước khi đăng |
| Chợ truyền thống | chưa có lớp | 28 chợ |
| Di tích | 602 mục ở hai lớp quốc gia và cấp tỉnh | 918 mục; 316 mục mới đặt ở tâm xã, có nhãn «Vị trí gần đúng» |
| Kho ảnh bản đồ xưa | 77 tờ | 125 tờ, đọc thêm 73 tờ trên bản rộng tới 3840 px |
| Tên trường nguồn, khoá GeoJSON | nhiều tên, khoá có dấu cách | `nguon` / `sources`, khoá không dấu; cổng `validate_ten_truong.mjs` |

- **Mục Nguyễn Thị Năm** vào kho sau khi chủ dự án duyệt.
- **Trang đầu** có khối «Ngày này» và hiện vật trong ngày, sinh bởi `build_ngay_nay.mjs`.
- **Quyết định của chủ dự án** cho câu 2–8: bảng §11 của `PLAN.md`.
- **Sửa màu chữ:** thẻ trận chưa có sa đồ đạt 4,5:1 sau khi bỏ độ mờ.
- **Kiểm chứng:** `npm run validate` 33/33 · `npm run build` rc=0 · smoke 17 đạt, 0 hỏng, thêm 5 kịch bản màn lớn đạt · `verify:chuquyen` đạt · `verify:bienhinh` 6/6 · `verify:khunghinh` 18 lượt đạt · `verify:tuongphan` ba chế độ, 0 trượt sau khi sửa · `verify:nhanphim` 291 phim: bản đầy đủ 115.218 khung hình, bản một phút 68.598 khung hình, không có chữ đè nhau.
- **Soát nguồn di tích sau khi đăng:** rút 4 mục chỉ có nguồn không chính thống; bỏ trích dẫn `thithu.com` và `truyenthongg8.vn`; 22 mục không có nguồn cho cấp xếp hạng nay ghi «Chưa xác minh cấp xếp hạng».
- **Tải trang:** lượt smoke đầu phát hiện phép biến đổi ranh giới tải tệp 63 tỉnh (1,16 MB) ngay khi mở trang; nay tệp chỉ tải khi người dùng chạm tới thanh thời gian.

---

## 2026-12-30 — Phố xưa · phim và sa đồ dựng theo sử liệu · ôn tập theo đường quên

✅ **Đã đăng trên trang công khai 2026-12-30**: `main` = `1f91b09`; lượt `deploy.yml` 52782838868 đạt. Chrome thật 1536×730: Phố xưa Hà Nội 1936, phim Tiểu đoàn 77 và Bạch Đằng 1288, màn Bản đồ có Hoàng Sa và Trường Sa.

**Chủ dự án yêu cầu 2026-12-30:** làm nốt việc trong `PLAN.md`; dựng hình và mô hình trong phim, sa đồ theo sử liệu, chú thích không chồng nhau; đọc bài của Saigoneer về Vietnam Map Archive và lấy phần phù hợp.

| Việc | Trước | Sau |
|---|---|---|
| Phố xưa (`#pho-xua`) | chưa có | 16 tờ bản đồ Sài Gòn và Hà Nội (1799–1947) đặt lên đường phố ngày nay, 38 địa điểm có tiểu sử theo năm; tìm được từ ô tìm chung |
| Hình trong phim | hình lính và khối chung | trang phục, khí tài, công trình theo thời kỳ; danh sách nguồn ở `public/data/phim/hinh.json` |
| Chữ trên phim và sa đồ | có cặp chữ đè nhau | cổng `npm run verify:nhanphim` đỏ khi có chữ đè nhau, chữ mất hoặc nhãn nhảy chỗ |
| Trích sử liệu | 235 trận, 425 đoạn | 290 trận, 523 đoạn |
| Nguồn vênh | 11 trận ghi theo một nguồn | đã đối chiếu 11 trận, trận Chày Vôi và 3 trận sửa thêm (Vĩnh Linh, Tuyên Quang, Tiểu đoàn 59); 10 hồ sơ có dòng «Nguồn ghi khác nhau» |
| Ôn tập | SM-2 | FSRS-6 (`ts-fsrs` 5.4.2), tiến độ cũ được chuyển sang |
| Tâm trận trên bản đồ | 14 trận đặt lệch | dời theo điểm neo tra được, ghi mức tin cậy |

- **Sửa dữ liệu đáng chú ý:** trận Bông Lau 3/9/1949 mang kết quả của trận 30/10/1947; Tiểu đoàn 77 bắn rơi chiếc B-52 thứ hai rơi tại chỗ, lúc 4 giờ 39 phút ngày 19/12/1972; nghĩa quân Mỹ Lương không chiếm được Kim Bảng; ngày khởi nghĩa Chày Vôi đổi từ 8/9/1866 sang đêm 16 rạng sáng 17/9/1866 vì hồ sơ cũ ghép ngày âm với tháng dương.
- **Tốc độ phim:** một khung địa hình từ khoảng 280 ms còn 35–45 ms. Vòng lặp cột nằm trong hàm gọi mỗi khung một lần không lên được bậc tối ưu cao nhất của V8; tách thành hàm riêng (`veCot`) thì lên được.
- **Phép kiểm sửa cách đo:** smoke S2 chờ mô hình dựng xong thay cho mức chờ 420 ms và chặn sự kiện gỡ mô hình trên máy chậm; ngưỡng 20 mô hình trong 20 lượt giữ nguyên. `verify:tuongphan` không lấy bản đồ nằm sau màn làm nền của chữ.
- **Tên thời kỳ dưới thanh trượt:** tên nào chạm tên khác thì ẩn; thời kỳ đang xem luôn hiện.
- **Kiểm chứng:** `npm run validate` 29/29 · `npm run build` rc=0 · smoke 16 đạt, 0 hỏng · `verify:chuquyen` đạt · `verify:khunghinh` 18 lượt đạt · `verify:tuongphan` ba chế độ, 0 trượt · `verify:nhanphim`: lượt đầy đủ 290 phim, 112.407 khung hình, sau đó chạy lại 70 phim có dữ liệu thay đổi, 24.219 khung hình, đều không có chữ đè nhau.

---

## 2026-12-29 — Mục Cải cách ruộng đất ở miền Bắc (1953–1956)

- **Chủ dự án duyệt đăng với điều kiện kiểm tra kỹ về pháp luật.** Mục `su-kien-cai-cach-ruong-dat-1953-1956` nằm trong `timeline/moc-lich-su.json`, tầng T4.
- **Đối chiếu pháp luật:** khoản 1 Điều 7 Luật An ninh mạng số 116/2025/QH15 và khoản 4 Điều 8 Luật Báo chí số 126/2025/QH15 (cấm xuyên tạc lịch sử, phủ nhận thành tựu cách mạng). Đây là phép đối chiếu nội dung, không thay cho ý kiến luật sư.
- **Đối chiếu nguồn:** từng câu so với Nghị quyết Trung ương 10 và 14, Cổng TTĐT Chính phủ, Lịch sử Quốc hội Việt Nam. Lượt kiểm độc lập xác nhận 14 trong 15 khẳng định; câu còn lại đã viết lại theo Nghị quyết Trung ương 10. Bản cuối nêu cả kết luận về thắng lợi, sai lầm và công tác sửa sai, mỗi kết luận gắn với cơ quan phát biểu.
- **Giao diện:** khung giới thiệu mốc trên bản đồ có chiều cao tối đa và thanh cuộn, vì mục này dài hơn các mốc khác.
- **Kiểm chứng:** `npm run validate` 28/28 · `npm run build` rc=0 · smoke 15 đạt, 0 không đạt · ảnh chụp mục ở «Dòng thời gian» và trên bản đồ, có Hoàng Sa và Trường Sa.

---

## 2026-12-28 (đợt 2) — Phim sa bàn trên địa hình thật · truyện tranh có cử động · khung mới cho màn Bản đồ

✅ **Đã đăng trên trang công khai 2026-12-29**: `main` = `1ebaa25`; lượt `deploy.yml` 52343798429 đạt. Chrome thật 1536×730 trên trang công khai: màn Bản đồ có Hoàng Sa, Trường Sa và bảng «Toàn cảnh thời kỳ»; kho phim 290 thẻ có ảnh địa hình; truyện Tấm Cám mở được.

**Chủ dự án yêu cầu 2026-12-28:** phim sa bàn đẹp hơn, sát vùng đất thật, có sử liệu và nguồn; nhân vật truyện tranh cử động nhiều hơn; giao diện bản đồ hiện đại hơn, dùng OpenUI.

| Việc | Trước | Sau |
|---|---|---|
| Nền phim | vẽ theo sa đồ | 290/290 trận có độ cao, sông, biển, rừng thật (Terrain Tiles, OpenStreetMap); 126 trận có điểm neo theo địa danh; phim có thước tỉ lệ và hướng bắc |
| Vị trí quân | không nói rõ mức chính xác | phim ghi số vị trí đặt theo toạ độ; phần tử ở xa mang nhãn «ngoài khung» kèm hướng |
| Nguồn trong phim | nút mở sa đồ | dòng nguồn ở từng cảnh, thẻ sử liệu nguyên văn, danh sách nguồn bấm được cạnh phim |
| Trích sử liệu | 163 trận, 334 đoạn | 235 trận, 425 đoạn |
| Truyện tranh | nhân vật đứng yên | 9 hành động theo lời kể: đi, chạy, nói, lạy, khóc, vui, làm, đánh, ngủ |
| Màn Bản đồ | thanh trượt trần | nút chạy qua thời kỳ, tên 13 thời kỳ, bảng «Toàn cảnh thời kỳ» dựng bằng OpenUI Lang, nền địa hình nổi và sáu màu tỉnh khi không có WebGL |

- **Trích sử liệu:** ba lượt tra đưa về 162 đoạn; 71 đoạn bị loại vì là lời văn của bài báo, vì trùng ý hoặc vì trang nguồn chỉ mở được bằng tay.
- **Dữ liệu:** mười cô gái Đồng Lộc ghim ở nơi hy sinh; ba người đổi `loai` thành Anh hùng LLVTND; 5 người có thêm ngày mất theo nguồn.
- **Lỗi tìm ra khi kiểm và đã sửa:** ô tìm kiếm trên thanh sáng mất dấu tiêu điểm; bảng thời kỳ làm lượt mở bản đồ tải 1,91 MB, vượt ngưỡng 1,40 MB của S7, nay đọc tệp soạn sẵn 105 KB; người ngủ trong truyện nằm đè lên người đứng cạnh.
- **Cổng mới:** `validate_dia_hinh_tran.mjs` (đỏ khi thiếu một ảnh và khi một điểm neo ra ngoài khung), `validate_thoi_ky.mjs` (đỏ khi chưa có tệp soạn sẵn).
- **Kiểm chứng:** `npm run validate` 28/28 · `npm run build` rc=0 · smoke lượt đầy đủ 14 đạt, 1 hỏng (S13: phép đo đọc nhầm bảng thời kỳ nằm sau màn), sửa phép đo rồi chạy lại nhóm S11–S13: 3 đạt, 0 hỏng · `verify:chuquyen` 13/13 thời kỳ · `verify:khunghinh` 18/18 · `verify:tuongphan` ba chế độ, 35 trạng thái mỗi chế độ, 0 trượt · phim Điện Biên Phủ chạy 45 khung hình mỗi giây khi trình duyệt không có GPU · chương trình OpenUI của 13 thời kỳ qua trình kiểm cú pháp, 0 lỗi

---

## 2026-12-28 — Phim sa bàn · Hỏi sử liệu · Thi thử · Bảo tàng 3D · bản đồ xưa so với nay

✅ **Đã đăng trên trang công khai 2026-12-28**: `main` = `5a464f6`; lượt `deploy.yml` 52294276493 đạt ở `build` và `deploy`. Chrome thật 1536×730 trên trang công khai: kho phim 290 thẻ, phim Ngọc Hồi – Đống Đa chạy, `#hoi`, `#thi`, `#bao-tang`, `#bac-ho` và trang tờ bản đồ 1838 mở được.

**Chủ dự án yêu cầu 2026-12-28:** phim sa đồ chiến dịch theo kiểu đoạn phim Facebook 1640003464115551; đủ tính năng của hoclichsu.com và maparchive.vn; dùng OpenUI; làm hết việc trong `PLAN.md`.

| Việc | Trước | Sau |
|---|---|---|
| Phim trận đánh | sa đồ phẳng bấm từng bước | 290 trận có phim địa hình nổi, phụ đề, tiếng trống, lời đọc bằng giọng Việt của máy, khung dọc, tải video; `npm run phim -- <id>` xuất MP4 |
| Hỏi bằng câu | ô tìm theo tên | `#hoi`: hiểu năm, thế kỷ, năm trước Công nguyên, triều đại, loại mục; trả lời bằng con số, trục năm và thẻ mở được; giao diện viết bằng OpenUI Lang |
| Thi | bài học ngắn | `#thi`: đề theo thời kỳ, đồng hồ đếm ngược, chấm điểm, giải thích từng câu |
| Mô hình 3D | danh sách thẻ | `#bao-tang`: sáu phòng đi bộ được, không cần WebGL |
| Chủ tịch Hồ Chí Minh | một hồ sơ | `#bac-ho`: 17 mốc có nguồn, nêu chỗ hai nguồn ghi ngày 3/6 và 5/6/1911 |
| Bản đồ xưa | kho ảnh | trang từng tờ, thu phóng, liên kết tới vùng đang xem, hai tờ cạnh nhau, «Kéo màn», «Kính lúp», thanh trượt xưa và nay |
| Dòng thời gian | một cột | thêm cách xem ba cột và nút đọc to |
| Panel | một cỡ | Vừa, Rộng, Toàn màn hình |
| Tình trạng dữ liệu | chỉ có trong tài liệu | `#du-lieu` |

- **Dữ liệu:** 14 Mẹ Việt Nam Anh hùng và 30 Anh hùng lực lượng vũ trang mới, đều `draft`; 57 mục đối chiếu danh hiệu; 341 bản ghi trong 33 tệp soát lại nguồn; sửa toạ độ `hung-linh-1885` và Võ Thị Tần; gỡ hai nhận định về niên hiệu chỉ có nguồn Wikipedia.
- **Màn hình 390px và máy không có WebGL:** nút đóng đi theo khi cuộn; thông báo bản đồ giản lược không che nhãn quần đảo; 10 thời kỳ chưa có ranh giới hiện tên nước.
- **Biểu tượng:** hàng popup, ô cảnh báo và hồ sơ tỉnh dùng bộ nét vẽ thay emoji.
- **Cổng mới:** `validate_ghi_chu.mjs` (đỏ với 6 lỗi trên bản `nien-hieu.json` cũ), `validate_tinh_trang.mjs`, kịch bản smoke S13, 8 trạng thái của `verify:tuongphan`.
- **Soát độc lập: CONCERNS**, 11 phát hiện, không có lỗi chặn; 10 phát hiện đã sửa: câu hỏi «Nha Trang» bị hiểu thành nhà Trần, năm trước Công nguyên bị hiểu thành năm sau, địa chỉ kẹt ở `#sa-do/…`, cuộn trên phim làm phim dừng, phim không ghi «Bản nháp», ba cột ghi «Kho chưa có mốc» khi đang lọc. Phát hiện thứ 11 là hai tệp nháp trong `docs/`, không đưa vào bản ghi.
- **Kiểm chứng:** `npm run validate` 26/26 · `npm run build` rc=0 · `npm run smoke` rc=0, 15 đạt, 0 hỏng, 1 kịch bản chỉ ghi số đo · `verify:chuquyen` rc=0 · `verify:khunghinh` 18/18 · `verify:tuongphan` ba chế độ: lượt đầy đủ trượt 6 nhóm ở ba màn (hỏi sử liệu, bảo tàng, dòng thời gian), đã sửa và đo lại riêng ba màn đó, 0 trượt · mở bản dựng bằng Chrome thật 1536×730

---

## 2026-12-25 (đợt 3) — Màn «Mô hình 3D»: 57 mô hình, xoay được khi trình duyệt không có WebGL

✅ **Đã lên trang công khai 2026-12-26**: `main` = `1d403ac`; lượt `deploy.yml` 51878436633 đạt ở `build` và `deploy`. Chrome thật 1536×730, WebGL tắt, trên trang công khai: 57 thẻ, Khuê Văn Các xoay được; mở lại kho thì 15 thẻ đầu vẽ xong sau khoảng 3,4 giây.

| Việc | Trước | Sau |
|---|---|---|
| Lối vào mô hình | nút trong hồ sơ tỉnh và hành trình | mục «Mô hình 3D» trên ray, thẻ ở trang mở đầu, ô tìm kiếm, cuối truyện, hồ sơ nhân vật |
| Mô hình mới | 0 | 29: 13 công trình, 4 bảo vật, 7 vũ khí và phương tiện, 5 truyện dân gian |
| Mô hình cũ | 31, voi, ngựa, trâu, vải, thanh long, trống đồng, hoa sen dựng thô | bảy hình này dựng lại; trống đồng có hình mặt trời 14 tia như trống Ngọc Lũ |
| Trình duyệt không có WebGL | không xem được mô hình | vẽ bằng CPU (`src/ve-mem-3d.ts`), cùng góc nhìn và thao tác |

- **Dữ liệu:** `scripts/mo-hinh-chot.mjs` nối mỗi mô hình với một mục trong kho; `build_mo_hinh.mjs` sinh `_index/mo-hinh.json` kèm lời giới thiệu và nguồn. Mỗi trang ghi rõ hình khối đã đơn giản hoá, và nhân vật là hình minh hoạ, không phải chân dung.
- **Ba mô hình không có mục nguồn trong kho** (con voi, quả vải, quả thanh long) chỉ hiện ở hồ sơ tỉnh.
- **Cổng mới:** `validate_mo_hinh.mjs` (đỏ khi chỉ mục lệch, khi thiếu bộ dựng, khi một bộ dựng không có trong danh mục), kịch bản smoke S12, 2 trạng thái của `verify:tuongphan`, 1 màn của `verify:khunghinh`.
- **S12 bắt một lỗi trước khi giao:** hồ sơ Ngô Quyền mở bãi cọc Bạch Đằng thay cho mô hình nhân vật. Hồ sơ nay liệt kê mọi mô hình liên quan kèm tên.
- **Kiểm chứng:** `npm run validate` 24/24 · `npm run build` rc=0 · `npm run smoke` rc=0, 14 đạt, 0 trượt, 1 kịch bản chỉ ghi số đo; S12 vẽ được 57/57 mô hình khi không có WebGL · `verify:chuquyen` rc=0 · `verify:khunghinh` 18/18 (màn mô hình 179 khung hình trong 3 giây, không GPU) · `verify:tuongphan` rc=0, 81 lượt đo ở 3 chế độ, 0 trượt · Chrome thật 1536×730, WebGL tắt: trống đồng Ngọc Lũ hiện và xoay theo chuột.

---

## 2026-12-25 (đợt 2) — Ray điều hướng · danh bạ nhân vật · Học sử · Truyện tranh · 292 người và 60 truyện mới

✅ **Đã lên trang công khai 2026-12-25** (`main` = `b925dda`).

**Chủ dự án chỉ ra 2026-12-25:** trang kém hấp dẫn so với hoclichsu.com và maparchive.vn; thiếu Mai An Tiêm, nhân vật thời Bắc thuộc, anh hùng lực lượng vũ trang, Mẹ Việt Nam Anh hùng; phần kiến thức nên học giao diện Duolingo.

**Nguyên nhân.** Hơn 2.000 mục về người chỉ mở được bằng cách bật từng lớp trên bản đồ; Mai An Tiêm đã có trong kho mà không có màn nào dẫn tới. Lược đồ lớp phủ đòi toạ độ nên người và truyện không rõ địa điểm không vào kho được. «Ôn tập» là một ô nhỏ với 89 thẻ về sáp nhập tỉnh.

| Việc | Trước | Sau |
|---|---|---|
| Lối vào tính năng | menu «Khám phá» | ray 9 mục luôn hiện tên, thẻ lối vào ở trang mở đầu |
| Nhân vật | bật lớp trên bản đồ rồi tìm chấm | danh bạ 2.365 người, lọc theo 14 nhóm thời kỳ và 17 vai trò, tìm không dấu, hồ sơ có nguồn, trận liên quan, người cùng thời |
| Học | 89 thẻ về sáp nhập tỉnh | 14 chương, 42 bài, 336 thẻ, 6 kiểu câu, tim, điểm, chuỗi ngày, ôn giãn cách |
| Truyện dân gian | chấm trên bản đồ | màn «Truyện tranh», thêm 60 truyện có nguồn, tranh dựng từ lời kể |
| Người mới | 0 | 292: 22 người thời Bắc thuộc, 72 vua, quan, tướng, nhà sư và học giả thời khác, 106 anh hùng lực lượng vũ trang, 92 Mẹ Việt Nam Anh hùng |
| Phông chữ thân bài | phông hệ thống | Be Vietnam Pro, tự lưu |

- **Soát độc lập: BLOCKERS**, đã sửa: vai trò suy bằng mẫu chữ gán sai (Chủ tịch Hồ Chí Minh vào nhóm «Anh hùng, liệt sĩ»); 65 hồ sơ không hiện nguồn; nhãn «Quần đảo Trường Sa» bị cắt ở mép bản đồ nhỏ; đặc công Trần Quang Khải sinh 1952 được gắn trận năm 1285; khoảng 65 người có hai thẻ; hai người chung một id. Vai trò, giới tính, thời kỳ và người trùng nay chốt tay ở `scripts/nhan-vat-chot-tay.mjs`; danh bạ không dựng được khi thiếu vai hoặc khoá đã cũ.
- **Cổng mới**: `validate_nhan_vat.mjs` (nguồn hiện được, id duy nhất, chỉ mục khớp dữ liệu), `validate_bai_hoc.mjs`, kịch bản smoke S11; `validate_nguon_cam.mjs` bắt thêm chữ «Wikipedia» không kèm địa chỉ. Sáu lượt phá dữ liệu có chủ đích đều làm cổng báo lỗi.
- **Ảnh tư liệu**: thêm 20 ảnh Wikimedia Commons có ghi công (Chủ tịch Hồ Chí Minh, Tôn Đức Thắng, Phạm Văn Đồng, Lê Duẩn, Trường Chinh, Trần Phú…); danh bạ có 371 người có ảnh.
- **Dữ liệu cũ đã sửa**: 17 chỗ sai (`docs/backlog/sua-du-lieu-2026-12-25.json`); La Văn Cầu 1932–2026; Kim Đồng 1929–1943; gỡ 47 dòng nguồn Wikipedia.
- **Kiểm chứng**: `npm run validate` 23/23 · `npm run build` rc=0 · `npm run smoke` rc=0, 13 đạt, 0 trượt, 1 kịch bản chỉ ghi số đo · `verify:chuquyen` rc=0 · `verify:khunghinh` 17/17 · `verify:tuongphan` rc=0, 75 trạng thái ở 3 chế độ, 0 trượt. Chrome thật 1536×674, WebGL tắt: đã xem trang mở đầu, hồ sơ nhân vật, Học sử, Truyện tranh, mục lục sa đồ (hai nhãn quần đảo nằm trọn trong khung).
- **Thời gian mở trang:** Chrome headless không GPU, hồ sơ trình duyệt mới, 3 lượt xen kẽ. Nội dung đầu tiên: bản mới (máy chủ cục bộ) 644–1.212 ms, bản công khai (qua mạng) 928–1.788 ms. Tổng thời gian chặn luồng chính: bản mới 4.884–4.989 ms, bản công khai 4.374–4.591 ms. Hai số 65 giây và 248 giây đo bằng Chrome thật lúc các cổng khác chiếm hết CPU không lặp lại ở các lượt sau.

---

## 2026-12-25 — Panel hết bị thanh trên che · sa đồ và hành trình dựng lại · cách gọi người được tôn vinh

✅ **Đã lên trang công khai 2026-12-25**: `main` = `ef53a95`; lượt `deploy.yml` 51734958338 đạt ở `build` và `deploy`. Mở trang công khai bằng Chrome thật của máy làm việc (1536×730, WebGL tắt) sau triển khai: thanh trên cao 123px và `--topbar-h` = 123px; «Việt Nam trong tôi» ở [298,134,1238,672]; hành trình tải 23/23 ảnh, bản đồ lộ trình có nhãn «Quần đảo Hoàng Sa» và «Quần đảo Trường Sa»; mục lục sa đồ có 290 chấm, 290 thẻ và hai nhãn quần đảo; sa đồ Bạch Đằng 1288 ở [0,123,1536,684], 284 khung hình trong 2 giây.

**Chủ dự án chỉ ra 2026-12-25:** câu «Chiến công nào gắn với tên này?» thiếu tôn trọng anh hùng; «Hành trình lịch sử» và «Sa đồ chiến dịch» xấu, thiếu sinh động; phần đầu của «Việt Nam trong tôi» bị che.

| Việc | Trước | Sau |
|---|---|---|
| Đỉnh panel so với đáy thanh trên (Chrome 1536×730) | panel ở y=75, thanh trên cao 123px | 12 panel nằm giữa thanh trên và thanh dòng thời gian, đo ở cả hai trường hợp có và không có WebGL |
| Câu hỏi gợi nhớ ở mục là người | «Chiến công nào gắn với tên này?» | nêu họ tên; 134 mục kèm danh hiệu mà lời văn của mục xác nhận |
| Màn mở đầu của sa đồ | danh sách chữ | bản đồ Việt Nam 290 chấm, ô tìm, chip 5 thời kỳ, 290 thẻ |
| Sa đồ một trận | sa đồ nằm dưới hai bảng của panel 760px | sa đồ, lời dẫn từng bước và chú giải trong màn hình đầu; địa hình có sông uốn, núi hai sườn, rừng, dải nước nông |
| Hành trình khi không có WebGL | câu báo lỗi 3D và một cột chữ, 0 ảnh | ảnh tư liệu, bản đồ lộ trình 22 chấm, lời dẫn; dải 22 ảnh; nút «Tự phát» |
| Số khung hình của sa đồ Bạch Đằng 1288, Chrome dựng hình bằng CPU | 27 trong 3 giây (bản dựng lại, chưa tắt chuyển động lặp) | 182 trong 3 giây ở cả hai trường hợp không có WebGL và WebGL phần mềm |
| Cổng mới | 0 | `validate_xung_ho.mjs`, `verify:khunghinh` (14 lượt đo), kịch bản smoke S10 |

- **Nguyên nhân «phần đầu bị che»:** `--topbar-h` giữ 64px trong khi thanh trên cao 123px; mã chỉ đo lại khi cửa sổ đổi cỡ. Nay `ResizeObserver` đo `#topbar` và `#timeline-bar` (`src/main.ts`), mọi panel dùng chung `--panel-maxh`. Cùng lớp lỗi, sửa trong đợt: 4 số cứng khác nhau cho thanh dưới, cả trang cuộn theo panel dài, thông báo WebGL nằm trên panel, khay «Khám phá» ở 390px, bảng lớp ở màn hình hẹp.
- **Cách gọi:** `nhoChung` dùng một mẫu câu cho mọi lớp. Nay `goiTen` nêu họ tên; danh hiệu chỉ thêm khi `loai` và lời văn của mục cùng nêu. 3 chuỗi dữ liệu và 13 chuỗi giao diện mang khẩu ngữ hoặc văn quy trình đã viết lại. Quy tắc ghi vào skill viết của chủ dự án (lớp lỗi X21) và cổng `validate_xung_ho.mjs` (93.378 chuỗi).
- **Sa đồ** (`src/battle.ts`, `src/sado.css`, `src/sado-dia-hinh.ts`, `src/ban-do-nho.ts`): địa hình dựng theo hạt giống là mã trận nên mỗi lần mở cho cùng một hình. Nút «Toàn màn hình» phủ kín trang khi trình duyệt từ chối yêu cầu. Đóng panel thì dừng «Phát».
- **Hành trình** (`src/journey.ts`, `src/hanhtrinh.css`): 19 ảnh đọc từ mục dữ liệu đã có, 3 ảnh Commons mới có ghi công và giấy phép (CC BY 3.0, CC BY-SA 3.0, CC BY-SA 2.0).
- **Máy dựng hình bằng CPU:** chuyển động lặp tắt theo lớp `khong-webgl`; máy có WebGL phần mềm (đo 21 đến 36 khung hình mỗi giây khi chuyển động lặp chạy) được `src/do-khung-hinh.ts` đếm khung hình rồi tắt chuyển động lặp và gỡ ô mô hình 3D.
- **Hoàng Sa, Trường Sa trên ba bản đồ nhỏ** (mục lục sa đồ, định vị trong một trận, lộ trình hành trình): kịch bản S10 kiểm nhãn của cả hai quần đảo nằm trong khung; đỏ khi bỏ một nhãn và khi đẩy nhãn ra ngoài khung.
- **Smoke S5** chờ theo điều kiện (tối đa 30 giây) thay cho mức chờ cố định 1,5 giây; mục «Smoke S5 hỏng khi chạy nối sau các cổng khác» của `PLAN.md` đóng. S2 nay đòi mỗi lượt dựng một mô hình 3D (đỏ với «created tăng 0» trước khi đầu dò chặn lớp `chuyen-dong-nhe`).
- **Soát độc lập** (`plan-reviewer`): CONCERNS, 6 phát hiện; 5 đã sửa, 1 đo lại không phải lỗi (hai ảnh tải bản gốc rộng 442 và 225 px).
- **Kiểm chứng**: `npm run validate` 21/21 · `npm run build` rc=0 · `npm run smoke` rc=0, 12 đạt · 0 hỏng · 1 bỏ qua · `verify:chuquyen` rc=0 · `verify:khunghinh` 14/14 · `verify:tuongphan` lượt đủ 53 đạt, 1 trượt (vòng focus của nút mô hình 3D, 2,96:1); sau khi sửa, trạng thái «panel journey» đạt ở cả 3 chế độ. Chrome thật của máy làm việc, 1536×730, WebGL tắt: «Việt Nam trong tôi» ở [298,134,1238,672] dưới thanh trên 123px; hành trình hiện ảnh, bản đồ lộ trình và lời dẫn; sa đồ mục lục 290 chấm; sa đồ Bạch Đằng 1288 đo 289 khung hình trong 2 giây lúc nghỉ và 76 đến 150 trong 2 giây sau mỗi lượt bấm «Bước sau».
- **Bổ sung sau lượt soát độc lập, `main` = `da9208b`, lượt `deploy.yml` 51739363057 đạt:** bản đồ nhỏ chỉ lưu lượt nạp thành công, nên một lượt tải không thành công không còn làm bản đồ vắng mặt tới khi tải lại trang; cổng `verify:khunghinh` thoát mã 1 khi cổng mạng 5199 đã có máy chủ khác. Kiểm trên trang công khai bằng Chrome headless không có WebGL: chặn một lượt tải `vn-minimap.json` thì lần mở đầu có 290 thẻ và không có bản đồ, lần mở thứ hai có 290 chấm và hai nhãn quần đảo. Chưa kiểm bằng Chrome thật: tiện ích điều khiển Chrome không trả lời 3 lệnh liên tiếp trong lúc CPU ở 100%.
- **Chưa làm, ghi ở `PLAN.md`:** địa chỉ riêng cho từng trận, ba cỡ khung, phim có lời đọc; «(Việt Nam)» trên ba bản đồ nhỏ; 34 mục có `loai` nêu danh hiệu mà lời văn không nêu; các điểm ở màn hình 390px.

---

## 2026-12-24 (đợt 3) — Trang khởi động được khi trình duyệt không có WebGL · ô tìm, dải bản đồ xưa và mục lục ở trang mở đầu

✅ **Đã lên trang công khai 2026-12-24**: `main` = `c23524e`; lượt `deploy.yml` 51629450394 đạt ở `build` và `deploy`. Mở trang công khai bằng Chrome thật của máy làm việc (WebGL đang tắt) sau triển khai: trang mở đầu hiện, 36 ảnh tải đủ, nhãn thời kỳ «Việt Nam · 34 tỉnh (từ 1/7/2025)», bản đồ thay thế có 39 đơn vị và hai nhãn «Quần đảo Hoàng Sa (Việt Nam)», «Quần đảo Trường Sa (Việt Nam)», bấm một tỉnh mở hồ sơ tỉnh, console không có lỗi.

**Sự cố.** Chủ dự án báo trang chủ đứng ở «Đang tải dữ liệu…». Nguyên nhân đo được trên Chrome 159 của máy làm việc: trình duyệt từ chối tạo ngữ cảnh WebGL (`GL_VENDOR = Disabled`), `new maplibregl.Map()` ném lỗi ở cấp cao nhất của `src/main.ts`, toàn bộ mô-đun dừng. Hệ quả: không có trang mở đầu, thư viện, tìm kiếm; thanh trượt bị khoá; nhãn thời kỳ giữ chữ giữ chỗ của `index.html`. Lỗi này đã nằm ở khối «Còn mở» của đợt 2 và đợt 2 vẫn được báo là đã kiểm trang công khai, vì lượt kiểm dùng Chrome headless.

| Việc | Trước | Sau |
|---|---|---|
| Trình duyệt không có WebGL | trang đứng ở «Đang tải dữ liệu…» | trang mở đầu, thư viện, tìm kiếm, dòng thời gian chạy; bản đồ SVG thay thế |
| Máy chủ nền bản đồ không trả lời | sự kiện `load` không xảy ra, giao diện không dựng | gỡ nền khi lỗi hoặc sau 15 giây, kèm thông báo |
| Kịch bản smoke cho hai trường hợp trên | 0 | **2** (S8, S9), đều đỏ trước khi sửa |
| Ô tìm ở trang mở đầu | 0 | 1, chuyển từ khoá sang ô tìm của bản đồ |
| Bản đồ xưa xem được ở trang mở đầu | 1 ảnh đầu trang | dải **18** tờ có nhãn năm (1791–1951) + khung hồ sơ của tờ đang chọn |
| Mục lục của trang mở đầu | 0 | thanh dính 3 mục + nút «Vào bản đồ» |

- **Bản đồ thay thế** (`src/ban-do-thay-the.ts`, `src/ban-do-thay-the.css`): ranh giới của 3 thời kỳ hành chính bấm được, 10 thời kỳ còn lại dùng lãnh thổ ngày nay làm hình định vị kèm chú thích; lớp phủ điểm và popup; thu phóng, kéo; hai nhãn quần đảo vẽ lại ở mỗi lượt vẽ, hai quần đảo giữ màu chủ quyền ở mọi thời kỳ. Một đối tượng thế chỗ trả lời các lời gọi MapLibre của phần mã còn lại, nhờ đó mọi panel khởi tạo như thường. Thông báo «Bản đồ giản lược» nêu ba bước bật lại WebGL.
- **Không có ở bản đồ thay thế:** nền bản đồ, chế độ 3D, ảnh bản đồ cổ phủ lên bản đồ, ô «Đối chiếu», Nam tiến; các mục điều khiển tương ứng được ẩn.
- **Trang mở đầu** (`src/trang-dau.ts`, `src/trang-dau.css`): học từ hoclichsu.com (ô tìm lớn ở đầu trang, thanh nhảy mục dính khi cuộn) và maparchive.vn (dải ảnh có nhãn năm, khung hồ sơ dạng danh sách định nghĩa, nút vào bản đồ luôn trong tầm bấm). Ảnh dải dùng bản 330 px của Commons (đo trong Chrome: 120, 250, 330, 500, 960 đều tải được).
- **Kiểm chứng**: `npm run build` rc=0 · `npm run validate` 20/20 · `npm run smoke` rc=0, 11 đạt · 0 hỏng · 1 bỏ qua · `verify:chuquyen` rc=0 · `verify:tuongphan` lượt đủ: 53 đạt, 1 trượt (vòng focus của ô tìm mới, 2,11:1); sau khi sửa, trạng thái «trang mở đầu» đạt ở cả 3 chế độ, 17 trạng thái còn lại không chạy lại.

## 2026-12-24 (đợt 2) — Trang mở đầu · dòng thời gian có ảnh và cột thế giới · kho ảnh bản đồ xưa

✅ **Đã lên trang công khai 2026-12-24**, chủ dự án duyệt: `main` = `89e7f62`; lượt `deploy.yml` 51593632440 đạt ở cả `build` lẫn `deploy`, tự kích hoạt sau lượt đẩy. Kiểm trang công khai bằng Chrome headless sau triển khai (Chrome thật trên máy làm việc không có WebGL): trang mở đầu hiện 13 thẻ thời kỳ và 17/17 ảnh, số liệu 8.133 · 13 · 201 · 290 · 89 · 525; bản đồ hiện nhãn «Quần đảo Hoàng Sa (Việt Nam)» và «Quần đảo Trường Sa (Việt Nam)»; kho ảnh 77 tờ; dòng thời gian 201 mốc, 67 sự kiện thế giới, 38 ảnh; 0 lỗi trang.

Chủ dự án so trang với hoclichsu.com và maparchive.vn rồi yêu cầu tìm nguyên nhân, khắc phục. Nguyên nhân đo được: màn hình đầu có 0 ảnh, phông hệ thống và emoji, trong khi kho đã có 559 mục lớp phủ mang ảnh có giấy phép; 9 tính năng nằm trong menu, không màn hình nào giới thiệu.

| Việc | Trước | Sau |
|---|---|---|
| Ảnh trên màn hình đầu | 0 | **17** (13 thẻ thời kỳ + 4 ảnh lối vào), mỗi ảnh ghi giấy phép; ảnh CC BY ghi tác giả |
| Lối vào tính năng không qua menu | 0 | **11** ô (3 ô có ảnh + 8 ô biểu tượng) |
| Mốc lịch sử có ảnh | 0/201 | **38/201** |
| Sự kiện thế giới đặt cạnh mốc Việt Nam | 0 | **67**, mỗi mục ≥ 1 nguồn |
| Bản đồ xưa xem được ảnh trong Thư viện | 7 (12 mục có ảnh, 5 ảnh Gallica không tải) | **89**: 12 ở «Tư liệu chủ quyền» + 77 ở tab «Kho ảnh bản đồ xưa» |
| Thư mục BnF | 409 bản ghi, đến 1945 | **525** bản ghi, đến 1954 (112 bản ghi chỉ ghi thư mục) |
| Ghi chú hiện văn biên tập cho người đọc | 36 (18 đã biết + 18 quét thêm) | **0** trên 204 ghi chú, có cổng chặn |
| Cổng dữ liệu | 16 | **20** |
| Trạng thái giao diện có đo tương phản | 15 | **18** × 3 chế độ |

- **Trang mở đầu** (`src/trang-dau.ts`, `src/trang-dau.css`): hiện khi địa chỉ không có `#…`, liên kết chia sẻ vào thẳng bản đồ; nút «Trang đầu» ở thanh trên mở lại. 13 thẻ thời kỳ bấm vào là đổi thời kỳ trên bản đồ. Ảnh lấy từ mục đã có trong kho qua tệp sinh `public/data/_index/trang-dau.json` (`scripts/build_trang_dau.mjs`); cổng `validate_trang_dau` đỏ khi tệp lệch mục gốc, thiếu thẻ cho một thời kỳ, ảnh thiếu ghi công, hoặc ảnh CC BY không nêu tác giả.
- **Phông tiêu đề** Playfair Display Variable (OFL-1.1, tự lưu qua `@fontsource-variable/playfair-display@5.3.1`, có tập ký tự tiếng Việt) cho tên trang, `h1`, `h2`; chế độ trẻ em giữ phông không chân. **Biểu tượng vẽ** (`src/bieu-tuong.ts`) thay emoji ở thanh trên, hàng chip, bảng lớp, dòng thời gian.
- **Dòng thời gian**: 38 mốc mang ảnh hiện vật, di tích, địa điểm (chép từ mục gốc bằng `scripts/build_anh_moc_lich_su.mjs`; không dùng chân dung không rõ xuất xứ, không gắn ảnh vào mốc chủ quyền biển đảo). Nút «Thế giới cùng thời» xen 67 sự kiện theo năm, màn rộng xếp thành cột riêng; nguồn là UNESCO, Bảo tàng Metropolitan, Smithsonian, Tạp chí Cộng sản, Đại học Columbia, Thư viện Quốc hội Mỹ, Liên hợp quốc… Cổng `validate_dong_thoi_gian` kiểm đỏ 5/5 (mất nguồn · khu vực lạ · tên biển nước ngoài · giấy phép lệch · ảnh CC BY mất tác giả).
- **Ghi chú hiển thị**: văn quy trình («Sửa 2026-07-27…», «MỤC NHẠY CẢM — cần soát §9», «Giữ den_nam…») chuyển sang `ghi_chu_bien_tap` nguyên văn; phần người đọc cần thì viết lại thành câu trần thuật. 6 di tích quốc gia đặc biệt neo lại tâm xã kèm nguồn. Cổng `validate_ghi_chu_hien_thi` đỏ ở 18 ca trước khi sửa. Mục An Nam đô hộ phủ nay nêu cả hai năm lập phủ theo ba nguồn nhà nước đã mở (612 theo Báo Nhân Dân; 679 theo Bảo tàng Lịch sử Quốc gia và Trung tâm Bảo tồn Di sản Thăng Long – Hà Nội).
- **Thư mục BnF**: mốc cuối 1945 → 1954; 112 bản ghi là hải đồ hoặc có nhan đề nêu biển, đảo, bờ biển, chỉ ghi thư mục, không dẫn tới bản quét (22 bản ghi mới xếp vào nhóm này, 21 liên kết Gallica của chúng đã gỡ); 225 bản ghi còn liên kết. Ô lọc «Loại tài liệu» gọi đúng tiêu chí: theo nhan đề.
- **Kho ảnh bản đồ xưa** (`src/kho-ban-do-xua.ts`, `public/data/media/kho-ban-do-xua.json`): 77 bản quét trên Wikimedia Commons, xuất xứ cơ quan (BnF, Thư viện Quốc gia Hà Lan, David Rumsey, Cornell, NARA…), đều phạm vi công cộng; đô thị 38 · Nam Kỳ 20 · Bắc Kỳ 14 · Trung Kỳ 5. Cả 100 tờ ứng viên được xem khung hình: 48 tờ không có biển trong khung theo ảnh 500 px; 52 tờ còn lại được đọc ở bản 1280 px (51 tờ có biển, 1 tờ nằm trọn trong đất liền), 29 tờ đạt (khung hình và bản đồ phụ không tới vùng Hoàng Sa, Trường Sa, không có đường vẽ trên biển chưa rõ loại) và vào kho kèm kết quả đọc, 23 tờ giữ lại. Cùng 50 tờ toàn quốc, Đông Dương, ven biển chưa xem, danh sách chờ là 73 tờ. Lời dẫn của tab nêu tên tiếng Việt của vùng biển là Biển Đông và chủ quyền Việt Nam ở Hoàng Sa, Trường Sa.
- **5 ảnh bản đồ cổ dẫn thẳng Gallica** không tải được trong Chrome thật (5/5 lỗi, Gallica nay sau Cloudflare): đổi sang bản sao của BnF trên Wikimedia Commons, giữ dòng ghi công BnF và địa chỉ Gallica gốc ở `anh_gallica`. Đo lại trong trình duyệt: 12/12 ảnh của `ban-do-co.json` tải được.
- **Bộ đo**: ba kịch bản trình duyệt mở `…/#ban-do` để trang mở đầu không che bản đồ; `verify_tuong_phan` chờ tài liệu mới sau lệnh nạp lại và đo thêm 3 trạng thái. Cổng tương phản bắt được nút «Trang đầu» khi di chuột (3,88:1) và các nút của dòng thời gian khi di chuột (thấp nhất 1,17:1 ở chế độ tối, lỗi có từ trước đợt này); cả hai đã sửa.
- **Lượt soát độc lập** (`plan-reviewer`) tìm 1 lỗi chặn và 6 điểm, đều đã sửa: (1) hải đồ Côn Đảo hiện trong kho khi chưa đọc và cổng không bắt được loại lỗi đó — cổng nay đòi kết quả xem khung hình ở từng tờ, kiểm đỏ 10/10 ca cài; (2) dòng «8.156 mục có ghi nguồn» sai, 563 mục nằm ở tệp không có trường nguồn — bỏ lời khẳng định; (3) lọc dòng thời gian theo loại làm sự kiện thế giới sớm bị dồn xuống sau mốc đầu — thêm nhóm «Thế giới trước …»; (4) bấm vào đoạn chữ rồi bấm Esc không đóng được trang mở đầu — nghe phím ở `document`; (5) nhãn «Bản đồ đất liền» sai với 22 bản ghi ven biển, hải đảo — đổi luật và nhãn; (6) ảnh CC BY-SA «Bia Vĩnh Lăng» mất tên tác giả — sửa hàm ghi công, thêm cổng; (7) ba màn hình mới chưa có phép đo tự động — thêm 3 trạng thái. Lượt soát thứ hai tìm thêm 3 điểm, cũng đã sửa: 2 tờ điện báo Bắc Kỳ có một đường trên biển chưa đọc được nhãn (giữ lại, cùng luật với 2 tờ đã giữ); cổng kho ảnh nhận mọi chuỗi làm kết quả đọc (nay đối chiếu tệp kết quả đọc và danh sách chờ); 2 nhan đề «Pulo Condor», «Isle Condor» lọt luật ven biển (sửa mẫu, gỡ liên kết).
- **Kiểm chứng**: `npm run validate` 20/20 · `npm run build` rc=0 · `verify:chuquyen` rc=0 · `verify:tuongphan` 18 trạng thái × 3 chế độ: 51 đạt + 3 trạng thái dòng thời gian đạt sau khi sửa · smoke 9 đạt · 0 hỏng · 1 bỏ qua sau khi chủ dự án duyệt cho S1 bỏ qua đúng chuỗi cảnh báo của Chrome headless (trước đó: 8 đạt, 1 hỏng (S1: 4 cảnh báo của Chrome headless, có từ trước, nguyên nhân ở `PLAN.md`), 1 bỏ qua) · trình duyệt headless: trang mở đầu đóng bằng Esc sau khi bấm vào chữ, lọc «Trận đánh» cho 18 sự kiện thế giới đứng trước mốc 938, 0 lỗi console · ảnh chụp trang mở đầu và dòng thời gian ở 390 px và 1280 px, ba chế độ, không tràn ngang.

## 2026-12-24 — Thư mục bản đồ BnF (409 bản ghi) · chặn văn nội bộ hiện ra cho người đọc

✅ **Đã lên trang công khai 2026-12-24** cùng toàn bộ việc từ 2026-08-28: `main` = `497ecf9`, lượt `deploy.yml` 51520706228 xanh; kiểm bằng Chrome thật trên trang công khai (nền bản đồ không còn dấu «API KEY REQUIRED», nhãn Hoàng Sa và Trường Sa hiện, tab thư mục 409 hàng, 22 bản đồ cổ không còn văn nội bộ).

| Việc | Trước | Sau |
|---|---|---|
| Tư liệu bản đồ tra được trong Thư viện | 22 tấm (`ban-do-co`) | 22 tấm + **409 bản ghi thư mục**, 239 có bản số hoá ở Gallica |
| Mục bản đồ cổ in văn nội bộ ra giao diện | 10 mục không ảnh in nguyên `anh_ghi_chu`; 8 mục in «Lưu giữ tại: Chưa xác định cụ thể qua nguồn đã tra» | 0 |
| Cổng dữ liệu | 15 | **16** |

- **Thư mục bản đồ Việt Nam ở Thư viện Quốc gia Pháp** — tab mới trong Thư viện (`src/thu-muc-ban-do.ts`): ô tìm, lọc theo 18 thẻ địa danh, lọc «có bản số hoá»; mỗi dòng dẫn tới bản ghi `catalogue.bnf.fr` và bản số hoá `gallica.bnf.fr`. Dữ liệu tải khi mở tab (237 KB), không tải cùng Thư viện.
- **Nguồn và giấy phép**: API chính thức `catalogue.bnf.fr/api/SRU`, truy vấn `bib.subject all "Viêt Nam" and bib.doctype all "e"` → 746 bản ghi. Siêu dữ liệu theo Licence Ouverte (Etalab); mỗi mục giữ ARK, file giữ ngày lấy. Không sao ảnh.
- **Lọc**: công bố 409 bản ghi xuất bản đến hết 1945; **hoãn 337** kèm lý do ở `docs/research/bnf-ban-do-viet-nam-cho-soat.json` (hải đồ / biển đảo 117 · sau 1945 130 · không năm 49 · ngoài phạm vi 68 · phạm vi rộng 26 · chia cắt 13 · biên giới 11 · không do BnF lập 6 · thiếu nhan đề 1). Đề mục chủ đề của BnF không ghi ra file công khai.
- **Cổng thứ 16 `validate_thu_muc_ban_do`** — kiểm đỏ 6/6: nhan đề hải đồ · đề mục BnF lọt · năm 1968 · nguồn ngoài BnF · đường dẫn số hoá giả tên miền · thống kê lệch.
- **Văn nội bộ**: `thuvien.ts` thôi parse `anh_ghi_chu`; 8 giá trị `noi_luu_giu` là trạng thái tra cứu chuyển sang `ghi_chu_bien_tap`. `validate_media.mjs` thêm luật chặn văn quy trình ở 5 trường hiển thị của `ban-do-co` — kiểm đỏ 8/8 trên dữ liệu cũ.
- **Ba nguồn chủ dự án gửi** (hoclichsu.com · facebook.com/deartue · bộ Indochine 1:100.000 trên maparchive.vn): phán quyết, kho gốc lần ra (CartoMundi · Nakala · BnF) và bảng kỹ thuật đáng học ở `docs/references/links-nguoi-dung.md`. Thư xin phép CartoMundi / IGN: `docs/references/thu-xin-phep-cartomundi-ign.md`.

## 2026-09-23 (đợt 3) — Neo tâm xã: 34 di tích đủ nguồn lên bản đồ

- **Quyết định chủ dự án (PLAN §7.17)**: mục đủ nguồn mà thiếu toạ độ được đặt ở tâm xã/phường 2025, bắt buộc kèm nhãn. Neo tâm huyện vẫn cấm.
- **Bảng `docs/research/tam-xa-2025.json`** — 3.321 đơn vị (đủ tổng cấp xã), hình học của NXB Tài nguyên Môi trường và Bản đồ Việt Nam (Bộ NN&MT, sapnhap.bando.com.vn), mã QĐ 19/2025/QĐ-TTg. Kiểm độc lập: 0 điểm ngoài xã của nó. Hai đặc khu quần đảo cấm neo tâm.
- **Cổng thứ 15 `validate_tam_xa`** chặn nhãn bị lạm dụng (thiếu nguồn · toạ độ tự đặt · mã xã lạ · neo quần đảo). Kiểm đỏ 4/4.
- **Bản đồ**: đĩa mờ rộng viền cùng màu + icon nhạt cho điểm tâm xã; popup ghi «vị trí gần đúng — đặt ở tâm …». Sửa kèm: `capNhatMoHinhDiem` ghi đè bán kính hằng số mỗi lần dời bản đồ.
- **34 mục** lên lớp di tích (29 quốc gia · 5 cấp tỉnh), toàn `draft`, nội dung chép nguyên văn từ kho. 2 mục thiếu `mo_ta` giữ lại kho, không tự viết mô tả.

## 2026-09-23 (đợt 2) — Icon vẽ tay cho 15 lớp, hồ sơ tỉnh gọn 33 lần, smoke hết mù

| Việc | Trước | Sau |
|---|---|---|
| Hồ sơ Hà Nội, chế độ trẻ em | cao 109.193px, 115.479 ký tự đang hiện | 3.270px, 2.084 ký tự |
| Hồ sơ Hà Nội, người lớn | 60.468px | 2.245px |
| Icon lớp phủ trên bản đồ 2D | emoji; UNESCO · di tích QG · danh nhân chung 🏛️ | 15 lớp vẽ tay, mỗi lớp một hình |
| Smoke S7 | 0 request bắt được → hỏng giả | 7 request · 0,51 MB, 9/0 |

- **Hồ sơ tỉnh**: khối «Văn thơ, ca dao & bài hát» mở sẵn và in toàn văn mọi bài (Hà Nội 117 bài) — 98% chữ của hồ sơ. Giờ gập cả khối lẫn từng bài. Không bỏ chữ nào.
- **Icon vẽ tay** (`src/icon-ve-tay.ts`): path SVG vẽ bằng `Path2D`, đồng bộ — không có lúc lớp đòi ảnh chưa giải mã. 7 lớp nhân vật (đặc tả I01–I06, rút gọn cho 16px) + 8 lớp di sản · di tích · lễ hội. Nhãn chữ vẫn là emoji.
- **Smoke S7**: nguyên nhân là `sleep(7000)` cố định trong khi trang giờ cần ~12s mới sẵn sàng; đo trước khi trang fetch gì. Đổi sang chờ điều kiện, trần 60s.
- **Ô «Đối chiếu với»** cùng kiểu ô «Thời kỳ»; nhãn trên ô chọn hết bị ép 44px; ghi chú rỗng hết vẽ vạch.
- **🔴 Nhãn chủ quyền bị lớp phủ vẽ đè** — điểm «Hải chiến Hoàng Sa 1974», «Sự kiện Gạc Ma», «Quần đảo Hoàng Sa» (bản đồ cổ) che chữ trong nhãn. `verify:chuquyen` V4 cũ vẫn xanh vì nhãn *được vẽ*. Nay nhãn luôn lên trên cùng sau mỗi lần thêm lớp, và V4 đỏ khi có lớp nào nằm trên nhãn (kiểm đỏ: bỏ bản sửa → 70 lớp nằm trên).
- **Cổng tương phản mở rộng**: đo thêm chữ SVG (quầng = nền), hover + focus mọi kiểu điều khiển (`CSS.forcePseudoState`), và vòng focus (≥3:1, hoặc VÔ HÌNH). Kiểm đỏ bằng 3 lỗi cài giả. Bắt 7 lỗi thật — vòng focus trên topbar/thanh thời gian 1,03–2,46:1, tab thư viện đang chọn khi hover 1,10:1 — sửa hết, 0/42.
- **Icon vẽ tay cho đủ 35 lớp phủ** (tổng hợp): 7 nhân vật + 8 di sản + 5 lớp từng chung emoji + 15 lớp còn lại. Hai bản vẽ bị loại khi soát bảng icon: kiếm giữa khiên đọc thành thánh giá, mũ cánh chuồn quá dẹt.

## 2026-09-23 — Chế độ ban đêm + cổng đo tương phản toàn trang

Mục treo từ 2026-08-11 («chế độ tối — yêu cầu ĐÃ CÓ nhưng cố ý chưa ship vì chưa đo được»). Nút thắt thật là **không có cách đo lại cả trang** mỗi lần đổi token, nên làm cổng đo trước, bảng màu sau.

| Chỉ số | Giá trị | Đo bằng |
|---|---|---|
| Chế độ xem | **2 → 3** (người lớn · trẻ em · **ban đêm**), nút xoay vòng; chưa chọn lần nào thì theo `prefers-color-scheme` của máy | `src/chedo.ts` |
| Trạng thái giao diện được đo | **14 / chế độ × 3 chế độ = 42** (mặc định, hồ sơ tỉnh, 10 panel, sa đồ chi tiết, popup lớp phủ) | `npm run verify:tuongphan` |
| Nhóm chữ trượt WCAG 1.4.3 ở **hai chế độ CŨ** | **~100 → 0** (lượt đầu: 72 nhóm người lớn trên 8 trạng thái; mở rộng lên 14 trạng thái lộ thêm 30) | như trên |
| Nhóm chữ trượt ở chế độ ban đêm | **0 / 42 trạng thái** | như trên |
| Chủ quyền | **13/13 thời kỳ**, V4 bật 35 lớp phủ vẫn vẽ nhãn | `verify:chuquyen` |
| Smoke | **9 đạt · 0 hỏng** (chạy riêng; chạy song song với cổng tương phản thì S7 hỏng vì tranh CPU — đúng loại phi tất định PLAN đã ghi) | `npm run smoke` |
| Cổng dữ liệu · build | **14/14** · `tsc` exit 0 · `vite` xanh | `validate` · `build` |

**Lỗi tương phản CÓ SẴN mà cổng bắt được — đều là số đo, không phải cảm nhận:**
- Topbar lúc mở **truyện thiếu nhi**: chữ vàng trên gradient vàng **1,49:1** — gần như vô hình. Gốc: `body.kid-mode #topbar` đi từ `--nhan-sang`.
- Nút topbar người lớn **4,18:1**: số 4,74 ghi trong theme.css là đo trên nền đỏ TRẦN, chưa tính lớp phủ `--nen-mat-mo` (làm SÁNG nền). Nay làm TỐI: 5,50.
- **Vàng thếp `--nhan` #b3791f trượt cả hai chiều**: làm chữ 3,52–3,64, làm nền dưới chữ sáng 3,64 (tab quốc gia, nút sa đồ, Nam tiến, chip thời kỳ). Hạ về **#94620f** — tông vàng gần nhất đạt cả hai (4,70–5,14).
- **Ghi chú pháp lý cương vực** `#lc-ghi-chu` **3,12:1** — thứ cuối cùng được phép khó đọc. Nay `--luu-chu` 6,00.
- Chữ xám `--chu-nhat` trên popup trắng **3,99** (nguồn, tên tỉnh, chú thích ảnh) → #766a61, 5,24.
- Chế độ trẻ em: tên lớp + badge lớp màu cam `--brand` **3,55 / 3,06** → token mới `--brand-chu`; dải màu `--the-*` với chữ trắng thường tới **2,94** → hạ một bậc cả sáu sắc.
- Số đếm sa đồ mang màu `.muted` trên dải màu đặc: **1,11–1,70**. Thanh điểm Olympia: **1,44–1,93**.

**Ba token mới, vì ban đêm phá vỡ các giả định ngầm của hai chế độ sáng:**
- `--chu-tren-dac` — chữ trên nền màu đặc. 16 chỗ từng viết `color: var(--mat)`, tức «chữ màu mặt giấy», chỉ đúng khi mặt giấy sáng.
- `--brand-chu` — màu thương hiệu khi làm CHỮ. 12 chỗ.
- `--tieu-de-tren-nghich` — tên sản phẩm trên topbar (topbar tối ở cả ba chế độ).

**Quyết định: ban đêm GIỮ bản đồ nền giấy.** Mọi lớp dữ liệu và nhãn Hoàng Sa/Trường Sa (chữ đỏ, quầng trắng) được chỉnh màu cho nền sáng (`main.ts`, `MAU_NEN_DAT`). Tối hoá bản đồ là đụng bề mặt pháp lý — việc riêng, phải qua `verify:chuquyen` và mắt người. Đã nhìn ảnh chụp: nhãn chủ quyền hiện rõ ở ban đêm.

**Cổng này KHÔNG đo:** chữ trong SVG (sa đồ vẽ bằng SVG, nhãn trên bản đồ canvas), tương phản hình khối 1.4.11 (icon nút thu phóng ban đêm bị chìm — bắt bằng MẮT qua ảnh chụp `TP_ANH=<thư mục>`, không phải bằng cổng), trạng thái hover/focus, chữ trên nền ảnh (đếm riêng, hiện 0).

---

## 2026-09-19 — Học hai nguồn ngoài, mở khoá lớp bản đồ cổ, và một chế độ đối chiếu thời kỳ

Chủ dự án gửi hai nguồn để học: `soiqualang/vietnam_map_history` và `maparchive.vn`.

| Chỉ số | Giá trị | Đo bằng |
|---|---|---|
| Bản đồ cổ trong kho | **19 → 22 tấm** (+3 tấm MỚI, lần đầu kể từ khi lớp này mở) | `validate_media.mjs` |
| Bản đồ cổ **có ảnh quét** | **5 → 12** | `validate_media.mjs` |
| Điểm neo «tên xưa ↔ tên nay» | **34 → 39** | lớp phủ sinh ra |
| Địa điểm trên bản đồ **hiện được bản quét** | **0 → 10** | đếm `ban_do_ghi[].anh` trong lớp phủ sinh ra |
| Tấm bản đồ ghi tên **Quần đảo Hoàng Sa** có ảnh | **9 / 14** (trải 1613 → 1838) | đọc thẳng nguồn lớp phủ trên Chrome |
| Cổng chủ quyền | **13/13 thời kỳ**, kể cả khi bật 35 lớp phủ | `verify_chu_quyen.mjs` |
| Trích văn tịch nguyên văn | **332 khớp · 0 lệch · 2 không tải được** | `verify_trich_van_tich.mjs` |
| Host ảnh được phép | **1 → 2** (thêm `gallica.bnf.fr`) | CSP `index.html` + cổng |
| Nguồn ngoài đã thẩm định và ghi sổ | **22** | `docs/references/links-nguoi-dung.md` |
| Cổng dữ liệu | **14/14 xanh** | `npm run validate` |
| Build | `tsc` exit 0 · `vite` xanh | `npm run build` |

**Phán quyết hai nguồn được gửi — cả hai KHÔNG dùng được dữ liệu:**
- `soiqualang/vietnam_map_history`: `license: null` (tự gọi API xác nhận) → không được tái sử dụng. Không phải bộ vector ranh giới theo thời kỳ như tên gọi gợi ý, mà là 1 geojson ranh giới tỉnh **ngày nay** (không năm, không nguồn) + 72 ảnh atlas phục vụ qua GeoServer WMS. **Thiếu hẳn Hoàng Sa – Trường Sa** → trượt bất biến #1. Bỏ hoang từ 2021-02-23, demo chết.
- `maparchive.vn`: dự án tình nguyện cá nhân → không đủ tư cách `sources[]`. **Không có một tư liệu Hoàng Sa/Trường Sa nào** (kiểm ba đường độc lập, kể cả gọi thẳng API tìm kiếm). Giá trị thật: nó trỏ về **bốn kho có định danh** — BnF Gallica, Humazur, David Rumsey, Library of Congress. Đó mới là mỏ.

**Ba việc đã làm:**
1. **Ảnh bản đồ cổ hiện ngay trên bản đồ** (`6bac754`) — trước đây tư liệu chủ quyền chỉ đọc được ở Thư viện, người xem bản đồ không bao giờ thấy mặt giấy. Kèm hai lỗi tự bắt được: ảnh gốc 10100×6906 (vá bằng bản thu nhỏ 960px, 5 ảnh = 1,76 MB) và ảnh tràn khung do grid `max-content`.
2. **Chế độ «Đối chiếu với»** (`247b213`) — vẽ ranh giới một thời kỳ khác đè lên thời kỳ đang xem, nét đứt. Trả lời bằng hình câu «tỉnh cũ của tôi giờ nằm đâu». Học mô hình Layer Stack của maparchive nhưng làm bằng dữ liệu sẵn có, không thêm phụ thuộc.
3. **Mở khoá BnF Gallica** (`7a40d8e`) — nút thắt thật của 12 tấm còn lại là **CSP**, không phải giấy phép. Thêm một host, kèm cổng ép chuỗi ghi công BnF; thử ngược 3 lỗi cố tình, cổng bắt đủ 3/3.

**Ba tấm bản đồ MỚI, tìm bằng cách quét SRU kho bản đồ BnF** — đều đã mở ảnh ra đọc từng chữ trước khi soạn mục:
1. **Hải đồ Pháp 1737 «Banc du Pracel»** (`GE C-11224`) — trên giấy: «TONQUIN ROYAUME» · «ROY.me DE COCHINCHINE» · «GOLFE DE COCHINCHINE» · «ISLE D'HAINAN» vẽ riêng · «Banc du Pracel» là dải chấm lớn ngoài khơi bờ Cochinchine, tách hẳn khỏi Hải Nam.
2. **Hải đồ nhà nước Pháp 1799 của Phó Đô đốc Rosily** (`GE SH 18 PF 182 P 11/1`) — xuất bản bởi Dépôt des cartes et plans de la Marine theo lệnh Bộ trưởng. Đọc được «PARACELS» chạy dọc chuỗi đảo · «l'Amphitrite» · «Lincoln» · «Maccleesfied»; bờ đối diện ghi «QUANG…», «Cham-Collao» (Cù Lao Chàm).
3. **大清萬年一統天下全圖 — bản đồ chính thức nhà Thanh 1818** (`GE C-5353`) — «安南國» ghi như MỘT NƯỚC RIÊNG kèm đoạn chú về ba đường triều cống; quanh đó 占城 · 真臘 · 順化巷 · 清華; ngoài khơi 外羅山 (Cù Lao Ré – Lý Sơn) · 玳瑁洲 · 崑崙嶼; Hải Nam nằm trong khối màu tỉnh (瓊州 · 崖州 · 黎母山). ⚠️ Mục **không** khẳng định «không vẽ Hoàng Sa» vì mới mở 9/21 view.

**Hai nghi vấn được gắn cờ, KHÔNG tự sửa, KHÔNG xoá**: «Đại Nam toàn đồ» đời Thiệu Trị ngờ trùng với «Đại Nam nhất thống toàn đồ» đã có · con số 1904 của «Hoàng triều trực tỉnh địa dư toàn đồ» cần nguồn chỉ đích danh **lần in**, không chỉ cái tên.

**Hai cổng nặng chạy tay**: `verify:chuquyen` ✅ 13/13 thời kỳ, phép V4 bật 35 lớp phủ (70 lớp nằm trên nhãn) vẫn vẽ được nhãn chủ quyền · `verify_trich_van_tich` ✅ 332 khớp nguyên văn, 0 lệch, 2 không tải được (công cụ tự gắn cờ, không coi là đã kiểm).

**Hai kho ĐÓNG với công cụ**: Library of Congress trả **403** mọi lượt, Harvard-Yenching trả **429** mọi lượt — ghi là «không mở được», KHÔNG kết luận kho rỗng.

**Hai chỗ vênh niên đại được nêu ra chứ không lặng lẽ chọn** (bất biến #4):
- **Blaeu**: BnF giữ ba bản khắc đề 1635 · 1638 · 1640, **không bản nào 1645** như nguồn Việt chép; Willem Blaeu mất 1638. Giữ nguyên `nam` = 1645, ghi rõ ảnh là lần in 1638.
- **d'Anville**: bản khắc đề **M DCC XXXIV = 1734**, tập atlas đề **1737**. Hai năm đều đúng — năm khắc tấm và năm ra tập.
- **Hoàng triều trực tỉnh địa dư toàn đồ**: đối chiếu thẳng manifest BnF cho **Date = 1879**, không phải 1904. Xác nhận quyết định «cố ý không gắn» của 2026-08-26 là đúng.

**Ba tấm bị loại sau đối chiếu**: Hải Quốc Đồ Chí (file Commons là quyển 3/1852, không phải quyển 9/1842) · Hồng Đức bản đồ (nguồn ảnh là blog, nghi vẽ lại) · Giáp Ngọ Bình Nam đồ (ảnh báo, bản quyền).

---

## 2026-08-28 — Mở rộng 40 agent một ca dài: +645 mục lớp phủ, sa đồ 290 khớp cặp tuyệt đối, và một cổng bản quyền mới

| Chỉ số | Giá trị | Đo bằng |
|---|---|---|
| Mục lớp phủ | **3.511 → 4.156** (+645), chạm **30/35 lớp** | đếm `items[]` từng file, đối chiếu `git show HEAD:` |
| File dữ liệu · tổng mục | **378 → 404** · **6.722 → 7.402** | `_index/catalog.json` |
| Sa đồ chiến dịch | **267 → 290** (+23) | `battles/_index.json` |
| Khớp cặp lớp phủ ↔ sa đồ | **290 ↔ 290**, lệch **0** cả hai chiều | đối chiếu id `chien-dich-tran-danh` ↔ `battles/` |
| Chủ đề thư viện | **14 → 15** — mới «Toàn văn tác phẩm kinh điển» | `literature/_chu-de.json` |
| Toàn văn kinh điển | **11 tác phẩm · 144 dòng nguyên văn** | 3 tệp `toan-van-*.json` |
| Sổ §9 | **192 → 238** (+46); tầng **T6 8 → 53** | `docs/section9-sensitive.json` |
| Backlog chờ toạ độ | **610 → 563** (−47 đã geocode và nạp lên bản đồ) | `wave1-ditich-cho-xu-ly.json` |
| Trích văn tịch nguyên văn | **247 khớp · 0 lệch · 0 không tải được** | `verify_trich_van_tich.mjs`, chạy tay 2026-08-28 |
| Cổng dữ liệu | **14/14 xanh** | `npm run validate` |
| Chủ quyền Hoàng Sa – Trường Sa | **13/13 thời kỳ**, kể cả khi bật 35 lớp phủ | `verify_chu_quyen.mjs` (probe Chrome) |
| Build | `tsc` exit 0 · `vite build` xanh (46 module) | `npm run build` |

**Lớp mở rộng mạnh nhất**: bảo vật quốc gia +83 (113→196) · di tích cấp tỉnh +61 · di sản phi vật thể +48 · di tích quốc gia +45 · lễ hội truyền thống +34 · danh thắng thiên nhiên +32 · truyền thuyết dân gian +24 · chiến dịch trận đánh +23 · danh nhân dân tộc thiểu số +22 · công trình kỷ lục +21.

**Năm lớp không đổi số mục**: `ban-do-co` (15 — cần ảnh quét, không phải việc tra cứu) · `unesco` (13 — kiểm ra đã đủ, VN vẫn 9 Di sản Thế giới sau kỳ họp 48 Busan 7/2026) · `di-tich-qgdb` (153 — đầy đúng tổng số cả nước sau đợt 19) · `danh-nhan-van-hoa-can-hien-dai` (130) · `tri-thuc-khoa-hoc-tk20` (111). Ba lớp sau vẫn có sửa nội dung, chỉ không thêm mục.

### Chủ đề thư viện mới — và cổng bản quyền đi kèm

Chủ đề «Toàn văn tác phẩm kinh điển» là chỗ dự án chép **nhiều chữ của người khác nhất**, nên nó được mở cùng lúc với cổng chặn (`scripts/validate_literature.mjs`, +65 dòng). Cổng đứng trên hai rủi ro cụ thể:

1. **Bản quyền bản DỊCH.** Sử thi dân gian và thơ văn trung đại tự thân đã hết bảo hộ, nhưng bản dịch/phiên âm sang tiếng Việt có bản quyền riêng của người dịch (Điều 27 Luật SHTT: đời tác giả + 50 năm). Nên `co_so_ban_quyen` là trường **bắt buộc** — không nói được vì sao một văn bản được đăng trọn vẹn thì không đăng. `ban_quyen` chỉ nhận `public-domain` hoặc `cited-excerpt`, và `cited-excerpt` bị chặn cứng ở **≤ 8 dòng**, đúng ngưỡng các tệp thư viện còn lại.
2. **Chép từ trí nhớ mô hình.** Văn bản cổ là thứ mô hình ngôn ngữ sinh ra rất trôi chảy và rất sai. `nguon_toan_van` phải là URL — dấu vết để mọi lượt soát về sau đối chiếu từng dòng với trang gốc.

Cổng này **cố ý không** kiểm chữ có đúng nguồn hay không; việc đó cần mạng và thuộc về `verify_trich_van_tich.mjs`. Nó chỉ bảo đảm rằng khi đi soát thì có đủ chỗ để bấu vào. 11 mục đầu đều giữ `trang_thai: draft` — chưa mục nào qua lượt xác minh nào.

Trình đọc toàn văn nằm ở `src/thuvien.ts` (+352) và `src/thuvien.css` (+147): đọc được cả hai dạng lược đồ, `phan[].dong[]` cho tác phẩm chia chương và `nguyen_van[]` cho bài liền mạch.

### Tầng T6 áp ở quy mô lớp — 8 → 53 mục

Quyết định 2026-08-27 của chủ dự án (trẻ vị thành niên còn sống, tên thật, cho publish) đã là tiền lệ mở đường. Đợt này áp đúng như PLAN dặn — xếp T6 và trỏ về quyết định, **không hỏi lại** — cho 45 mục mới có định danh người còn sống. Sổ §9 lên 238 dòng; T1 thêm 1 mục.

### Dấu « » và chú giải từ khó phủ nốt tab Quốc gia

`src/quocgia.ts` đổi từ `esc`/`escKho` sang `escVan`/`escVanKho` của `popup-noi-dung` ở 6 chỗ dựng thẻ (phim tài liệu, danh nhân, phim giáo dục, nhạc, địa danh). Trước đó hai cơ chế đã chạy ở popup lớp phủ và hồ sơ tỉnh nhưng **không** ở tab Quốc gia — nên cùng một chuỗi «X» hiện nghiêng ở chỗ này và hiện nguyên dấu ở chỗ kia.

### Ca chốt sổ — geocode, một lỗ hổng cổng, và 94 Mẹ về đúng lớp

**94 Mẹ VNAH đặt nhầm lớp — chủ dự án chọn phương án A, đã chuyển.** `anh-hung-can-hien-dai` **509 → 415**, `me-vnah` **65 → 159**. Các mục vốn đã mang `loai: "me-vnah"` và id tiền tố `me-vnah-` nhưng nằm ở lớp anh hùng, nên bật lớp «Mẹ Việt Nam Anh hùng» chỉ ra 65/159 Mẹ — lớp riêng nói dối người dùng suốt từ trước. Không trùng một người nào (0 trùng id, 0 trùng tên): đặt nhầm lớp, không phải nhân bản.

Kiểm **trước** khi chuyển, vì đây là chỗ dễ vỡ âm thầm: hai lớp cùng lược đồ · 0 va id · 0 dòng sổ §9 trỏ tới 94 mục · 0 dòng `MIEN_TRU_CO_HO_SO` · 0 lần id xuất hiện ở tệp nào ngoài lớp nguồn · **cả 5 script có danh sách tệp cứng** (`gen_section9`, `gen_section9_tiers`, `promote_curated`, `commons_photos`, `validate_overlays`) **đều đã liệt `me-vnah.json`** — nếu thiếu thì 94 mục lặng lẽ rơi khỏi sàng §9. Màu không đổi: lớp đích dùng `#db2777` đúng bằng màu biểu thức `match` của lớp nguồn vốn gán; nhánh ấy nay là mã chết, đã gỡ.

Nghiệm thu bằng **trình duyệt thật**, không chỉ `tsc`: probe CDP đếm điểm thật sự nạp vào nguồn — `overlay-me-vnah` **159**, `overlay-anh-hung-can-hien-dai` **415**, mục đã chuyển có mặt ở lớp đích, **0 sót**; `verify:chuquyen` 13/13 xanh khi bật cả 35 lớp.

**`wikidata.org` lọt qua cả 14 cổng từ trước tới nay.** `validate_nguon_cam` chỉ bác `wikipedia`/`wikisource`/`wikiwand`; `validate_overlays` chỉ đòi «≥1 nguồn ngoài Wikipedia» — nên một mục dẫn **thêm** Wikidata vẫn xanh sạch. Thực tế đang ở tình trạng đó: 3 mục `di-tich-qgdb`, và chính `nguon_chinh` của lớp khai thẳng «Toạ độ: Wikipedia/Wikidata». Đã thêm luật ở **tầng cảnh báo** (không đỏ cổng — dùng cho một toạ độ hiển thị thì có đường bào chữa): **33 → 36** cảnh báo. Hai mục thay được nguồn: `chua-doi-son` và `den-cua-ong` đổi sang node OSM xác nhận độc lập cách vị trí cũ **0,20 km** và **0,16 km**. Ba mục còn lại **cố ý giữ Wikidata** vì chưa có nguồn thay — gỡ trích dẫn mà giữ nguyên con số là giấu xuất xứ.

**Geocode 9 di tích quốc gia bằng OSM**, backlog `cho_toa_do` **563 → 554**. Chi tiết và kết luận «lối OSM đã cạn» ở `PLAN.md`.

**Định nghĩa thang tầng §9 (T1–T6) chuyển ra `CLAUDE.md`** — trước đó chỉ nằm trong `docs/lich-su/four-track-plan.md`, một file đã bị thay thế, và một agent đã mất công tra mới thấy.

⚠️ **Bẫy công cụ, ghi để lần sau khỏi mất buổi:** heredoc của shell trong môi trường này **thu `\\` thành `\`**, bất kể ngôn ngữ đích. Bản vá đầu cho luật Wikidata vì thế ghi ra file một ký tự **BACKSPACE 0x08** thay cho `\b`; regex thành `/<BS>wikidata.org/i` — **có mặt trong file, in ra trông y hệt luật đúng, và không bao giờ khớp**. Cổng chạy xanh, số cảnh báo không đổi, không ai biết. Dính ba lần trong một ca ở ba ngữ cảnh khác nhau, kể cả ở chuỗi neo dùng để tìm-thay-thế. **Luật rút ra: thêm một luật cổng thì phải kiểm số ca bắt được có TĂNG đúng số ca đã biết trước** — «luật có mặt trong file» không chứng minh luật chạy.

---

## 2026-08-27 — Mở rộng 16 agent song song, hai ca: +608 mục lớp phủ, sa đồ phủ kín 267/267, và một cổng bị bịt lỗ

| Chỉ số | Giá trị | Đo bằng |
|---|---|---|
| Mục lớp phủ | **2.903 → 3.511** (+608), chạm **32/35 lớp** | đếm `items[]` từng file |
| File dữ liệu · tổng mục | **351 → 378** · **6.087 → 6.722** | `_index/catalog.json` |
| Sa đồ chiến dịch | **240 → 267** (+27), **phủ kín 267/267** | `battles/_index.json` |
| Trận trong lớp phủ THIẾU sa đồ | **14 → 0** | đối chiếu id lớp phủ ↔ `battles/` |
| Trích văn tịch nguyên văn | **167 → 242 đoạn** / **90 → 153 trận** | `verify_trich_van_tich.mjs` |
| Trích dẫn cổng KHÔNG đối chiếu được | **7 → 0** | `verify_trich_van_tich.mjs` |
| Sa đồ còn nền trơn (thiếu `dia_hinh`) | **1 → 0** | quét `battles/*.json` |
| id trùng xuyên 35 lớp | **0** | `validate_overlays.mjs` |
| Cổng dữ liệu | **14/14 xanh** | `npm run validate` |
| Chủ quyền Hoàng Sa – Trường Sa | **13/13 thời kỳ**, kể cả khi bật 35 lớp phủ | `verify_chu_quyen.mjs` (probe Chrome) |
| Build | `tsc` exit 0 · `vite build` xanh | `npm run build` |

**Lớp mở rộng mạnh nhất**: di sản phi vật thể +37 (27→64) · bảo vật quốc gia +36 · di tích cấp tỉnh +35 · Mẹ VNAH +30 · di tích cách mạng +28 · anh hùng cận-hiện đại +24 · danh nhân văn hoá +24 · công trình kỷ lục +22 (14→36, lớp mỏng nhất cũ) · nghệ nhân di sản +22 · nghĩa sĩ Cần Vương +22. **Ba lớp không chạm**: `ban-do-co` (cần ảnh quét, không phải việc tra cứu), `unesco` (đã đủ), `khoa-bang-danh-nhan` (167 mục, đã dày).

**Sửa dữ liệu cũ có bằng chứng**: 5 di tích quốc gia đặc biệt bị gắn nhầm `dot: 10` → **`dot: 11`** (ATK II Hiệp Hòa, Căn cứ Cái Chanh, Đền An Xá, Đình Hạ Hiệp, Gành Đá Đĩa). Đối chiếu raw HTML `xaydungchinhsach.chinhphu.vn`: đợt 11 = QĐ 2280/QĐ-TTg 31/12/2020 đúng 7 di tích, đợt 10 = 7 di tích. Sau sửa: đợt 10 = 7, đợt 11 = 7, tổng lớp = 153 khớp danh sách chính thức. Mỗi mục có `ghi_chu_bien_tap` ghi rõ căn cứ.

**Cổng `verify_trich_van_tich.mjs` bịt hai lỗ hổng** (`scripts/verify_trich_van_tich.mjs`):
1. Toàn bộ trích dẫn nguồn `qdnd.vn` báo "không tải được" — CDN chống bot trả 302 trỏ về chính URL kèm `Set-Cookie` thử thách, `curl -L` không giữ cookie nên lặp tới trần 50 hop. **Và exit code vẫn 0** → cổng im lặng cho qua đúng thứ nó không với tới. Vá bằng cookie jar (`-b`/`-c`) + UA trình duyệt đầy đủ, cộng khối tổng kết cuối in riêng danh sách "CHƯA được máy đối chiếu".
2. Sau khi (1) thông, lộ ra một báo động giả: bước `.replace(/<[^>]+>/g, " ")` biến thẻ đóng sát dấu câu (`…1968</a>, mũi…`) thành `1968 , mũi` — lệch khỏi trang thật, **tố oan một đoạn trích chính xác**. Vá bằng `.replace(/\s+([,.;:!?…])/g, "$1")` đặt trong `tai()` (dọn rác do chính bước lột thẻ tạo ra), **cố ý KHÔNG đặt trong `chuan()`** vì `chuan()` áp cho cả hai vế — thêm luật ở đó là nới tiêu chuẩn so khớp cho mọi đoạn trích.
Kết quả sau vá: **213 khớp · 0 lệch · 0 không tải được**, kiểm hồi quy không ca nào tụt.

**Phát hiện về chất lượng dữ liệu do agent sinh — đo được, không phải cảm tính.** Mọi agent tự soát lại việc mình vừa báo là xanh cả 4 cổng đều tìm ra lỗi thật: **22% · 23% · 31% · 31% · 38% · 67%**. Chi tiết cơ chế, hạng mục rủi ro xếp hạng, và các luật rút ra: xem khối đợt 2026-08-27 trong `PLAN.md`.

**Ca chiều — soát chéo có hệ thống.** Ca sáng đo tỉ lệ sai bằng **tự soát**; ca chiều đổi sang **soát chéo**: mỗi agent soát việc của agent khác, theo một file luật chung (`LUAT-DOT2.md`, 13 mục) phát trước khi làm thay vì nhắc miệng giữa chừng. Tỉ lệ sai tụt rõ và tụt có lý do:

| Khối soát chéo | Tỉ lệ sai | Ghi chú |
|---|---|---|
| 56 danh hiệu `anh-hung-can-hien-dai` | **1,8%** (1/56) | bậc 3 cho 20/24 mục |
| 21 danh hiệu `danh-nhan-van-hoa` + `bao-tang` | **4,8%** (1/21) | lỗi duy nhất là một Giải thưởng Hồ Chí Minh không có thật |
| 22 danh hiệu dtts · nghệ nhân · danh y | **13,6%** (3/22) | **0/17 lỗi ở danh hiệu**; cả 3 lỗi ở địa chỉ/số đo/tuổi |
| 53 mục tín ngưỡng | **17%** (9/53) | |
| 27 file sa đồ | **15%** (4/27) | gồm một ca bịa "Đặc khu Quảng Ninh 20/4/1979" |
| 21 khẳng định `tri-thuc-khoa-hoc` | **~25%** | lỗi dồn ở tên cơ quan và số "hơn X" thổi phồng |
| 43 mục quân sự · vua chúa (tự soát) | **46,5%** (20/43) | tự soát vẫn cao hơn soát chéo |

**Kết luận đáng giữ: danh hiệu nhà nước hoá ra là hạng mục ĐÚNG nhất khi được soát bằng bậc 3, không phải sai nhất.** Ca sáng xếp nó rủi ro số 1 vì ba ca bịa; ca chiều soát 17 khẳng định danh hiệu ở một khối thì **đúng 17/17**, và lỗi rơi hết sang địa chỉ cấp thôn, số đo, tuổi — tức hạng mục #3–#4. Lý do: danh hiệu có **văn bản gốc kiểm được** (Quyết định Chủ tịch nước, Quyết định Bộ VHTTDL có danh sách tên đầy đủ), còn "thôn Dê Dàng" hay "86 tuổi" thì không có văn bản nào để đối chiếu. **Hạng mục nguy hiểm không phải hạng mục quan trọng nhất, mà là hạng mục KHÔNG CÓ NGUỒN ĐÓNG để đối chiếu.**

**Bốn ca đáng ghi lại:**
- `ha-quang-voc` — được gán "truy tặng Anh hùng LLVTND"; đọc toàn văn bài `nhandan.vn` thì chữ "Anh hùng" chỉ nằm trong tiêu đề mô tả **đơn vị** ("đặc công Rừng Sác Anh hùng"), không phải danh hiệu cá nhân. Và `ghi_chu_bien_tap` cũ **cũng đã bị nhiễm lỗi bịa** — nó tự khẳng định "nguồn xác nhận được truy tặng". Ghi chú biên tập không miễn nhiễm.
- `le-van-cong` — mức tạ ghi 181kg, nguồn ghi 183kg. 181,5kg là kỷ lục Incheon 2014. **Con số có thật, gắn nhầm sự kiện** — không cổng nào bắt được.
- `bui-hien` — năm sinh ghi 1919, nguồn ghi nguyên văn "(1909 – 2009)". Sai 10 năm.
- `to-ngoc-thanh` — ghi "42 tập dân ca"; nguồn có "12 tập phổ biến" + "30 tập chuyên đề" và **không có số 42 nào**. Agent tự cộng rồi ghi như số đọc được.

**Ba mục bị xoá theo một luật sai, cứu lại được cả ba.** Luật cũ "trang trống → xoá" bị bác sau ca `mod.gov.vn` (đặt cookie rồi `window.location.reload()`, curl thấy rỗng trong khi trang đầy đủ). Luật mới: chỉ xoá khi **NXDOMAIN xác nhận bằng cả `nslookup` lẫn `curl`**, hoặc **trang mở được nhưng không nhắc đối tượng**. Áp lại: `dao-nguyen-pho` (SSL hết hạn + nginx trả 404 giả cho non-browser — domain sống ở 27.71.228.229), `le-khiet` (404 một URL, domain sống), `nguyen-van-giap` (NXDOMAIN thật, nhưng tìm được nguồn thay của GS Đinh Xuân Lâm). Cả ba viết lại dày hơn bản cũ, và `dao-nguyen-pho` còn phát hiện **nguồn nhà nước tự vênh năm mất 1907/1908** — đã nêu cả hai theo bất biến #4.

**Va chạm ghi song song — và cổng nào bắt được nó.** Ba file bị hai agent cùng ghi (`di-san-phi-vat-the`, `huyen-su-khai-quoc`, `nghe-nhan-di-san`) do phân việc chồng nhau. Các agent tự phát hiện và tự rút. Bài học kỹ thuật đáng giữ, do `khoabang-suthan` rút ra: **grep `entries-index.json` KHÔNG đủ khi nhiều agent chạy song song** — index là ảnh chụp cũ, không thấy file vừa bị sửa sống trên đĩa. `validate_overlays.mjs` quét file sống mới là cổng thật.

**Quyết định của chủ dự án — tầng §9 mới.** 10 mục thiếu niên cứu người 2023–2026 (8/10 còn sống, ghi họ tên thật + lớp + trường) không khớp tầng nào trong T1–T5. Chủ dự án quyết **giữ nguyên, nêu tên thật, cho publish**. Đã nâng 10 mục `draft → reviewed` (lần nâng hợp lệ duy nhất của đợt — `docs/lich-su/four-track-plan.md` quy định việc nâng là của chủ dự án), mở **tầng T6 = trẻ vị thành niên còn sống, tên thật**, đăng ký 8 mục vào `docs/section9-sensitive.json` (181 → 192 dòng).

---

## 2026-08-26 — Sa đồ diễn như phim · một trình dựng duy nhất · bản đồ cổ phủ được lên bản đồ

| Chỉ số | Giá trị | Đo bằng |
|---|---|---|
| Trận dùng trình dựng tổng quát | **240/240** (trước: 239) | `validate_battles.mjs` |
| Dòng gỡ khỏi `battle.ts` | **−133** | `git diff --stat` |
| Khoá `buoc[].hien` được cổng đối chiếu | **2.456** trên 240 hồ sơ · **0 lệch** | `validate_battles.mjs` |
| Tấm bản đồ cổ phủ được lên bản đồ | **2** · **4 điểm neo** render | probe Chrome |
| Nút dưới 44px (sa đồ · hành trình · topbar) | **15 → 0** | `getBoundingClientRect()` Chrome |
| Cổng dữ liệu | **14/14 xanh** | `npm run validate` |
| Chủ quyền hiển thị | **13/13 thời kỳ** | `npm run verify:chuquyen` |
| Type check · build | **exit 0 · xanh** | `npx tsc --noEmit` · `npm run build` |

### 1. `src/bandoco.ts` — bản đồ cổ georef thành LỚP DỮ LIỆU

Trước: đúng một tấm Taberd 1838 gắn cứng trong `main.ts` — URL ảnh và 4 góc là
hằng số TypeScript. Thêm tấm thứ hai nghĩa là sửa mã. Nay danh sách đọc từ
`media/ban-do-co.json`: tấm nào mang khối `georef` là tự xuất hiện trong bảng lớp,
**thêm tấm mới chỉ còn là việc dữ liệu**. Kèm điểm neo «tên xưa ↔ tên nay» bấm ra
popup và thanh độ mờ riêng từng tấm. Nạp lười: chỉ fetch khi người dùng mở mục.

Tấm thứ hai nạp trong đợt này — Vandermaelen 1827 «Partie de la Cochinchine» —
phải quy đổi kinh tuyến: lưới in trên tờ theo **kinh tuyến Paris**, cộng 2,337° ra
Greenwich. Đối chiếu kiểm tra: Nha Trang trên tờ ra 109,24°Đ, thực tế 109,19°.
`validate_media.mjs` gác khối `georef` — 4 góc phải nằm trong khung Đông Nam Á,
bắt buộc khai `can_cu` (đo lưới thế nào) và `ghi_chu` cảnh báo, và hiện chỉ chấp
nhận `do_chinh_xac: "xap-xi"` vì chưa tấm nào đạt mức trắc địa.

🔴 **Một lỗi chủ quyền THẬT bắt được bằng trình duyệt, không phải bằng đọc mã.**
Bản đầu chèn raster trước `${ERAS[0].id}-label`. Lớp đó **sinh lười**: lúc mở trang
chỉ `era-34` tồn tại, nên hàm trả `undefined` và MapLibre chèn ảnh scan **lên trên
cùng** — phủ mất nhãn Hoàng Sa / Trường Sa. Đo được: raster @20–21 còn
`chu-quyen-labels` @19. `tsc` xanh, console sạch, cổng dữ liệu xanh — không thứ nào
thấy được. Chữa bằng `truocLopNhan()`: tra lớp **symbol đầu tiên của style hiện
tại** ngay lúc bật tấm (nền bản đồ dự án không có nhãn nào, nên lớp symbol đầu tiên
luôn là nhãn dự án tự vẽ). Đo lại: raster @5–6, `chu-quyen-labels` @21, hai quần đảo
vẫn render khi bật cả hai tấm phủ.

### 2. Sa đồ diễn như phim — 5 hiệu ứng, tất cả tắt được

- **Camera thu phóng theo bước**: mỗi bước lượn vào cụm phần tử đang hiện. Chỉ là
  `transform` CSS trên `<g class="sd-cam">` nên toạ độ dữ liệu và thuật toán xếp
  nhãn (`getBBox` đo hệ toạ độ cục bộ) không hề biết đến nó. Trần hệ số **1,5** đo
  bằng mắt trên Điện Biên Phủ: 1,75 zoom sát tới mức nửa khung là đất trống.
- **Nút ▶ Phát** tự chuyển bước 5 giây/bước; mọi thao tác tay dừng nó; đứng ở bước
  cuối mà bấm Phát thì chiếu lại từ đầu.
- **Vạch hành quân** chạy dọc thân mũi tên — tối đa 3 mũi/bước vì `dashoffset` tốn
  paint (không compositor-only).
- **Pop-in «xuất trận»** cho phần tử MỚI hiện ở bước này (mũi tên đã có animation vẽ
  dần riêng, không chồng hai hiệu ứng).
- **Chớp giao chiến + rung khung** khi mũi tên có phe cắm tới gần (<95 đơn vị) một
  khối phe kia đang hiện. Suy từ dữ liệu sẵn có, **không thêm trường mới**; ngưỡng
  khoảng cách chính là phép né ca «mũi tên rút lui» — rút thì không chĩa vào ai.

`prefers-reduced-motion: reduce` tắt sạch cả năm; camera nhảy thẳng, không bay lượn.

### 3. Gỡ trình dựng vẽ tay — và dựng cổng thay chỗ nó

`bach-dang-938` là hồ sơ cuối cùng còn dùng SVG vẽ tay riêng. Bản đó thiếu cả 4 thủ
pháp làm đẹp lẫn `veNenNhan()`, và mọi hiệu ứng mới đều bỏ qua nó. Chuyển thành 4
khối `dia_hinh` + 9 `phan_tu` theo đúng lối `bach-dang-981` và `bach-dang-1288` đã
dùng cho cùng cốt truyện; **`coc-ngam`/`coc-lo` gộp về MỘT bãi cọc** — ngầm hay lộ
là việc của con nước, không phải hai vật thể. Dải rừng hai bờ có căn cứ trong chính
trích văn tịch của hồ sơ («cây cối um tùm che lấp bờ bến» — Cương mục). Nội dung 5
bước, nguồn, trích văn tịch giữ nguyên từng ký tự.

Gỡ được **133 dòng** `battle.ts`. Nhưng gỡ trình dựng tạo ra hai kiểu hỏng **CÂM**,
nên `validate_battles.mjs` nhận hai luật mới thay chỗ:

1. `sa_do_kieu` **phải** là `"tong-quat"` — thiếu trường thì render RỖNG, console sạch;
2. mọi khoá `buoc[].hien` phải có trong `phan_tu[]` — gõ sai một khoá thì phần tử đó
   lặng lẽ không hiện, dữ liệu vẫn hợp lệ hoàn toàn.

Đo lúc thêm cổng: **240 hồ sơ / 2.456 khoá `hien` — 0 lệch.**

**Vòng đo đầu bắt 2 cặp nhãn chồng nhau** vì nhãn «Bãi cọc vạt nhọn bịt sắt, đóng
ngầm dưới lòng sông» dài ~500px trên khung 1000px. Rút gọn nhãn + nới bố cục, đo
lại còn 0. Quét lô mẫu 18/240 trận trải đều năm 40→1288 (nạp lại trang mỗi 6 trận,
theo bài học cũ về trang nặng dần): tất cả đúng số bước / số lớp, console sạch.

### 4. Hành trình → Màn B đúng trận

Nút «Xem sa đồ trận này» trong một chặng hành trình trước đây bấm hộ nút mở Màn A —
người dùng rơi vào danh sách 240 trận và phải tự tìm. Nay `journey.ts` phát
`CustomEvent("sado:mo-tran")` kèm `battle_id`; `battle.ts` đã nghe sẵn từ trước.

### 5. CSS mồ côi — và cái nó làm lộ ra

`journey.ts` nay chỉ phát class `jn-*`, `battle.ts` chỉ phát `sd-*`, nên 9 bộ chọn
trong `style.css` không còn mã nào sinh ra. Xoá. **Giữ lại đúng hai thứ PLAN đã
cảnh báo**: `.journey-stage` (figures3d đọc kích thước container qua nó — mất là
canvas Three.js co về 0px) và `.tide-indicator`.

🔴 Xoá xong lộ ra chuyện lớn hơn: **`2.75rem` không phải 44px.** `theme.css` đặt
`html { font-size: 0.94rem }` nên 1rem = 15,04px và 2.75rem ra 41,4px. `style.css`
đã sửa từ 2026-08-05, nhưng ba file khai LẠI khối vùng chạm bằng `rem` trần — mỗi
file kèm một chú thích nói mình đang theo «luật 44px». Đo Chrome thật:

| Khối | Trước | Sau |
|---|---|---|
| `sado.css` — 5 chấm bước + 4 nút điều khiển + nút quay lại | 41×41 (`min-height` 41,36px) | **44×44** |
| `hanhtrinh.css` — ◀ ▶ | 41×41 | **44×44** |
| `hanhtrinh.css` — «Toàn bộ lộ trình» | 422×41 | **422×44** |
| `theme.css` — menu «Khám phá» | 101×41 | **101×44** |
| `theme.css` — ô chọn thời kỳ | 249×41 | **249×44** |

Nay không còn `min-height: 2.75rem` trần nào trong `src/*.css`.

---
## 2026-08-25 — Chú giải từ khó cho trẻ em + lớp phủ «Bản đồ cổ»

| Chỉ số | Giá trị | Đo bằng |
|---|---|---|
| File dữ liệu | **348** (+1) | `catalog.json` sau `build:index` |
| Tổng mục | **5.628** (+35) | như trên |
| Lớp phủ bản đồ | **35** (+1) | bảng lớp trên màn hình |
| Bảng từ khó trẻ em | **187 cụm** · đánh dấu **4.779** lượt | đo trên 5.111 khối `mo_ta`/`cong_trang`/`loi_binh` |
| Bản đồ cổ | **19 tấm** (+1) · **34 điểm neo** · **15 địa điểm** | `validate_media.mjs` |
| Cổng dữ liệu | **13/13 xanh** | `npm run validate` |
| Chủ quyền — dữ liệu · hiển thị | **xanh · 13/13 thời kỳ** | `audit_sovereignty.mjs` · `verify:chuquyen` |
| Type check · build | **exit 0 · xanh** | `npx tsc --noEmit` · `npm run build` |

### 1. `src/tu-kho-tre-em.ts` — chú giải từ khó bấm-ra-xem

`tu-vung-tre-em.ts` đã đổi NHÃN lớp phủ sang tiếng trẻ em, nhưng phần chữ nặng nhất vẫn nguyên: `mo_ta` của 5.111 khối văn viết bằng ngôn ngữ hồ sơ di sản. Viết lại 5.111 khối là việc nhiều tháng; chú giải TỪ làm được ngay và **không đụng một chữ nào của bản gốc** — người lớn vẫn đọc đúng câu văn cũ, chế độ người lớn trả về đúng `esc()` không thêm một byte.

Bảng **187 cụm**, chọn theo ba luật **đo trên dữ liệu thật** chứ không liệt kê theo trí nhớ:

1. **Chỉ nhận cụm đa âm tiết** — loại «phủ» (285 lần), «châu» (273), «tổng» (247), «trấn» (163), «lộ» (98), «then» (51), «chèo» (21) vì đa nghĩa. Chú giải sai tệ hơn không chú giải.
2. **Nghĩa phải đúng trong MỌI ngữ cảnh của kho** — «duy tân» viết bao được cả phong trào lẫn niên hiệu vua nên giữ; từ nào không bao được thì bỏ.
3. **Có mặt thật ≥2 lần.**

⚠️ **Lượt soát khớp giả bắt được ba lỗi tên riêng bị chú giải như từ chung**: «Nhà thơ Nguyễn **Thế Kỷ**», «châu Nam **Bố Chính**», «Vân **Nam tiến** đánh». Vá bằng `hoaLienTruoc()` — bỏ qua cụm viết hoa nằm giữa chuỗi chữ hoa, **cố ý không nhận dấu chấm** làm chỗ nối vì sau dấu chấm là câu mới, chữ hoa ở đó là hoa đầu câu. Cắt thêm 5 mục không bao được ngữ cảnh, nới nghĩa «kỵ binh» (còn dùng cho đơn vị cơ động nhanh) và «thái y» (còn là «Thái y viện»).

Nối **16 sink**: 10 popup lớp phủ, `tong_quan` + `giai_nghia_ten` + 4 danh sách kể chuyện của hồ sơ tỉnh, Nam tiến, thẻ phim giáo dục. `listKho()` **tách riêng khỏi `list()`** vì cùng hàm đó dựng cả danh sách NGUỒN — gạch chân chú giải giữa một dòng trích dẫn là làm hỏng chính cái đang được trích.

An toàn XSS: dò trên chuỗi THÔ rồi mới `esc()` từng đoạn, nên cụm không cắt vỡ được chuỗi thực thể HTML.

**Nghiệm thu Chrome thật**: hồ sơ Hà Nội **13 chú giải**, khối nguồn **0 nút**; popup Hoành Sơn Quan bung đúng thẻ 💡; đổi sang chế độ người lớn gỡ sạch markup, câu trở về nguyên văn «Chùa dựng thời kinh đô Thăng Long.».

### 2. Lớp phủ «Bản đồ cổ» — địa danh xưa đặt đúng vị trí thật

19 tấm bản đồ cổ trong `media/ban-do-co.json` trước nay chỉ sống trong Thư viện dưới dạng chữ: **0/18 mục có toạ độ**, chưa tấm nào lên bản đồ.

- **`diem_neo[]`** — mỗi bản đồ khai những địa danh nó GHI TRÊN MẶT GIẤY, kèm nơi đó là gì ngày nay và toạ độ thật. **34 điểm neo.** Toạ độ Hoàng Sa/Trường Sa lấy đúng hằng số `audit_sovereignty.mjs` đang dùng.
- **Gom theo ĐỊA ĐIỂM, không theo bản đồ** — quyết định đến từ việc nhìn bản đồ thật: 12 tấm cùng gọi tên quần đảo Hoàng Sa, để mỗi tấm một điểm thì 12 chấm chồng khít; `tachDiemTrung` chỉ dời ≤65 m nên ở zoom thường 11/12 tấm bấm không tới. Gom còn **15 địa điểm**, mỗi điểm mang danh sách mọi bản đồ từng ghi tên nơi đó. Màu **vàng** = nơi có hơn một phía cùng ghi tên.
- **Bổ sung tra cứu**: Hoài Đức phủ toàn đồ (1831) mở vỉa ra ngoài mảng chủ quyền · «Đại Hải» của Hồng Đức bản đồ, KHÔNG neo vào Bãi Cát Vàng vì mô tả dải cát chỉ đến qua bản chép đời sau · Bản Quốc Địa Đồ **vênh niên đại 1881 ↔ 1853 (Khải đồng thuyết ước), GIỮ CẢ HAI** · Hải Quốc Đồ Chí ghi rõ chỗ vênh «Vạn Lý Trường Sa»/«Thiên Lý Thạch Đường» chưa phân định được tên nào ứng quần đảo nào.
- ⚠️ **KHÔNG CÓ BẢN ĐỒ NÀO TRƯỚC THẾ KỶ XV** — nghề vẽ bản đồ nhà nước ở Việt Nam bắt đầu từ Hồng Đức bản đồ (1490). Văn Lang, Âu Lạc, Bắc thuộc, Lý – Trần không để lại bản đồ nào, và dự án KHÔNG dựng bản đồ phỏng đoán để lấp chỗ trống.
- **Cổng mới** trong `validate_media.mjs`: điểm neo phải đủ `ten_xua`/`ten_nay`/`ghi_chu`, toạ độ trong khung Biển Đông – Đông Dương, `do_tin_cay ∈ {cao|trung|thap}`; tệp lớp phủ sinh ra phải khớp bản gốc. **Đã thử ca dương tính cả hai — cổng đỏ đúng chỗ.**

🔴 **Lỗi chỉ Chrome thật mới lộ**: MapLibre chuỗi hoá mọi giá trị **lồng** trong feature `properties`, nên `ban_do_ghi[]` tới hàm dựng popup dưới dạng chuỗi JSON, `arr()` trả mảng rỗng và popup hiện **«Xem 0 tấm bản đồ»**. Không lỗi console, `tsc` xanh, `build` xanh. Vá bằng `goSerialize()` ở tầng parse.

**Nghiệm thu Chrome thật**: mũi nam Hải Nam gom **5 tấm** (1635·1717·1737·1904·1905), Hoàng Sa gom **12 tấm** (1613→1881) đủ 12 dòng; chú giải từ khó trẻ em chạy luôn trong popup («cương vực?»); console sạch.

**Commit**: `151fdc2` (chú giải từ khó) · `4884ca3` (bản đồ cổ).

---

## 2026-08-24 — Hướng dẫn thao tác cho trẻ em + chủ đề «Sách học ngày xưa»

| Chỉ số | Giá trị | Đo bằng |
|---|---|---|
| File dữ liệu | **347** (+2) | `catalog.json` sau `build:index` |
| Tổng mục | **5.593** (+43) | như trên |
| Chủ đề thư viện | **15** (+1) · **765 tác phẩm** | thấy trên màn hình thư viện |
| Cổng dữ liệu | **13/13 xanh** | `npm run validate` |
| Chủ quyền — dữ liệu · hiển thị | **xanh · 13/13 thời kỳ** | `audit_sovereignty.mjs` · `verify:chuquyen` |
| Type check · build | **exit 0 · xanh** | `npx tsc --noEmit` · `npm run build` |

### 1. `src/huong-dan.ts` — «Cầm tay chỉ việc» + «Sổ tay thám hiểm»

Lỗ hổng đóng lại: chế độ trẻ em trước đó chỉ đổi màu và cỡ chữ. `grep -rn "tour\|onboard\|huong-dan\|welcome" src/` ra **0** — không có một cơ chế chỉ đường nào, đứa trẻ mở trang lên là đối diện bản đồ 34 lớp phủ và thanh trượt 4000 năm.

- **10 bước cầm tay chỉ việc**: lớp che khoét sáng đúng phần tử THẬT trên màn hình + bong bóng lời Lạc & Âu. **Không có nút «Tiếp»** — mỗi bước nghe một sự kiện thật của ứng dụng và chỉ qua khi người dùng tự làm được.
- **Sổ tay 17 nhiệm vụ** (`#huongdan-panel`, panel thứ 12): cảm biến chạy nền từ lúc nạp trang, nên việc trẻ tự mò ra trước khi mở sổ tay vẫn được tính. Tiến độ trong `localStorage`, không PII.
- **Chữ hai bản**: `loiBe` cho trẻ, `loiNguoiLon` cho người lớn; đổi chế độ giữa chừng thì vẽ lại đúng bản. Lời mời lần đầu CHỈ hiện ở chế độ trẻ em.
- `pointer-events: none` trên lớp che là **ràng buộc**, không phải tinh chỉnh: bỏ đi là chặn chính thao tác mà bước hướng dẫn đang bảo trẻ làm.

**Ba lỗi bắt được bằng Chrome thật, không phải bằng đọc mã** — cả ba đều build xanh, `tsc` xanh, và đều hỏng khi chạy:

| Lỗi | Triệu chứng | Nguyên nhân |
|---|---|---|
| Bước «bấm vào tỉnh» bất khả thi | Bước trước vừa bảo kéo về thời Âu Lạc, mà thời ấy KHÔNG có tỉnh nào — bấm chỉ ra popup cương vực | Thứ tự bước sai. Đảo «bấm bản đồ» lên trước, và nhận CẢ popup cương vực làm bằng chứng |
| Bấm vạch mốc không tính là «kéo thanh thời gian» | Thời kỳ đổi thật mà bước vẫn treo | `moc-lich-su.ts` gán thẳng `.value` rồi gọi `setPeriod` — KHÔNG bắn `input`. Thêm cảm biến quan sát chữ `#period-label` |
| Huy hiệu nhảy **1/17** ngay khi mở trang | Chưa ai làm gì đã có một nhiệm vụ tick | Nhãn thời kỳ đổi từ «Đang tải dữ liệu…» sang tên thời kỳ — cảm biến đọc đó là người dùng đổi thời kỳ. Lấy lại mốc so sánh khi chữ cũ còn là chỗ giữ chỗ |

Nghiệm thu trên Chrome thật (dev server): mời lần đầu → 10 bước → bước 1 xong bằng cú bấm vào Tây Ninh, bước 2 xong bằng cú bấm VẠCH MỐC (đường trước đây hỏng), bước 3 xong bằng chip «Di sản & Di tích»; sổ tay 5/17 rồi 6/17; đổi sang chế độ người lớn thì bảng vẽ lại đúng bản chữ người lớn; console sạch; nhãn **Hoàng Sa + Trường Sa** hiện đủ trong mọi ảnh chụp.

### 2. Chủ đề thư viện thứ 15 — «Sách học ngày xưa» (26 mục)

- `sgk-xua-tho.json` — **17 bài thơ nguyên văn**, từ Pháp Thuận (915–990) tới Thâm Tâm (1917–1950). Toàn bộ đã hết thời hạn bảo hộ.
- `sach-hoc-xua.json` — **9 bộ sách** dạng giới thiệu: Quốc văn giáo khoa thư · Luân lý giáo khoa thư · Việt Nam sử lược · Quốc văn trích diễm · Việt Nam văn học sử yếu · Việt Nam thi văn hợp tuyển · Cổ học tinh hoa · Tục ngữ phong dao · Truyện cổ nước Nam.
- `ca-dao-tuc-ngu.json` **127 → 143**: 16 bài ca dao – tục ngữ vỡ lòng. Lỗ hổng tìm ra bằng cách đếm chứ không phải đoán — 121/127 mục cũ đều neo theo tỉnh, nên toàn bộ ca dao phổ quát (*Công cha như núi Thái Sơn*, *Bầu ơi thương lấy bí cùng*, *Con cò mà đi ăn đêm*, *Thằng Bờm*…) thiếu sạch.
- Hai trường mới trên lược đồ `Poem`: `sach_xua` (bộ sách đã in bài này) và `giai_nghia[]` (từ khó → nghĩa, hiện ra bằng `<details>` — thơ cổ dày chữ Hán-Việt, không giải nghĩa thì trẻ đọc hết bài vẫn không hiểu).

**Cổng bản quyền mới trong `validate_literature.mjs`**: chủ đề này in NGUYÊN VĂN thơ đầu thế kỷ XX nên ranh giới bản quyền là chỗ dễ vượt nhất kho. Validator đọc năm mất từ chuỗi `tac_gia` và đỏ cổng nếu > 1975 (Điều 27 Luật SHTT: đời tác giả + 50 năm). Trần Tuấn Khải †1983, Thế Lữ †1989, Vũ Đình Liên †1996 vì thế không thể lọt vào tệp này.

Nguồn: Báo Sài Gòn Giải Phóng · Báo Thế giới và Việt Nam · NXB Trẻ · Báo Công an Nhân dân · NXB Chính trị quốc gia Sự thật · Báo Hưng Yên · Báo Dân Việt · Tạp chí Công dân và Khuyến học · Báo Pháp Luật TP HCM · VietNamNet · Báo Người Lao Động — không mục nào dựa vào wiki hay kho thơ cộng đồng.

---

## Ảnh chụp hiện trạng — 2026-08-11 (cuối phiên «làm hết kế hoạch»)

| Chỉ số | Giá trị | Đo bằng |
|---|---|---|
| File dữ liệu | **344** | `catalog.json` (build:index tươi) |
| Tổng mục | **5.398** | như trên |
| Trận đánh / mốc thời gian | **251 / 196** | đếm file |
| Cổng dữ liệu | **13/13 xanh, exit 0** | `npm run validate` |
| Chủ quyền hiển thị | **13/13 thời kỳ** | `verify:chuquyen` (trên Vite 6) |
| Smoke | **9 đạt · 0 hỏng** | `npm run smoke` (trên Vite 6) |
| Draft §9 còn giữ | **16 CHỦ Ý** (2 sensitive-list + 14 chờ Q3) + 155 video kênh ngoài nhà nước | script promote9 |
| URL ảnh sống | **551/551 sau vá** (548 sống + 3 vá từ hỏng) | quét tuần tự 1,1 s/URL |
| npm audit prod | **0 lỗ hổng** | `npm audit --omit=dev` |

Phiên 2026-08-11 (11 commit `b03cad2`→`0946ce2`): UI học Google Maps (chip bar · search pill · permalink) · thuật toán bản đồ (va chạm icon theo zoom · tách điểm trùng render-time) · +52 mục dữ liệu 4 agent + 15 video giáo dục · §9 nâng 1.413 · meta-CSP · Vite 6.4.3 · id cho 2 sổ đăng ký · 4 hex cuối lên token · aria-live hồ sơ tỉnh · email cá nhân ra khỏi User-Agent.

---

## Ảnh chụp hiện trạng — 2026-08-03

| Chỉ số | Giá trị | Đo bằng |
|---|---|---|
| File dữ liệu | **98** (.json + .geojson) | kiểm kê `public/data/**` |
| Tổng mục | **4.531** | như trên |
| Dung lượng dữ liệu | **8.134.365 byte** (7,76 MB) | như trên |
| Lớp phủ bản đồ | **34 file / 2.347 mục** (52% toàn bộ) | như trên |
| Lỗi parse JSON · BOM | **0 · 0** | như trên |
| Cổng dữ liệu | **12/12 xanh** | `npm run validate` |
| Bất biến chủ quyền, mức hiển thị | **13/13 thời kỳ xanh** | `npm run verify:chuquyen` — Chrome headless |
| Type check | **exit 0** | `npx tsc --noEmit` |
| Mục thiếu nguồn cấp mục | 898 (19,8%) — trong đó 622 có nguồn cấp file | kiểm kê schema |

Ba file `boundaries/*.geojson` đều có đủ 5 feature chủ quyền: **Hoàng Sa, Trường Sa, Thổ Chu, Bạch Long Vĩ, Phú Quý** — đúng bất biến §1.

---

## Dữ liệu

### Huyền sử · danh nhân
- Đợt 1 Huyền sử khai quốc + Tứ bất tử + Hải đội Hoàng Sa — `huyen-su-khai-quoc.json` (~10 mục). Lớp này giữ riêng ở Phase 3 vì chứa nội dung chủ quyền.
- Đợt 2 Anh hùng chống Bắc thuộc — `khoi-nghia-bac-thuoc.json`, 8 mục, commit `c615d25`.
- Đợt 3 Khoa bảng — `khoa-bang-danh-nhan.json`, 9 mục.
- Đợt 5 Danh tướng kháng chiến — `danh-tuong-khang-chien.json`, 7 mục.
- Dọn 25 link Wikipedia khỏi `di-tich-qgdb.json`.
- Sóng 3 (`f08c043`): `chien-dich-tran-danh.json` 17 trận + `danh-nhan-cac-trieu.json` 11 danh nhân, sạch Wikipedia.
- v2.2 (`9c48347`): +36 danh nhân (24 anh hùng cận–hiện đại, 12 trạng nguyên). Cương vực Việt cổ 4 thời kỳ (`cf92566`).
- Sóng mở rộng 2026-07-20 (`98fe0d3` + `878b85b`): +51 mục / 4 lớp — khởi nghĩa kháng chiến 20, danh nhân văn hoá cận hiện đại 15, thành hoàng danh thần 6, trạng nguyên khoa bảng +10.
- Sóng 19 (`43c8537`): +37 danh nhân, 3 lớp mới.

### Chiến dịch mở rộng vô hạn
- Sóng 1–19 cộng các sóng chuyên đề: Đình–Đền–Miếu · Phi vật thể–Chùa–Lăng · Nhà cổ–Hang–Bảo tàng · Trường–Thuỷ lợi–Biển đảo · Khảo cổ–Dinh thự · Chiến tranh + Danh hiệu cổ · Danh thắng + Kỷ lục · Kiến trúc Pháp + Làng nghề · Thương cảng–VQG–Đường HCM trên biển.
- CSDL đi từ 476 lên hơn 1.443 tên trong loạt sóng này, nay là 4.531 mục.
- Nhật ký từng sóng: xem lịch sử git và `docs/lich-su/expansion-campaign-plan.md`.

### Phim tài liệu · nhạc · địa danh
- Track A/B/D/E/F/G/H: nhạc quê hương, playlist yêu nước, tìm phim YouTube 121/137, hub UI, merge 200/255, 12 phim quốc gia, tab địa danh Google Maps. Commit `35b209a`, `9b2d165`+`b3ce6e1`, `86b5463`+`7ec82b5`, `9f40ea3`.
- Chỉ nhúng `youtube-nocookie` đã kiểm oEmbed = 200.

### Ảnh · media
- 34/34 tỉnh có ảnh Commons xác thực qua API.
- Nhiều đợt bổ sung ảnh: +155, +83, +4, +31. Popup ảnh + legend (`cf760a9`).
- Bảo vật quốc gia 36 mục · Nam tiến 12 mốc · bản đồ Taberd 1838.

### Ranh giới lịch sử
- Georeference **1490 (Hồng Đức)** và **1838 (Đại Nam)**, wire lên selector thời kỳ — commit `9296ff6`.
- Phán quyết nguồn cho toàn bộ các thời kỳ: xem `docs/ranh-gioi-1887-1895-phan-quyet.md`.

### Hợp nhất lớp (Phase 3)
- Lô 0–4: **69 → 29 lớp**, commit `b642d92` → `a397f36`.
- Gom UI còn **8 cụm accordion** (`6a1ba68`).
- Dọn STRICT_SOURCE 67 → 27 tên (`2fb6b29`). Gộp cụm di sản `di-tich-cach-mang` + `danh-thang` (`2b80e7e`).
- Bỏ lớp chia theo vùng miền, chỉ chia theo lĩnh vực.

### Cổng §9 — duyệt nội dung
- Toàn bộ 152 draft khảo sát trong đợt 2026-07-25 đã được nâng: 30 mục 🟢🟡 rồi 122 mục 🔴 nhạy cảm.
- Kết quả: **0 draft trên toàn bộ overlay** tại thời điểm commit `00f9e5e`.
- Hồ sơ quyết định giữ ở `docs/lich-su/` — **các con số trong đó đã lỗi thời, đừng đối chiếu**.

### Tên đường
- Builder tên đường + wire bản đồ (`67daf46`): pilot **1.137 liên kết / 459 danh nhân**.
- Chọn Phương án A — bảng liên kết tĩnh + centroid qua Overpass, không vẽ hình học đầy đủ.

---

## Giao diện · 3D

- Sóng 1 (`6613423`): sửa màu tỉnh (`to-color`), đường sông LineString 19 sông + 26 núi, giảm opacity Nam tiến.
- Sóng 2 (`63cc140`): đại tu `style.css`.
- v2.2 (`9c48347`): sửa panel tràn màn hình, Nam tiến che giữa bản đồ; sông/núi lên 38/42.
- R1–R10 xong trong một phiên 2026-07-18: focus 1 tỉnh · 9 model 3D low-poly · Olympia 4 vòng · ca dao và bài hát 34/34 tỉnh · ảnh Commons + validator giấy phép · 8 nhân vật 3D · sa đồ Bạch Đằng 938 · hành trình hoá thân 6 chặng.
- Dòng thời gian 4000 năm — 106 mốc. Tô màu + nhãn tỉnh, sông, núi.
- Sổ đăng ký 11 panel (`panels.ts`) với `MutationObserver` bắt cả đường ẩn không hợp tác.
- Khả năng tiếp cận: vùng chạm tối thiểu 44×44 px toàn bộ nút · `:focus-visible` với `--c-focus` tính riêng để đạt 3,45–3,70:1 · `prefers-reduced-motion` · combobox tìm kiếm đạt chuẩn ARIA đầy đủ.
- Sửa lỗi lớp sông núi không hiển thị — nguyên nhân gốc là fontstack 404 (xem bẫy #3 trong `PLAN.md`).
- 7 sink XSS đã bịt, CSP đã kiểm chứng. 12 lỗi logic. Nam tiến nạp lười.

---

## Hạ tầng · cổng kiểm tra

- **Phase 0 Guardrail**: validator id-unique xuyên file, `docs/existing_entities.txt` làm ngân hàng dò trùng.
- **11 cổng dữ liệu**, `run_validators.mjs` **tự phát hiện** mọi `scripts/validate_*.mjs` — thêm validator mới không cần sửa CI. Trước đây liệt kê tay và đã bỏ sót `validate_nguon_cam.mjs`.
- `audit_sovereignty.mjs` chạy như bước riêng, bắt buộc, trong `.github/workflows/deploy.yml`.
- `validate_nguon_cam.mjs`: 2 mức đỏ/cảnh báo, miễn trừ Commons và `anh_nguon`. Lần quét đầu bắt 98 + 57.
- Thêm `di-tich-quoc-gia` + `di-tich-qgdb` vào STRICT_SOURCE.
- Tự host glyph tại `public/fonts/` — 9 dải Unicode, thay endpoint demo đã có nguy cơ chết.
- Deploy: **GitHub Pages** qua `.github/workflows/deploy.yml`.

---

## Phiên 2026-08-03

- **Đặc tả sinh ảnh sang XML** — `docs/image-generation-spec.xml` v2.0. XML hợp lệ đã parse kiểm chứng: 16 ảnh (10 `<anh>` + 6 `<icon>`), 4 điều `<cam>` mức chặn, checklist duyệt 5 mục, thêm khối `<huong_dan_cho_claude>`.
- **Gộp 17 file kế hoạch** thành `PLAN.md` + `RELEASE.md` này. Từ nay chỉ dùng một file kế hoạch.
- **Cứu việc dở dang phiên 2026-07-26** — 605 file / 85 MB gồm 91 ảnh nhân vật chưa gộp, 7 bản vá chưa áp, 4 tài liệu audit. `docs/PROGRESS.md` cũ trỏ tới đường dẫn scratchpad đã bị dọn; nay đã sao lưu lại được.
- **Chốt câu hỏi treo "deploy ở đâu"** — GitHub Pages, đọc thẳng từ file CI. Hệ quả: `public/_headers` chỉ có tác dụng trên Cloudflare, CSP hiện **vô hiệu**.
- **Nối `icon.svg` + `manifest.webmanifest`** vào `<head>`. Cả hai đã tồn tại từ 2026-07-25 nhưng chưa bao giờ được gắn `<link>`. Kiểm chứng bằng build thật với `BASE_PATH` của CI: href được viết lại đúng thành `/vietnam-spacetime-encyclopedia/…`.
- **Hệ thiết kế hai chế độ** — `src/theme.css`: token trên `:root[data-che-do="nguoi-lon"|"tre-em"]`, thang chữ 8 bậc, thang khoảng cách bội số 4 px, bảng trạng thái, 6 token badge. `src/chedo.ts`: nút chuyển, lưu `localStorage`, đồng bộ `meta[theme-color]`, `aria-pressed`.
- **Vá 2 lỗi runtime xác nhận còn sống**:
  - Olympia vòng 2 — nút "Bỏ qua" biến mất ngay lần mở gợi ý đầu tiên vì `render()` gán lại `innerHTML` xoá sạch con, mà nút được `appendChild` một lần bên ngoài. Người chơi kẹt lại vòng 2 nếu không đoán ra từ khoá. Đã đưa nút vào trong `render()`.
  - `province-panel` chưa bao giờ được `registerPanel` — nó nằm trong `PANEL_IDS` nhưng observer không chạy, nên khi module khác ẩn panel qua `showOnly()` thì mô hình Three.js giữ nguyên WebGL context. Đây là nửa còn lại của lỗi rò context đã vá cho journey/battle/olympia.
- **Đối chiếu bảng "Muôn xã Muôn phường"** — 3.386 mục bóc được, 319 đã có, **2.445 còn thiếu** (196 là di tích quốc gia đặc biệt). Chốt phương án: dùng làm danh mục gợi ý, tự tra nguồn chính thống.
- **Tra nguồn 196 di tích quốc gia đặc biệt** — 3 lô song song, kết quả **181 bản ghi / 33 cụm mẹ / 14 di tích độc lập**, ở `docs/backlog/lo{1,2,3}-ket-qua.json`. Đo bằng script: **0 thiếu nguồn · 0 thiếu số quyết định · 0 Wikipedia · 0 trùng tên**. 26 mục gắn cờ `trung_unesco`. Toạ độ 1/181 — quyết định xếp hạng không chứa lat/lon.
- **`docs/SCHEMA.md`** — đặc tả mô hình dữ liệu ba tầng (`diem` / `ho_so` / `tac_pham`) cộng `hinh_hoc`, kèm đường di trú 7 bước.

### Chỉ mục tĩnh — mô hình PageIndex

- `public/data/_index/catalog.json` (71 KB) — một phần tử mỗi file dữ liệu: số mục, hình khối bọc ngoài, tên trường nguồn, sha256, mô tả một dòng.
- `public/data/_index/entries-index.json` (2,0 MB) — mảng phẳng **4.531 mục**, 2.390 mục có toạ độ, kèm khối `trung_ten[]` (**585 nhóm**) và `trung_toa_do[]` (**419 cặp dưới 200 m**) để dò trùng.
- `scripts/validate_catalog_freshness.mjs` chặn chỉ mục chết bằng sha256. **Cổng dữ liệu 11 → 12**, `run_validators.mjs` tự phát hiện, không phải sửa CI.
- Cổng đã tự chứng minh bằng **ca dương tính biết trước**: đổi 1 byte trong `geo/song-nui.json` → validator đỏ đúng như kỳ vọng, rồi hoàn nguyên bằng `git cat-file blob` (không dùng `git checkout` vì `core.autocrlf` sẽ ghi đè CRLF làm lệch byte), xác minh sha256 + `git hash-object` + `git diff --numstat` rỗng.
- `npm run build:index` và `npm run smoke` thêm vào `package.json`.

### Giao diện hai chế độ — đã nghiệm thu bằng số đo trên trình duyệt thật

| Đo | Người lớn | Trẻ em |
|---|---|---|
| Tương phản `h1` topbar | 11,73:1 | 5,18:1 (chữ lớn, ngưỡng 3) |
| Tương phản phụ đề | 8,27:1 | 5,18:1 |
| Tương phản nút topbar | 6,82:1 | 7,31:1 |
| Bo góc | 14 px | 26 px |
| Cỡ chữ nền | 0,94 rem | 1,08 rem |

- `style.css` tokenise xong: **236 → 4 mã hex sống** (4 mã còn lại là màu ngữ nghĩa một lần dùng, đã ghi lý do). 63 lượt dùng tên biến cũ → 0. `git diff --stat`: +397 −443.
- **Bất biến #1 xác nhận trên trình duyệt thật, cả hai chế độ**: `querySourceFeatures` trả đủ **Hoàng Sa, Trường Sa, Thổ Chu, Bạch Long Vĩ, Phú Quý** ở nguồn `era-34`, cộng Hoàng Sa + Trường Sa ở nguồn `chu-quyen` riêng. Canvas 1920×718, style đã tải xong — không phải ảnh chụp, mà là truy vấn feature đã render.

### Nạp lười ranh giới era + cổng gác chủ quyền

- `map.on("load")` trước đây nạp cả 3 era vô điều kiện — **4,70 MB GeoJSON lúc mở trang khi chỉ cần 1,17 MB**. Tách thành `ensureEra()` gọi từ `setEra()`. Đo được: **1/3 nguồn era** tồn tại lúc mở trang.
- 🔴 Vá **hai nửa của cùng một bẫy thứ tự lớp**. `landmarks3d.ts:281` ghim `era-phapthuoc-fill` làm `beforeId` — đúng một cách tình cờ vì trước đây cả 3 era luôn tồn tại. Và `ensureEra` phải truyền `beforeId = "chu-quyen-labels"`, nếu không lớp era sinh sau sẽ **phủ mất nhãn Hoàng Sa / Trường Sa**. Cả hai đều im lặng: không lỗi console, không cổng dữ liệu nào bắt được.
- **`scripts/verify_chu_quyen.mjs`** — Chrome headless riêng (swiftshader, WebGL thật), quét 13 thời kỳ. Thay cho việc "mở trình duyệt nhìn bằng mắt" vốn không chạy lại được và trong phiên này còn không làm được (tab chạy nền bị hãm `requestAnimationFrame`). **13/13 xanh**, đã chứng minh biết đỏ bằng ca dương tính.

### Ba lỗi bắt được nhờ tự đo, không phải nhờ build xanh

1. **Gradient topbar trẻ em bản đầu chỉ đạt 2,15:1** với chữ trắng — hỏng nặng ngưỡng 4,5:1. Đẩy sắc độ sâu hơn, giữ đủ ba màu cam → đỏ → tím, đo lại 5,07 · 6,00 · 6,71:1.
2. **Nút topbar chế độ trẻ em đạt 4,60:1** với nền mờ 8% — qua ngưỡng nhưng biên mỏng tới mức một lần chỉnh gradient là trượt. Đổi sang viên thuốc trắng đặc, chữ nâu cam đậm: 7,31:1.
3. 🔴 **Chrome không làm mới kiểu dáng của phần tử có `transition` trên `color`/`background` khi đổi chế độ.** Đo được: biến đã đúng, rule đã hết khớp, nhưng giá trị tính ra vẫn là của chế độ cũ — trễ đúng một nhịp, trong khi `font-size` (không nằm trong danh sách transition) đổi ngay. Đã bỏ `color`/`background` khỏi cả 5 khai báo `transition` trong `style.css`; phản hồi di chuột giữ lại qua `transform` + `box-shadow`. Kiểm chứng: bấm chuyển 4 lần liên tiếp, cả hai chiều đều đúng.

---

## Phiên 2026-08-04

Bốn việc chủ dự án giao sau khi khảo sát lại trang. Commit `3591342` (3D + hình thức + a11y).

### Biểu tượng lớp phủ ở chế độ 3D — dựng thành mô hình khối

Chủ dự án: *"ở 3D, các biểu tượng vẫn chưa được chuyển dạng, vẫn ở 2D"*.

Đo trước khi sửa, bằng Chrome headless có WebGL thật:

| Mức phóng | Chấm phẳng vẽ ra | Mô hình 3D dựng ra |
|---|---|---|
| 4,69 (mặc định khi bấm 3D) | **152** | **0** |
| 9,50 | 7 | 7 |
| 12,0 | 2 | 2 |

Gốc lỗi: `capNhatMoHinhDiem()` thoát sớm khi `dangDiorama()` — mà cảnh diorama chính là cảnh hiện ra ngay khi bấm nút 3D. Mô hình chỉ sống từ zoom 7,5 trở lên, gần như không ai xuống tới đó.

- Bỏ nhánh thoát sớm — 3D bật là dựng mô hình ở **mọi** mức phóng.
- Chiều cao biểu kiến co theo zoom: **20 px** ở tầm cả nước → **46 px** ở tầm phố. Bản sửa đầu giữ nguyên 46 px và **hỏng theo cách khác**: 152 mô hình cao 46 px dựng lên một dải đất rộng 350 px thì che kín chính đất nước, thấy rõ trên ảnh chụp. Đây là lý do phải chụp lại sau mỗi lần sửa chứ không tin vào lập luận.
- Icon phẳng nhường chỗ khi 3D bật; vòng tròn ở lại và thu từ `r5` xuống `r3` — nó tụt xuống vai trò chân đế và **vùng bấm**, vì mô hình Three.js không nhận sự kiện bấm của MapLibre. Điểm vượt trần vẫn còn vòng tròn nên không mục nào biến mất khỏi bản đồ.
- Đổi `clone()` sang **`InstancedMesh`**: một ngôi chùa 8 mảnh × 400 điểm là 3.200 lệnh vẽ mỗi khung hình, gom lại còn 8. Nhờ đó nâng trần **120 → 400** mô hình. Ma trận chỉ nạp lại khi mức phóng đổi hoặc tập điểm đổi, không phải mỗi khung hình.
- `map.moveLayer("landmarks-3d")` sau mỗi lần thêm lớp phủ — lớp thêm sau vẽ sau, không đẩy lên thì vòng tròn phẳng đè lên chân mô hình.

### Hình thức

- **Thanh trượt dòng thời gian** — control chạm nhiều nhất mà thô nhất trang: một vạch 4 px với nút mặc định của hệ điều hành. Dựng lại rãnh 7 px bo tròn, phần đã đi qua sáng lên theo `--tien-do` do `setPeriod()` đặt, nút 19 px viền nâu có quầng sáng khi di chuột/bàn phím.
- **Cụm control MapLibre** — hộp trắng vuông mặc định đứng cạnh panel kính mờ bo 14 px. Cho về cùng ngôn ngữ: kính mờ, bo 10 px, hover nhuộm màu brand.
- **Thước tỉ lệ chuyển trái-dưới → phải-dưới.** Bảng lớp cao gần hết cột trái nên thước nằm lọt phía sau, đo trên ảnh chỉ thò ra vài pixel mép dưới.
- **Ghi chú pháp lý cương vực** từ bốn dòng chữ cam trôi nổi thành callout có khung — cùng lượng chữ nhưng đọc ra ngay là lời chú chứ không phải lỗi.
- Đầu bảng lớp có gạch chân; nhãn «THỜI KỲ» và ô chọn thời kỳ dựng lại.

### Hoàn thiện tính năng

- **Nối dây `timeline/events.json`** (34 sự kiện, NQ 202/2025/QH15). File có đủ số nghị quyết, ngày hiệu lực và link cổng Chính phủ nhưng **không module TS nào đọc tới** — panel tỉnh nói "hợp thành từ A và B" mà không nói theo văn bản nào, trái bất biến mọi mục phải dẫn về nguồn chính thống. Nay hiện: «Hợp nhất An Giang + Kiên Giang — Nghị quyết 202/2025/QH15, hiệu lực 1/7/2025» kèm link. Kiểm bằng cú bấm thật trên canvas headless.
- **11 panel nổi thành hộp thoại thật** — `role=dialog`, `aria-label`, đưa tiêu điểm vào panel khi mở, trả tiêu điểm ở `hideAllPanels()` (đích của phím Esc). Đăng ký nốt `library`/`game`/`quiz` panel, trước nay không module nào đăng ký chúng.
  - `aria-label` đọc `data-nhan` **trước** `h2`: bốn panel trong `index.html` nạp nội dung không đồng bộ, lúc mở còn rỗng nên đọc `h2` ra chuỗi rỗng rồi rơi về id — đo được trình đọc màn hình sẽ đọc lên "library-panel".
  - **Cố ý không làm focus trap**, `aria-modal=false`: các panel này không modal, bản đồ sau lưng vẫn kéo/bấm được. Nhốt tiêu điểm trong hộp thoại không modal là bẫy người dùng bàn phím vào chỗ mà chuột thì đi ra được.
- **Link "bỏ qua tới bản đồ"** — trước phải Tab qua logo, ô tìm kiếm và 4 nút mới chạm được bản đồ.
- **`aria-valuetext` cho thanh trượt** — đọc tên thời kỳ thay vì "3 trên 12".
- Thư viện chia mục thơ văn của Bác theo trường `nhom`.

### Một phép đo sai, ghi lại để lần sau khỏi mất công

Lần đầu kiểm link "bỏ qua" báo **hỏng**: link không vào khung hình khi nhận tiêu điểm. Probe kỹ thì `document.activeElement` **đúng là** link, nhưng `a.matches(':focus')` trả `false`. Nguyên nhân: cửa sổ Chrome headless không có tiêu điểm hệ điều hành nên `:focus` không khớp. Bật `Emulation.setFocusEmulationEnabled` thì `matchFocus: true` và link nằm ở `top: 7,5 px` — đúng như thiết kế. **Lỗi ở phép đo, không ở trang.**

---

## Thư viện thơ văn Hồ Chí Minh — 2026-08-04

Chủ dự án: *"những bài thơ Bác viết vẫn chưa đủ, hãy sưu tập đầy đủ đi"*, và sau đó xác nhận lại nguyên tắc quyết định mọi thứ ở đây: **tác phẩm của Bác được dùng rộng rãi, không có bản quyền đối với toàn dân** (mất 1969, hết hạn bảo hộ tại Việt Nam từ 2020).

**31 → 185 tác phẩm**, chia sáu mục trong thư viện:

| Mục | Số bài | Ghi chú |
|---|---|---|
| 📓 Ngục trung nhật ký | 117 | **phủ kín 133 số bài của tập** — xem mục dưới |
| 🖋️ Thơ khác | 27 | gồm 2 bài báo Việt Nam Độc Lập 1941 đã xác minh bút danh |
| 🎊 Thơ chúc Tết & mừng xuân | 24 | **liền mạch 1942 → 1969** |
| 🏮 Thư & thơ Trung thu gửi thiếu nhi | 7 | mảng hợp chế độ trẻ em nhất |
| 📜 Văn chính luận · thư · lời kêu gọi | 8 | 5 mục đã lên toàn văn |
| ❓ Tồn nghi — chưa xác định tác giả | 2 | tách hẳn, có cảnh báo cấp nhóm |

---

## Phiên 2026-08-05

### Phiếu UI-A đóng — tông đỏ topbar

Phiếu gồm ba mục. Mở lại thì **mục 1 (logo) và mục 3 (ô tìm kiếm) đã làm xong từ commit `2fa0f4d`** ngày 03-08 — chính thân commit đó ghi là tách riêng tông đỏ để làm sau, nhưng phiếu không ai đóng. Đã nghiệm thu lại bằng ảnh chụp chứ không bằng việc đọc CSS: logo SVG đảo màu đúng ở cả hai chế độ, ô tìm kiếm khi focus giữ nền tối 16% + viền vàng + quầng sáng, không loé trắng.

Mục 2 dựng thử **bốn tông thẳng trên trang thật** (ghi đè `--mat-nghich` qua CDP rồi chụp), chủ dự án chọn **A — đỏ quốc kỳ `#b02020 → #8a1616`**.

Nền sáng lên thì mọi lớp chữ sáng nằm trên nó đều tụt tương phản. Số đo lấy từ màu đã tính trong trang, không phải từ hằng số trong file:

| Lớp | Trên `#8b1a1a` (cũ) | Trên `#b02020` (mới) | Ngưỡng |
|---|---|---|---|
| Tiêu đề `--mat` | 9,13:1 | **6,72:1** | 4,5:1 |
| Chữ nút `--chu-tren-nghich` | 6,44:1 | **4,74:1** | 4,5:1 |
| Sao logo + viền ô tìm, nếu giữ `--nhan-sang` | 4,02:1 | **2,95:1** ❌ | 3:1 |
| …sau khi đổi sang `--nhan-mo` | — | **4,74:1** ✅ | 3:1 |

Vàng thếp `--nhan-sang` (`#d4a24e`) rơi xuống dưới ngưỡng 3:1 của WCAG 1.4.11 cho hình khối phi văn bản — ngôi sao trên logo và viền báo "ô đang nhập" đều mờ đi. **Không nâng sáng thẳng `--nhan-sang`**: nó còn dùng ở 14 chỗ khác, phần lớn trên nền sáng nơi nó vốn đã chỉ ~2,3:1, nên nâng toàn cục là chữa topbar rồi làm hỏng thanh thời gian và panel. Thay bằng `--nhan-mo` (`#f2d399`) ở đúng ba quy tắc nằm trên dải đỏ — đây đã sẵn là bậc "vàng trên nền tối" của bảng màu, chính là giá trị của `--chu-tren-nghich`.

Kèm theo, **một lỗi có sẵn được sửa nhờ đi qua đây**: ở chế độ trẻ em, viền ô tìm kiếm khi focus lấy `--nhan-sang` = `#a855f7` (tím) đặt trên dải cam–đỏ–tím, đo được **1,31:1** — gần như vô hình. Đổi sang `--nhan-mo` (`#ddd6fe`) lên **3,73:1**.

Sửa đúng 4 file: `theme.css` (gradient + 2 quy tắc logo), `style.css` (viền focus), `chedo.ts` (`MAU_THANH` — nguồn thật của màu thanh trình duyệt theo chế độ), `index.html` (`meta[theme-color]`).

⚠️ **Bẫy đo đạc, ghi lại để lần sau đừng mắc lại.** Chrome headless không có cửa sổ hoạt động nên `:focus` **không khớp** — lượt chụp đầu tiên trả về đúng trạng thái nghỉ (nền 8%, `box-shadow: none`) trong khi tôi tưởng đã nghiệm thu được trạng thái đang nhập. Phải bật `Emulation.setFocusEmulationEnabled` trước khi điều hướng. Không có bước này thì mọi ảnh chụp trạng thái focus từ trước tới nay đều là ảnh giả.

❌ **Còn lệch, cố ý không đụng tới trong phiếu này**: `public/manifest.webmanifest` khai `theme_color: #6d1414` và `public/icon.svg` tô nền `#6d1414` — cả hai lấy chặng TỐI của gradient cũ, đã lệch với `index.html` từ trước phiên này. Đây là màu của biểu tượng ứng dụng khi cài PWA, không phải topbar; gộp vào đây là mở rộng phạm vi phiếu.

Nghiệm thu: `npm run build` exit 0 (chạy `tsc`) · `npm run validate` **12/12 cổng xanh** · Chrome headless chụp lại hai chế độ, console sạch.

### Năm văn kiện từ bản trích lên toàn văn

Tuyên ngôn Độc lập nằm trong thư viện với **đúng 4 dòng** — văn kiện quan trọng nhất cả bộ sưu tập. Lý do ghi hồi trước là "mục dẫn đọc", không phải bản quyền, nhưng kết quả vẫn là cắt cụt tác phẩm không cần cắt.

| Mục | Trước | Sau | Nguồn |
|---|---|---|---|
| Tuyên ngôn Độc lập | 4 | **30 đoạn** | Nhân Dân — tư liệu Ban Tuyên giáo TW / HCM Toàn tập T.4 |
| Di chúc | 4 | **30 đoạn** | hochiminh.vn — bản công bố 1969 |
| Lời kêu gọi thi đua ái quốc | 7 | **42 dòng** | CAND — đăng lại Cứu quốc số 968, 24/6/1948 |
| Lời kêu gọi toàn quốc kháng chiến | 4 | **9 dòng** | QĐND |
| Thư gửi các học sinh 1945 | 3 | **9 đoạn** | Nhân Dân |

**Bảy mục giữ nguyên bản trích, không chắp vá.** Đáng ghi nhất: *Bài nói tại Đền Hùng* được xác nhận là **nói chuyện ứng khẩu, không có văn bản viết** — mọi nguồn chỉ lưu đúng một câu. Đó là bản chất tư liệu chứ không phải thiếu sót của dự án.

### Ranh giới xử lý chữ nghi sai — áp nhất quán cho cả bộ sưu tập

| Tình huống | Xử lý | Ca thật gặp trong phiên |
|---|---|---|
| Nguồn in ra thứ **không tồn tại** | sửa + ghi lại cả hai bản | «Việt Nam Cộng hòa Dân chủ» → «Việt Nam Dân chủ Cộng hòa» (Tuyên ngôn ĐL) · «phấm khởi» → «phấn khởi» (chúc Tết 1950) · «hằng hái» → «hăng hái» (Di chúc) |
| Hai dạng **đều lưu hành** | giữ nguyên + ghi cả hai | «Sự thực/Sự thật» · «tính mạng/tính mệnh» · «sẽ/để» (chúc Tết 1946) |
| Một nguồn, nghi mà không đối chiếu được | **giữ nguyên** | «binh quyền» (chúc Tết 1945) |

Quốc hiệu bị đảo là ca nghiêm trọng nhất: đây là tên nước trong chính văn kiện khai sinh ra nó, mà «Việt Nam Cộng hòa» lại là quốc hiệu của một thực thể khác. Ba căn cứ để kết luận lỗi in chứ không phải dị bản: chưa từng tồn tại thực thể tên đó · đoạn kết **cùng bài trên chính trang ấy** ghi đúng · tra chéo cổng nhà nước đều ra dạng chuẩn.

«Hằng hái» ban đầu **giữ nguyên** vì chỉ có một ca; sửa sau khi lô Trung thu bắt được đúng lỗi đó lần thứ hai trên cùng hệ thống báo. Hai ca độc lập cùng dạng mới đủ.

### Lỗi dữ liệu bắt được nhờ đối chiếu chéo, không cổng nào bắt được

- **Chúc Tết 1953 thiếu một câu.** `hochiminh.vn` in 11 dòng; hai nguồn Nhân Dân in 12, trong đó một nguồn dẫn thẳng *Báo Nhân Dân số 95, 11–15/2/1953, tr.1*. Lấy bản 12 dòng, giữ «kết đoàn» vì hai trong ba nguồn ghi vậy.
- **Lời bình bài 1944 sai bối cảnh** — ghi Bác «còn hoạt động bí mật», thực ra Tết Giáp Thân Người đã ra tù và giữ chức Phó chủ tịch Việt Nam cách mạng đồng minh hội.

### Bốn chỗ vênh nêu ra thay vì giấu

Mỗi chỗ đều ghi **điều kiện cụ thể để về sau phân xử được**, không chỉ dán nhãn "chưa rõ".

- **Niên đại bài chúc Tết Quý Mùi 1943.** `hochiminh.vn` xếp vào tuyển tập thơ chúc Tết của Bác; «Hồ Chí Minh — Biên niên tiểu sử» Tập 2 chép Người bị giam ở Quảng Tây 27/8/1942 → 10/9/1943, đúng Tết Quý Mùi đang bị áp giải sang nhà giam Liễu Châu, và 3.252 dòng biên niên **không nhắc bài này** dù có nhắc bài 1942 và 1944. Lô tra đề nghị gỡ hẳn — **không theo**: biên niên **im lặng** không phải biên niên **phủ nhận**, và xoá mục chính là chọn bản gọn hơn, trái bất biến §1.4. Giữ lại, đổi tên thành «niên đại đang tranh luận», gỡ mọi khẳng định khỏi `thoi_ky`/`loi_binh`, nêu cả hai phía trong ghi chú hiện ra cho người đọc. Chủ dự án chốt **giữ** ngày 2026-08-04.
- Cặp dòng lặp trong bài 1943 · «binh quyền» bài 1945 · nơi đăng bài 1945.

### Ngục trung nhật ký: 55 → 117 bài, phủ kín cả tập

Ngõ web bế tắc thật, không phải tra hời hợt: một lô tra ~25 lượt trên đúng danh sách nguồn được phép rồi báo **0 bài**. Toàn văn tập thơ trên mạng chỉ có hai dạng — nguồn bị cấm (thivien, wikisource, blog), hoặc PDF ảnh quét trên cổng .gov.vn mà máy không có OCR để đọc.

Lô đó đề nghị nới chính sách: dẫn nguồn dù chưa mở đọc được. **Từ chối** — dẫn một URL mình chưa đọc chính là bịa nguồn, đúng thứ bất biến §3 cấm.

Đường vòng: nguồn mà 39 bài nạp trước đang dẫn hoá ra là **PDF có lớp chữ thật** — «Nhật ký trong tù» (tái bản), NXB Chính trị quốc gia Sự thật 2015, 212 trang, đăng trong Không gian văn hoá Hồ Chí Minh của một trường thuộc Sở GD-ĐT TP.HCM. Mọi cách bóc thô đều ra ký tự rác vì PDF dùng **font CID**: chuỗi trong file là mã glyph, phải đi qua bảng `/ToUnicode` mới ra chữ. Viết bằng `zlib` có sẵn trong Node, không cài thêm gì vào máy.

**Ba lỗi bóc bắt được trước khi nạp** — cổng dữ liệu không bắt nổi loại lỗi này, chỉ đối chiếu mới thấy:

| Lỗi | Hậu quả nếu bỏ qua | Cách sửa |
|---|---|---|
| Xuống dòng theo mọi lệnh định vị chữ | Chữ trong ngoặc kép in khác font → câu thơ vỡ làm đôi | Chỉ ngắt dòng khi toạ độ Y đổi; `T*` ép ngắt |
| Số chú thích chân trang in giữa câu | «Thảm đạm kinh doanh» / «1» / «trúc lộ phu;» thành hai dòng | Nối lại khi mảnh trước không kết thúc bằng dấu câu |
| Ngày tháng sách in dưới đầu đề | «18-11» thành một câu thơ | Tách sang `thoi_ky` |

Kiểm chứng bằng **55 bài đã có** (lấy từ SGK và bản Viện Văn học, nguồn độc lập): 46 bài khớp từng câu. Phần còn lại là 1 bài không thuộc 133 bài của tập, và **ba chỗ dị bản thật** giữa hai bản in nhà nước — «đông hàn/đông tàn» và «cách kiện cường/cánh khẩn trương» (Tự miễn) · «ngận/hẩn thống khổ» · «thuỵ thời/thụy thì». Nêu cả hai bản trong ghi chú, không sửa chữ đã nạp.

**Kiểm chéo bằng nguồn thứ hai.** Lô tra web tuy chỉ ra được 2 bài nhưng 2 bài đó thành phép thử độc lập cho cả đường ống bóc PDF: «Dạ bán văn khốc phu» khớp **4/4 câu** với bản đọc thẳng trên `hanoimoi.vn`; «Dương Đào bệnh trọng» khớp 4/4, chỉ khác ở chỗ sách đóng ngoặc kép thành ngữ «Thành hỏa trì ngư». Lô đó cũng cảnh báo có thể lẫn «Dạ bán» với «Dạ bán văn khốc phu» — đối chiếu bản sách cho thấy **hai bài khác nhau thật**, bài 100 và bài 65, đã nạp riêng.

Bốn bài liên quan tới sĩ quan Quốc dân Đảng Trung Hoa (Tưởng Giới Thạch · Lương Hoa Thịnh · Hầu Chí Minh · khoa viên họ Trần) đều mang sẵn chú thích của chính cuốn sách nói rõ nhân vật là ai. Chỗ dễ nhầm nhất — **Hầu Chí Minh là chủ nhiệm Cục chính trị Chiến khu IV, không phải Hồ Chí Minh** — được nói thẳng trong ghi chú của bài 128, nơi tên hai người đứng gần nhau nhất.

Bản quyền bản dịch lần này biết chắc thay vì đoán, vì sách in tên dịch giả từng bài: **24 bài Nam Trân đơn danh** (mất 1967, hết bảo hộ) chép nguyên bản dịch thơ; **38 bài** dịch giả còn bảo hộ (Huệ Chi, Đỗ Văn Hỷ, Băng Thanh, Nguyễn Sĩ Lâm, Hoàng Trung Thông, Trần Đắc Thọ, Văn Trực - Văn Phụng) thì không chép, thay bằng bản dịch nghĩa văn xuôi dự án tự viết từ phiên âm Hán-Việt và nói rõ trong ghi chú. Bản dịch nghĩa của chính cuốn sách cũng không chép — đó là dịch phẩm của người biên soạn.

Ba bài không nạp: **bài 1** và **bài 108** dự án đã có (khớp hụt vì hai bài đó không có đầu đề); **bài 101 «Liễu Châu ngục»** thì chú thích của chính cuốn sách ghi *nguyên bản chỉ có đầu đề, không có thơ* — không có nguyên văn thì không nạp, kể cả khi biết chắc bài đó tồn tại.

### Nhóm «tồn nghi» — cách giữ tư liệu mà không nhận nhầm tác giả

«Dân cày» và «Công nhân» **có** nguyên văn trên báo Cao Bằng nhưng nguồn ghi «Khuyết danh», và dò chéo danh sách bút danh chính thức trên `tulieuvankien.dangcongsan.vn` không mục nào khớp. Ban đầu để ngoài dự án: có văn bản mà thiếu quy thuộc thì nạp vào là **bịa quy thuộc**.

Chủ dự án quyết **«giữ hết»** — nên hai bài vào một nhóm thứ sáu `nhom: "ton-nghi"` thay vì trộn với thơ đã xác minh. Ba lớp cảnh báo, chồng lên nhau vì người đọc có thể dừng ở bất kỳ lớp nào:

1. tiêu đề nhóm — «❓ Tồn nghi — thơ trên báo Việt Nam Độc Lập, chưa xác định tác giả»;
2. một đoạn cảnh báo cấp nhóm nói rõ vì sao chúng ở đây (đăng trên tờ báo của Bác) và vì sao **không** đủ để nhận là của Bác;
3. trong từng mục: `ten` gắn «chưa xác định tác giả», `tac_gia` để đúng chữ «Khuyết danh», `ghi_chu_dich` đối chiếu thẳng với «Trẻ con»/«Phụ nữ» — hai bài đó vào nhóm thường **vì** `tulieuvankien` xác nhận đích danh bút danh «Kim Oanh» (số 104, 1/9/1941) và «Bé Con» (số 106, 21/9/1941).

Điều kiện chuyển sang nhóm thường ghi thẳng trong `ghi_chu_bien_tap`, không để người sau phải đoán.

Còn hai mục vẫn không nạp được: «Trẻ chăn trâu» và «Tầm hữu vị ngộ» — không có nguyên văn trên nguồn được phép. Đây là thiếu **văn bản**, khác hẳn thiếu **quy thuộc**, nên không có nhóm nào chứa được.

### Bẫy công cụ — ghi lại vì tốn của phiên này ba lượt tra lặp

`WebFetch` chạy prompt qua một model tóm tắt, và model đó **tự từ chối trả nguyên văn dài** viện bản quyền — kể cả với cổng nhà nước công khai và tác phẩm đã hết hạn bảo hộ. Nặng nhất: gọi vào trang Di chúc của `hochiminh.vn` thì nó trả về **bản dịch tiếng Anh tóm tắt** thay vì nguyên văn tiếng Việt.

Đo được trên cùng một trang `hochiminh.vn`: một agent dùng WebFetch kết luận "không lấy được"; một agent lấy văn bản thô lấy đủ **21 bài**.

Nhưng **không phải ca nào cũng là lỗi công cụ**: «Trẻ chăn trâu» crawl thô vượt được lỗi redirect của `qdnd.vn` rồi thấy trang **thật sự chỉ có một câu giới thiệu podcast**. Phải kiểm chứ đừng mặc định.

Tải thẳng mã HTML gốc (không qua trình render) còn dùng để tách bạch **«nguồn in sai»** khỏi **«công cụ crawl làm hỏng»** — cách này xác định được `hochiminh.vn` đúng là in «phấm khởi» và «binh quyền», và xác định cặp dòng lặp bài 1943 nằm trong chính nguồn.

### Hai trường ghi chú tách bạch

`ghi_chu_dich` **render ra trang** cho người đọc; `ghi_chu_bien_tap` chỉ nằm trong JSON, dặn người/agent sửa dữ liệu về sau. Khai cả hai trong `interface Poem`, trong đó `ghi_chu_bien_tap` có chú thích nói rõ nó **cố ý không render** — nhét câu «ĐỪNG SỬA» vào `ghi_chu_dich` là nói với nhầm người.

### Đóng nốt phiếu «7 DIFF cứu từ phiên 26-07» — năm bản vá còn lại

Bốn bản vá đã áp từ trước (1a, 1b, 2, 6a). Phiên này áp nốt **3, 4, 5, 6b, 7**.

#### DIFF-3 · chốt fontstack bằng kiểu

Năm chuỗi `"text-font"` rời rạc trong `main.ts` gom về `src/map-fonts.ts`. Điểm đáng ghi: **hằng số trần không đủ**. Ba trong năm lời gọi `map.addLayer` ép cả object literal bằng `as never`, mà `as never` nuốt sạch kiểm tra kiểu bên trong — gõ `["Open Sans Bold"]` ở đó vẫn biên dịch xanh. Đối số của một lời gọi **hàm** thì vẫn được kiểm bình thường, nên fontstack đi qua `textFont(FONT_LABEL)` rồi spread vào `layout`.

Vì sao spread chứ không bọc cả object: bọc qua một generic làm mất suy luận tuple của biểu thức MapLibre — `["get", "ten"]` tụt xuống `string[]` và style-spec từ chối. Hai chỗ không có `as never` đỏ ngay lượt đầu, đó là cách phát hiện.

Bước phủ định đã chạy: đổi tạm một chỗ **bên trong `as never`** thành `["Open Sans Bold"]` → `tsc` đỏ đúng chỗ, `TS2820` ở dòng 412.

#### DIFF-4 · ranh giới kiểu cho JSON

`fetchJson<T>(path)` cũ trả `(await res.json()) as T` — một lời khai không ai kiểm. Nay `fetchJson(path, parse)` có tham số parse **bắt buộc**: quên là lỗi biên dịch, không phải lỗi runtime. Thêm `src/types/parse.ts` (`str` `num` `strs` `arr` `oneOf` `rec` `itemsOf`) và `src/util/fetch.ts`. Chuyển cả 16 nơi gọi, gồm `fetchJsonSafe` — bản sao thứ hai của cùng lỗi, nằm trong `search.ts`.

**Đo trên dữ liệu thật trước khi viết, và số đo đổi cách làm.** Lời khai kiểu trong `main.ts` sai với chính dữ liệu của dự án:

| Trường | Khai trong `main.ts` | Thật trong JSON |
|---|---|---|
| `nam` | `string \| number` | 513 số · 35 chuỗi («Thời Hùng Vương») |
| `xep_hang` | `number` | 22 số · **82 chuỗi**, có mục là cả một câu văn |
| `dot` | `number` | 188 số |

Đây chính là chuỗi nhân quả đẻ ra 7 sink XSS: khai `number` → `tsc` tin → người viết thấy "số thì escape làm gì" → bỏ `esc()`. Nay mọi trường **sẽ đi vào HTML** đều khai `string` và ép ở hàm parse, kể cả trường vốn là số. Nhờ đó `esc(o.nam)` biên dịch được tự nhiên và 31 chỗ `esc(String(...))` rút còn `esc(...)` — `tsc` giữ lại đúng 5 chỗ thật sự là số.

Kèm theo, 10 chỗ `as OverlayItem & { … }` biến mất. Mỗi chỗ khai một tập trường khác nhau, không chỗ nào là nguồn sự thật; nay `interface OverlayItem` có đủ 22 trường. Và `f.properties as unknown as OverlayItem` ở trình xử lý click đổi thành `parseOverlayItem(f.properties)` — cast chỉ là lời khai, parse mới là ép kiểu thật.

**Hai bước phủ định đã chạy:**

1. Bỏ tham số `parse` ở một nơi gọi → `tsc` đỏ (`TS2554`).
2. Ca dương tính đầu-cuối: gieo `3"><script>window.__BIDOT=1</script>` vào trường `dot` của **mọi** mục `bao-vat-quoc-gia.json`, chạy Chrome headless, bấm marker thật. Kết quả: `properties.dot` kiểu `string` · 0 thẻ `<script>` trong popup · `window.__BIDOT` vẫn `undefined` · popup chứa chuỗi `&lt;script&gt;`. Dữ liệu được khôi phục trong `finally`.

   ⚠️ Lượt đầu của phép thử này **vô nghĩa mà trông như có ý nghĩa**: gieo payload vào đúng một mục thì cú bấm rơi trúng marker khác (mục chồng nhau ở zoom xa) và popup trả về là của mục sạch. Gieo vào mọi mục thì bấm trúng ai cũng là ca thử hợp lệ.

#### DIFF-5 · tách `overlays-config.ts`

629 dòng khai báo 34 lớp phủ + ba hàm dựng popup rời khỏi `main.ts` (**3.363 → 2.943 dòng**). Thuần di chuyển; thay đổi thật duy nhất là gom 9 bản sao dải cảnh báo toạ độ về `canhBaoToaDo(muc, doiTuong)` — tham số `doiTuong` giữ nguyên chữ hiển thị của từng lớp («Toạ độ nơi thờ», «Toạ độ quê/khu lưu niệm», «Toạ độ đền/đình»), vì đó là thông tin thật chứ không phải dị bản ngẫu nhiên.

Chứng minh là *chuyển* chứ không phải *viết lại*: bóc bảng `OVERLAYS` ở `HEAD` và ở file mới rồi so `id`/`label`/`icon`/`file`/`nguon`/`popup` của từng lớp — **34/34 lớp khớp từng ký tự**.

Nghiệm thu chạy: bật cả 34 lớp trong Chrome headless → 34/34 dựng được nguồn + lớp; bấm marker 5 lớp → popup dựng đủ nội dung; console sạch. `tsc` không bắt được lỗi ở đây (bảng lớp phủ là dữ liệu thuần — gõ sai đường dẫn file vẫn biên dịch xanh), nên bước này không bỏ được.

⚠️ Bẫy trong chính phép nghiệm thu: `querySourceFeatures` **chỉ trả feature trong khung nhìn**. Lượt đầu, sau khi nhảy tới lớp trước thì ba lớp sau trả 0 feature và bị chấm là hỏng. Đọc `getSource(id)._data` mới độc lập với viewport.

#### DIFF-6b · gom `esc()`

9 bản sao y hệt về 1. Bản thứ 9 là `escHtml` trong `search.ts` — **cùng thân hàm, khác tên**, nên mọi lượt dò trùng trước đều bỏ sót.

#### DIFF-7 · smoke + chủ quyền thành cổng chặn của CI

`deploy.yml` nay chạy `npm run verify:chuquyen` rồi `npm run smoke` sau bước build, cả hai đều **chặn deploy**. Điều kiện bật đã đủ: smoke 9 đạt/0 hỏng, chủ quyền 13/13 thời kỳ.

Trước khi gắn có tra thật chứ không đoán: bảng `actions/runner-images` cho thấy `ubuntu-24.04` (= `ubuntu-latest`) có sẵn **Google Chrome 150**. Hai script nới danh sách dò đường dẫn sang `/usr/bin/google-chrome` và tự thêm `--no-sandbox --disable-dev-shm-usage` **khi thấy biến `CI`** — ở máy thật không bỏ sandbox, vì profile là thư mục tạm nhưng trang được nạp vẫn là mã thật.

Vẫn cố ý **không** gắn vào `npm run validate`: cổng đó phải chạy được ở máy không có Chrome và xong trong vài giây.

### 91 ảnh nhân vật — hoá ra đã nạp xong từ trước

Mục này trong `PLAN.md` ghi «91 ảnh, chưa có script gộp, phủ ảnh 142 → 226/1.040». Dry-run đối chiếu chéo cho thấy cả ba con số đều lỗi thời: file cứu về có **195** bản ghi, và **195/195 đã nằm trong dữ liệu với URL khớp từng ký tự**. Độ phủ thật hiện là **558/2.347 mục lớp phủ (23,8%)**. 0 mục thiếu `anh_nguon`, 0 thiếu `anh_giay_phep`, 0 ảnh nằm ngoài `upload.wikimedia.org` (CSP của trang chỉ cho host này).

⚠️ **Chưa kiểm được 558 URL ảnh còn sống hay không, và phép đo đầu tiên là phép đo hỏng.** Quét bằng 8 luồng song song → Wikimedia trả **429** cho 543/558. Đó là tự mình bị chặn tốc độ, không phải ảnh chết — báo cáo "543 ảnh chết" mà tin là sẽ dẫn tới đi sửa 543 mục lành. Lấy mẫu lại 30 URL tuần tự, nghỉ 400 ms: **24 sống · 6 vẫn 429 · 0 mục 404**. Muốn con số thật thì phải quét chậm (≥1 s/URL) với User-Agent có địa chỉ liên hệ theo đúng chính sách của Wikimedia.

### Ngục trung nhật ký xếp lại theo đúng thứ tự của tập

117 mục trước đây nằm theo thứ tự biên soạn, **không có trường thứ tự nào**. Số bài chuẩn lấy từ bản bóc PDF NXB Chính trị quốc gia Sự thật 2015 (phiên 04-08), dãy 1–134.

Khớp bằng **nội dung Hán–Việt** chứ không bằng tên: một bài có tới ba kiểu tên (chữ Hán, phiên âm, tên bản dịch), khớp tên là mời lỗi vào nhà. Điều kiện: ít nhất **hai** câu Hán–Việt của mục cùng nằm trong thân bài chuẩn — một câu chưa đủ vì các bài trong tập dùng lại nhiều cụm giống nhau. Kết quả **116/117**, không bài chuẩn nào bị gán cho hai mục.

Mục thứ 117 — «Tân xuất ngục, học đăng sơn» — **cố ý không có số bài**. Dò cả năm từ khoá trong bản chuẩn đều không thấy: tập kết thúc ở bài 134 «Kết luận», còn bài này làm sau khi ra tù và thường in kèm như phụ lục. Gán cho nó một con số là bịa ra thứ tự mà nguồn không có. Lý do ghi vào `ghi_chu_bien_tap`, một câu cho người đọc vào `ghi_chu_dich`; mục xếp cuối nhóm.

Sắp xếp làm ở **cả hai chỗ**: thứ tự mảng trong file, và một lượt `sort` theo `so_bai` trong `hcmWorksHtml`. Chỉ dựa vào thứ tự file thì một lượt sửa dữ liệu chèn mục vào giữa sẽ lặng lẽ phá thứ tự mà không ai thấy.

Số bài hiện ra trên giao diện để thứ tự là thứ **nhìn thấy được**. Chữ dùng `--chu-mem`: đo được `--nhan` trên `--mat-3` chỉ đạt **3,33:1** ở chế độ người lớn, dưới ngưỡng 4,5:1 của WCAG 1.4.3. `--chu-mem` đạt 5,55:1 (người lớn) · 5,39:1 (trẻ em). Không thêm mã hex mới.

### Bản đồ 3D — hai lỗi được báo, chẩn đoán bằng số đo

**Zoom sâu thì 3D tự thành 2D.** `setEra` tắt hẳn lớp khối từ `ZOOM_TRA_NEN_3D = 7.5` và bật lớp tô phẳng thay thế. Lo ngại ban đầu có thật — mặt trên khối là tấm phẳng đục kín cả tỉnh, che hết đường sá — nhưng cách chữa sai: bỏ 3D thay vì cho nhìn xuyên qua. Nay khối sống ở **mọi** mức zoom với độ trong nội suy theo zoom (0,85 ở zoom 6 → 0,28 ở zoom 11); nền bản đồ và tên tỉnh bật lại khi phóng sâu để còn định vị.

**Không bấm được icon ở 3D.** Đo TRƯỚC khi sửa: bấm đúng tâm marker thì popup **vẫn mở** — cơ chế không hỏng. Hỏng ở kích thước: vòng bấm bán kính **3** (đường kính 6 px), mà lớp icon phẳng bị ẩn ở 3D nên người dùng nhắm vào khối Three.js, còn đích thật là cái chấm 6 px dưới chân nó. WCAG 2.5.8 đòi đích tối thiểu 24×24 ⇒ bán kính ≥ 12. Tách vai trò để giữ cả hai yêu cầu: phần tô để độ trong 0,18 (chỉ còn là bóng dưới chân mô hình), viền mảnh vẽ chân đế — vùng bấm của MapLibre tính theo **bán kính**, không theo độ trong, nên đích vẫn đủ 24 px dù mắt chỉ thấy một vòng nhạt. Đo lại sau khi sửa: bán kính 12, popup mở.

⚠️ **Lag thì KHÔNG đo được, và điều đó phải nói thẳng.** Harness chạy Chrome headless trên swiftshader (GPU phần mềm) nên sàn hiệu năng nuốt hết thứ cần đo: 2D không lớp phủ 5,6 fps · 3D không lớp phủ 4,3 · 3D bật hết 34 lớp 3,0 · 2D bật hết 4,4. Chỉ kết luận được phần tương đối — lớp phủ tốn ~21%, 3D tốn ~23%, gần như cộng tuyến tính, **không điểm nghẽn bất thường nào lộ ra**. Đã bỏ một lượt phí chắc chắn (dựng lại tới 400 mô hình sau mỗi `moveend` dù khung nhìn gần như không đổi), nhưng **không tuyên bố đó là nguyên nhân chính**. Muốn biết thật phải đo trên máy có GPU thật.

### 62 mốc lịch sử — và vì sao không phải 150–250 như đặt hàng

Sóng nghiên cứu được giao nhắm 150–250 mốc, trả về **62**. Lý do đưa ra kiểm được và đúng: `overlays/chien-dich-tran-danh.json` **đã có 168 mục** phủ sâu tới cấp tiểu đoàn cho khởi nghĩa/kháng chiến/trận đánh, nên khoảng trống thật của ba nhóm đó rất hẹp — kết quả là 8 + 1 + 2 mục. Phần lớn công dồn vào hai chỗ thật sự trống: **tác phẩm kinh điển 34 mục** (CSDL trước đó **không có mục nào**) và **triều đại 17 mục** bù năm KẾT THÚC, vì `dong-thoi-gian.json` trước chỉ có năm bắt đầu.

Dừng ở 62 là chọn «không bịa năm» thay vì chọn đủ số. Bốn tác phẩm bị bỏ hẳn vì chỉ tra được trên nguồn bị cấm: Cung oán ngâm khúc · Hoàng Lê nhất thống chí · Lĩnh Nam chích quái · Nam dược thần hiệu (chỉ có bản khắc in 1922, không rõ năm soạn gốc thế kỷ 14).

**Dry-run trước khi nạp** — bẫy #11 nói rõ dedup tự thân của agent không đủ: 0 mục thiếu nguồn · 0 nguồn bị bác · 0 trùng id · 0 thiếu năm · 0 toạ độ ngoài bbox Việt Nam. Bộ dò trùng của tôi báo 8 «nghi trùng», soát tay thì cả 8 là **dương tính giả** do khớp cụm con — «Nhà **Đinh** kết **thúc**» ăn nhầm sang «**Đinh** Văn **Thức**». Ghi lại để lần sau siết điều kiện khớp thay vì tin con số thô.

**8 chỗ hai nguồn chính thống vênh nhau, đã ghi vào `ghi_chu` chứ không chọn bản gọn hơn**: Vạn Xuân kết thúc 602 hay 603 · Lê Trung Hưng kết thúc 1788 (niên hiệu Chiêu Thống) hay 1789 (Ngọc Hồi–Đống Đa, lệch do giáp Tết âm lịch) · Hoàng Việt luật lệ bản khắc 1813 hay ban hành 1815 · Việt Nam sử lược viết 1919 in 1921 hay 1920 · Gia Định thành thông chí chưa thống nhất năm hoàn thành.

⚠️ **Dữ liệu đã nạp nhưng CHƯA NỐI DÂY** — chưa module TS nào đọc `moc-lich-su.json`. Phần UI (note nhỏ hiện phía trên thanh thời gian khi kéo, đính mốc vào vị trí tương ứng) là việc còn lại của hạng mục #6.
