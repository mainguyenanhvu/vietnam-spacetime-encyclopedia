# PLAN — kế hoạch duy nhất của dự án

> **Đây là file kế hoạch DUY NHẤT.** Không tạo thêm file `*-plan.md` nữa. Việc đã xong chuyển sang [`RELEASE.md`](RELEASE.md). Kế hoạch cũ nằm ở `docs/lich-su/` — đọc để hiểu lịch sử quyết định, **không đối chiếu số liệu** vì chúng đã lỗi thời.

Gộp từ 17 file kế hoạch rời của các phiên 2026-07-17 → 2026-07-26. Cập nhật **2026-08-05**.

---

## 🔴 Bất biến — kiểm trước mọi thay đổi dữ liệu

1. **Chủ quyền.** Quần đảo **Hoàng Sa** và **Trường Sa** phải hiển thị trên **mọi bản đồ, mọi thời kỳ**. Một thay đổi layer, style, hay bbox làm mất chúng là lỗi chặn phát hành, không phải chi tiết thẩm mỹ.
2. **Tuân thủ pháp luật**, gồm Luật Đo đạc và Bản đồ 2018. Vẽ ranh giới là bề mặt pháp lý.
3. **Trích dẫn bắt buộc.** Mọi mục mang trường nguồn trỏ tới nguồn chính thống. **Không nguồn thì không xuất bản.** Không bịa ngày, số quyết định, hay số liệu dân số để lấp chỗ trống — để trống và gắn cờ.
4. **Chính xác lịch sử hơn hấp dẫn tự sự.** Nguồn mâu thuẫn thì trình bày mâu thuẫn, không lặng lẽ chọn bản gọn hơn.
5. **Mục nhạy cảm** liệt ở `docs/section9-sensitive.json` — đọc trước khi sửa bất cứ thứ gì nó nêu.
6. **Thà không vẽ còn hơn vẽ đoán.** Chỉ số hoá ranh giới thời kỳ có nguồn atlas đủ tin cậy.

---

## Trạng thái hiện tại — 2026-08-28

✅ **2026-12-24 (đợt 3) — ĐÃ XUẤT BẢN.** `main` = `c23524e`; lượt `deploy.yml` 51629450394 đạt. Trang khởi động được khi trình duyệt không có WebGL (bản đồ SVG thay thế) và khi máy chủ nền bản đồ không trả lời; trang mở đầu có ô tìm, dải 18 tờ bản đồ xưa theo năm, mục lục dính. Chi tiết ở `RELEASE.md`.

**Luật rút ra từ đợt 3:** Chrome thật của máy làm việc là màn hình chủ dự án xem. Trang không chạy trong Chrome thật là lỗi của trang; Chrome headless chỉ dùng để đo thêm. Mã khởi động không đặt sau một tài nguyên có thể vắng (WebGL, máy chủ ngoài, sự kiện `load`). Hai kịch bản smoke S8, S9 giữ luật này: `node --experimental-websocket scripts/smoke.mjs --du-phong`.

**Còn mở sau đợt 3.**
- Bản đồ thay thế chưa có: ô «Đối chiếu», Nam tiến, ảnh bản đồ cổ phủ lên bản đồ. Tên nước ở 10 thời kỳ không có ranh giới số hoá đã có từ 2026-12-28. `verify:tuongphan` chưa đo trạng thái không WebGL.
- Nguyên nhân Chrome thật mất WebGL trong ngày 2026-12-24 (có lúc 05:47 UTC, mất lúc 13:21 UTC) chưa xác định; `chrome://gpu` chưa đọc.
- Giao diện học từ hoclichsu.com và maparchive.vn: xong 2026-12-28, xem khối `PLAN_phim-sa-ban` bên dưới.

✅ **2026-12-24 (đợt 2) — ĐÃ XUẤT BẢN.** Chủ dự án duyệt; `main` = `89e7f62`; lượt `deploy.yml` 51593632440 đạt ở cả `build` lẫn `deploy`, tự kích hoạt sau lượt đẩy. Kiểm trang công khai bằng Chrome headless sau triển khai (Chrome thật trên máy làm việc không có WebGL): trang mở đầu hiện 13 thẻ thời kỳ và 17/17 ảnh, số liệu 8.133 · 13 · 201 · 290 · 89 · 525; bản đồ hiện nhãn «Quần đảo Hoàng Sa (Việt Nam)» và «Quần đảo Trường Sa (Việt Nam)»; kho ảnh 77 tờ; dòng thời gian 201 mốc, 67 sự kiện thế giới, 38 ảnh; 0 lỗi trang.

✅ **2026-12-24 (đợt 1) — ĐÃ XUẤT BẢN.** Chủ dự án duyệt; `main` = `497ecf9`; lượt `deploy.yml` 51520706228 xanh cả `build` lẫn `deploy` (gồm cổng chủ quyền 13 thời kỳ và smoke). Mở trang công khai bằng Chrome thật sau khi triển khai: nền OpenFreeMap không còn dấu «API KEY REQUIRED», nhãn «Quần đảo Hoàng Sa (Việt Nam)» và «Quần đảo Trường Sa (Việt Nam)» hiện trên bản đồ, thư viện 18 tab, 22 bản đồ cổ (0 mục còn văn nội bộ, 5/5 ảnh nhúng từ Gallica hiện), tab thư mục BnF 409 hàng. Ba nhánh viết lại được đẩy cưỡng bức kèm `--force-with-lease`; cây tệp của `feat/che-do-ban-dem` và `feat/mo-rong-noi-dung-dot4` trùng mã băm cây với bản trên `origin` trước khi đẩy. PR #1 tự chuyển sang MERGED.

Hai sự cố trong lượt xuất bản, đã xử lý:
- Lượt đẩy đầu (05:28 UTC) không sinh lượt chạy `deploy.yml` nào trong 15 phút; phải gọi `gh workflow run`. Nguyên nhân chưa xác định. Lượt đẩy thứ hai (1 commit) tự kích hoạt bình thường.
- Lượt chạy đầu đỏ ở `validate_catalog_freshness`: `catalog.json` băm bản làm việc dạng CRLF của `media/ban-do-co.json` (76.440 byte) trong khi bản checkout trên CI là LF (75.619 byte). Nguyên nhân: `git stash pop` trên Windows với `core.autocrlf=true`. Sửa ở `497ecf9`: sinh lại catalog và thêm `.gitattributes` ghim JSON/GeoJSON dưới `public/data` về LF.

Trạng thái trước khi xuất bản, giữ làm hồ sơ — **trang công khai lệch nhánh làm việc 4 tháng:** `origin/main` dừng ở bản 2026-08-27; `deploy.yml` chỉ chạy khi đẩy vào `main`; nhánh `feat/mo-rong-noi-dung-dot4` đi trước 44 commit (đếm trước khi viết lại lịch sử). Mở trang công khai bằng Chrome thật: nền bản đồ CARTO đóng dấu «API KEY REQUIRED» khắp bản đồ (bản sửa sang OpenFreeMap có từ 2026-08-28 nhưng chỉ nằm trên nhánh), thư viện hiện 19 bản đồ cổ thay vì 22, chưa có chế độ ban đêm, icon vẽ tay, neo tâm xã. Cùng ngày một phiên khác viết lại lịch sử mọi nhánh để gỡ dòng ghi công, nên đẩy lên `origin` phải đẩy cưỡng bức (force-push).

**Luật rút ra:** trước khi báo một đợt là xong, chạy `git rev-list --count origin/main..HEAD` và mở trang công khai bằng trình duyệt thật. Việc nằm trên nhánh thì người đọc không thấy. Sau khi đẩy vào `main`, kiểm `gh run list --branch main` có lượt chạy mang đúng mã commit vừa đẩy; không có thì gọi `gh workflow run`.

**Số đo 2026-12-24:** **405 file dữ liệu · 7.873 mục** (+409 bản ghi thư mục bản đồ BnF) · **16/16 cổng dữ liệu xanh** · `npm run build` xanh.

**404 file dữ liệu · 7.428 mục** *(đếm lại 2026-09-19)* · ~~7.402 mục~~ (đếm từ `_index/catalog.json`, không phải trí nhớ) · **35 lớp phủ · 4.156 mục lớp phủ** · **290 sa đồ** · **14/14 cổng dữ liệu xanh** · chủ quyền 13/13 thời kỳ · `tsc` exit 0 · `npm run build` xanh. Đo lại 2026-08-28 sau khi sinh lại chỉ mục.

⚠️ **smoke: S7 lỏng lẻo, không phải lỗi.** Ba lượt chạy 2026-08-24 cho hỏng/hỏng/đạt. Lượt đạt in ra `0,22 MB qua 4 request`, không có `vn-34-tinh-2025.geojson` — tức điều S7 sinh ra để chứng minh thì vẫn đúng. Hai lượt hỏng đều là `tong === 0`: probe đo trước khi request kịp về. Đúng loại phi tất định đã ghi ở mục 10. **Đừng đi sửa Nam tiến vì con số này.**

**Sa đồ 267/267 trận — phủ kín** · **Hành trình lịch sử 22 chặng** (phân kỳ đủ 5 nhóm) · **22 mô hình nhân vật/hiện vật 3D**. Đợt 2026-08-25: mọi sa đồ kèm **bản đồ định vị** (silhouette 34 tỉnh + nhãn Hoàng Sa/Trường Sa + chấm vị trí trận) · **60 trích văn tịch nguyên văn / 30 trận** (khối «Văn tịch chép», sáng theo bước) · 22/24 trận nền trơn đã có địa hình theo nguồn · thuỷ triều sa đồ tổng quát hết là class chết.

**Đợt 2026-08-26** (3 commit `59e4641` · `4063272` · `80a874d`): sa đồ **diễn như phim** (camera thu phóng theo bước, nút ▶ Phát, vạch hành quân chạy dọc mũi tên, pop-in xuất trận, chớp giao chiến + rung khung — tất cả tắt sạch dưới `prefers-reduced-motion`) · **240/240 trận nay chung MỘT trình dựng**, bản vẽ tay Bạch Đằng 938 đã gỡ · **bản đồ cổ georef thành lớp dữ liệu** (`src/bandoco.ts`, 2 tấm phủ + điểm neo bấm ra popup) · hành trình bấm «Xem sa đồ» nhảy thẳng Màn B đúng trận · vùng chạm 44px **thật** ở 4 khối CSS (trước đó `2.75rem` = 41px ở sa đồ, hành trình, menu «Khám phá», ô chọn thời kỳ).

**Đợt 2026-08-27 — mở rộng 16 agent song song, hai ca.** Lớp phủ **2.903 → 3.511 (+608)**, chạm **32/35 lớp**; sa đồ **240 → 267, phủ kín 267/267**; trích văn tịch **167 → 242 đoạn / 90 → 153 trận**, tất cả khớp byte. Ba lớp không chạm: `ban-do-co` (cần ảnh quét), `unesco` (đã đủ), `khoa-bang-danh-nhan` (167 mục, đã dày). Chi tiết ở `RELEASE.md`.

🟢 **Ca chiều đảo được kết luận của ca sáng về hạng mục rủi ro.** Ca sáng tự soát → xếp danh hiệu nhà nước là rủi ro số 1. Ca chiều soát chéo bằng bậc 3 → **danh hiệu là hạng mục ĐÚNG nhất** (một khối đúng 17/17; hai khối khác 1/56 và 1/21 sai), còn lỗi dồn sang địa chỉ cấp thôn, số đo, tuổi. Lý do: danh hiệu có **văn bản gốc kiểm được** (Quyết định Chủ tịch nước / Bộ VHTTDL kèm danh sách tên), còn «thôn Dê Dàng» hay «86 tuổi» thì không có văn bản nào để đối chiếu. **Hạng mục nguy hiểm không phải hạng mục quan trọng nhất, mà là hạng mục KHÔNG CÓ NGUỒN ĐÓNG để đối chiếu.** Xếp lại thứ tự soát cho đợt sau theo nguyên tắc đó, đừng chép lại bảng của ca sáng.

⚠️ **grep `entries-index.json` KHÔNG đủ khi nhiều agent chạy song song** — index là ảnh chụp cũ, không thấy file vừa bị sửa sống trên đĩa. `validate_overlays.mjs` quét file sống mới là cổng thật. Ba file bị hai agent cùng ghi trong đợt này; các agent tự phát hiện và tự rút.

🔴 **Bài học lớn nhất của đợt, đọc trước khi mở đợt nạp dữ liệu tiếp theo.** Mọi agent tự soát lại việc mình VỪA BÁO LÀ XANH CẢ 4 CỔNG đều tìm ra lỗi thật: **22% · 23% · 31% · 31% · 38% · 67%**. Cơ chế KHÔNG phải công cụ bịa mà là **mô hình tự điền từ trí nhớ tham số rồi tưởng đã đọc thấy trong nguồn** — nguyên văn lời một agent: *«tê giác một sừng tuyệt chủng 2010 — tôi tự thêm chi tiết đó từ kiến thức nền, không có trong bất kỳ trang nào tôi mở.»*
Hệ quả bắt buộc: **cấp ngân sách cho một lượt tự soát ngay trong brief**, coi là một pha của công việc chứ không phải việc thêm; và **soát chéo bởi agent khác mạnh hơn tự soát** (nó bắt được lỗi hệ thống «điền năm hiện tại cho mọi sự kiện không rõ năm» mà agent viết không tự thấy).
Hạng mục rủi ro xếp theo thứ tự để định trọng tâm soát: (1) **danh hiệu/giải thưởng nhà nước** — ba ca bịa độc lập trong một đêm, và đây là loại sai về danh dự người thật · (2) năm · (3) số đo/thành tích · (4) địa chỉ cấp xã · (5) **liên hệ nhân quả giữa hai dữ kiện đều đúng** — loại gần như không ai bắt được.
⚠️ **Nhiều nguồn trùng khớp KHÔNG phải bằng chứng độc lập**: ba bản tóm tắt WebSearch khớp nhau chia chung một nguồn sai là mô hình. Chỉ tính là đối chiếu khi mỗi nguồn là một TRANG ĐÃ MỞ.
⚠️ **«Trang trống» / «bị chặn» là triệu chứng của CÔNG CỤ, không phải bằng chứng về NỘI DUNG.** Đã có hai ca: `mod.gov.vn` đặt cookie rồi `window.location.reload()`, và `qdnd.vn` trả 302 vòng chờ cookie — cả hai làm curl thấy trống trong khi trang đầy đủ. **Chỉ xoá mục khi** tên miền không phân giải được (`nslookup` VÀ `curl` cùng xác nhận) **hoặc** trang mở được nhưng không nói về đối tượng. Timeout/SSL hết hạn/404/anti-bot → giữ mục, gắn `ghi_chu_bien_tap`.

**Cổng `verify_trich_van_tich.mjs` đã mạnh hơn** (2026-08-27): trước đây "không tải được" TOÀN BỘ qdnd.vn mà vẫn **exit 0** — tức im lặng cho qua đúng thứ nó không với tới. Nay vá cookie jar + UA đầy đủ, cộng một bước dọn khoảng trắng thừa do chính bước lột thẻ để lại sát dấu câu (`\s+([,.;:!?…])` trong `tai()`, **không** trong `chuan()`). Kết quả: **213 khớp · 0 lệch · 0 không tải được**. Vẫn cần mạng, vẫn chạy tay, vẫn KHÔNG nằm trong `npm run validate`.
🔎 **Lỗ hổng thứ ba đã biết, CỐ Ý chưa vá**: regex trên chỉ dọn khoảng trắng trước dấu *đóng* câu; thẻ mở ngay sau dấu *mở* ngoặc (`(<a>Tên</a>)`) sẽ để lại `( Tên )`. Chưa gặp ca thật nào (213/213 sạch) — vá theo giả thuyết không có ca hỏng để kiểm là cách sinh báo động giả mới. Nhìn lại khi đợt dữ liệu sau lộ ra ca thật.

**Đợt 2026-08-28 — mở rộng 40 agent, một ca dài.** Lớp phủ **3.511 → 4.156 (+645)**, chạm **30/35 lớp**; sa đồ **267 → 290**, lớp chiến dịch 290 mục — khớp cặp 290 ↔ 290, lệch 0 cả hai chiều; mở chủ đề thư viện mới **«Toàn văn tác phẩm kinh điển»** (11 tác phẩm · 144 dòng nguyên văn); sổ §9 **192 → 238** (tầng T6 **8 → 53**); backlog chờ toạ độ **610 → 563**. Trích văn tịch **247 khớp nguyên văn / 0 lệch / 0 không tải được**. Chi tiết ở `RELEASE.md`.

⚠️ **Con số +608 ghi ở bản nháp giữa đợt là SAI — đo lại khi chốt sổ cho +645.** Bản nháp viết trong lúc mấy agent cuối chưa hạ cánh. Cùng cơ chế với `cho_toa_do` 587 (thật: 563). **Đo lại vào lúc commit, đừng chép số của bản nháp giữa đợt.**

🔴 **Kết luận lớn nhất của đợt: kho danh nhân ĐÃ TIỆM CẬN BÃO HOÀ ở tầng «tên có nguồn nhà nước mở được».** Sáu dữ kiện độc lập, đo trong cùng một đợt:
· một agent tra 65 danh nhân triều Lý–Trần–Lê–Mạc–Nguyễn → **~50 (77%) đã có sẵn** ở file khác;
· `di-tich-qgdb` **đầy đúng 153/153** — bằng tổng số di tích quốc gia đặc biệt cả nước sau đợt 19 (11/2/2026), lấy mẫu 3 đợt xếp hạng gần nhất thì 12/12 đều đã có;
· `unesco` kiểm ra **đã đủ** (VN vẫn 9 Di sản Thế giới sau kỳ họp 48 Busan 7/2026; công viên địa chất Phú Yên mới làm hồ sơ);
· `danh-y-luong-y` chỉ +3 vì các tên lớn TK20 **đã bị `tri-thuc-khoa-hoc-tk20` và `danh-nhan-van-hoa-can-hien-dai` vét trước**;
· sáu agent hụt mốc với **cùng một cơ chế** — danh sách quyết định dễ tra đã vét sạch, phần còn lại nằm ở cổng tỉnh/huyện lẻ mà hôm nay hỏng hàng loạt;
· phần lớn thời gian agent nay dồn vào **LOẠI ứng viên**, không phải viết mục.
👉 **Hệ quả bắt buộc cho đợt sau: đo bằng «bao nhiêu mục được geocode và soát lại», KHÔNG phải «bao nhiêu mục thêm mới».** Đặt mốc số cho một kho đã bão hoà là ép agent hạ chuẩn.

🔴 **Mỏ lớn nhất còn lại nằm TRONG REPO — nhưng NHỎ HƠN nhiều so với con số thô.** `docs/backlog/wave1-ditich-cho-xu-ly.json` khoá `cho_toa_do` có **563 mục** (đếm 2026-08-28 lúc chốt sổ; bản nháp giữa đợt ghi 587), nhưng đo lại nội dung `nguon[]` (không phải chỉ đếm trường có tồn tại) thì:
· **225 mục (38%) có URL thật** → đây mới là phần *«chỉ kẹt toạ độ»*, dùng được ngay.
· **362 mục (62%) KHÔNG có URL** — chỉ có nhãn tắt của pha thu thập cũ, dạng `["[WS] luhanhvietnam.com.vn"]` hoặc `["[WF-gov] baodongnai + danviet (URL sẵn)"]`. Nhãn **`[WS]` nghĩa là WebSearch-only — CHƯA TỪNG MỞ TRANG**, và vài nhãn còn trỏ về tên miền nằm trong danh sách nguồn bị bác. **Không đạt bất biến #3, không được xuất bản.**
· `can_xac_minh` 540 mục thì chỉ 41 mục có URL thật.
⚠️ **Bài học điều phối:** tôi từng ghi vào chính PLAN này rằng «609/610 đã có nguồn xác minh» sau khi chỉ kiểm `Array.isArray(nguon) && nguon.length` — **đếm TRƯỜNG CÓ TỒN TẠI chứ không kiểm NỘI DUNG**. Một agent geocode phát hiện khi sắp ghi. **Kiểm nội dung trường, đừng kiểm sự tồn tại của trường.**
👉 **Đo lại 2026-08-28 — cách chia việc ở trên SAI, và sai theo hướng bi quan.** Không phải «362 mục tra lại từ đầu». Đọc nhãn thu thập của **344 mục không URL** (số sau khi geocode 9 mục) thì chúng tách làm hai nhóm chi phí khác hẳn nhau:

| Nhãn | Số mục | Nghĩa | Chi phí phục hồi |
|---|---|---|---|
| `[WF]` + `[WF-gov]` | **192** | **Đã MỞ trang thật rồi**, chỉ không ghi lại URL | Rẻ — biết tên miền, biết đối tượng, chỉ tìm lại bài |
| `[WS-only]` + `[WS]` | **151** | Chưa từng mở trang, mới có kết quả tìm kiếm | Đắt — tra lại từ đầu, và phải mở trang theo bài học WebSearch bịa |

**Chỉ 6/344 mục có nhãn trỏ về tên miền nằm trong danh sách bác, và đúng 1 mục chết hẳn** (mọi nhãn đều bị bác). Nỗi lo «vài nhãn trỏ về nguồn bị bác» ghi ở trên là có thật nhưng **quy mô nhỏ**, không phải rào cản.
👉 Việc đợt sau tách làm ba, theo đơn giá tăng dần: (a) **geocode 210 mục còn URL thật** — nhưng xem kết luận OSM ở mục 3 trước, mỏ đó đã cạn; (b) **phục hồi URL cho 192 mục `[WF]`** — rẻ nhất trong ba, và là món nên làm trước; (c) **tra lại từ đầu 151 mục `[WS]`** — ngân sách riêng.
⚠️ **Bản đếm đầu tiên của tôi ra «160 mục chết vì nguồn bị bác» — SAI, do bóc tên miền lấy nhầm chuỗi đầu tiên trông giống domain.** Số đúng là 6. Nhãn trong backlog viết tắt (`vov + baochinhphu`, `tuoitre + trungtamquanlyditich...`), không có giao thức, nhiều tên trên một dòng — **phải tách theo dấu `+` rồi mới đối chiếu**, đừng regex thẳng.

### ✅ 2026-08-28 — PHỤC HỒI NGUỒN: 27 mục trong 6 lượt gọi, bằng lối «duyệt sổ đăng ký»

Làm thử trên nhóm rẻ nhất và **đơn giá thấp hơn hẳn dự tính**: backlog `cho_toa_do` có URL thật **210 → 237**, chưa có **344 → 317**.

**Cách làm — không tra theo từng mục:** 30 mục thuộc địa bàn TP HCM đều trỏ về `svhtt.hochiminhcity.gov.vn`. Thay vì tìm 30 bài, mở **một trang sổ đăng ký** — «Danh sách các công trình, địa điểm đã được quyết định xếp hạng di tích trên địa bàn TP Hồ Chí Minh (đến hết 10/2022)» — rồi đối chiếu **nguyên văn** từng dòng theo lô 6–8 tên.

| | |
|---|---|
| Lượt gọi công cụ | **6** (1 WebSearch + 5 WebFetch, 1 trong đó 404) |
| Mục lấy được nguồn | **27** |
| Đơn giá | **~0,22 lượt/mục** |

Đây là bản sao của kết luận đã ghi ở trên (*duyệt-nguồn-trước ~20% vs tra-theo-trận ~2%*), nay đo được ở mức mạnh hơn nhiều. 👉 **Luật: gom mục theo CƠ QUAN QUẢN LÝ rồi mở sổ đăng ký của cơ quan đó, đừng đi tìm bài cho từng di tích.**

**Sổ đăng ký còn xác nhận CHÉO được ba thứ mà tra lẻ không thấy:**
· `chua-thien-phuoc-q8` — bảng của Sở có **hai** chùa Thiên Phước (Trường Thọ QĐ 24/2005 · Phạm Thế Hiển P6 QĐ 1763/2009). Cảnh báo trùng tên vốn có trong kho nay **được nguồn gốc xác nhận**, và bản kho chọn đúng bản Q8.
· `dinh-tan-hoi-q12` — bảng ghi «Số 1517/QĐ-UBND» **không kèm ngày**, đúng như ghi chú «ngày thiếu trong nguồn». **Thiếu là thiếu THẬT ở văn bản gốc — đừng tra bù.**
· `den-tho-nguyen-anh-thu` — bảng của Sở chép «Nguyễn **Ánh** Thủ», kho ghi «Nguyễn **Ảnh** Thủ». Giữ chữ của kho (trùng cách viết tên đường ở TP HCM), **nêu cả hai**, chưa kết luận bên nào sai.

⚠️ **Hai mục KHÔNG có trong bảng, đã ghi vào `ly_do` để đợt sau khỏi tra lại vòng nữa**: `chua-phap-hoa-phu-nhuan` và `chua-long-thanh-binh-tan` (mục sau kho vẫn ghi QĐ 185/2005 — cần nguồn khác để đối chiếu).

⚠️ **Và WebSearch lại bịa đúng như đã ghi**: bản tóm tắt nói Chùa Sắc tứ Trường Thọ ở **791 Phan Văn Trị**; mở bảng gốc ra là **53/524 Phan Văn Trị** — trùng khít con số kho đang giữ. **Kho đúng, tóm tắt sai.** Thêm một lần khẳng định: chỉ tính khi đã MỞ trang.

**Hàng đợi cho đợt sau — cú thắng HCM KHÔNG lặp lại được ở quy mô đó.** 317 mục còn lại nằm rải **47 tỉnh**, 10 tỉnh lớn nhất chỉ phủ **42%**; gom theo tên miền trong nhãn thì 10 cụm lớn nhất chỉ phủ 41/317. Tức phần còn lại là **đuôi dài, ~47 sổ đăng ký cấp tỉnh**. Ưu tiên các tỉnh mà phần lớn mục mang nhãn `[WF]` (trang **đã từng mở**, chỉ mất URL) — rẻ nhất:

| Tỉnh | Mục | `[WF]` đã mở | Có sẵn số QĐ |
|---|---|---|---|
| Quảng Ninh | 13 | 12 | 7 |
| Bà Rịa–Vũng Tàu | 10 | 10 | 1 |
| Bình Định | 9 | 9 | 2 |
| Phú Thọ | 9 | 8 | 2 |
| Thái Nguyên | 8 | 8 | 1 |
| Long An | 8 | 8 | 7 |

Ngược lại, Hải Dương (17 mục, **0** `[WF]`), Huế (15, 0), Thái Bình (11, 0) toàn `[WS]` — chưa trang nào từng được mở, phải tra lại từ đầu, để sau.
⚠️ **Geocode là nút thắt thật.** `overpass-api.de` chặn IP sau khi một agent bắn dồn dập dưới 9 giây. Và một dữ kiện mới đắt giá: chạy 24 mục HCM theo `addr:housenumber` cho **0/24 khớp** — **OSM Việt Nam thiếu tag địa chỉ cấp toà nhà cho di tích cũ**; ca «3 hội quán Chợ Lớn» của đợt trước nhiều khả năng khớp theo **tên riêng**. Đợt sau: tìm theo TÊN + bbox + lọc `historic`/`amenity=place_of_worship`. Nominatim **được dùng có rào** — chỉ địa chỉ số nhà + tên đường **nội thành cũ**, soát tay từng kết quả, tối đa `trung`.
⚠️ **SẬP DẤU THANH khi chuẩn hoá tên — nguồn khớp giả lớn nhất khi geocode.** Cảnh báo cũ ở PLAN chỉ nói bug Đ/đ (NFD không tách chữ Đ); đợt 2026-08-28 đo ra vấn đề **rộng hơn nhiều**: bỏ dấu làm sập **MỌI dấu thanh**, nên hai từ khác nghĩa hoàn toàn quy về cùng một chuỗi. Đã tái lập:
```
Hổ → "ho"      Hồ → "ho"        (hổ báo  vs  mặt nước)
Cồn → "con"    Con → "con"
Đình → "dinh"  Đinh → "dinh"    (đình làng  vs  nhà Đinh / họ Đinh)
Lê → "le"      Lễ → "le"        Bà → "ba"   Bá → "ba"
```
Ca thật: mục «Đình, chùa **Hổ** Lao» (Đông Triều) khớp giả **12 node `natural=water`** tên «**Hồ**»/«Ao» — sai hẳn loại đối tượng. Ca thứ hai ở cấp TỪ chứ không phải từ đơn: «Chùa **Cồn**» (Hải Hậu) khớp giả «Chùa **Con** Rùa» — **đúng loại POI** (`place_of_worship`), nên **không bộ lọc tag nào bắt được**; chỉ soát tay so hai tên đầy đủ mới thấy.
👉 **Hệ quả:** so tên khi geocode phải **giữ dấu**, hoặc nếu bỏ dấu thì bắt buộc soát tay lại tên đầy đủ. Và **cấm khớp khi tên POI chỉ là một từ chung chung** đứng riêng («Hồ», «Ao», «Miếu», «Đình»). Áp hai luật này, 21 khớp thô co lại còn **10 khớp thật**.

⚙️ **Cách gọi Overpass hiệu quả nhất, đã đo:** **tải TOÀN BỘ POI `historic=*` + `amenity=place_of_worship` trong bbox cả tỉnh bằng MỘT truy vấn** (3–30 s/tỉnh), rồi **so khớp cục bộ bằng code**. Đừng bắn regex `~` qua Overpass: regex **không có index** nên luôn chậm và hay 504 ở mọi mirror. Endpoint: `overpass-api.de` **nghẽn hoàn toàn** khi nhiều agent cùng bắn; hai mirror chạy tốt là `overpass.openstreetmap.fr` và `maps.mail.ru/osm/tools/overpass/api/interpreter`.
⚠️ **Lọc tag chặn được rác, KHÔNG chặn được nhầm đối tượng.** Ca «Đài Kỷ Niệm» (Biên Hoà): hai POI cùng khớp tên, **cả hai đều mang tag hợp lệ** (`historic=memorial`, `historic=monument`) nhưng cả hai đều sai đối tượng — chỉ đối chiếu **ngữ cảnh lịch sử** mới thấy (Thích Quảng Đức tự thiêu 1963 ≠ đài trận vong thời Pháp thuộc). **Tên chung chung bắt buộc soát mắt.**

⚠️ **45% mục mới có `do_tin_cay_toa_do: "thap"`** — trung thực (không bịa số thập phân) nhưng gần một nửa pin mới còn chờ soát vị trí.

**Bốn cơ chế bắt lỗi mới, đưa vào brief đợt sau:**
· **Assertion cứng số mục trước khi ghi file** (`items.length !== 35` → dừng) — bắt được một mục viết thiếu mà không cổng nào thấy.
· **Tra tên TIẾNG VIỆT GỐC cho hiện vật/di sản** — bản dịch máy đổi cả nghĩa lẫn địa bàn: «Rain-Seeking Ritual» thật ra là **Lễ cầu MÙA**; «Định Hoá & Võ Nhai» thật ra **không có Định Hoá**.
· **Bản tóm tắt của WebFetch cũng sai TÊN NGƯỜI THẬT** (không chỉ WebSearch): «Đặng Huy **Thứ**» = Đặng Huy Trứ; «Đỗ Lý **Nghiêm**» = Đỗ Lý Khiêm — bắt được bằng **đọc kỹ nội dung giai thoại**, không phải so tên.
· **Trùng «cùng vị thần, khác ngôi đền»** — id khác, tên khác, toạ độ khác, mọi cổng xanh. Chỉ người đọc kỹ mới thấy.

**Luật nguồn được sửa hai chỗ:** ✅ báo/tạp chí của **Hội, Liên hiệp hội, Viện, trường công lập** là **ĐẠT** (điều phối viên bác nhầm `arttimes.vn` làm một agent xoá mất một mục đúng — **tra cơ quan chủ quản trước khi bác**); ❌ thêm **trang luyện thi thương mại** vào danh sách cấm (`vietjack`, `loigiaihay`, `hoc247`, `vndoc`, `download.vn`). ⚠️ Và một bẫy mới: **tên miền `.edu.vn` KHÔNG bảo chứng nội dung** — `khcb.tnus.edu.vn/chi-tiet/4100` là **bản chép của loigiaihay.com** đăng lại trên domain trường công; phải kiểm watermark trong HTML thô từng bài. (4 trang `khcb.tnus.edu.vn` đang dùng đã tự kiểm lại: sạch.)

⚠️ **Domain hỏng thì THỬ LẠI sau ~1 giờ** — `bacgiang.gov.vn` và `baolangson.vn` hồi phục, cứu **+7 mục** Cần Vương (có Cả Trọng, con trưởng Đề Thám). Phân biệt ba kiểu chết: DNS ra IP nhưng **TCP timeout** (đường mạng) · **trang chủ cũng 404** (chặn theo hành vi) · **NXDOMAIN cả www lẫn không** (chết thật). Chỉ kiểu thứ ba mới là nguồn chết.

✅ **Lỗ hổng thứ ba của `verify_trich_van_tich` — ĐÃ VÁ, đúng điều kiện PLAN đặt ra.** Ca thật xuất hiện: `gianh-chinh-quyen-hoi-an-quang-nam-1945[1]` báo lệch 66%, mở trang thô ra thì **trích dẫn hoàn toàn đúng** — `hoianheritage.net` viết `An Điềm (<a>Đại Lộc</a>)`, bước lột thẻ để lại `( Đại Lộc )`. Chính cổng tạo ra chỗ vênh rồi tố oan người soạn. Vá trong `tai()` (không phải `chuan()`), **hai vế phải đi cùng nhau** vì dọn một bên thì `( X )` thành `(X )`. Kết quả **247 khớp · 0 lệch · 0 không tải được**. **Dữ liệu không đổi một byte.**

⚠️ **Bẫy điều phối mới, ghi để đợt sau khỏi dính:** phát **19 agent cùng lúc → bị cắt sạch trong 2 phút** («session limit»). Mẻ 2 → 4 → 6 → 11 → 15 đều sống. **Bắt đầu nhỏ, tăng dần.** Và **phân vai theo NHÓM NHÂN VẬT, không chỉ theo file** — bốn mục nhóm Cai đội Hoàng Sa bị hai agent cùng dựng vì cùng một nhân vật hợp lệ ở nhiều lớp.

### Còn treo từ đợt 2026-08-27

- [x] ✅ **Thiếu niên cứu người 2023–2026 — CHỦ DỰ ÁN ĐÃ QUYẾT 2026-08-27: giữ nguyên, nêu tên thật, cho publish.** Bối cảnh đã trình bày trước khi quyết: lớp `thieu-nien-anh-hung` vốn chỉ chứa 22 thiếu niên thời chiến **đã hy sinh** (1930–1971); 10 mục mới là học sinh, 8/10 **còn sống**, ghi đủ họ tên thật + lớp + tên trường + ngày + địa điểm (có em lớp 4). Không mục nào khớp T1–T5, và `anhhung-thieunien-mevnah` đã từ chối xếp bừa — đúng cách.
  **Đã thi hành:** gỡ cờ chờ-quyết, nâng 10 mục `draft → reviewed`, ghi quyết định vào `ghi_chu_bien_tap` từng mục. Mở **tầng T6 = trẻ vị thành niên còn sống, tên thật**; đăng ký 8 mục vào `docs/section9-sensitive.json` (184 → 192 dòng); 2 mục đã hy sinh (`le-thi-quynh-chi-nghe-an`, `nguyen-viet-long-nguyen-tri-cong-phu-tho`) giữ **T1** vì khớp nghĩa đen "mới mất 2024–2026".
  ⚠️ **T6 là tiền lệ MỞ ĐƯỜNG cho mọi lớp khác.** Lớp nào sắp thêm người còn sống có định danh (tên + nơi học/làm) thì xếp T6 và trỏ về quyết định này, đừng hỏi lại.
  ✅ **Định nghĩa thang tầng đã chuyển ra chỗ còn hiệu lực 2026-08-28** — bảng T1–T6 nay nằm ở bất biến #5 trong `CLAUDE.md`, tức file agent đọc đầu tiên. Trước đó chỉ có trong `docs/lich-su/four-track-plan.md`, một file đã bị thay thế.
- [x] ~~11 mục thiếu niên thêm sau quyết định vẫn `draft`.~~ Đếm 2026-12-30: lớp `thieu-nien-anh-hung` có 53/53 mục `reviewed`.
- [x] 🤔 **Nguyễn Thị Năm (Cát Hanh Long) — CHỜ CHỦ DỰ ÁN QUYẾT.** Ứng viên `chi-si-cach-mang`, khớp `loai: tu-san-dan-toc` xét theo đóng góp vật chất cho cách mạng. Kho hiện **không có mục nào về Cải cách ruộng đất** (grep toàn kho, chỉ một trích dẫn trong `literature/tac-pham-ho-chi-minh.json`) → không có tiền lệ để suy mặc định, đây là quyết định MỞ ĐƯỜNG. Viết mà bỏ đoạn kết là «chọn bản gọn hơn» mà bất biến #4 cấm; viết cả đoạn kết là quyết định biên tập chính trị. Mặc định hiện tại: **không thêm**. **Chủ dự án chọn thêm hai mục (2026-12-28)**; bản thảo ở `docs/cho-duyet/`, chờ duyệt. ✅ **2026-12-31: chủ dự án duyệt đăng; mục `nguyen-thi-nam-cat-hanh-long` trong `figures/nhan-vat-bo-sung.json`, tầng T4.**
- [x] ✅ **129 khẳng định danh hiệu nhà nước — ĐÃ SOÁT CHÉO XONG 2026-08-27 chiều.** Kết quả: 56 mục anh-hung 1,8% sai · 30 mục danh-nhan-van-hoa + bao-tang 4,8% · 22 mục dtts/nghệ nhân/danh y 13,6% (0/17 lỗi ở danh hiệu) · 21 khẳng định tri-thuc-khoa-hoc ~25%. **Không cần soát lại 3.000 mục cũ** — tỉ lệ ở hạng mục có văn bản gốc đủ thấp. Bốn ca sửa thật: `ha-quang-voc` (gỡ danh hiệu không có trong nguồn), `nguyen-minh-chau` (gỡ Giải thưởng HCM bịa), `le-van-cong` (181→183kg), `bui-hien` (1919→1909). Chi tiết ở `RELEASE.md`.
- [~] **(cũ) 129 khẳng định — mô tả gốc:** Đã đếm bằng `git diff` trên dòng thêm: anh-hung-can-hien-dai 56 · danh-nhan-van-hoa 29 · tri-thuc-khoa-hoc 21 · dtts 10 · danh-y 7 · nghe-nhan 5 · bao-tang 1. Agent nhận việc chạm giới hạn phiên trước khi trả kết quả. Riêng `anh-hung-can-hien-dai` có trục thứ hai: **trường `loai` tự nó là khẳng định danh hiệu** (`anh-hung-llvt` tuyên bố đã được phong) — mục nào nguồn không xác nhận PHONG phải chuyển `bieu-tuong-khang-chien`, theo mẫu `lam-son-nao`. **M**
- [x] ✅ **Lượt tự soát — XONG HẾT 2026-08-27 chiều.** `quansu-vuachua` 43 mục (46,5% sai, giữ đủ 4 mục Đội Hoàng Sa sau khi cắt chi tiết bịa ở cả 4) · `tinnguong-tonghe` 53/53 (17%) · `khoabang-suthan` +15 sứ thần +9 huyền sử · `lehoi-truyenthuyet` 4 file, +59 mục · `anhhung-llvt` vẫn chưa báo. Chi tiết ở `RELEASE.md`.
- [~] **(cũ) mô tả gốc:** `quansu-vuachua` (43 mục, chưa soát — trọng tâm 4 mục Đội Hoàng Sa Lý Sơn vì là bề mặt pháp lý) · `tinnguong-tonghe` (36/53 mục chưa soát) · `khoabang-suthan` (chưa báo cáo lần nào) · `lehoi-truyenthuyet` (chưa báo cáo) · `anhhung-llvt` đợt 2 (chưa báo cáo).
- [x] ✅ **3 mục `chisi-canvuong` — CỨU LẠI ĐƯỢC CẢ BA, 2026-08-27.** `dao-nguyen-pho` (SSL hết hạn + nginx trả 404 giả cho non-browser; domain sống ở 27.71.228.229 — thay nguồn baophapluat.vn, và phát hiện nguồn nhà nước tự vênh năm mất 1907/1908, đã nêu cả hai theo bất biến #4) · `le-khiet` (404 một URL, domain sống — thay nguồn trường THPT Chuyên Lê Khiết, sửa «Nhâm Ngọ» → «Canh Ngọ 1882») · `nguyen-van-giap` (NXDOMAIN thật nhưng tìm được nguồn thay của GS Đinh Xuân Lâm — sửa luôn chi tiết nơi mất vốn đến từ WebSearch). Cả ba viết lại dày hơn bản cũ.
- [~] **(cũ) mô tả gốc:**: `dao-nguyen-pho` (anti-bot chặn), `le-khiet` (404 một URL), `nguyen-van-giap` (DNS fail chưa xác nhận `nslookup`). Ca `doi-van` thì **giữ nguyên quyết định xoá** — archives.org.vn crawl được, trang chỉ nhắc tên một lần thoáng qua, toàn bộ câu chuyện chi tiết là dựng lên.
- [ ] **Vùng cạn nguồn trực tuyến, cần người tra bản in** (kết luận có bằng chứng, tra bằng hai lối tiếp cận độc lập cho cùng kết quả): trích văn tịch cho khởi nghĩa nông dân 1821–1854, Nam Kỳ 1861–1867, Cần Vương Nam Trung Bộ 1885–1887. `mocban.vn` phủ tốt Bạch Đằng/Chi Lăng/Lam Sơn nhưng **không có bài riêng** cho các mảng trên; `archives.org.vn` (Cục Văn thư và Lưu trữ nhà nước) là nguồn mạnh nhất cho triều Nguyễn — **duyệt-nguồn-trước trúng ~20%, tra-theo-trận trúng ~2%**.
- [x] ✅ **`nghe-nhan-di-san` — 105 → 127 (+22)**, đúng bằng lối duyệt Quyết định theo đợt. Còn treo: 5 tên Hà Nội chưa có số quyết định (bài tường thuật lễ trao ≠ quyết định) — leo thêm một bậc lên Quyết định Chủ tịch nước là đủ bằng chứng bậc 3.
- [~] **(cũ) mô tả gốc:** `nghe-nhan-di-san` mới +5/15 — lối tra đúng là **duyệt danh sách phong NNND/NNƯT theo từng đợt** (Quyết định Chủ tịch nước, có danh sách tên đầy đủ) rồi lọc tên chưa có, KHÔNG tra theo từng tên.
- [x] ~~`ban-do-co` (15 tấm) là lớp DUY NHẤT không chạm đợt này — mở rộng cần ảnh quét bản đồ thật + điểm neo toạ độ.~~ **ĐÃ CHẠM 2026-09-19: ảnh 5 → 9 / 19 tấm.** Chốt thật không phải «tìm không ra ảnh» mà là **CSP** — cổng `validate_media.mjs` ép `anh` nằm trên `upload.wikimedia.org`. Mở thêm đúng một host `gallica.bnf.fr` là gỡ được hai tấm đã bí từ 2026-08-26. Chi tiết ở `RELEASE.md` mục 2026-09-19.

⚠️ **Thứ tự sinh lại chỉ mục — sai là cổng freshness đỏ.** `build_sado_index.mjs` **TRƯỚC**, rồi `build_catalog.mjs`, rồi `build_entries_index.mjs`. Vì catalog có chụp sha256 của `battles/_index.json`, chạy sado-index sau catalog là catalog chết ngay. (`npm run build` cũng tự chạy `build_sado_index` — biết để khỏi tưởng có ai sửa tay.)

⚠️ Khối này lỗi thời rất nhanh. Số cũ ghi 4.531 mục / 34 lớp / 12 cổng, sai cả ba, và tôi đã có lần đề xuất làm lại một việc đã xong vì tin vào nó. **Đếm lại trước khi trích.**

| Chiến dịch đang mở | Trạng thái |
|---|---|
| Thiết kế lại UI 2 chế độ (người lớn · trẻ em) | 🔄 đang làm |
| Cơ sở dữ liệu thống nhất + chỉ mục tĩnh | 🔄 đang làm |
| Gom bảng "Muôn xã Muôn phường" | ⏸ chờ quyết định giấy phép |
| Duyệt cổng §9 | ✅ 2026-08-11 nâng 1.413 (nguyên tắc chủ dự án); còn 16 giữ chủ ý + 155 video kênh ngoài nhà nước |
| Ranh giới lịch sử 602–1887 | 🔄 lối VÙNG chạy tốt — **43/54 đơn vị có vùng** (2026-08-25); còn 5 đơn vị bí nguồn, xem mục 4 |
| Vá lỗ hổng Tây Bắc trong lớp phủ | 🔄 đang làm — chặn ở GEOCODE chứ không phải nguồn |

---

## PLAN_phim-sa-ban — 2026-12-28

```yaml
status: done        # xuất bản 2026-12-28, main = 5a464f6; việc còn mở nằm ở khối «Còn mở sau đợt này»
merge_base: 5b9ad69
security_required: false
test_tier: T2
version_impact: MINOR
```

**Mục tiêu.** Chủ dự án yêu cầu 2026-12-28: làm phim sa bàn theo kiểu đoạn phim Facebook 1640003464115551; có mọi tính năng của hoclichsu.com và maparchive.vn; dùng OpenUI; làm hết việc trong tệp này.

**Việc và tiêu chí nghiệm thu.**
- [x] 1 · Phim sa bàn (`#phim[/id]`): địa hình nổi, hình lính, mũi tên, phụ đề, lời đọc, trống trận, khung dọc, xuất MP4 bằng `npm run phim -- <id>`.
- [x] 2 · Hỏi sử liệu (`#hoi`), giao diện dựng bằng OpenUI Lang; câu trả lời lấy nguyên văn từ kho.
- [x] 3 · Thi thử (`#thi`), bảo tàng 3D đi bộ (`#bao-tang`), cuộc đời Chủ tịch Hồ Chí Minh (`#bac-ho`), có gì mới (`#co-gi-moi`).
- [x] 4 · Trang từng tờ bản đồ xưa có thu phóng, liên kết tới vùng đang xem, đặt hai tờ cạnh nhau; «Kéo màn» và «Kính lúp» trên bản đồ; thanh trượt xưa và nay.
- [x] 5 · Dòng thời gian ba cột và nút đọc to; ba cỡ khung cho panel; tình trạng dữ liệu (`#du-lieu`).
- [x] 6 · Dữ liệu: 14 Mẹ Việt Nam Anh hùng, 30 Anh hùng lực lượng vũ trang, 57 mục đối chiếu danh hiệu, soát nguồn 33 tệp.

**Còn mở sau đợt này.**
- **Cần máy chủ nên trang tĩnh không làm được:** đăng nhập, bảng xếp hạng chung, trợ lý trò chuyện dùng mô hình ngôn ngữ.
- **Chủ dự án đã quyết 2026-12-28:** mười cô gái Đồng Lộc ghim ở nơi hy sinh (chỉ áp cho nhóm này); ba người mang `loai` Anh hùng LLVTND; thêm hai mục về Cải cách ruộng đất.
- Mục Nguyễn Thị Năm: chủ dự án duyệt, đã vào kho 2026-12-31. Mục Cải cách ruộng đất đã đăng 2026-12-29.
- **Giấy phép trang thông tin:** khoản 3 Điều 24 Nghị định 147/2024/NĐ-CP yêu cầu trang cá nhân có cung cấp «thông tin tổng hợp» phải có giấy phép; cần luật sư xác định trang này có thuộc diện đó hay không.
- **10 người chưa rõ còn sống hay đã mất:** đã tra thêm: 5 người có ngày mất theo nguồn, 8 mục ghi «Chưa có thông tin năm mất.»; 44 mục người mới ở trạng thái `draft`.
- **Phim sa bàn, còn mở:** 84 trong 290 trận chưa neo được vào địa danh, lý do từng trận ở trường `khong_neo` của `docs/research/phim/neo-bo-sung.json`; nhiều điểm neo là tâm xã hoặc thị trấn; tâm trận Núi Thành cần kiểm lại; ngày sự kiện Vũng Rô vênh (17/2/1965 trong hồ sơ, 16/2/1965 trên Báo Quân đội nhân dân).
- **Nguồn vênh với hồ sơ trận:** 11 trận đã phân xử 2026-12-30 (`docs/research/phim/phan-xu-nguon-venh.json`). Còn mở: phiên hiệu quân Mỹ ở Chư Tan Kra; năm khởi phát của khởi nghĩa Phan Bá Vành; ngày và nơi Cao Bá Quát mất (Bảo tàng Lịch sử Quốc gia: tháng Chạp năm 1854 khi đánh Yên Sở; hồ sơ: Yên Sơn, 1855); quân Xiêm «xin hàng» hay giảng hoà năm 1845; trận phục kích đèo Bông Lau 30/10/1947 cần một hồ sơ riêng.
- **Trang dẫn chưa xác nhận được:** `tran-thi-tinh-nam-xang`, `pham-thi-nga-bac-ly`, `pham-thi-tap`. Mở lại 2026-12-30: máy chủ Báo Ninh Bình trả trang trống cho `fetch`.
- **Mẹ Việt Nam Anh hùng ở Hòa Bình** chưa có thêm nguồn mở được.
- **Kéo màn và Kính lúp** cần WebGL; trình duyệt không có WebGL dùng thanh trượt xưa và nay.

---

## PLAN_nhan-vat-hoc-su-truyen — 2026-12-25

```yaml
status: done-on-branch     # trạng thái xuất bản ghi ở việc 9
merge_base: bd94328
security_required: false
test_tier: T2
version_impact: MINOR
```

**Mục tiêu.** Chủ dự án chỉ ra 2026-12-25: trang kém hấp dẫn so với hoclichsu.com và maparchive.vn; thiếu dữ kiện và con người (Mai An Tiêm, nghìn năm Bắc thuộc, anh hùng lực lượng vũ trang, Mẹ Việt Nam Anh hùng); phần kiến thức cần giao diện học tập kiểu Duolingo; giao diện cần chỉn chu.

**Nguyên nhân đã đo.**
- **Dữ liệu có mà người đọc không tới được.** Hơn 2.000 mục về người chỉ mở được bằng cách bật từng lớp trên bản đồ. Mai An Tiêm đã có trong `huyen-su-khai-quoc.json` từ trước.
- **Không có màn «Nhân vật».** Tính năng chính nằm trong menu «Khám phá»; «Ôn tập» là một ô nhỏ với 89 thẻ về sáp nhập tỉnh.
- **Lược đồ lớp phủ đòi `lon`/`lat`** nên người và truyện không rõ địa điểm không vào kho được.
- **Phông chữ hệ thống** ở phần thân.

**Việc và tiêu chí nghiệm thu.**
- [x] 1 · Ray điều hướng luôn hiện tên khu vực (`src/ray-dieu-huong.ts`), thẻ lối vào ở trang mở đầu.
- [x] 2 · Màn «Nhân vật»: danh bạ hợp nhất mọi lớp về người, lọc theo thời kỳ, vai trò, giới tính, tìm không dấu, hồ sơ có nguồn và trận liên quan (`src/nhan-vat.ts`, `scripts/build_nhan_vat.mjs`).
- [x] 3 · Màn «Học sử»: 14 chương, 42 bài, 336 thẻ, 6 kiểu câu, tim, điểm, chuỗi ngày, ôn giãn cách (`src/hoc.ts`, `public/data/games/bai-hoc.json`).
- [x] 4 · Màn «Truyện tranh»: 60 truyện có nguồn; tranh dựng từ từ khoá của lời kể (`src/truyen.ts`, `src/truyen-canh.ts`).
- [x] 5 · Dữ liệu người: 292 người mới ở `figures/nhan-vat-bo-sung.json`; 17 chỗ sai ở mục cũ đã sửa, bằng chứng ở `docs/backlog/sua-du-lieu-2026-12-25.json`.
- [x] 6 · Soát độc lập: kết luận BLOCKERS; vai trò, giới tính, thời kỳ và người trùng nay chốt tay ở `scripts/nhan-vat-chot-tay.mjs`.
- [x] 7 · Cổng `validate_nhan_vat.mjs`, `validate_bai_hoc.mjs`, kịch bản smoke S11 (`--man`), 7 trạng thái «màn …» của `verify:tuongphan`, 3 màn của `verify:khunghinh`.
- [x] 8 · Cổng chốt: số đo ở `RELEASE.md`.
- [x] 9 · Xuất bản: chủ dự án duyệt 2026-12-25; `b925dda` lên `main`, lượt triển khai 51778128380 thành công; đã mở trang công khai bằng Chrome thật.

**Còn mở sau đợt này.**
- **46 mục `figures/danh-nhan.json`** từng ghi «Wikipedia tiếng Việt» cạnh một nguồn khác. Dòng đó đã gỡ, nội dung chưa đối chiếu lại với trang nhà nước.
- **Mẹ Việt Nam Anh hùng** chưa có mục nào ở Yên Bái, Bắc Kạn, Hòa Bình, Hà Nam, Nam Định, Kon Tum, Ninh Thuận, Bình Phước, Trà Vinh (tên tỉnh cũ). Cần đối chiếu thêm: Nguyễn Thị Kim, Lê Thị Đắc, Vũ Thị Sen.
- **Anh hùng lực lượng vũ trang còn mỏng:** phi công, tên lửa, ra đa, quân y, biên giới 1979. Mục mới của đợt chỉ đọc lại một phần với trang gốc; mọi mục mới ở trạng thái `draft`.
- **Nguồn yếu:** Lê Cung Hoàng, Lê Duy Phường, Vũ Quỳnh; mục Khúc Thừa Dụ chỉ dựa trên Znews. Nguồn vênh nhau: Đô đốc Tuyết, Lê Văn Khôi.
- ~~**Toạ độ của sa đồ `hung-linh-1885`** còn đặt ở Trịnh Vạn.~~ Xong 2026-12-28.
- **Truyện của dân tộc Giáy** chưa có nguồn mở được.
- **Mô hình 3D** (57 mô hình, `RELEASE.md` đợt 3): 22 mô hình nhân vật còn dáng đơn giản, chưa có nét mặt; tàu Amiral Latouche-Tréville, pháo Điện Biên Phủ, xe tăng 390 và lễ đài Ba Đình còn là bản dựng cũ; trang Cục Di sản văn hoá về tháp Phổ Minh không mở được ngày 2026-12-25 (504), số 14 tầng lấy từ đoạn trích của trang đó trong kết quả tìm kiếm.
- **Mục `tieu-doan-ten-lua-57-ha-2-b52-1972`** có câu nội bộ «Đây là mục con tách riêng… (vòng 8)» trong `mo_ta` công khai.
- **Facebook `deartue`** đòi đăng nhập nên chưa xem được; phim hoạt hình và phim lịch sử mới đọc qua bài viết, chưa xem phim.
- ~~**Học từ hoclichsu.com và maparchive.vn:** trang riêng cho từng tờ bản đồ xưa, dải chip năm, trang tình trạng dữ liệu.~~ Xong 2026-12-28.

---

## PLAN_sa-do-hanh-trinh-xung-ho — 2026-12-25

```yaml
status: done        # xuất bản 2026-12-25, main = ef53a95; việc còn mở nằm ở khối «Còn mở sau đợt này»
merge_base: d38ec65
security_required: false
test_tier: T2
version_impact: MINOR
```

**Mục tiêu.** Chủ dự án chỉ ra 2026-12-25: câu hỏi «Chiến công nào gắn với tên này?» thiếu tôn trọng anh hùng; «Hành trình lịch sử» và «Sa đồ chiến dịch» xấu, thiếu sinh động; phần đầu của «Việt Nam trong tôi» bị che.

**Nguyên nhân đã đo.**
- **Phần đầu bị che.** `--topbar-h` giữ giá trị 64px trong khi thanh trên cao 123px trên Chrome 1536×730 của chủ dự án: mã chỉ đo lại khi cửa sổ đổi cỡ, không đo khi hàng chip xuống dòng. Mọi panel vì vậy bắt đầu ở y=75, dưới thanh trên.
- **Panel dài quá thanh dưới.** Mỗi panel trừ một số cứng khác nhau cho thanh dòng thời gian (4rem, 4,5rem, 4,75rem, 6rem); thanh thật cao 48px ở 1536px và 70px ở 390px.
- **Sa đồ.** Mở tính năng ra là một danh sách chữ; trong một trận, sa đồ nằm dưới bảng thông tin và bảng lực lượng của một panel 760px; sông là ống thẳng có vạch tim, núi là tam giác, 40 trong 67 vùng biển khai bằng đường 3 điểm nên vẽ ra một dải mảnh.
- **Hành trình.** Khi không có WebGL, màn hình hiện câu báo lỗi 3D và một cột chữ; 22 chặng không có ảnh.
- **Cách gọi.** `nhoChung` trong `src/overlays-config.ts` dùng một mẫu câu cho mọi lớp, nên danh từ trung tính «tên này» rơi vào mục là người.
- **Vì sao các đợt trước không thấy.** Các lượt kiểm chạy bằng Chrome headless có GPU mềm và có sự kiện đổi cỡ cửa sổ; không lượt nào mở màn hình đầu của từng tính năng trên Chrome 1536×730 không có WebGL của chủ dự án.

**Việc và tiêu chí nghiệm thu.**
- [x] 1 · `--topbar-h` và `--thanh-duoi-h` đo bằng `ResizeObserver` (`src/main.ts`); panel dùng `--panel-maxh` chung. Kịch bản smoke S10 (`--panel`) mở 12 panel bằng nút thật, hai lượt có và không có WebGL; đỏ khi gỡ hai dòng `observe`.
- [x] 2 · Câu hỏi gợi nhớ nêu họ tên (`goiTen`); danh hiệu đứng trước tên khi `loai` và lời văn của chính mục đó cùng nêu danh hiệu (134 mục của `anh-hung-can-hien-dai`), 34 mục mà lời văn không nêu thì câu hỏi chỉ nêu họ tên; 11 lớp không phải người có chủ ngữ riêng. Cổng `validate_xung_ho.mjs`: đỏ 4 chỗ trên bản đã commit, xanh sau khi sửa 3 chuỗi dữ liệu và mẫu câu.
- [x] 3 · Sa đồ: màn mục lục có bản đồ Việt Nam với một chấm cho mỗi trận, ô tìm, chip thời kỳ; màn trận đánh đặt sa đồ, lời dẫn từng bước và chú giải trong màn hình đầu; địa hình vẽ theo hạt giống là mã trận (`src/sado-dia-hinh.ts`): sông uốn, núi có sườn sáng và sườn tối, rừng cây, biển có dải nước nông. Nút «Toàn màn hình»: khi trình duyệt từ chối yêu cầu (Chrome của máy làm việc trả «not granted»), khung sa đồ phủ kín trang; kịch bản S10 đỏ khi gỡ nhánh thay thế. Đóng panel thì dừng «Phát».
- [x] 4 · Hành trình: ba cột ảnh tư liệu, bản đồ lộ trình 22 chấm, lời dẫn; dải 22 ảnh theo 5 thời kỳ; nút «Tự phát». 19 ảnh đọc từ mục dữ liệu đã có, 3 ảnh Commons mới (bản ghi mở ngày 2026-12-25). `validate_journey.mjs` kiểm tham chiếu, ghi công, giấy phép, bề rộng ảnh, vị trí; đỏ 6 lỗi khi phá 5 chỗ.
- [x] 5 · Cổng khung hình `npm run verify:khunghinh`: 14 lượt đo trên Chrome headless `--disable-gpu`, ngưỡng 90 khung hình trong 3 giây: 9 màn hình không có WebGL và 5 màn hình có chuyển động lặp với WebGL chạy bằng phần mềm. Không có WebGL: đỏ 5/8 trước khi tắt chuyển động lặp theo lớp `khong-webgl`. WebGL phần mềm: `src/do-khung-hinh.ts` đếm khung hình 10 giây sau mỗi lần mở, hai giây liên tiếp dưới 45 thì gắn `chuyen-dong-nhe` (tắt chuyển động lặp, gỡ ô mô hình 3D của hành trình); đỏ 2/5 khi tắt phép đo, xanh 14/14 sau.
- [x] 6 · 13 chuỗi hiển thị mang văn quy trình hoặc khẩu ngữ đã viết lại (`battle.ts`, `main.ts`, `timeline.ts`, `quocgia.ts`, `trang-dau.ts`, `olympia.ts`, `huong-dan.ts`, `quiz.ts`).
- [x] 7 · Cổng chốt: `npm run validate` 21/21 · `npm run build` rc=0 · `npm run smoke` 12 đạt, 0 hỏng, 1 bỏ qua · `verify:chuquyen` rc=0 · `verify:tuongphan` 53 trạng thái đạt, 1 trượt (vòng focus của nút mô hình 3D ở chế độ trẻ em, 2,96:1) đã sửa và đạt ở cả 3 chế độ · `verify:khunghinh` 14/14 · Chrome thật 1536×730 không có WebGL: ba màn hình mở đủ, số đo ở `RELEASE.md`.
- [x] 8 · Soát độc lập (`plan-reviewer`, 2026-12-25), kết luận CONCERNS với 6 phát hiện: danh hiệu suy từ `loai` (sửa ở việc 2), cổng khung hình bỏ sót WebGL phần mềm (sửa ở việc 5), ba bản đồ nhỏ chưa có cổng cho nhãn hai quần đảo (thêm vào S10, đỏ khi phá), «Phát» chạy tiếp sau khi đóng panel (sửa), sông 1 điểm làm gãy sa đồ (chặn trong mã và trong `validate_battles.mjs`, đỏ khi phá), `validate_journey.mjs` đạt khi tệp rỗng (sửa). Một điểm đo lại không phải lỗi: hai ảnh tải bản gốc có bề ngang 442 và 225 px.
- [x] 9 · Xuất bản: chủ dự án chọn «Xuất bản ngay» 2026-12-25; `main` = `ef53a95`, lượt `deploy.yml` 51734958338 đạt; trang công khai đã mở bằng Chrome thật, số đo ở `RELEASE.md`.

**Còn mở sau đợt này.**
- **Chuyển động lặp dừng trên máy dựng hình bằng CPU.** Gợn sông, sóng biển, vạch hành quân của sa đồ, hiệu ứng lia ảnh và ô mô hình 3D của hành trình chỉ chạy khi máy đo được từ 45 khung hình mỗi giây trở lên. Số đo ở sa đồ Bạch Đằng 1288 (Chrome headless `--disable-gpu`): bản công khai trước đợt 132 khung hình trong 3 giây, bản mới có chuyển động lặp 27, không có 161 đến 182. Luồng chính rảnh; thời gian nằm ở khâu ghép lớp bằng CPU (khoảng 80 ô ghép mỗi khung hình, 31 lớp). Đã thử và chưa đạt ngưỡng: bỏ `will-change` của `.sd-cam` (27), tách địa hình sang SVG riêng (35), bỏ bộ lọc mờ của `.sd-dh-loang` cùng ẩn bảng lớp có `backdrop-filter` (59). Hướng chưa thử: đưa các nét chuyển động sang một SVG phủ riêng và gỡ hết lớp ghép bên trong SVG chính.
- ~~**Học từ hoclichsu.com:** địa chỉ riêng cho từng trận, nút chia sẻ, ba cỡ khung, phim tự chạy có lời đọc.~~ Xong 2026-12-28.
- **Bản đồ định vị trong một trận** ghi «QĐ. Hoàng Sa», «QĐ. Trường Sa» vì bề ngang 148px; bản đồ mục lục sa đồ và bản đồ lộ trình của hành trình ghi đủ «Quần đảo»; cả ba chưa có «(Việt Nam)» như bản đồ chính.
- **34 mục của `anh-hung-can-hien-dai`** có `loai` nêu danh hiệu (`anh-hung-llvt` 18, `liet-si-tieu-bieu` 15, `ah-lao-dong` 1) mà tên, mô tả và chiến công không nêu: cần đối chiếu nguồn của từng mục rồi bổ sung lời văn hoặc đổi `loai` (cùng việc với mục «129 khẳng định» ở trên).
- **Chuỗi gợi ý của ô tìm đổi thành «null»** sau khi tiện ích điều khiển Chrome gửi phím Escape. Mã của trang không có lệnh nào ghi thuộc tính này (0 kết quả tìm, hai móc bắt lệnh ghi trong trang không ghi nhận gì), và Chrome headless không có tiện ích nhận phím Escape thật thì chuỗi giữ nguyên. Chưa kiểm bằng bàn phím của chủ dự án.
- ~~**Màn hình 390px:** nút đóng của sa đồ, nút đóng của panel dài, thông báo «Bản đồ giản lược» che nhãn Hoàng Sa.~~ Xong 2026-12-28.
- **Sa đồ:** ký hiệu đặt sát góc khung bị cắt ở một số trận. Nhãn cắt ở mép khung và tường thành xong 2026-12-28.
- **Hành trình:** nhánh «chặng không có ảnh» chưa chụp vì cả 22 chặng đều có ảnh; `phan-boi-chau` và `ly-nam-de` có trường tác giả «Unknown author». Ảnh chặng 17 hiện trọn khung từ 2026-12-28.
- **10 chuỗi dữ liệu** dùng «ông ta», «hắn», «y»: cổng chỉ đếm, chưa có quyết định của chủ dự án.

---

## PLAN_trinh-bay-va-tu-lieu — 2026-12-24

```yaml
status: done        # xuất bản 2026-12-24, main = 89e7f62; việc còn mở nằm ở khối «Còn mở sau đợt này»
merge_base: cb0926d
security_required: false   # không thêm đầu vào ngoài; ảnh chỉ từ host đã có trong CSP
test_tier: T2              # dự án không có bộ unit test; bằng chứng = cổng dữ liệu + trình duyệt thật
version_impact: MINOR
```

**Mục tiêu.** Người mở trang lần đầu thấy ảnh tư liệu, chữ tiêu đề riêng và lối vào mọi tính năng trong màn hình đầu; dòng thời gian có ảnh và cột «cùng thời trên thế giới»; kho bản đồ xưa có ảnh; 18 ghi chú hết văn quy trình. Chủ dự án chỉ thị 2026-12-24: «làm luôn, tài liệu chia sẻ công khai thì cứ dùng».

**Nguyên nhân đã đo** (mở hai trang cạnh nhau bằng Chrome thật):
- Màn hình đầu của trang: 0 ảnh, phông hệ thống, biểu tượng là emoji. Kho dữ liệu lại có sẵn 559 mục lớp phủ mang ảnh có giấy phép + 74 ảnh địa danh + 22 bản đồ cổ, tất cả nằm sau ít nhất 2 lượt bấm.
- 9 tính năng (sa đồ, hành trình, dòng thời gian, ôn tập…) nằm trong menu «Khám phá», không có trang nào giới thiệu.
- Đầu mối kho bản đồ ghi 2026-09-19 dừng ở mức ghi chú; ba việc giao diện ghi 2026-12-24 dừng ở mức «chờ duyệt».

**Thang chiến lược.**
- S1: trang mở đầu là lớp phủ dựng bằng JS trên `document.body` (tiền lệ `dong-thoi-gian.ts`), dùng ảnh đã có trong kho qua tệp sinh `public/data/_index/trang-dau.json`. Đổi sang S2 khi: lớp phủ làm `verify:chuquyen` hoặc smoke đỏ mà 3 vòng sửa không xanh.
- S2: dải thẻ thời kỳ có ảnh đặt trong bảng «Lớp bản đồ», không phủ bản đồ. Đổi sang S3 khi: ảnh thu nhỏ Commons không tải được trong Chrome thật ở cả hai bề rộng 500 và 960.
- S3: chỉ đổi chữ tiêu đề + biểu tượng, ảnh để đợt sau.
- Đã loại: chép ảnh/nội dung từ hoclichsu.com (ảnh AI vẽ, trái bất biến #4); nhúng nền bản đồ maparchive (nhãn biển trái bất biến #1); chép danh mục CartoMundi (điều khoản cấm).

**Việc và tiêu chí nghiệm thu.**
- [x] 0 · Giao kèo dữ liệu: mốc mang `anh` · `anh_nguon` · `anh_giay_phep` · `anh_chu_thich`; `timeline/the-gioi-cung-thoi.json` (`khu_vuc` ∈ trung-quoc · chau-a · phuong-tay · the-gioi).
- [x] 1 · Phông tiêu đề tự lưu (OFL) — đo: `getComputedStyle(h1).fontFamily` chứa tên phông, `document.fonts.check` đúng, chữ «ệ ỡ ẵ» không rơi về phông khác.
- [x] 2 · Biểu tượng vẽ thay emoji ở thanh trên, hàng chip, đầu nhóm lớp — đo: 0 ký tự emoji trong `#topbar`.
- [x] 3 · Trang mở đầu: 13 thẻ thời kỳ có ảnh + ô lối vào tính năng — đo: ≥ 13 ảnh `naturalWidth > 0`, bấm thẻ đổi thời kỳ, liên kết có `#tk=` không hiện trang mở đầu.
- [x] 4 · Dòng thời gian: mốc có ảnh (đếm), cột thế giới (đếm mục, mỗi mục ≥ 1 nguồn đã mở).
- [x] 5 · 18 ghi chú + cổng `validate_ghi_chu_hien_thi` (đỏ trước, xanh sau) — agent `ghi-chu`.
- [x] 6 · Thư mục BnF mở tới 1954 + hải đồ dạng nhan đề — agent `bnf`.
- [x] 7 · Kho ảnh bản đồ xưa từ Commons có xuất xứ cơ quan — agent `kho-ban-do`.
- [x] 8 · Smoke S1: tìm nơi sinh 4 cảnh báo `ReadPixels` (xong: do Chrome headless sinh). Chủ dự án duyệt 2026-12-24 cho S1 bỏ qua đúng chuỗi `GPU stall due to ReadPixels`; sau khi sửa, smoke cho 9 đạt · 0 hỏng · 1 bỏ qua, và vẫn hỏng khi cài một `console.warn` khác vào trang. Lượt đẩy không sinh deploy: dữ kiện đã đo, nguyên nhân còn là giả thuyết, giữ cách phòng ở dưới.
- [x] 9 · Chốt (xong 2026-12-24, `main` = `89e7f62`, lượt triển khai 51593632440 đạt, trang công khai đã mở kiểm): sinh lại chỉ mục, `npm run validate`, `npm run build`, `verify:chuquyen`, `verify:tuongphan`, smoke, mở trang công khai sau triển khai.

**Kết quả đo 2026-12-24** (chi tiết ở `RELEASE.md`):
- Cổng: `npm run validate` 20/20 · `npm run build` rc=0 · `verify:chuquyen` rc=0 (13 thời kỳ + 35 lớp phủ) · smoke 8 đạt, 1 hỏng (S1, xem dưới), 1 bỏ qua.
- `verify:tuongphan` nay đo 18 trạng thái × 3 chế độ (thêm trang mở đầu, dòng thời gian, kho ảnh bản đồ xưa). Lượt đầy đủ: 51 đạt, 3 trượt, cả 3 ở dòng thời gian (nền `--nhan-mo` lúc di chuột mang chữ sáng: 1 + 8 + 17 nhóm, thấp nhất 1,17:1 ở chế độ tối). Sửa `dong-thoi-gian.css` rồi đo lại riêng trạng thái đó: 3/3 đạt.
- Lượt soát độc lập (`plan-reviewer`, ngữ cảnh mới) chạy hai lượt: lượt 1 trả 1 lỗi chặn + 6 điểm cần sửa, lượt 2 xác nhận 7/8 mục đã sửa và trả thêm 3 điểm + 2 ghi chú nhỏ. Tất cả đã sửa trong đợt, ghi ở `RELEASE.md`.
- Việc 9 còn một bước: mở trang công khai sau khi chủ dự án cho xuất bản.

**Smoke S1 — nguyên nhân đã đo.** Bộ đếm gắn vào `readPixels` của WebGL và WebGL2 trước khi trang nạp: mã của trang gọi 0 lần, console vẫn có 4 cảnh báo. Một trang chỉ có 1 canvas WebGL gọi `gl.clear`, không có mã dự án, cũng ra đúng 4 cảnh báo trên Chrome 159 headless + SwiftShader; thêm `--ignore-gpu-blocklist` hoặc `--disable-gpu-compositing` vẫn 4. Cảnh báo do tiến trình GPU của Chrome sinh, không phải lỗi của trang. Sửa đúng là cho S1 bỏ qua riêng chuỗi `GPU stall due to ReadPixels`; đó là nới một cổng nên chờ chủ dự án duyệt (§11). Khi runner CI lên Chrome ≥ 159, S1 trên CI có thể đỏ theo.

**Lượt đẩy 2026-12-24 05:28Z không sinh lượt deploy — dữ kiện đã đo, nguyên nhân còn là giả thuyết.** Lượt đó là `force_push` ba nhánh cùng lúc (API `repos/…/activity`); commit đầu nhánh `c5e7e65` chỉ đụng `*.md` và `docs/**`, thuộc `paths-ignore` của `deploy.yml`. Tài liệu GitHub nói bộ lọc đường dẫn so hai đầu của lượt đẩy, tức lượt này phải chạy (188/198 tệp đổi nằm ngoài danh sách bỏ qua). Giả thuyết: khi đẩy cưỡng bức GitHub chỉ xét commit đầu nhánh. Cách phòng giữ nguyên: sau mỗi lượt đẩy vào `main`, `gh run list --branch main` phải có đúng mã commit, không có thì `gh workflow run`.

**Mã commit trong tài liệu.** Sau lượt viết lại lịch sử, 60 mã commit dẫn trong `RELEASE.md` (31) và `PLAN.md` (29) không còn nằm trong lịch sử; đã đổi sang mã mới, khớp theo tiêu đề + giờ tác giả (69 chỗ). Còn 1 mã không tìm thấy đối tượng: `2fb6b29` (`RELEASE.md`).

**Còn mở sau đợt này.**
- **25 tờ bản đồ còn giữ** (`docs/research/kho-ban-do-xua-cho-doc-mat-giay.json`), chờ chủ dự án xem: đường vẽ trên biển là địa giới, ranh nhượng địa hoặc chưa rõ loại; khung hình tới hoặc có thể tới vùng quần đảo; nhãn Phú Quốc in kèm tên gọi của người Xiêm; một tờ chỉ có ảnh bìa. Lý do từng tờ nằm ở `docs/research/kho-ban-do-xua-ket-qua-doc-mat-giay.json`. Lượt 2026-12-31 đọc 73 tờ trên bản rộng tới 3840 px, 48 tờ vào kho ảnh. Tờ Vandermaelen 1827 («Partie de la Cochinchine», có Paracels) là chứng cứ chủ quyền: vào `ban-do-co.json` sau khi soát, không vào kho ảnh.
- **Giới hạn của lượt đọc mặt giấy 2026-12-24:** đọc trên bản 1280 px nên xác định được phạm vi khung hình, bản đồ phụ và đường vẽ trên biển, không đọc được chữ nhỏ. 28 tờ có vùng biển được hiện ảnh theo kết quả đó; phiên điều phối xem lại 3 tờ (số 13, 87, 88) và khớp.
- **221 bản ghi BnF còn hoãn** (`docs/research/bnf-ban-do-viet-nam-cho-soat.json`): sau 1954 101 · hải đồ cần đọc mặt giấy 13 · các luật khác. 112 bản ghi công bố ở dạng chỉ ghi thư mục (hải đồ hoặc nhan đề nêu biển, đảo, bờ biển); 225 bản ghi dẫn tới bản quét trên Gallica, chưa mở kiểm được vì Gallica chặn máy.
- **`ban-do-co.json`: 12/22 mục có ảnh**, 10 mục còn lại chỉ có chữ. Ảnh d'Anville 1737: tờ f18 khớp với tệp «(018 of 117)» trên Commons theo quy ước đánh số của lô tải lên; bốn ảnh đổi còn lại đã so bằng mắt với mô tả mục, ảnh này mới so ở mức «bản đồ Trung Hoa có khung trang trí của d'Anville». Cần mở Gallica bằng Chrome thật để so mặt giấy.
- ~~563 mục nằm ở 9 tệp không có trường nguồn~~ — `NGUON_CUA_TEP` trong `scripts/build_tinh_trang.mjs` nêu xuất xứ của từng tệp; `#du-lieu` hiện các dòng đó; cổng `validate_tinh_trang` đỏ khi có tệp chưa giải thích.
- **Dữ kiện agent `ghi-chu` nêu, chưa sửa vì cần nguồn:** Tuyên Quang bỏ cấp trấn 1831–1832 (ghi chú) so với 1834 (trang bảo tàng tỉnh); câu «hai nguồn vênh nhau» ở mục Tuyên Quang có thể do đọc nhầm; `tt-son-tay` còn hiện «Chưa tra được lỵ sở» ở trường `ly_so`; `den-tho-nguyen-binh-khiem` giữ điểm OSM, chưa chuyển về tâm xã.
- ~~Hai niên đại nghi sai~~ — đã phân xử 2026-12-28: `ghi_chu_bien_tap` ở `timeline/nien-hieu.json` và `geo/don-vi-hanh-chinh-xua.json`.
- **Tờ bản đồ agent `kho-ban-do` để riêng cho chủ dự án, chưa có trong kho ảnh lẫn danh sách chờ:** `Paracels1827.jpg` (1827, David Rumsey; nhan đề chạm danh sách từ của bộ lọc chủ quyền); 7 hải đồ phạm vi rộng thế kỷ XVII–XVIII (Blaeu 1679, Thornton 1699 và 1701, La Vigne Macey 1715, hai tờ Bodleian 1701–1715, một hải đồ Hà Lan của BnF); bản in lại năm 1863 của An Nam đại quốc họa đồ. Ngoài ra 219 tờ qua được luật 1–5 nhưng bị loại vì trần 150 tờ của lượt thu đầu. Danh sách ở báo cáo của agent trong phiên 2026-12-24; lượt thu sau cần chạy lại bước thu để lấy lại.
- **67 sự kiện thế giới** đều `trang_thai: draft` và đang hiện, như 4.411 mục `draft` khác của kho; agent ghi câu trích có năm cho 67/67 nguồn, phiên điều phối mở lại 3 trang (UNESCO 1081, Met «Augustan Rule», Columbia «Taiping») và cả 3 khớp.
- **Địa chỉ `#ban-do` khi một màn khác đang mở** không đóng màn đó (thấy 2026-12-30 khi dán địa chỉ vào thanh trình duyệt); nút «Bản đồ» trên ray hoạt động đúng. Sửa ở trình nghe `hashchange` của `src/man-hinh.ts`.
- **Emoji:** đã bỏ 2026-12-30 ở truyện, trò đoán tỉnh, Leo núi kiến thức, sa đồ trận và ô tìm kiếm. Lưới chép để chia sẻ của trò đoán tỉnh giữ ô vuông màu. Còn trong mã: `src/huong-dan.ts` (42), `src/quocgia.ts` (21), `src/main.ts` (11), `src/popup-noi-dung.ts` (6), `src/thuvien.ts` (5) và 5 tệp có 1 ký hiệu; `src/overlays-config.ts` (109) là nhãn lớp, ô tìm kiếm đã lược khi hiển thị.
- ~~**Trình duyệt không tạo được WebGL** thì trang trắng~~ — đã sửa ở đợt 3 (`26d8915`): bản đồ SVG thay thế kèm thông báo; smoke S8.
- **Kho ngoài:** Nakala (ảnh IGN bộ Indochine 1:100.000) đóng tới 2027-01-04, thử lại sau ngày đó; API bản đồ của Library of Congress trả 403 cho máy; thư xin phép CartoMundi/IGN (`docs/references/thu-xin-phep-cartomundi-ign.md`): chủ dự án chọn tự gửi (2026-12-24); bản nháp đã có bản tiếng Pháp, bản tiếng Anh và số bộ đã đếm (25); còn chỗ `[Email]` và địa chỉ nhận lấy ở trang «Contacts» của CartoMundi.

---

## 1. Giao diện — thiết kế lại 2 chế độ

### ✅ 2026-08-25 — bốn việc đã xong, đều có số đo

**Popup dựng lại theo khối (kiểu sách điện tử).** Mã cũ: 40 thẻ `<br/>` và 23 lần
`style="color:#78716c"` gõ thẳng vào chuỗi TS — hex gõ thẳng KHÔNG đọc token nên
popup hiện y hệt nhau ở hai chế độ, hai bảng màu dừng lại ở mép popup. Nay
`src/popup-noi-dung.ts` dựng khối có nghĩa, mọi màu qua token (đo: tiêu đề người
lớn rgb(43,35,32), trẻ em rgb(28,25,23)). **Nguồn RIÊNG của từng mục nay hiện ra**
— 2.584/2.599 mục lớp phủ có `sources[]` mà popup cũ chỉ hiện nguồn cấp lớp.

**Dấu « » không còn hiện nguyên hình.** 1.054 lần chỉ riêng lớp phủ. KHÔNG xoá
khỏi dữ liệu (đó là dấu nháy đúng chính tả tiếng Việt) — `nhamNhay()` đổi «X»
thành chữ nghiêng lúc dựng HTML. Bỏ lớp CSS ra là dấu quay lại nguyên vẹn.
⚠️ Dòng phụ popup CỐ Ý không viết hoa toàn bộ: chữ Việt cỡ 0,72rem viết hoa thì
dấu thanh chồng dấu mũ, mất đường viền trên mà mắt dùng để nhận dạng từ.

**Mốc lịch sử bấm tới được.** 201 mốc chỉ chiếm 124 vị trí pixel trên rãnh 1136px,
160/200 khoảng cách dưới 6px → phần lớn mốc không bấm được. Nay gom CỤM tối thiểu
7px + ô chọn liệt kê mọi mốc của thời kỳ: **201/201 mốc chọn được**, 53 vạch cho
52 kết quả khác nhau.

**Note mốc thôi nói sai triều đại.** Thanh trượt 13 nấc mà kho 201 mốc → 83 mốc
rơi vào nấc «Đại Việt», nên bấm Ngọc Hồi – Đống Đa (1789, Tây Sơn) mà nhãn hiện
«Lê sơ — cương vực ~1490». Nay note tự tra `nien-hieu.json` ra triều đại THẬT của
năm đó, và năm 1533 hiện CẢ HAI triều Mạc + Lê Trung Hưng kèm cảnh báo song song.

**Thanh chip có dấu hiệu cuộn ngang.** `#chip-bar` khai `overflow-x: auto` rồi ẩn
sạch thanh cuộn → hàng chip cắt cụt không dấu hiệu. Nay dải mờ (mask-image, không
tô khối đặc lên nền chuyển sắc) + hai mũi tên 44px + lăn dọc thành cuộn ngang.


**Đích**: chế độ **người lớn** (sang trọng, tinh tế, tối giản, học Material 3) và chế độ **trẻ em** (vui nhộn, hoạt hình, nhiều màu). Chuyển bằng `:root[data-che-do]`, **không tách 2 file CSS**.

Vì sao dùng biến CSS chứ không 2 file: `body.kid-mode` (`story.ts:131-133`) đã chứng minh cơ chế class-trên-body chạy ổn trong production. 11 panel + control đã tham chiếu `var(--*)` ở khối `style.css:1351-1651`. Tách 2 file sẽ nhân đôi 1.864 dòng và mọi bugfix layout phải sửa hai lần.

### ✅ Nền móng đã xong
Token hai chế độ (`src/theme.css`), nút chuyển + `localStorage` (`src/chedo.ts`), tokenise `style.css` (236 → 4 hex), thang cỡ chữ và khoảng cách, audit tương phản trên trình duyệt thật. Chi tiết và số đo: `RELEASE.md`.

### ✅ Đợt "học Google Maps" 2026-08-11 — đã áp, đã nghiệm thu Chrome thật
- **Thanh chip nhóm lớp phủ** (`src/chip-bar.ts`): hàng chip full-width TRONG `#topbar` (ResizeObserver tự cộng vào `--topbar-h` nên panel nổi không cần biết gì). Chip bật/tắt CẢ cụm bằng cách dispatch `change` vào checkbox có sẵn — không nhân đôi đường toggleOverlay. Bẫy đã vấp: `display: inline-flex` của `.chip` đè quy tắc `[hidden]` của trình duyệt → chip "Tắt hết" hiện cả khi chưa lớp nào bật; phải khai lại `.chip[hidden]{display:none}`.
- **Ô tìm kiếm thành viên thuốc sáng cố định** + kính lúp SVG data-URI (hex `#79706a` là ngoại lệ có chủ ý — SVG trong CSS không đọc được `var()`). Đã bỏ emoji 🔍 trong placeholder của `search.ts` vì đúp icon.
- **Icon lớp phủ theo thuật toán va chạm** (`ICON_VA_CHAM_THEO_ZOOM` trong main.ts): dưới zoom 9,5 icon chồng lấn tự ẩn (vòng tròn + vùng bấm giữ nguyên), từ 9,5 hiện đủ. Áp cả lớp tên đường.
- **Tách điểm trùng khi render** (`tachDiemTrung` trong main.ts): lưới 11 m, vòng xoáy góc vàng ≤~65 m, chỉ dời HÌNH HỌC GeoJSON — properties giữ lat/lon nguồn nguyên vẹn. Chữa hai bệnh cùng lúc: điểm sau đè điểm trước không bấm được, và mô hình 3D khử trùng theo khoá 5 chữ số nuốt mất mục sau.
- Nghiệm thu: `verify:chuquyen` 13/13 xanh SAU thay đổi; mắt thường xác nhận nhãn Hoàng Sa + Trường Sa khi bật 5 lớp; bấm chip bật đủ 5 lớp; bấm điểm jitter mở đúng popup («Di chỉ khảo cổ Làng Cả»).

### 🔜 Gom 34 nguồn → 1 nguồn cluster — ĐÃ THIẾT KẾ, chưa thi công
Chi phí cấu trúc còn lại (34 nguồn + 68 lớp) chỉ chữa được bằng gom nguồn + cluster toàn cục. **Chặn bởi**: `capNhatMoHinhDiem()` (mô hình 3D) đọc/ghi từng lớp `overlay-${id}` riêng (visibility, paint, queryRenderedFeatures theo danh sách lớp) — gom nguồn là phải viết lại tích hợp 3D, mà 3D chỉ nghiệm thu được trên Chrome GPU thật. Thiết kế đề xuất: 1 nguồn `overlay-gop` (cluster:true) + 4 lớp (cluster / đếm / điểm / icon), màu = mega-expression `["match",["get","lop"], …confExpr từng lớp]` (expression lồng được), popup = 1 handler đọc prop `lop` → conf. Làm ở phiên riêng, nghiệm thu 3D đầy đủ. **L**

### ✅ 2026-12-24 — ba chỗ kém hẳn so với hoclichsu.com: đã xong trong đợt 2 ngày 2026-12-24, xem `RELEASE.md`

- [x] **Màn hình đầu không có hình tư liệu nào.** Trang kia mở ra là 43 thẻ thời kỳ có ảnh; trang này mở ra là bản đồ + 2 hàng nút. Việc: một dải «thời kỳ» có ảnh tư liệu thật (Commons hoặc cổng nhà nước, đủ `anh_nguon` + `anh_giay_phep`), bấm vào thì kéo thanh thời gian tới thời kỳ đó. KHÔNG dùng ảnh AI vẽ. **M**
- [x] **Dòng thời gian chỉ có chữ, một cột.** `moc-lich-su.json` 201 mốc không có trường ảnh. Việc (a): thêm `anh` + `anh_nguon` + `anh_giay_phep` cho mốc, bắt đầu từ các mốc đã có ảnh trong `media/images.json`. Việc (b): cột đối chiếu «cùng thời trên thế giới» — mỗi mốc nước ngoài phải có nguồn chính thống riêng, không chép từ trang kia. **L**
- [x] **Không có bản sắc chữ.** Thanh công cụ dùng emoji làm biểu tượng, tiêu đề dùng phông hệ thống. Việc: một phông tiêu đề tự lưu trong repo (giấy phép OFL, đủ dấu tiếng Việt), thay emoji thanh công cụ bằng bộ icon vẽ tay đã có (`src/icon-ve-tay.ts`). Chạy `verify:tuongphan` sau khi đổi. **M**

### Còn lại
- [x] **Ôn tập theo đường quên trong phần câu đố** — chủ dự án yêu cầu ngày 2026-12-30, xong cùng ngày: `src/on-tap.ts` (FSRS-6, `ts-fsrs` 5.4.2), `src/quiz.ts`, `src/hoc.ts`; tiến độ SM-2 cũ được chuyển sang; `scripts/validate_on_tap.mjs` có 7 phép kiểm. Chi tiết ở `RELEASE.md`.
- [ ] **Chế độ trẻ em: phần KHUNG xong, phần CHỮ chưa.** 🔄 **Thu hẹp 2026-08-24** — mảng «không ai chỉ đường» đã đóng bằng `src/huong-dan.ts` (cầm tay chỉ việc 10 bước + sổ tay 17 nhiệm vụ, xem `RELEASE.md`). Phần CÒN LẠI vẫn nguyên và vẫn là việc **nội dung**, không phải CSS: giảm mật độ chữ trong hồ sơ tỉnh, minh hoạ thay khối chữ dài, ngôn ngữ đơn giản hơn cho `mo_ta`. **L**
  ✅ **Mảng NGÔN NGỮ đã đóng 2026-08-25** bằng `src/tu-kho-tre-em.ts` — 187 cụm từ khó, chú giải bấm-ra-xem, phủ 16 sink (popup lớp phủ + hồ sơ tỉnh + Nam tiến). Xem `RELEASE.md`. **CÒN LẠI hai mảng, đều KHÔNG phải chữ**: giảm mật độ chữ trong hồ sơ tỉnh (chia nhỏ, gập bớt) và minh hoạ thay khối chữ dài.
  ✅ **Mảng MẬT ĐỘ đóng phần lớn 2026-09-23**: đo hồ sơ Hà Nội thì 98% chữ đang hiện (113.450/115.479 ký tự) nằm ở MỘT khối — «Văn thơ, ca dao & bài hát», mở sẵn, in toàn văn 117 bài. Gập khối + gập từng bài (tên · tác giả hiện, bấm mới ra toàn văn): cao 109.193 → 3.270px (trẻ em), 60.468 → 2.245px (người lớn). **Còn lại**: minh hoạ thay khối chữ dài — việc nội dung/ảnh.
  ⚠️ **Đừng nới ba luật chọn từ** ghi ở đầu `tu-kho-tre-em.ts`. Lượt soát đầu tiên đã bắt ba lỗi tên riêng bị chú giải như từ chung («Nguyễn Thế Kỷ», «châu Nam Bố Chính», «Vân Nam tiến đánh») — thêm từ mới thì phải chạy lại phép soát khớp giả trên dữ liệu thật, không đoán.
- [x] ~~**Audit tương phản phần còn lại.**~~ **XONG 2026-09-23** — cổng `npm run verify:tuongphan` đo mọi chữ đang hiện ở 14 trạng thái × 3 chế độ; ~100 nhóm trượt → 0. Xem `RELEASE.md`. **Mở rộng 2026-09-23 (đợt 2)**: cổng đo thêm chữ SVG (quầng `paint-order: stroke` = nền), hover + focus của mọi kiểu điều khiển (ép bằng `CSS.forcePseudoState`), và chỉ báo focus (vòng outline ≥3:1 với nền ngoài; không có gì đổi khi focus = VÔ HÌNH). Kiểm đỏ bằng 3 lỗi cài giả: bắt đủ cả 3 loại. Lượt đầu bắt 7 lỗi thật (vòng focus trên topbar/thanh thời gian 1,03–2,46:1; tab thư viện đang chọn khi hover 1,10:1; chip · Tắt hết · nút Olympia hover 3,11–3,88:1) → sửa → 0/42. **Còn hở**: icon và hình khối không phải vòng focus (1.4.11 phần còn lại).
- [x] ~~**4 mã hex chưa lên token.**~~ **XONG 2026-08-11** (commit `b59eacf`) — 4 token mới trong `theme.css` (`--truyen-au-lac-nen`, `--story-retry-chu`, `--qg-badge-khac-nen`, `--nhan-huyen-su`), style.css hết hex giá trị.
- [x] ~~**`body.kid-mode` chồng lấn `data-che-do`.**~~ **QUYẾT 2026-08-11: GIỮ CẢ HAI.** Chúng KHÔNG cùng nghĩa: `data-che-do` là chế độ toàn cục người dùng chọn; `body.kid-mode` là trạng thái CỤC BỘ khi panel truyện đang mở (story.ts bật lúc mở, tắt lúc đóng — kể cả người lớn mở truyện vẫn được khung truyện thiếu nhi). Hợp nhất sẽ làm mất ca "người lớn đọc truyện cho con". Đừng mở lại trừ khi đổi UX truyện.
- [x] Icon vẽ tay I01–I06 cho 7 lớp nhân vật ở chế độ 2D (2026-09-23), `src/icon-ve-tay.ts`: path SVG vẽ bằng `Path2D`, đồng bộ nên không có lúc lớp đòi ảnh chưa giải mã. Rút gọn so với đặc tả vì icon chỉ 16px: vương miện bỏ rồng, sao bỏ bóng súng. Nhãn chữ ở bảng lớp/popup vẫn là emoji. Cùng ngày thêm 8 lớp: cả nhóm Di sản & Di tích (UNESCO · QGĐB · quốc gia · cấp tỉnh · bảo vật · cách mạng), lễ hội, phi vật thể — ba lớp trước đó dùng chung emoji 🏛️. Thêm 5 lớp từng dùng chung emoji (⚔️ ×3: chiến dịch · danh tướng · Cần Vương; 🐉 ×2: huyền sử · truyền thuyết). Cùng ngày vẽ nốt 15 lớp còn lại → **cả 35 lớp phủ đều có icon vẽ**; lớp mới thì thêm một khoá vào `ICON_VE_TAY` (thiếu khoá thì rơi về emoji). Bài học: kiếm dựng giữa khiên đọc thành thánh giá ở 16px — soát bảng icon trước khi commit.
- [x] Smoke S7 bắt 0 request `/data/` (2026-09-23): smoke chờ cứng 7s sau khi mở trang, trang giờ cần ~12s mới sẵn sàng → đo trước khi trang kịp fetch. Đổi sang chờ điều kiện map sẵn sàng (trần 60s, quá trần thì dừng hẳn). Sau sửa: 7 request · 0,51 MB, smoke 9/0 hai lần liền.
- [x] ~~Thanh trượt dòng thời gian, cụm control MapLibre, đầu bảng lớp còn dáng mặc định.~~ Xong 2026-08-04 — xem khối "ĐẠI TU HÌNH THỨC" cuối `style.css`.
- [x] ~~**Chế độ tối**~~ **XONG 2026-09-23** — chế độ «ban đêm», xoay vòng 3 chế độ, 0 trượt / 42 trạng thái. Bản đồ CỐ Ý giữ nền giấy (lý do ở đầu khối `[data-che-do="toi"]` trong theme.css). Việc nối tiếp nếu muốn: tối hoá bản đồ nền — phải chỉnh lại màu mọi lớp dữ liệu + nhãn chủ quyền, qua `verify:chuquyen`. **L**
  *Ghi chú gốc 2026-08-11, giữ để hiểu vì sao hoãn:* **Yêu cầu ĐÃ CÓ** (chỉ thị «làm hết» 2026-08-11) nhưng cố ý chưa ship trong phiên đó: mọi chế độ của dự án đều đã qua audit tương phản đo thật từng cặp màu, một palette tối chưa đo mà ship là phá kỷ luật đó. Việc gồm: bảng token tối + đổi nút chuyển thành chu kỳ 3 chế độ + đo tương phản như hai chế độ kia. **M**
- [x] Ô chọn «Đối chiếu với» dùng chung kiểu với `#lc-period` (2026-09-23). Cùng đợt: nhãn trên ô chọn bị `#layer-control label` ép 44px (khoảng trống lớn), và ghi chú đối chiếu rỗng vẫn vẽ vạch viền — sửa cả hai, bảng lớp gọn ~85px.

### Không đụng vào khi redesign
`panels.ts` (sổ đăng ký 11 panel, học từ bug rò WebGL thật) · cơ chế `--topbar-h` đồng bộ động (`main.ts:210-218`) · ràng buộc chủ quyền trong style bản đồ (nền không nhãn, glyph tự host) · ARIA combobox của `search.ts`.

### Điểm nối JS↔CSS — đổi tên là vỡ
| Selector | JS phụ thuộc | Vỡ gì |
|---|---|---|
| `#app`, `#topbar-nav` | 7 module dùng làm neo `appendChild` | **Rủi ro cao nhất** — 6 panel động + ô tìm kiếm không gắn vào DOM được nữa |
| `--topbar-h` | `main.ts:212` `setProperty` | `--panel-top`/`--panel-maxh` — định vị của cả 11 panel |
| `.model3d-stage`, `.fig3d-stage` | `main.ts:1060`, `2384-2386` | Three.js đọc kích thước container qua class này → canvas co về 0px |
| `.active` | 9 điểm ở main/quocgia/timeline | Tái dùng ngữ nghĩa khác nhau ở ≥5 nơi |
| `.ol-right`/`.ol-wrong` | `olympia.ts` 189, 369, 446 | Phải sửa 3 chỗ đồng thời |
| `body.kid-mode` | `story.ts:131,133` | Toàn bộ cơ chế theme trẻ em hiện tại |
| `.tk-tu`, `.tk-nghia`, `.tk-boc` | `tu-kho-tre-em.ts` sinh markup, `style.css` cuối file tô | Đổi tên class = chú giải từ khó mất kiểu dáng, **không lỗi console** |
| `#timeline`, `#period-label`, `#map`, `#chip-bar`, `#vn-search-input`, `#library-content` | `huong-dan.ts` bảng `VIEC` | **Cảm biến câm, không nổ.** Đổi tên một id là nhiệm vụ tương ứng KHÔNG BAO GIỜ tick — không lỗi, không cảnh báo, chỉ là bước hướng dẫn treo mãi. `tsc` không bắt được vì tất cả đều là chuỗi. |
| `.lib-doc`, `.maplibregl-popup` | `huong-dan.ts` (hai cảm biến quan sát DOM) | Như trên — bước «đọc một bài thơ» và «bấm vào bản đồ» treo |
| `.muted` | `quiz.ts:188` query theo class chung | Utility class dùng lại nhiều nơi, phạm vi ảnh hưởng khó lường |

### Khả năng tiếp cận còn thiếu
- [x] ~~11 `<aside>` panel thiếu `role="dialog"`, `aria-modal`, không trả focus khi đóng.~~ Xong 2026-08-04 trong `panels.ts`: `role=dialog` + `aria-label` (ưu tiên `data-nhan`, vì 4 panel nạp nội dung không đồng bộ nên lúc mở còn rỗng) + đưa tiêu điểm vào panel khi mở + trả tiêu điểm ở `hideAllPanels()`. Đăng ký nốt library/game/quiz panel. **CỐ Ý KHÔNG làm focus trap**: các panel này không modal, bản đồ sau lưng vẫn kéo/bấm được — nhốt tiêu điểm trong hộp thoại không modal là bẫy người dùng bàn phím vào chỗ chuột thì đi ra được. Đừng "sửa" lại.
- [x] ~~`#province-panel` thiếu `aria-live`.~~ **XONG 2026-08-11** (commit `b59eacf`) — `#panel-content` mang `aria-live="polite"`.
- [x] ~~`<input id="timeline">` thiếu `aria-valuetext`.~~ Xong 2026-08-04 — đặt trong `setPeriod()`, đọc lên tên thời kỳ.
- [x] ~~Chưa có link "bỏ qua tới bản đồ" đầu trang.~~ Xong 2026-08-04. Lưu ý khi kiểm bằng harness headless: cửa sổ không có tiêu điểm thì `:focus` KHÔNG khớp dù `document.activeElement` đã đúng — phải bật `Emulation.setFocusEmulationEnabled`.
- [x] ~~Nối `public/icon.svg` + `public/manifest.webmanifest` vào `<head>`.~~ Kiểm lại 2026-08-04: **đã có sẵn** ở `index.html` dòng 11–12, mục này ghi thừa.

---

## 2. Cơ sở dữ liệu thống nhất

**Phát hiện quyết định**: không thể ép một schema phẳng. Chỉ trường `ten` đạt ≥80% trên toàn bộ 4.531 mục (83,6%). Phải thiết kế **ba tầng**:

| Tầng | Phạm vi | Đặc điểm |
|---|---|---|
| **Điểm** — nhân vật/địa điểm có toạ độ | overlays, 2.347 mục (52%) | Core 11 trường đạt 85–100% ngay trong tầng: `ten` `lat` `lon` `loai` `nguon` 100% · `do_tin_cay_toa_do` `trang_thai` 97,9% · `mo_ta` 96,3% · `dia_diem` 96% · `id` 93% · `nam_hien_thi` 85% |
| **Hồ sơ** — trang tỉnh | provinces, 34 mục | 1 bản ghi/file, lồng sâu, không toạ độ |
| **Tác phẩm/media** | literature, media, documentaries, games, timeline | Mỗi miền bộ trường riêng, chỉ chung khái niệm nguồn |

### Việc
- [x] **Chỉ mục tĩnh** `public/data/_index/catalog.json` (cấp file) + `entries-index.json` (cấp mục, ~4.500 phần tử phẳng) + `validate_catalog_freshness.mjs` chặn chỉ mục chết. Theo mô hình PageIndex: **cho agent đọc chỉ mục rút gọn trước, chỉ mở file gốc khi đã khoanh vùng**. 🔄 đang làm **Đã có từ trước:** hai tệp chỉ mục và cổng kiểm đều chạy trong `npm run validate`.
- [x] **Thống nhất tên trường nguồn — quét lại toàn kho 2026-08-28, việc NHỎ HƠN mô tả cũ nhiều.** Kho đã có sẵn một quy ước hai tầng và phần lớn file theo đúng: ✅ **2026-12-31: chủ dự án duyệt; 17 tệp đã đổi, cổng `validate_ten_truong.mjs`.**
  · **cấp FILE = `sources[]`** — overlays 30/35, provinces 34/34, literature 6, geo, media.
  · **cấp MỤC = `nguon[]`** — overlays 34/35, figures, journey, media, timeline.
  Ngoại lệ thật chỉ còn bốn nhóm, đếm được: **2 file overlay** dùng `nguon_chinh[]` thay `sources[]` ở cấp file · **15 file literature** dùng `sources[]` ở cấp MỤC (ngược quy ước, 2 file khác dùng `nguon[]`) · `streets` để `nguon` **kiểu chuỗi** cấp file · 1 file `timeline` để `nguon` kiểu chuỗi cấp mục.
  ⚠️ Mô tả cũ ở đây sai hai chỗ: nói «overlay dùng `nguon`» mà bỏ mất tầng file dùng `sources`, và ghi literature «6/8 file» trong khi nay là **19 file**. `games` không còn trường nguồn ở cấp nào để mà sai kiểu. **S** (nhỏ hơn ước lượng cũ)
- [ ] Thống nhất tên khái niệm bị đặt nhiều tên: `do_tin_cay_toa_do` (overlay) ≡ `muc_do_tin_cay` (geo) · ~~nguồn cấp file~~ (xong 2026-12-31) · wrapper `items[]` vs `events` vs `features` vs `lien_ket` vs 4 mảng song song ở games. **M**
- [x] **Khoá GeoJSON có dấu cách.** `boundaries/*.geojson` nhóm tỉnh dùng `"Tỉnh thành mới"`, `"GRDP 2024 (tỷ VND)"`, `"Diện tích (km2)"` — không dùng trực tiếp làm tên thuộc tính JS/SQL được. Map lại tên. **M** ✅ **2026-12-31: chủ dự án duyệt; ba tệp ranh giới dùng snake_case, cổng `validate_ten_truong.mjs`.**
- [x] ~~`di-tich-qgdb`/`unesco`/`bao-vat` thiếu `id`.~~ **XONG 2026-08-11** (`74bcc35`+`85f474c`): bao-vat hoá ra ĐÃ có id từ trước (số PLAN lỗi thời); thêm 152+13 id cho hai file kia. Bài học: 4 id mới va id cũ xuyên file (Văn Miếu, Côn Sơn–Kiếp Bạc, Phong Nha, Thành Nhà Hồ) — cổng validator bắt được; quy tắc «id mới nhường id cũ», unesco mang hậu tố `-unesco`.
- [x] ~~`to-nghe` trộn kiểu `nam_hien_thi`.~~ **XONG 2026-08-11** (`74bcc35`) — 14 mục số → chuỗi.
- [x] ~~🔴 **`chien-dich-tran-danh.json` hai CẶP `loai` ĐỒNG NGHĨA** — `chong-phap` 8 ⟷ `khang-phap` 21 · `chong-my` 4 ⟷ `khang-my` 62.~~ **ĐÃ XONG từ commit `b70f793`** — đếm lại 2026-08-06: `chong-phap` = **0**, `chong-my` = 0, còn `khang-phap` 37 · `khang-my` 66. Mục này đã lỗi thời khi tôi đọc nó và tôi suýt cử agent làm lại. **Đếm trước khi tin.**
- [x] ~~`cap_nhat` lẫn `ngay_cap_nhat`.~~ **XONG 2026-08-11** (`74bcc35`) — hai giá trị LỆCH thật (7-19 vs 7-26; 7-18 vs 8-03), `ngay_cap_nhat` mới hơn ở cả hai, 0 code đọc `cap_nhat` → đã bỏ trường cũ.

**Không phải lỗi, đừng "sửa"**: 26 id + 34 slug trùng chéo file là **có chủ ý** — chúng đang hoạt động như khoá ngoại giữa các miền (`bach-dang-938` nối 3 miền; `slug="hue"` nối media/provinces/story). Việc cần làm là **chính thức hoá** chúng, không phải khử trùng.

---

## 3. Nội dung — làm đầy

### 🔴 2026-08-25 — LỖ HỔNG TÂY BẮC, đo bằng point-in-polygon chứ không phải cảm nhận

Gán từng mục lớp phủ có toạ độ vào 34 tỉnh bằng point-in-polygon (2.599 mục, 137
rơi ngoài đất liền — biển/đảo). Kết quả:

| Tỉnh | Số mục | Số lớp |
|---|---|---|
| **Lai Châu** | **14** | 7 |
| **Sơn La** | **17** | 10 |
| **Điện Biên** | **26** | 10 |
| Khánh Hoà · Cà Mau · Lạng Sơn | 27–28 | 12–14 |
| … | | |
| TP HCM | 149 | 29 |
| **Hà Nội** | **366** | 31 |

**Chênh 26 lần giữa Lai Châu và Hà Nội.** Điện Biên chỉ 26 mục — với sức nặng
lịch sử của nó thì đó là con số không chấp nhận được.

🔴 **CHẶN Ở GEOCODE, KHÔNG PHẢI Ở NGUỒN.** Đi tra thì thấy 12/23 di tích quốc gia
Tây Bắc ĐÃ NẰM SẴN trong `docs/backlog/wave1-ditich-cho-xu-ly.json → cho_toa_do`
từ đợt w5, đều ghi «NGUỒN ĐẠT — thiếu toạ độ». Kho đó nay **610 mục**.

Đã thử và KHÔNG dùng được:
· **Nominatim** trả `[]` cho cả tên di tích lẫn tên xã («Xã Mường Và, Sốp Cộp,
  Sơn La», «Xã Xa Dung, Điện Biên Đông»). Không phải sai truy vấn — rỗng sạch.
· **Neo theo trung tâm huyện**: lệch tới vài chục km. Sai số đó là một khẳng định
  địa lý SAI, không phải làm tròn — bất biến #6 cấm.

✅ Chỉ nạp được 4 mục lên bản đồ, đúng những chỗ **xã/phường trùng khớp** với một
điểm đã có nguồn trong kho: Đồn Mộc Lỵ · Di tích Trung đoàn Tây Tiến (cùng thị
trấn Mộc Châu) · Thẳm Tát Tòng (phường Chiềng An) · Thành Sam Mứn (xã Sam Mứn).

**Việc rẻ nhất còn lại của cả dự án**: tìm cho ra một nguồn toạ độ cấp xã dùng
được, rồi mở khoá 610 mục đã đủ nguồn.

### ✅ 2026-09-23 — LỐI RA cho 541 mục `cho_toa_do`: TÂM XÃ (quyết định §7.17)

Bảng `docs/research/tam-xa-2025.json`: **3.321 đơn vị = đúng tổng cấp xã 2025**, 0 lỗi. Kiểm bằng dữ liệu độc lập: **0/3.321 điểm nằm ngoài xã của nó** (28 xã lõm dùng đoạn cắt ngang thay trọng tâm) · đối chiếu ranh 34 tỉnh của dự án: **1 lệch thật** (xã Bát Tràng rơi sang Hưng Yên — ranh 34 tỉnh cộng đồng giản lược bờ sông Hồng, bảng đúng) · 23 điểm ven biển/đảo nằm ngoài đa giác tỉnh giản lược. Đặc khu Hoàng Sa + Trường Sa: `khong_neo` — «tâm» Trường Sa rơi vào vùng bãi Tư Chính.
**Lượt đầu 2026-09-23: 34 mục lên bản đồ** — đúng nhóm chắc nhất: `dia_diem` tự ghi «nay xã/phường X» + nguồn có URL + X có trong bảng đúng tỉnh (40 ứng viên → 36 đạt → 2 thiếu `mo_ta` giữ lại kho). `di-tich-quoc-gia` 437→466 · `di-tich-cap-tinh` 130→135 · kho `cho_toa_do` 541→507. Gần hết là Hà Nội (Đông Anh 13, Dân Hoà 9…) — Tây Bắc CHƯA chạm. Popup nhiều mục ghi rõ «đặt ở tâm Xã Đông Anh — vị trí gần đúng».
**Lượt 2026-12-31: thêm 316 mục.** `di-tich-quoc-gia` 467→731 · `di-tich-cap-tinh` 135→187 · kho `cho_toa_do` 507→**178**. Bản ánh xạ xã cũ → xã mới ở `docs/research/dot-2026-12-31/` (366 trong 507 mục tra được, 141 mục chưa tra được xã mới; các mục còn lại thiếu trang nguồn mở được, lý do ở khoá `bo_lai` của `di-tich-viet-0..3.json`). Bốn mục chỉ có nguồn không chính thống đã rút về kho chờ (`ly_do_rut`); 22 mục ghi «Chưa xác minh cấp xếp hạng».
**Việc còn lại là ÁNH XẠ, không phải toạ độ**: `dia_diem` trong kho phần lớn ghi tên xã CŨ (trước sắp xếp) — mỗi mục phải tra nghị quyết sắp xếp xã của tỉnh để ra xã MỚI. Không ánh xạ chắc được thì để lại, đừng đoán.

### 🔴 2026-08-28 — ĐÃ CHẠY HẾT LỐI OSM. Câu «việc rẻ nhất còn lại của cả dự án» ở ngay trên KHÔNG còn đúng.

Chạy trọn công thức Overpass mà PLAN đặt ra: **26 truy vấn, một truy vấn mỗi tỉnh,
tải toàn bộ POI `historic` + `amenity=place_of_worship` trong bbox, so khớp cục bộ
bằng code**. Ba mirror xoay vòng, nghỉ 6 s giữa nhịp — **không bị chặn lần nào**, tức
phần công cụ chạy đúng như thiết kế.

| | |
|---|---|
| Mục backlog có URL thật | **219** |
| POI tải về, cả 26 tỉnh | **11.591** |
| Mục có ứng viên khớp tên | **12** (5,5%) |
| Nhận sau soát mắt | **9** (4,1%) |

**Trần không nằm ở công cụ, nằm ở độ phủ TÊN của OSM Việt Nam.** Hai phép đo đóng
đinh chuyện đó:
· **Nới bộ lọc tag** trên Hà Nội (thêm `tourism`, `building=temple|church|…`,
  `religion=*`) cho **1.204 → 1.542 POI (+338)** nhưng **thêm 0 mục khớp**. Không phải
  truy vấn hẹp.
· **Phân bố POI lệch theo mật độ người vẽ bản đồ, không theo mật độ di tích**:
  TP HCM 2.633 · Đồng Nai 2.088 · Hà Nội 1.204 — trong khi **Sơn La 6** · Lạng Sơn 29 ·
  **Nghệ An 35** · Hà Tĩnh 39 · Điện Biên 81.

👉 **Hệ quả trực tiếp cho «lỗ hổng Tây Bắc» ở ngay trên: OSM KHÔNG đóng được nó.**
Sơn La có **6** POI có tên trong cả tỉnh. Đừng cử đợt agent nào đi geocode Tây Bắc
bằng OSM nữa — con số đã đo rồi. Lối còn lại vẫn là dữ liệu ranh giới cấp xã của cơ
quan nhà nước, đúng như dòng «hướng chưa thử» ở trên.

⚠️ **Soát mắt loại 3/12 — và mỗi ca loại vì một lý do khác nhau, không cái nào bị cổng bắt:**
· `den-le-xa-mai-lam` — ba POI «Lê Xá» đều ở Gia Lâm/Bát Tràng, backlog ghi xã Đông Anh
  **cách ~19 km**. Trùng tên LÀNG, không bộ lọc tag nào thấy.
· `lang-mo-doan-van-cu` — OSM là «**Đền thờ**», backlog là «**Lăng mộ**»: hai công trình
  khác nhau của cùng một nhân vật. Đúng bẫy «Đài Kỷ Niệm» đã ghi.
· `chua-soc-xoai` — khớp tên hoàn hảo, nhưng **nguồn là `ditichlichsuvanhoa.com`, nằm
  trong danh sách BÁC**. Nạp vào là đỏ cổng. Đây chính là cái bẫy nhãn `[WS]`/`[WF]`
  trong backlog mà PLAN đã cảnh báo — **kiểm tên miền TRƯỚC khi bỏ công geocode**.

✅ Hai luật «giữ dấu» và «cấm tên chung chung một từ» đã kiểm trên đúng hai ca thật PLAN
ghi lại (`Hổ Lao` ↔ «Hồ», `Chùa Cồn` ↔ «Chùa Con Rùa»): **cả hai bị chặn**, còn cột đối
chứng bỏ dấu thì khớp giả cả hai. Hai đối chứng dương vẫn khớp. Luật đúng, chỉ là mỏ cạn.

⚠️ **Còn 344/563 mục backlog KHÔNG có URL thật** — với chúng thì geocode chưa phải việc
cần làm, **phục hồi nguồn** mới là. Đó là việc tra lại từ đầu, ngân sách riêng. Hướng chưa thử: dữ liệu ranh giới cấp xã
của Tổng cục Thống kê / Bộ TN&MT; GeoNames; bộ shapefile VN cấp 3.


### Chặn bởi con người
- [x] ~~**442 draft chờ cổng §9.**~~ **XỬ XONG 2026-08-11 — và con số 442 lỗi thời: đếm thật là 1.429.** Chủ dự án ra nguyên tắc «nguồn chính thống là được duyệt» + «làm hết»: nâng **1.413 → reviewed**; GIỮ draft đúng 16 mục = 2 khớp `section9-sensitive.json` + 14 `cong-trinh-ky-luc` (treo Q3). Cổng validate 13/13 + audit chủ quyền đạt sau nâng.
- [ ] **`phim_trang_thai` — đếm lại 2026-08-11**: 200 mục mang trường này trong `figures/danh-nhan.json`, trong đó **155 draft, TOÀN BỘ là kênh ngoài nhà nước** (0 kênh state còn draft — quy tắc 13 không tự duyệt được). 301 tiểu sử (`trang_thai`) đã nâng trong đợt §9 2026-08-11. Còn treo THẬT: 155 video kênh verified/khác chờ người duyệt. **M**

### Lỗi dữ kiện — TRA XONG 2026-08-06. Trong 8 mục, chỉ 5 là lỗi thật.
- [x] ~~`le-nhan-kiet` khoa Tân Sửu 1651 hay 1661~~ → **1661** (1651 là Tân Mão; bản ghi tự mâu thuẫn giữa can chi và năm dương). Đã sửa `nam_hien_thi` + `mo_ta`.
- [x] ~~`tran-hoang-na` lệch tuổi hy sinh~~ → 1962 **→ 1964**, khớp «tháng 8/1964» và tuổi 15 trong chính nguồn.
- [x] `duong-van-manh`: 2026-12-31 tra được nguồn mới; mục nêu cả hai cách ghi năm mất (1944 và 1946) ở `ghi_chu_dich`, không chọn một.
- [x] ~~`bien-gioi-tay-nam-1978-1979` ba mốc năm mâu thuẫn~~ → **không phải chọn 1 trong 3.** `nam: 1978` tự mâu thuẫn với `nam_hien_thi: "1977–1979"` trong CÙNG bản ghi (đã sửa → 1977). Còn «1977–1979» (mốc chiến tranh chính thức) và «1975–1978» (mốc thống kê thiệt hại do xâm phạm lẻ tẻ) **đều đúng** — chính nguồn Bảo tàng LSQG dùng cả hai cho hai mục đích trong cùng bài. **Giữ cả hai, đừng ép về một.**
- [x] ~~`nguyen-an-nien`, `trieu-kim-van` năm mất 2026~~ → **KHÔNG PHẢI LỖI**, mất thật (8/4/2026 và 24/6/2026), khớp tuổi thọ, đúng nguồn đã trích.
- [x] ~~Phong Nha lệch ~18 km giữa `di-tich-qgdb` và `unesco`~~ → sửa về đúng toạ độ **đã có nguồn** trong `unesco.json` (106.283, 17.53), không bịa số mới. **Bảy cặp trùng còn lại lệch lớn nhất 1,9 km (Tràng An), phần lớn dưới 500 m — KHÔNG phải lỗi, đừng "sửa".**
- [x] ~~Không Lộ vs Nguyễn Minh Không~~ → tranh luận sử học **chưa ngã ngũ**, ngay nguồn nhà nước cũng không kết luận. Giữ hai mục tách riêng theo phe «hai người» (căn cứ niên đại + đời vua phục vụ) và thêm `ghi_chu_bien_tap` ở cả hai. **Đừng gộp mà cũng đừng coi là đã kết luận.**
- [x] ~~Nữ TNXP Đồng Lộc ↔ Võ Thị Tần trùng marker~~ → đã tự giải quyết sau đợt bỏ mục gộp, cách nhau 3,75 km.
- [x] ✅ **Tra 2026-08-28 — KHÔNG phải toạ độ giữ chỗ, và mô tả cũ ở đây sai bản chất.** Cả 9 mục ghi `dia_diem: "Quê: huyện Can Lộc, tỉnh Hà Tĩnh"`. `18.4, 105.77` là **tâm huyện quê, có chủ ý**, đúng như trường `dia_diem` tự khai — không phải số giữ chỗ để ai đó đi «sửa» về cụm hy sinh. Đúng dạng bẫy đã ghi: *số vênh nhau thường là hai thứ khác nhau được đo, không phải lỗi.*
- [x] ⚠️ **Nhưng lộ ra một chỗ vênh THẬT: cùng Tiểu đội 4, cùng ngày hy sinh, hai quy ước ghim khác nhau.** `vo-thi-tan` (tiểu đội trưởng) ghim tại **nơi hy sinh** — `dia_diem: "Ngã ba Đồng Lộc…"`, 18.399 / 105.7551, `cao`. Chín đồng đội ghim tại **quê**, `trung`. Mười người, một sự kiện, hai quy ước — nên trên bản đồ cụm Đồng Lộc chỉ hiện 1/10 cô. Đây mới là lỗi, và nó **không** sửa được bằng cách đổi toạ độ: phải chốt quy ước «ghim người theo quê hay theo nơi làm nên tên tuổi» rồi áp nhất quán. Quy ước đó ảnh hưởng toàn kho nhân vật chứ không riêng 9 mục này. **Chủ dự án quyết 2026-12-28:** cả mười người ghim ở nơi hy sinh, chỉ áp cho nhóm này; đã sửa.
- [x] ⚠️ **Và một chỗ vênh thứ hai, cùng vùng, cả hai đều `cao`:** `di-tich-cach-mang/nga-ba-dong-loc` ghi 18.4275 / 105.7361, `anh-hung-can-hien-dai/vo-thi-tan` ghi 18.399 / 105.7551 — **cách nhau 3,4 km cho cùng một địa điểm**. Một trong hai sai, hoặc hai mục đang trỏ hai điểm khác nhau trong quần thể mà không nói ra. Cần một nguồn toạ độ để phân xử; đừng chọn bừa cái nào. **S** **Xong 2026-12-28**: `vo-thi-tan` về 18.3982/105.7402. Quy ước ghim của chín đồng đội còn chờ chủ dự án (dòng trên).
- [x] ✅ **94 Mẹ VNAH đặt nhầm lớp — CHỦ DỰ ÁN CHỌN PHƯƠNG ÁN A, ĐÃ CHUYỂN 2026-08-28.** `anh-hung-can-hien-dai` **509 → 415**, `me-vnah` **65 → 159**. Kho không mất mục nào; nội dung, toạ độ, nguồn giữ nguyên từng byte — chỉ đổi lớp chứa.
  **Vì sao an toàn, đã kiểm trước khi chuyển chứ không sau:** hai lớp **cùng lược đồ** (cùng wrapper `ghi_chu/ngay_cap_nhat/sources/items`, cùng bộ trường) · **0 va id** · **0 dòng sổ §9** trỏ tới 94 mục · **0 dòng `MIEN_TRU_CO_HO_SO`** · **0 lần id xuất hiện ở bất kỳ tệp nào ngoài lớp nguồn** · cả **5 script có danh sách tệp cứng** (`gen_section9`, `gen_section9_tiers`, `promote_curated`, `commons_photos`, `validate_overlays`) **đều đã liệt `me-vnah.json`** — nếu thiếu thì 94 mục sẽ lặng lẽ rơi khỏi sàng §9. **Đây là chỗ phải kiểm đầu tiên khi chuyển mục giữa hai lớp.**
  Màu không đổi: lớp đích dùng `circleColor: "#db2777"` đúng bằng màu mà biểu thức `match` của lớp nguồn vốn gán cho `loai: me-vnah`. Nhánh ấy nay là mã chết, đã gỡ khỏi `overlays-config.ts`.
  **Nghiệm thu bằng trình duyệt thật, không chỉ bằng `tsc`:** probe CDP đếm điểm THẬT SỰ nạp vào hai nguồn — `overlay-me-vnah` **159**, `overlay-anh-hung-can-hien-dai` **415**, mục đã chuyển có mặt ở lớp đích, **0 sót** `loai=me-vnah` ở lớp cũ; `verify:chuquyen` 13/13 vẫn xanh khi bật cả 35 lớp.
  ⚠️ **Phát hiện phụ trong lúc probe: `properties` của feature trên bản đồ KHÔNG mang trường `id`.** Danh sách trường được chiếu sang GeoJSON có `ten`, `loai`, `nguon`… nhưng không có `id`. Nên **mọi probe định danh mục theo `f.properties.id` sẽ luôn trả rỗng** — phải dò theo `ten`. Không phải lỗi, nhưng đủ để làm hỏng một phép kiểm và khiến người viết tưởng dữ liệu sai.
  ⚠️ Nguồn cấp file của hai lớp **cố ý KHÔNG trộn** (43 vs 14 mục): mỗi mục đã mang `nguon[]` riêng nên danh mục cấp file chỉ là thư mục chung; trộn vào là đoán xem nguồn nào thuộc về ai.
  ⚠️ **17 giá trị `loai` chéo file còn lại KHÔNG phải lỗi** — `kien-truc`/`lich-su`/`khao-co`/`danh-thang` có ở cả `di-tich-quoc-gia` lẫn `di-tich-cap-tinh` là **đúng thiết kế**: hai lớp đó chia theo CẤP xếp hạng, không theo loại. Đừng đi «thống nhất» chúng.
  ⚠️ `ban-do-co` 15/15 mục không có trường `loai` — lược đồ khác hẳn (tấm bản đồ, không phải điểm), không phải thiếu sót.
- [x] ~~Trùng người ↔ sự kiện ↔ di tích.~~ Kiểm 2026-12-30: tệp `khoi-nghia-bac-thuoc` không còn; tám cặp `di-tich-qgdb` ↔ `unesco` là hai hồ sơ khác loại của cùng một nơi, Phong Nha đã trùng toạ độ; Không Lộ và Nguyễn Minh Không giữ hai mục, `ghi_chu_bien_tap` của cả hai nêu tranh luận sử học.
- [~] **`di-tich-qgdb` toạ độ Wikipedia/Wikidata — xử 2/5, còn 3. Và lộ ra một lỗ hổng cổng lớn hơn chính mục này.**
  ✅ Đã thay: `chua-doi-son` và `den-cua-ong` — đổi sang node OSM xác nhận **độc lập** cách vị trí cũ **0,20 km** và **0,16 km**; nay số và trích dẫn cùng trỏ một nguồn. Header `nguon_chinh` thôi khai Wikipedia/Wikidata là nguồn toạ độ.
  ⛔ Còn 3, **cố ý chưa gỡ**: `quan-the-huong-son-chua-huong` (OSM chỉ có **ba chùa trùng tên cách 20–46 km** — loại đúng), `dia-diem-ve-cuoc-khoi-nghia-ba-to`, `dia-diem-chien-thang-bien-gioi-nam-1950`. **Gỡ trích dẫn mà giữ nguyên con số là giấu xuất xứ** — để nguyên tới khi có nguồn thay.
  🔴 **Lỗ hổng cổng: `wikidata.org` LỌT QUA CẢ 14 CỔNG từ trước tới nay.** `validate_nguon_cam` chỉ bác `wikipedia`/`wikisource`/`wikiwand`; `validate_overlays` chỉ đòi «≥1 nguồn ngoài Wikipedia» — nên một mục dẫn **thêm** Wikidata vẫn xanh sạch. Đã thêm luật ở tầng **cảnh báo** (không đỏ cổng, vì dùng cho một toạ độ hiển thị thì có đường bào chữa): 33 → **36** cảnh báo.
  ⚠️ **Bẫy khi viết luật ấy, ghi để lần sau khỏi dính:** bản vá đầu ghi ra file một ký tự **BACKSPACE `0x08`** thay cho `\b`. **Cơ chế: heredoc của shell trong môi trường này THU `\\` thành `\`**, nên chuỗi Python nhận được đã là `'\b'` = byte 8 trước khi Python kịp diễn giải — không phải lỗi Python. Tái lập được ngay: chính đoạn ghi chú NÀY lúc đầu cũng dính đúng con bọ nó đang mô tả, phải viết dấu gạch chéo bằng `chr(92)` mới thoát. Regex thành `/<BS>wikidata\.org/i` — **có mặt trong file, in ra trông y hệt luật đúng, và không bao giờ khớp**. Cổng chạy xanh, số cảnh báo không đổi, không ai biết. Chỉ phát hiện khi in mã ký tự từng con của dòng regex. 👉 **Với mọi luật cổng mới: bắt buộc kiểm số cảnh báo có TĂNG đúng số ca đã biết trước.** Cùng họ với bẫy CRLF đã ghi — vá mã trượt im lặng nguy hơn vá mã nổ.
  ⚠️ **Và một mảng chưa xử, lớn hơn: `geo/song-nui.json` có 80 feature ghi `nguon: ["GeoNames.org","OpenStreetMap","Wikidata (geodata trung tính)"]` — ba tên dịch vụ trần, KHÔNG URL nào.** Cổng không bắt vì không có `.org` trong chuỗi Wikidata. Không đạt bất biến #3 (nguồn phải trỏ tới nguồn chính thống). Chưa đưa vào cảnh báo vì 80 dòng sẽ chôn mất 36 cảnh báo thật — cần quyết cách xử trước. **M**

### Lớp còn mỏng — đếm lại 2026-08-11, danh sách cũ SAI GẦN HẾT
Số thật: `nghia-si-can-vuong` **48** · `thanh-hoang-danh-than` **46** · `nha-the-thao-lich-su` **28** (VĐV Olympic đã bổ sung đợt 2026-08-11) · `danh-y-luong-y` **16** (Tuệ Tĩnh + Hải Thượng Lãn Ông đã có mục riêng từ trước) · `khoa-bang-nam-trung-bo` + `dich-gia-ngon-ngu-hoc` **không tồn tại** (đã gộp Phase 3 vào khoa-bang-danh-nhan 167 / danh-nhan-van-hoa 106). Lớp mỏng cuối `me-vnah` **14 → 25** cùng ngày (agent bồi 11 Mẹ, nguồn Bộ Công an/CA tỉnh/đài tỉnh/SK&ĐS; 9 ứng viên bị loại vì nguồn yếu/mâu thuẫn — kỷ luật giữ nguyên). **KHÔNG còn lớp nào dưới ngưỡng 15.**

### Thơ văn Hồ Chí Minh — hai mục CỐ Ý không nạp, đã truy hai lượt (2026-08-04)

Ghi ở đây để đừng ai đi tra lượt thứ ba rồi nạp bù.

**Quy thuộc tồn nghi — ĐÃ XỬ, đừng mở lại (chủ dự án quyết 2026-08-04: «giữ hết»).**
- `Dân cày` và `Công nhân` (báo Việt Nam Độc Lập, 1941) trước bị để ngoài vì báo Cao Bằng ký **«Khuyết danh»** và không mục nào trong danh sách bút danh chính thức gắn với hai bài. Nay **đã nạp** vào nhóm riêng `nhom: "ton-nghi"` — có cảnh báo cấp nhóm trong thư viện và cảnh báo trong từng mục, `tac_gia` để đúng chữ "Khuyết danh", không nhận là tác phẩm của Bác.
- **Điều kiện chuyển sang nhóm thường**: một mục trong danh sách bút danh chính thức ghi đích danh bài, hoặc một nguồn chính thống khác khẳng định tác giả. Chưa có thì để nguyên nhóm `ton-nghi`. Đừng suy từ việc "báo ấy hầu như chỉ Bác viết".
- Đối chiếu: `Phụ nữ` và `Trẻ con` nằm ở nhóm thường vì `tulieuvankien` xác nhận đích danh bút danh «Kim Oanh» (số 104, 1/9/1941) và «Bé Con» (số 106, 21/9/1941) ký dưới đúng hai bài đó.
- Bài chúc Tết **1943** (niên đại tranh luận): chủ dự án quyết **giữ**, kèm nguyên cảnh báo hai nguồn vênh nhau. Không còn là câu hỏi bỏ ngỏ.

**Ngục trung nhật ký — ĐÃ XONG 2026-08-04, đừng cử lô tra mới.** 117 mục phủ kín 133 số bài của tập, lấy từ bản PDF NXB Chính trị quốc gia Sự thật 2015 (font CID, phải qua bảng `/ToUnicode` — công cụ bóc ở `scripts/boc_pdf_tounicode.mjs`, chạy lại ra đúng từng byte). Ba bài không nạp: bài 1 và 108 đã có sẵn dưới tên khác, bài 101 «Liễu Châu ngục» nguyên bản chỉ có đầu đề không có thơ. **Đừng đi tra web cho tập này** — đã chứng minh ngõ đó chỉ dẫn tới nguồn bị cấm hoặc PDF ảnh quét.

**Không tìm được nguyên văn trên nguồn chính thống.**
- `Trẻ chăn trâu` (21/11/1942). Lượt đầu tưởng do công cụ chặn; lượt hai crawl thô vượt được lỗi redirect của `qdnd.vn` và thấy trang **thật sự chỉ có một câu giới thiệu podcast**, không có bài thơ. Đây là thiếu thật, không phải lỗi công cụ.
- `Tầm hữu vị ngộ`. Chỉ có trên thivien.net và blog cá nhân — nguồn bị cấm.

---

### Cần xác minh trạng thái, chưa rõ xong hay chưa
- [x] ~~`expansion-thoigian-plan.md` 6 cell A–G không có bằng chứng trạng thái.~~ **Đếm 2026-08-11**: danh-nhan-quan-su-co-trung-dai **92** · thien-su-cao-tang **26** · su-than-ngoai-giao **25** · danh-y-luong-y **16** — cả 4 file đích đều dày gấp nhiều lần chỉ tiêu cell gốc; các cell coi như phủ xong qua các sóng sau, không cần truy vết từng cell nữa.
- [x] `abc-tri-an-plan.md` mục "16 geocode flagged" **tự mâu thuẫn nội bộ**: dòng cuối ghi "chưa làm" nhưng nội dung trên cho thấy 13/16 là false-positive đã kết luận + 3/16 đã sửa = 16/16 xong. Xác nhận lại trước khi coi là việc còn treo. **S hoặc 0** **Đóng 2026-12-30:** 13 dương tính giả và 3 mục đã sửa là đủ 16.

### Chưa nối dây — có dữ liệu thật nhưng UI không đọc
- [x] ~~`public/data/timeline/events.json` (34 mục, nguồn NQ 202/2025/QH15) — không module TS nào đọc.~~ Nối dây 2026-08-04: panel tỉnh (thời kỳ 34 tỉnh) hiện dải «Hợp nhất A + B — Nghị quyết 202/2025/QH15, hiệu lực 1/7/2025» kèm link cổng Chính phủ. Nạp lười một lần, tra theo trường `to`.
- [x] ~~`di-tich-quoc-gia-candidates.json` 11 mục chờ chọn.~~ **ĐÃ XỬ TỪ LÂU, mục này lỗi thời** — kiểm 2026-08-11: lớp `di-tich-quoc-gia.json` tồn tại (258 mục), 9/11 candidates đã trong đó; 2 mục còn lại (ATK Chợ Đồn, Chương Thiện) bị LOẠI CÓ CHỦ Ý vì là QGĐB đã có sẵn ở `di-tich-qgdb` (commit `a985231`). Không còn gì để làm.

### Nguồn ngoài đang xem xét
### Mỏ dữ liệu di tích — 2.445 mục cần tra nguồn

Nguồn danh mục: bảng cộng đồng "Muôn xã Muôn phường", 5.094 dòng, phân loại theo phường/xã sau sáp nhập 2025. Bóc được **3.386 mục**, đối chiếu với 34 file overlay:

| | Số mục | Tỉ lệ |
|---|---|---|
| Đã có trong CSDL | 319 | 9,4% |
| — trong đó khớp thật (không phải khớp nhầm sang bài nhân vật) | 296 | |
| Khớp một phần, cần người soát | 622 | 18,4% |
| **Còn thiếu — mỏ dữ liệu** | **2.445** | **72,2%** |

Phân loại phần còn thiếu: di tích lịch sử văn hoá 2.122 · **di tích quốc gia đặc biệt 196** · công trình kiến trúc 98 · danh thắng 29.

✅ **Quyết định đã chốt (2026-08-03)**: dùng làm **danh mục gợi ý**, tự đi tra nguồn chính thống cho từng mục. Bảng là draft **không trích dẫn nguồn từng mục** và tác giả yêu cầu liên hệ trước khi dùng — nên dữ liệu vào CSDL phải do ta tự tra. Mục nào không tra được nguồn chính thống thì không nạp.

Checklist ở `docs/backlog/di-tich-can-tra-nguon.json` (2.445 mục) và `di-tich-da-co-doi-chieu.json` (319 mục). **Đây là CHECKLIST, không phải dữ liệu** — không nạp thẳng vào `public/data/`.

#### ✅ 196 di tích QGĐB — tra nguồn xong cả 3 lô

🔴 **Phát hiện quan trọng nhất của cả chiến dịch: 196 "mục thiếu" thực ra chỉ là khoảng 45 di tích QGĐB thật.** Phần lớn là **hạng mục thành phần** của một cụm đã được xếp hạng bằng **một quyết định duy nhất**. Nạp thẳng theo danh sách gốc sẽ tạo ra 8 bản ghi "VQG Cát Tiên", 5 bản ghi "ATK Định Hoá", và gán số quyết định của cụm cho từng điểm như thể mỗi điểm được xếp hạng riêng — **sai hồ sơ xếp hạng**.

| Lô | Mục gốc | Bản ghi sau gộp |
|---|---|---|
| 1 — QN, HN, QB, BN, LĐ, ĐN… | 66 | 57 |
| 2 — ĐB, HY, NA, HP, TN… | 65 | 61 |
| 3 — Huế, NB, QT, CB… | 65 | 63 |
| **Tổng** | **196** | **181 bản ghi / 33 cụm mẹ / 14 di tích độc lập** |

Kết quả ở `docs/backlog/lo{1,2,3}-ket-qua.json` và `lo{1,2,3}-khong-tra-duoc.json`.

**Chất lượng — đo bằng script, không ước lượng:** 0 mục thiếu nguồn · 0 mục thiếu số quyết định · **0 Wikipedia** · 0 trùng tên giữa các bản ghi · 26 mục đã gắn cờ `trung_unesco`.

**Toạ độ: 1/181 mục có lat/lon.** Quyết định xếp hạng mô tả địa giới hành chính chứ không có toạ độ — hạn chế của loại nguồn, không phải thiếu sót của người tra. Phân bố `do_tin_cay_toa_do`: cao 1 · trung 54 · thấp 126.

⚠️ **Lỗi đã bắt và sửa khi kiểm:** cụm "Đường Trường Sơn" bị tách làm hai vì một lô dùng gạch nối `-`, lô kia dùng gạch ngang `–` — 15 bản ghi bị lạc khỏi cụm. Đã chuẩn hoá về `–` (khớp cách viết của dsvh.gov.vn), cụm giờ gom đủ 28 bản ghi. **Bài học: tên cụm là khoá nhóm, phải chuẩn hoá dấu câu trước khi gộp.**

**Quyết định mô hình (mặc định đã chọn, đổi được):** giữ **bản ghi con** kèm trường `thuoc_cum` trỏ về cụm mẹ, thay vì gộp thành bản ghi cụm kèm `hang_muc[]`. Lý do: các hạng mục con có địa chỉ khác nhau thật và người dùng tìm theo tên con ("chùa Một Mái") nhiều hơn tên cụm. Trường `xep_hang` ghi rõ đây là quyết định **của cụm**.

**Ngoại lệ đã gộp** vì thật sự là một di tích bị tách theo đơn vị hành chính: VQG Cát Tiên (8 dòng → 1) · Tây Thiên–Tam Đảo (2 → 1) · ATK Định Hoá (5 → 1) · Đôi bờ Hiền Lương (2 → 1).

🔴 **16 mục lô 3 trùng UNESCO** — Quần thể Cố đô Huế (11), Cố đô Hoa Lư (11 mục nhưng nằm trong vùng lõi Tràng An), Tràng An–Tam Cốc–Bích Động (3). Dự án đã có sẵn ~8 di tích trùng giữa `di-tich-qgdb` và `unesco`. **Không tạo bản ghi độc lập** — gắn `trung_unesco: true` và liên kết.

- [x] ~~Dry-run đối chiếu chéo với `entries-index.json` trước khi nạp.~~ **XONG 2026-08-06** — trùng tên chính xác mới×cũ: 4 · trùng nội bộ 181×181: **0** · biến thể y/i: 0 · toạ độ <200 m: 0. Còn ~14 cặp «chứa cụm từ» cần người soát (Hồ Hoàn Kiếm–Đền Ngọc Sơn, Văn Miếu–QTG, Đền Trần–Chùa Phổ Minh, Cát Bà, **Cát Tiên — 2 cụm mới trỏ cùng 1 điểm cũ, nghi một vườn bị tách hai hồ sơ**).
- [ ] 🔴 **Toạ độ: mâu thuẫn trong chính hồ sơ đã giải — nhưng vẫn chặn cách nạp.** Đếm thật 2026-08-06: **1/181 mục có lat+lon dùng được** (Trấn Hải Thành). 180 mục kia `lat=null/lon=null` mà **vẫn** mang `do_tin_cay_toa_do` trung(54)/thấp(126) — trường này đang dùng như nhãn «độ chi tiết địa lý mà nguồn mô tả», dự phòng cho bước geocode sau, **không phải** đánh giá độ tin cậy của một con số đã có. Không phải lỗi dữ liệu, chỉ là hai trường dễ đọc nhầm thành mâu thuẫn.
   **Nhưng phát hiện quan trọng hơn**: `di-tich-qgdb.json` hiện tại (152 mục) đã dùng mô hình **1 toạ độ/cụm + `diem_thanh_phan[]` không toạ độ cho điểm con**. Đối chiếu 47 đơn vị cấp cụm của bộ 181 với 152 mục cũ: 6 khớp chính xác + 30 khớp lỏng đã CÓ toạ độ sẵn → **chỉ 11/47 thật sự cần tra toạ độ mới**, không phải 180. Lớp phủ vẫn khả thi; sai là ở **độ hạt** nếu nạp phẳng theo bản ghi con. **M**
- [ ] ⚠️ Hai lỗ hổng lộ ra khi rà tay 30 cặp khớp lỏng: «Bạch Đằng» đã có trong CSDL **có thể là trận 938/981 chứ không chắc 1288** · **«Đường Trường Sơn – HCM» (28 bản ghi con, 11 tỉnh) là một TUYẾN chứ không phải điểm** — gán một toạ độ là sai kiểu hình học, không phải thiếu dữ liệu. Cần bàn riêng trước khi nạp. **M**
- [x] ~~Xác minh 5 điểm agent tự gắn cờ nghi ngờ.~~ **4/5 xong 2026-08-06**, tra bằng `dsvh.gov.vn` thật: «Chùa Trình» = Chùa Bí Thượng ✅ · «Ngọa Vân» đã tự giải đúng từ trước · Văn Miếu **10/05/2012** (hai trang dsvh độc lập cùng ghi) · Núi Trường Lệ **QĐ 1954/QĐ-TTg 31/12/2019** — nay có nguồn dsvh, không còn chỉ mỗi báo tỉnh.
- [x] ~~⛔ 11/26 điểm Điện Biên thuộc đợt 2009 hay 2015.~~ **GỠ CHỐT ca đêm 2026-08-12**: agent truy được **nguyên văn danh sách 23 điểm bổ sung QĐ 2367/QĐ-TTg 23/12/2015** qua 2 nguồn nhà nước khớp chéo (dsvh.gov.vn + TTXVN) — lưu tại `docs/research/dien-bien-phu-23-diem-bo-sung-2015.json`. 15 mục checklist khớp trực tiếp đợt 2015; 11 điểm nổi tiếng (A1, Him Lam, Hồng Cúm, hầm Đờ Cát, C1-C2, cầu Mường Thanh, Bản Kéo, E1, Noong Nhai, Sở chỉ huy Mường Phăng) = đợt 2009 **bằng loại trừ** (văn bản gốc 1272/QĐ-TTg kèm phụ lục vẫn chưa tìm được — ghi rõ là suy luận). Còn treo duy nhất: Cứ điểm 310 (Claudien) không khớp danh sách nào. Tổng 22+23=45 điểm khớp số liệu nhandan/dsvh. **S**
- [x] ~~16 mục lô 3 trùng UNESCO đã gắn `trung_unesco` chưa.~~ Kiểm 2026-08-06: con số thật là **25** (Huế 11 + Hoa Lư 11 + Tràng An 3), brief ghi 16 là ước lượng ban đầu. **100% đã gắn đúng**, không sót mục nào. Cộng Hoàng thành Thăng Long ở lô 1 = 26, khớp.
- [x] ~~Hai mục hoá ra KHÔNG phải QGĐB cần tách.~~ Kiểm 2026-08-06: đã nằm sẵn trong `lo1/lo3-khong-tra-duoc.json`, **không có trong bộ 181** — vòng tra nguồn đã xử đúng từ đầu, mục này ghi thừa.
- [x] **Hai mục không phải QGĐB** đã nằm ở lớp di tích quốc gia: `di-tich-nguom-boc` (có từ trước), `nha-48-hang-ngang` (thêm 2026-12-30, QĐ 54-VHTT/QĐ ngày 29/4/1979).
- [ ] 2.122 di tích lịch sử văn hoá — **CHIẾN DỊCH MỞ 2026-08-11.** Sàng trùng-tên-chính-xác toàn DB: còn **2.114**. Phân bố dày nhất: Hà Nội 597 · Huế 138 · Hải Dương cũ 118 · TP.HCM 104 · Thái Bình cũ 91 · Nghệ An 91. **Wave 1 XONG 2026-08-11** (commit `aa39d27` `03be342` `8da7a24`): 135 mục xử → **27 lên lớp bản đồ** (Huế 5 · Hải Dương 4 · Hà Nội 18, đều nguồn nhà nước đã fetch + toạ độ tin được) · **56 vào kho** `docs/backlog/wave1-ditich-cho-xu-ly.json` (42 can_xac_minh kèm số QĐ mồi tra · 10 cap_tinh · 4 cho_toa_do) · 46 không tra được · 6 trùng bắt đúng. `di-tich-quoc-gia` 258→285. **Bài học Wave 1**: (1) blog tổng hợp chilinhquetoi.com là nguồn xám nhưng số QĐ của nó là mồi đối chiếu dsvh cực nhanh — đừng vứt, đừng nạp thẳng; (2) Nominatim khớp GIẢ dày đặc ở xã sáp nhập 2025 (2 lần cùng rơi «Trạm Y tế Phong Xuân», «Hương Điền»≠«Điền Hương») — chỉ nhận khớp POI đúng tên; (3) checklist gốc có ≥4 lỗi gán sai đơn vị hành chính — rà lại script sinh checklist trước Wave 2; (4) agent phân hạng nguồn [WF-gov]/[WF]/[WS-only] ngay trong báo cáo giúp phân luồng nhanh — đưa vào brief mẫu các wave sau. **Wave 2 XONG 2026-08-11** (commit `ff84586` `d8b7cc2`): 135 mục xử → **32 lên bản đồ** (TP.HCM 8 · Thái Bình cũ 3 · Nghệ An 21 — lô Nghệ An tốt nhất chiến dịch nhờ brief bắt buộc nhãn nguồn) · 41 vào kho · 63 không tra được (trong đó ~29 có mồi QĐ chờ lượt fetch bổ sung) · 2 trùng bắt đúng · +4 lỗi checklist mới phát hiện (Ngô→NGUYỄN Quang Bích, Đông Quan→Đông Á, Điện Ngọc Hoàng Tân Định→Đa Kao, Nguyễn Tiềm lệch xã). Nút thắt hạ tầng lặp lại: cert/DNS .gov.vn cấp xã (Nghệ An, Thái Bình) chết hàng loạt → nhiều mục kẹt ở synopsis; giải pháp đã dùng: proxy đọc (tiền lệ) hoặc chờ lượt fetch riêng. `di-tich-quoc-gia` **307** · `di-tich-cap-tinh` **20**. ✅ **Câu hỏi A/B chốt 2026-08-11: chủ dự án chọn A — lớp «di-tich-cap-tinh» ĐÃ MỞ** (commit `698f4d3`, lớp phủ 33→34): 10 mục Huế từ kho + 5 mục cấp-tỉnh di trú khỏi lớp quốc gia; các wave sau nạp cấp-tỉnh THẲNG vào lớp này, kho cap_tinh chỉ còn cho ca thiếu nguồn/toạ độ. **Vét kho + Wave 3 CHẠY SONG SONG, XONG 2026-08-11** (commit `a3cdcba` `1de27e4`, 9 agent song song): **61 mục lên bản đồ trong một phiên** — vét kho 49 (Huế–Nghệ An 12 · Hà Nội 8 · Hải Dương 14 · TP.HCM 14 · Nam Định 1) + Wave 3 lát B 12 (Tây Hồ + Đông Anh). `di-tich-quoc-gia` **355** · `di-tich-cap-tinh` **33**. Số thật trước khi cắt lô (đếm lại — PLAN cũ ghi 552/70/63 đều lệch): Hà Nội còn 623 · Nam Định cũ 73 · Hà Nam cũ 65. **Kho v2**: cho_toa_do **52** (toàn mục nguồn-ĐẠT chỉ thiếu toạ độ: 37 lát A + 4 HCM + 3 Thái Bình + 3 Nam Định…) · can_xac_minh **141** (leads NĐ/HNam/HN kèm số QĐ mồi) · khong_tim_thay **63** (mảng mới, có lý do từng mục). **Bài học mới**: (5) Overpass thay Nominatim làm đường geocode chính (POI + số nhà — 3 hội quán Chợ Lớn khớp đúng số nhà) nhưng PHẢI soát tay khớp giả (6 ca chợ/bến đò/trạm xăng trùng tên đình) và endpoint hay 504 → chạy nền nhịp 9s; (6) bug chuẩn hoá **đ→d** (NFD không tách chữ Đ) làm trượt guard hàng loạt — đã sửa trong mọi script neo; (7) danh sách tổng hợp SVHTT TP.HCM (svhtt.hochiminhcity.gov.vn — bản KHÔNG www) là nguồn vàng cho toàn bộ di tích HCM; (8) hungyen.gov.vn mirror nội dung thaibinh.gov.vn cũ, kết hợp r.jina.ai = đường vòng chuẩn cho Thái Bình (domain gốc chặn tầng mạng, IP 113.160.201.60); (9) tayho360.vn / donganh360.vn là cổng UBND phường/xã thật — mạng «X360» đáng thử ở quận huyện khác; (10) checklist thêm 4 lỗi nhãn: 3 mục gắn `dtlsqgdb` sai (Mạch Tràng QG 1997 · Cầu Cả-Uy Như cấp TP 2003 · Thư Cưu cấp TP 2011 — chỉ nằm trong vùng bảo vệ Cổ Loa) + «Đảo Thục»→Đào Thục; ngược lại «Yên Trung» cho đền Đinh Bạt Tụy hoá ra ĐÚNG (tên xã mới 2025) — agent báo lỗi mới là bên nhầm. **Nợ chuyển phiên sau**: lượt geocode 52 mục cho_toa_do (chờ Overpass vắng tải) · phân xử 2 điểm Quỳnh Đôi vênh ~8 km kinh độ (`ho-tung-mau` 105.600 vs `dinh-lang-quynh-doi` 105.684) · 4 xung đột treo có hồ sơ: Liễu Tràng (cấp tỉnh/QG), Huề Trì (3 mốc 1974/1984/2017), Liễu Giai (gộp/tách đền-đình), Tảo Dương (1982/1985). Còn ~1.700 mục checklist chưa xử. **CA ĐÊM 11→12/8 (lệnh «làm đến 07:00») — XONG, 40 đợt commit `f678928`→`4e79231`**: Wave 4-16 quét **28 lát tỉnh** (~700 mục checklist xử thêm), kho `wave1-ditich-cho-xu-ly.json` **121→538 cho_toa_do · 340→496 can_xac_minh · 166→271 đóng-có-lý-do** — toàn bộ nguồn-đạt chờ MỘT lượt geocode ban ngày (Overpass sập trọn đêm, máy quét 0/49; lô HCM có sẵn số nhà). **Phát hiện lớn nhất**: (a) LỖI PIPELINE CSV — 7 dòng «Sóc Trăng» thực là di tích Huế bị ghép chéo cột ten↔don_vi (dải 1445-1474) + don_vi «Vĩnh Tường»(VP) gán Cù Lao Dung → RÀ SCRIPT SINH CHECKLIST trước wave sau; (b) chuỗi lỗ hổng DB lộ ra và đã vào kho: cụm QGĐB Yên Thế 548/2012 · Kim Bình 2499/2016 · XVNT 1959/QĐ-TTg 11/9/2025 (đợt 18 — mới nhất VN) · Phủ Dầy · Lăng miếu Triệu Tường · chùa Tổ Man Nương · tháp Tường Long · chùa Dư Hàng · Thạch Động + Mũi Nai · bãi đá cổ Sa Pa + đền Thượng LC + Mường Hoa · đền Chu Văn An Phượng Hoàng · **bia chủ quyền Trường Sa 1956 (ƯU TIÊN — bất di bất dịch #1)**; (c) ĐÓNG 4 NỢ PLAN: Tứ Trấn (chìa 93/QĐ-TTg 18/01/2022) · Sở Ấn Loát = 2 hồ sơ in tiền riêng (Trung Bộ Huế ≠ TW Tuyên Quang; + Chi Nê HB = bộ 3) · Trung đoàn 33 nâng QG 4248/QĐ-BVHTTDL 2024 (fetch xác nhận) · trả diem_thanh_phan ATK 13 + Kha Sơn 7 + KN-1917 3 (kèm nợ mới: nhà Mạc 5 · lăng Lý 11 · Phố Hiến 16 · Yên Thế 23 · Kim Bình 52 · Sầm Sơn 5 · Bạch Đằng 7 · Đông Triều 11 · Cố đô Huế 14 · Côn Đảo · K20 4 · Quỳnh Lưu · Đồng Khởi); (d) **HỆ QĐ-ĐỢT** thành công cụ đối chiếu: 1288/16-11-1988 ≥11 mục 4 tỉnh · 100/21-1-1989 4 tỉnh · 993/28-9-1990 3 tỉnh (chốt biến thể ngày Yersin) · 97/21-1-1992 · 43/7-1-1993 · 2015/16-12-1993 · 3211/12-12-1994 + 2233/26-6-1995 (củng cố số nghi NA↔BG/HD) · 188/13-2-1995 CB↔HT · 1568/20-4-1995 (giải nghi án AI gán chéo) · 24/1/1998 SL · 01/4-1-1999 3 đình ĐN · 12/2/1999 3 tỉnh · 28/12/2001 3 tỉnh · 51/27-12-2001 lần 4 (**đình Ngô Nội BN ghi 27/1 gần chắc SAI ngày**) · 02/2004 hai ngày vênh (9/1 CB vs 19/1 ĐT — đối chiếu) · 3/8/2007 · 22/1/2009 · 20/8/2013 3 tỉnh · 07/01/2020 lần 6 · 27/10/2020 5 số 4 tỉnh · 24/2/2023 chuỗi 392-397 4 tỉnh · 12/2/2026 (319 Trần Phú + 325 Vị Khê); đợt QGĐB: 548=7 hồ sơ · 1419=4 · 2408=3 · 2499=3 · 1954=4 · 2082=2 · 1820/2018=kép (Ngũ Hành Sơn + 9 điểm Trường Sơn) · 2383+2367; (e) **BỘ QUY TẮC PHÂN ĐỊNH 12 HỆ** ≠ xếp hạng di tích: hạng bảo tàng (16 ca) · Geopark/UNESCO-thiên-nhiên · OCOP · điểm du lịch · DSVH phi vật thể · cây di sản · bảo vật (có thể CAO hơn công trình chứa — ca chuông Thần chung) · biệt thự nhóm-1 HN · kỷ lục VietKings · bảo trợ Liên hiệp UNESCO-hội · sắc phong triều đình · xếp hạng tiền-1945 (Nghị định Toàn quyền 1925 — hết pháp lý) · QĐ tu bổ/thành lập; (f) **PHÉP THỬ NIÊN ĐẠI hậu tố QĐ**: BVHTTDL chỉ từ 2007 (BVHTT trước đó, kể cả trước 1995) — bắt 3 số giả; danh sách đen: 15/2003 (ổ nhiễm Wikipedia 4 mục 2 tỉnh); (g) ATK/vùng QGĐB = CẤU TRÚC 2 LỚP (điểm chính thức trong QĐ cụm ≠ di tích độc lập cùng huyện) — cấm gộp bừa; (h) checklist: don_vi = tên xã mới 2025 HỢP LỆ (đa số ca «vênh» wave trước được giải oan: Yên Trung, Phú Xuyên↔Yên Lãng, Gia Sàng, Tam Thắng…) nhưng có 4 lỗi don_vi THẬT (thành nhà Mạc LS · Hưng Ký-Mai Sau lệch quận · Trương Công Hy Điện Bàn↔Núi Thành · nghi Giáp Ba NĐ) + 2 nghi NHẦM TỈNH (Ngườm Bốc→CB đã xác nhận đúng chỗ; 2 chùa «Huế» chỉ có ở Móng Cái) + lỗi gõ (Đồn→Đền Phố Ràng · Trạm Than→Thản · Đoàn Văn Cừ→Cự · Ngọc Giao→Dao · Phất→Phúc Lộc · Đền→Đồn Cả Phan Bá Vành) + ~15 cặp dòng trùng nội bộ đã gộp; (i) nguồn vàng mới: **PDF danh mục kiểm kê 271 di tích Cao Bằng kèm đủ số QĐ** (mẫu «văn bản kiểm kê tỉnh» — SĂN cho mọi tỉnh) · bacninh.gov.vn từng-di-tích · lichsudangbo + sovhttdl.haiphong · nahang.tuyenquang · danh sách 185 di tích SVHTT-HCM · muinaihatienresort danh-sách-9 · trungtambaotonditichquocgiacondao; (j) hạ tầng chết thêm: bacgiang + kiengiang + thuathienhue/hue + soctrang + quyhoach.laocai DNS toàn cụm · haiduong + dienbien + namdinh + nam-đàn + phutho cert · baoquangbinh + baodongkhoi + biengioibienbentre + ditichkhanhhoa ECONNREFUSED · **r.jina.ai HẾT vượt được chặn thaibinh (422) → Wayback** · 2 domain di sản BỊ CHIẾM DỤNG (baohoabinh URL cũ → hoinhabaobacninh; dulichsoctrang.org → trang cá cược) — cảnh giác; (k) cảnh báo biên tập mới: chùa Phổ Quang PT **cháy 10/2024** (bảo vật bàn thờ Phật đá) — mo_ta phải nêu hiện trạng (cùng lớp đền Lưu Xá). Chuẩn kho mới: di tích thập niên 60-90 chấp nhận «năm chắc, số trống». Hàng chờ còn ~1.100 mục (HN 481 sau đợt 4 · Huế 69 · HD 41 · QN/NB/NA còn dư · các tỉnh Tây Nguyên - Nam Bộ chưa chạm: Gia Lai · Ninh Thuận · Tiền Giang · Cần Thơ · Trà Vinh · Cà Mau · Bạc Liêu · Long An · Vĩnh Long · Tây Ninh · Quảng Ngãi · Kon Tum · Bình Dương · Bình Phước · Đắk Nông · Yên Bái · Bắc Kạn · Lai Châu · Hậu Giang). **VÒNG PHỤ CUỐI CA (wave 17-19, đợt commit 43-53 `080cbc1`→`5ebdae0`) — XONG 05:00 12/8**: quét thêm **10 lát** (Đắk Lắk · Gia Lai · Phú Yên cũ · An Giang · Tiền Giang cũ · Cần Thơ · Trà Vinh cũ · Bạc Liêu cũ · Đắk Nông cũ · Cà Mau · Long An cũ — ~100 mục), kho chốt ca **v61: 599 cho_toa_do · 540 can_xac_minh · 282 đóng** (đầu ca 121/340/166). Phát hiện thêm: (l) sổ QĐ-đợt PHÂN 2 DẠNG — «số liền kề» (833-834 ngày 3/3/2009 ĐL+TV — giải luôn nghi án hậu tố thác Thuỷ Tiên; 10-11/2005 ĐN; 42-43/2007 LA; 819-823 9/3/2017; chuỗi 51-52-53 cuối 12/2001 khép kín nhờ Ô Tà Sóc AG; 07/01/2020 lên ×7 dải 31-50; 29/12/2017 lên 3 tỉnh dải 5387-5398) vs «1 QĐ nhiều di tích» (774/QĐ-BT 21/6/1993 CT ×2 · 30/2000/QĐ-BVHTT 24/11/2000 BL ×3 + nghi xuyên CM ×2); đợt 921-QĐ/BT 20/7/1994 CHỐT số + hậu tố (Ao Bà Om — và DB đang THIẾU Ao Bà Om lớp di tích!), 5 tỉnh; đợt mới: 18/6/1997 PY ×2 · 9/1/1990 TV+AG · 964/1-4-2014 BL «3 di tích» (đẻ mồi đình Tân Hưng BL ≠ đình Tân Hưng CM) · nghi 2/6/2011 (1710 CM + 1713 AG) · nghi 4/8/1992 (Hồng Anh CM + Hoà Thạnh AG); (m) TINH CHỈNH phép thử niên đại: VÙNG XÁM giao thời ~7-8/2007 (42-43/2007/QĐ-BVHTT ký 3/8/2007 hợp lệ; BVHTTDL sớm nhất gặp 27/8/2007) — lệch quanh mốc này không kết tội; đầu 1990s có dạng số cụt «154-QĐ»; (n) 2 mẫu rác mới vào bộ lọc: số GIẤY PHÉP WEB (789/GP-BTTTT) và số-TRÙNG-NĂM («2005/QĐ-BVHTT» 2005, «53/2011» = 53/2001 gõ sai); kỹ thuật mới: BÁC số bằng tra ngược (2244 hoá ra Đà Lạt 2009); (o) lỗi don_vi thật lên **8** — 3 ca mới: Bình Kiển→Tuy An Bắc (PY, ghép chéo cột), Bắc→Đông Gia Nghĩa (Bon Cây Xoài ĐN), «Bình Thành» = TÊN DI TÍCH làm don_vi (LA→đúng Đức Huệ); + lỗi SỐ HIỆU ĐẢO trong tên (dinh Ông Thẻ 2↔3 AG); công cụ don_vi mới: đối chiếu **NQ sắp xếp xã THEO TỈNH** (AG 1654 · ĐN/LĐ 1671 · LA/TN 1682 — brief sau kèm đúng số NQ tỉnh); ca quý: phường mới tên «Phú Yên», chuỗi đổi tên 2 bậc An Nhựt Tân→Tân Bình→Nhựt Tảo; (p) FAMOUS-MÀ-TRỐNG ×3 (Đồng Nọc Nạng · biệt khu Hải Yến - Bình Hưng · Vàm Nhựt Tảo) — DB miền Tây mỏng thật; mạch mới: đấu tranh nông dân (Nọc Nạng + khởi nghĩa Bảy Thưa AG 12 cơ sở thờ tự) · chuỗi Nguyễn Sinh Sắc lên 5 điểm · chuỗi Trần Phú 2 đầu (mộ HT + nơi sinh thành An Thổ PY) · cụm liên hoàn Xứ ủy Nam Bộ - TW Cục CÀ MAU 29 điểm/7 huyện (nợ diem_thanh_phan; ≠ căn cứ Xứ ủy Nhơn Hoà Lập LA ≠ Ban Tuyên huấn HCM — 3 thực thể họ «Xứ ủy»); mẫu «công trình kỷ niệm mới ≠ di tích gốc» ×2 (tượng đài N'Trang Lơng Gia Nghĩa · tượng đài tàu Tập kết Sông Đốc) và «2 thực thể cùng tên» ×3 (Bu Prăng · N'Trang Lơng · Kampong/Kompong Chrây); nợ nội bộ mới: figure N'Trang Lơng TRÙNG 2 bản (dak-lak + lam-dong); (q) nguồn vàng mới: **danh mục di tích Long An cũ svhttdl.tayninh.gov.vn** (phủ toàn tỉnh) · camauditich.edu.vn từng-di-tích (xác minh chủ quản để nâng bậc) · caselaw.vn (CSDL pháp luật — TOÀN VĂN QĐ) · mẹo hạ tầng: SUBDOMAIN sống khi domain gốc chết (dulich.daknong) + URL pop_up lọt cert chết (svhttdl.tiengiang) + dsvh.gov.vn CHẬP CHỜN (cứ retry); hạ tầng chết mới: cụm *.phuyen.gov.vn DNS (mẫu domain tỉnh cũ TẮT DẦN sau sáp nhập — cảnh giác các tỉnh cũ khác) · camau.gov.vn SSL (MỒI HẠNG NHẤT — trang riêng từng di tích, lấp ~5 số) · travinh ECONNREFUSED cả cụm · tiengiang cert *.vbgis.vn lệch miền · baoapbac DNS. Hàng chờ còn **~1.660** (HN 520 · Huế 117 · HD 84 · HCM 77 · QN 62 · NB 59 · NA 52…; đã CẠN các lát ≤10: GL/ĐL/PY/AG/TG/CT/TV/BL/ĐN/CM/LA/BĐ cũ…).
- [ ] 622 mục khớp một phần — cần người soát. Cảnh báo: thuật toán bỏ dấu làm "làng" và "lăng" trùng thành "lang" → có khớp giả. **M**
- [ ] Chất lượng bảng nguồn đã đo: 15 nhóm nhảy số thứ tự (40 dòng lệch cascade) · 1 mã tỉnh sai (`DL-B102`, xã Đồng Xuân — suy được là Phú Yên cũ nhưng **không bịa mã thay thế** vì `DL-P102` đã là mã thật của xã Sông Hinh) · 4 mục thiếu số thứ tự · 1.996/3.327 đơn vị chưa có mục nào.

---

### 3.x Soát lại nguồn — kết quả quét toàn kho 2026-08-26

Đã quét **3.350 lượt dẫn nguồn** trong mọi lớp phủ, hỏi đúng một câu: **tên trong mục có xuất hiện trên trang nguồn không** (không phải «trang có tải được không» — xem bẫy 9).

| Nhóm | Lượt dẫn | Xanh | Nghi | Không tải được |
|---|---|---|---|---|
| Lớp về **người** | 1.095 | **904 (83%)** | 67 | 124 |
| Lớp **không phải người** | 2.255 | 1.391 (62%) | 549 | 315 |

⚠️ **Con số của lớp không phải người gần như vô nghĩa** — phép đo là «tên NGƯỜI có trên trang không», mà mục ở đó là địa danh, lễ hội, di tích, trận đánh. `truyen-thuyet-dan-gian` ra 64/81 «nghi» chỉ vì tên truyền thuyết không phải tên người. **Đừng đọc con số đó như tỉ lệ lỗi.**

**Lớp anh hùng** (408 lượt dẫn): 323 xanh · 22 nghi · 63 không tải được.
- Trong 63 «không tải được», **39 là `qdnd.vn`** — nhánh chính bị chặn 302 lặp từ môi trường này (bẫy ở mục 6), **không phải nguồn chết**. Số còn lại rải rác.
- Soi lại 22 «nghi» bằng phép bóc danh xưng LẶP: **6 là khuyết điểm phép đo** (danh xưng kép «Trung tướng, Anh hùng LLVTND …» chỉ bóc được một tầng; tên tập thể như «Đại đội nữ dân quân Ngư Thuỷ» thì hỏi tên người là vô nghĩa), **16 đáng xem thật**.

**16 mục lớp anh hùng cần soát nguồn** — tất cả đều là mục CŨ, không phải mục thêm trong đợt 2026-08-26:

- `ho-thi-cuc` (hatinh.gov.vn) và `sung-dung-lu` (tuyengiao.hagiang.gov.vn): trang trả về **gần như rỗng** (3 và 27 ký tự). Nguồn không đọc được, không phải tên sai.
- `kpa-klong`: mục ghi tên dạng «Kơ Pa Kơ Lơng» còn nguồn viết **«Kpă Klơng»** — cùng người, khác cách phiên âm. Nên thống nhất theo nguồn nhà nước.
- `tran-thi-sanh`, `le-thi-tam-trieu-phong`, `dang-thi-en`: cùng dẫn một trang `baotangphunu.com` (5.066 ký tự), **không tên nào có trên trang**. Nghi trang đã đổi nội dung — kiểm cả ba cùng lúc.
- `nguyen-luu`, `nguyen-thanh-ut`: dẫn bài về **Tiểu đoàn 307** (đơn vị) chứ không phải bài về cá nhân — bài không nêu tên họ. Đây là điểm yếu nguồn thật: mục về người mà dẫn bài về đơn vị.
- Còn lại: `nguyen-viet-ninh`, `pham-phi-hung`, `vo-bam`, `pham-huy-nghe`, `truong-muc`, `hoang-van-luong-kinh-phat`, `huynh-thi-tan-ma-tam` (2 nguồn).

Dụng cụ ở scratchpad: `quet_toan_bo_nguon.mjs` (quét), `phan_tich_quet.mjs` (tách theo lớp), `soi_22.mjs` (lọc khuyết điểm phép đo). Chạy lại được sau mỗi đợt bổ sung.

---

## 4. Ranh giới lịch sử

### ✅ 2026-08-25 — LỐI RA cho bài toán «không có đường biên»: tô VÙNG thay vì vẽ ĐƯỜNG

Chỉ thị: «phải dựa vào văn tịch để ánh xạ chính xác vào các tỉnh hiện tại, từ đó
vẽ chính xác đường biên».

Cách làm — và vì sao KHÔNG mâu thuẫn với đợt gỡ polygon hôm trước:
· Hình học lấy nguyên từ ranh giới **63 tỉnh NGÀY NAY**. Lời khẳng định duy nhất
  là «đơn vị xưa này phủ lên đất của những tỉnh nay đó» — câu CÓ trong văn tịch.
  «Đường biên của nó chạy thế này» là câu chính sử KHÔNG chép, và dự án vẫn
  không nói câu đó.
· Đúng lối lớp «Pháp thuộc 1887–1945» sẵn có: tệp đó cũng là 63 tỉnh ngày nay,
  gắn thêm thuộc tính `ky` rồi tô theo. **⚠️ Nhưng tệp đó KHÔNG CÓ NGUỒN NÀO** —
  `catalog.json` ghi `truong_nguon_cap_muc: null`, `phu_nguon_cap_muc_pct: 0`.
  Đó là lỗ bất biến #3 CÓ SẴN, phát hiện khi làm việc này. Cần vá.
· Viền vẽ **nét đứt** — cảnh báo bằng hình. Nét liền đọc như ranh giới đã được
  khẳng định.

Cổng: `validate_don_vi_xua.mjs` điều 5 — `tinh_nay[]` phải có `nguon_anh_xa[]`
RIÊNG (nguồn của mục chỉ chứng minh đơn vị CÓ THẬT, không chứng minh phạm vi),
`khop` ∈ {gan-dung|mot-phan|toi-thieu}, tên tỉnh phải có thật, tệp dẫn xuất phải
khớp byte. Thử ngược 4 lỗi → bắt đủ 4.

**Đã tra được 43/54 đơn vị (2026-08-25, ba sóng agent — trước đó 10, rồi 16).**
Nguồn: Cục Văn thư và Lưu trữ nhà nước · TTXVN/VietnamPlus · cổng TTĐT tỉnh ·
báo Đảng bộ tỉnh · Trang Báo cáo viên (Ban Tuyên giáo TW) · cand.vn · báo lớn.
**Phương pháp thắng cuộc là CHIỀU NGƯỢC**: bài «danh xưng / lịch sử tỉnh X» chép
«X ngày nay thời Lê thuộc thừa tuyên Y» — gom từng tỉnh dựng được ánh xạ cả
thời kỳ, thay vì đi tìm một bảng đối chiếu đủ 31 tỉnh (không tồn tại).
Đủ 13/13 thừa tuyên 1490 · 26/31 tỉnh Minh Mệnh · quận Giao Chỉ ĐÃ GỠ CHỐT
(cand.vn «Cấp huyện trong lịch sử Việt Nam» liệt kê đủ 10 huyện → 10 tỉnh nay).

⚠️ **CÒN THIẾU THẬT SỰ (đừng đoán cho đủ)** — 11 mục trống gồm 6 mục loại
kinh-đô/lăng (ĐIỂM, không cần vùng) và 5 đơn vị bí nguồn:
· **Tĩnh Hải quân** — archives/nhandan chỉ chép TÊN 12 châu; phép gán «Ái Châu
  = Thanh Hoá» chỉ có trên nguồn cấm. Mối còn lại: bachkhoatoanthu.vass.gov.vn
  (ECONNREFUSED lượt thử đầu).
· **Cao Bằng · Lạng Sơn 1831** — nguồn chỉ chép phủ/châu, không chép tỉnh nay;
  baolangson.vn chặn fetch 403.
· **Sơn Tây 1831** — chỉ chắc phần Vĩnh Phúc; phạm vi đầy đủ mọi vết đều dẫn về
  Wikipedia. (Thừa tuyên Sơn Tây 1490 cũng chỉ tô được Phú Thọ vì cùng lý do —
  cần cổng Vĩnh Phúc/Hà Nội bản đầy đủ.)
· **Tuyên Quang 1831 — HAI NGUỒN NHÀ NƯỚC VÊNH NHAU, giữ cả hai, chưa tô** (báo
  Tuyên Quang phương án rộng gồm Hà Giang + huyện Yên Bái, Cao Bằng; cổng tỉnh
  phương án hẹp). Sóng 3 đã tìm nguồn thứ ba: không ra. Chờ Đại Nam nhất thống chí (Q4).
· Ca vênh mới ghi nhận: **huyện Chu Diên (Giao Chỉ)** — baocaovien gán Hà Nam,
  cand.vn gán nam Hà Tây cũ → Hà Nam không tô, đã ghi xung đột trong dữ liệu.
· Ghi chú: Cục Lưu trữ chép 12 thừa tuyên năm 1466 theo tên CŨ (Bắc Giang, Nam
  Sách, Quốc Oai, An Bang, Thiên Trường…), kho dự án dùng tên SAU đợt đổi 1469
  (Kinh Bắc, Hải Dương, Sơn Tây, Yên Bang, Sơn Nam…). Cùng một tập đơn vị, hai
  bộ tên — nên ghi cả hai chứ đừng tưởng nguồn mâu thuẫn.
· ✅ **Lỗ bất biến #3 của lớp Pháp thuộc ĐÃ VÁ 2026-08-25**: `vn-phap-thuoc-1887-1945.geojson`
  nay có `ghi_chu` + 3 `sources` (Cục Lưu trữ ×2, Thanh Niên) — mốc gán Bắc Kỳ từ
  Ninh Bình trở ra · Trung Kỳ Thanh Hoá–Bình Thuận · Nam Kỳ Đồng Nai–Hà Tiên, kèm
  caveat Tây Nguyên/Hoàng triều Cương thổ (1950) cần nguồn riêng nếu muốn chi tiết.


**Phán quyết nguồn** (chi tiết: `docs/ranh-gioi-1887-1895-phan-quyet.md`):

| Mức | Thời kỳ |
|---|---|
| **ĐỦ** | 1490 · 1838 (đã georef) · Pháp–Thanh 1887/1895 (ưu tiên 1) · 1999/2009 (tin cậy nhất nhưng trùng lớp 34/63 tỉnh) |
| **ĐỦ MỘT PHẦN** — chỉ vẽ điểm, **không vẽ đường biên** | Bắc thuộc · Lý 1075–84 · Hồ 1405 · Mạc 1540 · Tụ Long 1725–28 |
| **KHÔNG ĐỦ** | Xích Quỷ · Văn Lang · Âu Lạc · Nam Việt (Triệu) · Trần |

- 🔴 **Lý 1075–76 đánh Ung–Khâm–Liêm rồi RÚT, không sáp nhập.** Chỉ được là marker sự kiện quân sự. Vẽ thành lãnh thổ là sai sử liệu.
- Ví dụ "vươn lên phía bắc" đúng nghĩa là **Tụ Long** (Vị Xuyên ↔ phủ Khai Hoá, Vân Nam), có văn bia mốc sông Đổ Chú 1728. Thiếu toạ độ nên chưa đặt điểm được.
- Nội dung đường biên phần Quảng Đông nằm ở **khoản 2°, trang 387** của De Clercq, tập XVII (công ước in ở trang 387–389 và chỉ đánh số hai khoản 1°, 2°; cụm «article 3» trên trang này chỉ Điều 3 Hoà ước ngày 9/6/1885). Kinh tuyến chạy qua **mũi đông đảo Trà Cổ**; **105°43′ Paris = 108°03′ Greenwich**. Bằng chứng: `docs/research/dot-2026-12-31/cong-uoc-1887.json`.
- ⚠️ Kinh tuyến 105°43′ ghi dạng "không render như ranh giới biển khi chưa có xác nhận của Uỷ ban Biên giới quốc gia" — **không ghi như khẳng định lịch sử**. Vịnh Bắc Bộ phân định bằng Hiệp định 2000.
- ⛔ Cấm dùng con số "750 km² / ¾ châu Tụ Long" — chỉ có ở mirror Wikipedia và blog.

✅ **ĐÃ GỠ 5 POLYGON CƯƠNG VỰC PHỎNG DỰNG 2026-08-26** (commit `b0d111b`) — Văn Lang, Âu Lạc, Vạn Xuân, Đại Việt 1490, Đại Nam 1838. Thay chỗ là lớp **«Đơn vị hành chính qua các thời kỳ»** (`geo/don-vi-hanh-chinh-xua.json`, 54 đơn vị / 9 thời kỳ): ĐIỂM tại lỵ sở, bấm ra hồ sơ, đổi theo thanh thời gian. Cổng riêng `validate_don_vi_xua.mjs`.
- 🔴 **Mục «Polygon 602–1887» bên dưới coi như ĐÓNG THEO HƯỚNG KHÁC.** Không đi tìm atlas để vẽ vùng nữa: sử liệu ghi TÊN đơn vị và LỴ SỞ chứ không ghi đường biên, nên vẽ vùng là bịa độ chính xác. Muốn mở lại thì phải có atlas thật, không phải suy từ mô tả chữ.
- ⚠️ **CHƯA TRA ĐƯỢC, đừng bịa**: tên đủ **12 châu** của An Nam đô hộ phủ (612) · tên **10 đạo** của Đại Cồ Việt (968) — chính sử chép SỐ LƯỢNG mà không chép đủ danh sách. **Nam Việt** (nhà Triệu) chưa có đơn vị nào; đây là thời kỳ có tranh luận sử học về việc có tính là triều đại Việt Nam hay không, làm thì phải trình bày chỗ vênh chứ đừng chọn một bên. **M**
- ⚠️ **Hai bẫy đã vấp khi dựng lớp này, cả hai KHÔNG có lỗi console**: (1) `addSource` gọi từ `setPeriod` chạy TRƯỚC `map.on("load")` → MapLibre ném lỗi mà promise nuốt mất; (2) bản vá bằng `isStyleLoaded()` + `once("load")` có ĐUA TRANH — style xong đúng giữa hai lệnh thì promise treo vĩnh viễn. Lớp nào dựng lười cũng phải móc vào chính khối `load`, đừng đua.

✅ **Bản đồ cổ nay HIỆN TRÊN BẢN ĐỒ, không chỉ trong thư viện** (2026-09-19, commit `6bac754` + `7a40d8e`) — mỗi dòng trong khối «N tấm bản đồ từng ghi tên nơi này» mang bản quét của chính tấm đó. **10 địa điểm có ảnh; riêng Quần đảo Hoàng Sa có 7 tấm** (1613 Hondius · 1645 Blaeu · 1686 Đỗ Bá · 1737 d'Anville · 1827 Vandermaelen · 1838 Đại Nam nhất thống toàn đồ · 1838 Taberd).

✅ **Lớp phủ «Bản đồ cổ» mở 2026-08-25** (commit `4884ca3`) — 19 tấm · 34 điểm neo · 15 địa điểm. Đây KHÔNG phải ranh giới: nó khớp **địa danh ghi trên mặt giấy bản đồ cổ** với vị trí thật ngày nay, tức là thứ làm được mà không phải vẽ đoán một đường biên nào. Bản gốc `media/ban-do-co.json`, lớp phủ sinh ra bằng `scripts/build_ban_do_co_overlay.mjs`, cổng chống lệch trong `validate_media.mjs`.
- ⚠️ **KHÔNG CÓ BẢN ĐỒ NÀO TRƯỚC THẾ KỶ XV.** Nghề vẽ bản đồ nhà nước bắt đầu từ Hồng Đức bản đồ 1490. Ai hỏi «bản đồ 4000 năm» thì câu trả lời trung thực là: 4000 năm lịch sử nhưng chỉ ~530 năm bản đồ. Đừng lấp chỗ trống.
- ⚠️ **Đừng sửa tay `overlays/ban-do-co.json`** — sửa bản gốc rồi chạy `npm run build:index`. Cổng sẽ bắt nếu quên.

✅ **2026-12-24 — THƯ MỤC BẢN ĐỒ BnF: 409 bản ghi, 239 có bản số hoá.** Tab «Thư mục bản đồ ở Thư viện Quốc gia Pháp» trong Thư viện (`src/thu-muc-ban-do.ts`), dữ liệu `media/thu-muc-ban-do-bnf.json`, sinh bằng `scripts/build_thu_muc_ban_do_bnf.mjs` từ API chính thức `catalogue.bnf.fr/api/SRU` (siêu dữ liệu theo Licence Ouverte). Đây là danh mục tra cứu: mỗi dòng dẫn tới bản ghi và bản số hoá ở thư viện, trang không hiển thị ảnh bản đồ nào. Cổng `validate_thu_muc_ban_do.mjs` chặn tên gọi biển đảo bị cấm, đề mục chủ đề của BnF, năm sau 1945, đường dẫn ngoài `bnf.fr`.
- ⚠️ **Đề mục chủ đề của BnF không được ghi ra file công khai** — bộ đề mục đó xếp Biển Đông và hai quần đảo dưới tên gọi trái bất biến #1. Script chỉ dùng đề mục để lọc.
- [ ] **337 bản ghi HOÃN, chờ soát tay** — `docs/research/bnf-ban-do-viet-nam-cho-soat.json`, kèm lý do từng bản ghi: hải đồ / biển đảo 117 · sau 1945 130 · không năm 49 · ngoài phạm vi 68 · phạm vi rộng 26 · chia cắt 13 · biên giới 11 · bản ghi không do BnF lập 6 (một bản ghi có thể dính nhiều lý do). 117 hải đồ là vỉa tư liệu chủ quyền lớn nhất chưa đọc: mỗi tấm phải mở mặt giấy rồi mới nạp vào `ban-do-co`. **L**
- [ ] **5 ảnh `ban-do-co` đang nhúng thẳng từ `gallica.bnf.fr/iiif/`** (Blaeu 1645 · d'Anville 1737 · Banc du Pracel 1737 · Rosily 1799 · Đại Thanh 1818). Gallica nay sau Cloudflare; ảnh nhúng `<img>` không tự qua được trang kiểm tra. Đo 2026-12-24 trên trang công khai bằng Chrome thật: 5/5 ảnh hiện ở bề rộng 1.200 px (ảnh Blaeu tải quá 10 giây ở lượt đầu, 86 ms ở lượt hai). Một lượt đo trên một máy; Cloudflare có thể chặn theo mạng hoặc theo thời điểm. Lối chắc: chủ dự án tải 5 ảnh bằng trình duyệt, lưu vào `public/` kèm dòng ghi công Gallica (điều khoản cho dùng phi thương mại). **S**
- [ ] **Bộ địa hình Đông Dương của IGN (CartoMundi + Nakala)** — 21 bộ liên quan Việt Nam, khoảng 5.367 bản ghi tờ (số của maparchive). Điều khoản CartoMundi cấm chép danh mục. Hai lối: (a) thư xin phép — bản nháp ở `docs/references/thu-xin-phep-cartomundi-ign.md`, chủ dự án gửi; (b) sau 2027-01-04 Nakala mở lại thì kiểm giấy phép từng mục qua `api.nakala.fr`, nếu đúng CC BY 4.0 thì dựng chỉ mục tờ từ siêu dữ liệu Nakala. **M**

🔎 **ĐẦU MỐI GALLICA CHƯA KHAI THÁC HẾT — đã tra được ark, đừng tìm lại từ đầu** (quét SRU 2026-09-19).
⚠️ **2026-12-24: cách quét dưới đây KHÔNG còn chạy** — Gallica nay sau Cloudflare, `curl` trả 403. Tra siêu dữ liệu qua `catalogue.bnf.fr/api/SRU`; xem ảnh thì mở tay bằng trình duyệt.
Cách quét: `curl` + User-Agent trình duyệt tới
`https://gallica.bnf.fr/SRU?operation=searchRetrieve&version=1.2&maximumRecords=20&query=<truy vấn>`
với truy vấn dạng `(gallica all "paracels") and (dc.type all "carte")`. Truy vấn `paracels` cho **11 kết quả, đúng chủ đề cả 11**.

| Ark | Tấm | Trạng thái |
|---|---|---|
| `btv1b53119398b` | Hải đồ Pháp 1737 «Banc du Pracel» | ✅ **ĐÃ NẠP** — xem mục mới trong `media/ban-do-co.json` |
| `btv1b550095891` | 大清萬年一統地理全圖 (1806–09), thác bản 132×235 cm, 1 view, `GE A-1096 (RES)` | 🔶 **đã xem, chưa nạp** — đã cắt vùng đông-nam: thấy rõ đất liền nhà Thanh kết thúc rồi chuyển sang biển vẽ vân sóng có đảo nhỏ, nhưng **chữ quá nhỏ để đọc nhãn đảo ở mức 3000px**. Muốn nạp thì phải kéo ảnh lớn hơn rồi đọc nhãn — **đừng khẳng định «dừng ở Hải Nam» khi chưa đọc được chữ**. |
| `btv1b7200281h` | 大清萬年一統天下全圖 / Chu Tích Linh (1818), 3 tờ chụp thành **21 view**, `GE C-5353` | 🔶 **đã dò một phần** — f16 là khung nhan đề; **f1 = vùng châu Âu/Tây Á** (荷蘭國, 英咭唎國界); **f18 = vùng biển Nhật Bản–Triều Tiên** (對馬郡北至高麗 · 五島 · 長崎 · 肥前 · 薩馬峒). Mảnh Biển Đông **chưa tìm ra**, còn f17 · f19 · f20 · f21 chưa mở. |
| `btv1b53158017b` | «Tabula geographica imperii Anamitici», bản in lại 1863 | ⛔ **KHÔNG phải mục mới** — mặt giấy ghi «AN NAM ĐẠI QUỐC HỌA ĐỒ … 1838», tức bản in lại của tấm Taberd **đã có trong kho**. Dùng được làm ảnh thay thế nguồn BnF nếu muốn. |
| `btv1b53158013j` | Hải đồ bờ biển Đàng Trong – Chân Lạp, **J. M. Dayot, «mandarin à la cour de Cochinchine», 1807** | 🔶 chưa xét — người Pháp làm quan triều Nguyễn, đáng xem |
| `btv1b532333019` · `btv1b53233302r` · `btv1b53233293j` · `btv1b532276828` | 4 hải đồ khác trong nhóm kết quả «paracels» (1742 · 1791 · 1798 · 1799) | 🔶 chưa xét |
| `btv1b84590393` · `btv1b8446698t` | «Royaume d'Annam … désigné par les Pères de la Compagnie de Jésus» (TK 17) | 🔶 chưa xét — có thể trùng mục de Rhodes 1650 đã có |

🔎 **ĐẦU MỐI NGOÀI GALLICA — đã xét, CHƯA nạp, kèm lý do** (2026-09-19).

| Ứng viên | Trạng thái |
|---|---|
| **Selden Map of China** (~1608–1624), Bodleian Library | 🔶 **đã mở ảnh Commons `File:SeldenMap1624.jpg` (PD, `Credit` trỏ về chính `seldenmap.bodleian.ox.ac.uk`) và ĐÃ XEM — KHÔNG NẠP**: ảnh chỉ 1600×2260 cho một tấm dài ~1,6 m thật, nhãn địa danh **không đọc nổi**. Nạp một mục chủ quyền mà không đọc được bằng chứng trên mặt giấy là đúng thứ dự án cấm. Muốn nạp thì lấy bản phóng to ở trang Bodleian trước. |
| **Mao Khôn đồ** 武備志 / 鄭和航海圖 (~1621–1628) | 🔶 Commons có cả loạt `File:MAO KUN MAP-*.jpg` + các mảnh đã cắt theo vùng (Malacca, Singapore, Sumatra…). Chưa xét mảnh nào phủ bờ Việt Nam. |
| 大清萬年一統天下全圖 bản **1814**, Brown University | ⛔ **Không cần** — BnF đã có bản **1818** và đã nạp (`btv1b7200281h`). Dùng bản BnF thì không phải mở thêm host trong CSP. |
| 皇朝一統輿地全圖 (1832), LOC / Sinica Digital Atlas | 🔶 chưa xét. Sinica có mục 授權與使用規範 chưa đọc; LOC chặn 403. |

⛔ **HAI KHO ĐÓNG VỚI CÔNG CỤ, đừng cử agent vào lại nếu không đổi cách truy cập**: **Library of Congress** trả **403 Forbidden** mọi lượt (kể cả `?fo=json`, kể cả qua web.archive.org) · **Harvard-Yenching** (`curiosity.lib.harvard.edu`) trả **429 Too Many Requests** cả 4 lượt. Đây là triệu chứng CÔNG CỤ — **không** phải bằng chứng kho rỗng.

⚠️ **«Public domain» trên Commons KHÔNG bảo chứng xuất xứ ảnh.** Thẻ đó chỉ nói tác phẩm gốc hết hạn bảo hộ. Phải đọc riêng trường `Credit`: đợt này bắt được nhiều ca ảnh thực chất dẫn về **blog cá nhân** (`blog.daum.net`, `duonghanoi.wordpress.com`) chứ không phải kho gốc. Ngược lại, chính trường `Credit` là thứ cứu hai tấm đã nạp — nó trỏ về `biengioilanhtho.gov.vn` và `seldenmap.bodleian.ox.ac.uk`.

**Việc**
- [ ] Bản đồ cổ: còn 2 tấm đáng bổ sung nhưng THIẾU siêu dữ liệu — bản đồ quân sự mặt trận Đà Nẵng chống Pháp (122×72 cm, luỹ cát + 108 làng xã, lưu tại Lưu trữ Quốc gia Pháp; **nguồn Nhân Dân không nêu năm vẽ lẫn người vẽ** nên chưa nạp) và Đồng Khánh địa dư chí (tra chưa ra nguồn nhà nước mô tả đủ). **S**
- [ ] Polygon 602–1887 — bị chặn bởi nguồn. Tra 2026-12-31 (`docs/research/dot-2026-12-31/ban-do-602-1887.json`): bản đồ trong sách giáo khoa chỉ vẽ biên giới hiện nay, không có bản công khai hợp pháp của sách Đào Duy Anh. Lối còn lại là mua sách in. **L**
- [x] 15 bộ Văn Lang: 2026-12-31 trình bày bằng lời ở mốc `trieu-dai-muoi-lam-bo-van-lang`, đủ ba bộ sử và lời chua của Cương mục. Không vẽ vùng vì không nguồn nào cho đường ranh giới.
- [x] Chuyển hình ranh giới dần dần giữa các thời kỳ. Chủ dự án duyệt 2026-12-31 với điều kiện ghi rõ trên màn hình rằng khung trung gian là hình minh hoạ; `src/bien-hinh.ts`, cổng `npm run verify:bienhinh`.
- [x] Bản quét De Clercq tập XVII đã đọc 2026-12-31 (`docs/research/dot-2026-12-31/cong-uoc-1887.json`).

---

## 5. Kỹ thuật

### 🔴 2026-12-24 — văn quy trình biên tập hiện ra cho người đọc qua trường `ghi_chu`

Luật đã chốt: ghi chú nội bộ nằm ở `ghi_chu_bien_tap` (không render), `ghi_chu` là thứ người đọc thấy. Đợt 2026-12-24 đã dọn và đặt cổng cho `media/ban-do-co.json` (`validate_media.mjs`, luật `VAN_NOI_BO`). Quét các tập còn lại mà renderer in `ghi_chu` cấp mục (35 lớp phủ · `don-vi-hanh-chinh-xua` · `moc-lich-su` · `nien-hieu`) còn **18 mục / 3 tệp**:

- [x] `overlays/di-tich-qgdb.json` **7 mục** — popup in «Toạ độ lấy từ Wikipedia…», «không tìm được điểm POI trên OSM/Wikipedia». Vừa là văn quy trình, vừa cho thấy toạ độ lấy từ nguồn bị bác: tra lại toạ độ từ cổng nhà nước hoặc chuyển sang neo tâm xã (§7.17), rồi dời câu xuất xứ sang `ghi_chu_bien_tap`. **S** **Xong 2026-12-28**: 0 `ghi_chu` còn văn quy trình.
- [x] `geo/don-vi-hanh-chinh-xua.json` **4 mục** (`quan-giao-chi`, `an-nam-do-ho-phu`, `tt-son-tay`, `tinh-1831-tuyen-quang`) — đoạn «⚠️ Ánh xạ 2026-08-25 — TRA THÊM VẪN KHÔNG ĐƯỢC…», «mọi lần truy vết đều dẫn về Wikipedia (cấm)». Tách câu cho người đọc khỏi nhật ký tra cứu. Riêng `an-nam-do-ho-phu`: câu đầu nói «tên đủ 12 châu chưa tra được», đoạn sau lại liệt kê đủ 12 tên — phải quyết câu nào còn đúng trước khi tách. **S** **Xong 2026-12-28**.
- [x] `timeline/nien-hieu.json` **7 mục** — tiền tố «Sửa 2026-07-27:», «Dị bản 2026-07-27:». Câu «Sửa…» là nhật ký, dời đi; câu «Dị bản…» là nêu chỗ vênh giữa hai nguồn, giữ lại và bỏ ngày. **S** **Xong 2026-12-28**.
- [x] Dọn xong thì mở rộng luật `VAN_NOI_BO` thành cổng riêng cho mọi `ghi_chu` có render. Mẫu đã dùng để đo: `tra thêm|chưa kết nối|nguồn cấm|wikipedia|WebFetch|curl|HTTP \d{3}|đừng sửa|agent|ánh xạ 20\d\d|20\d\d-\d\d-\d\d\s*[—:-]|🔎|không mở được|bị chặn`. **S** **Xong 2026-12-28**: `scripts/validate_ghi_chu.mjs` đọc 248 trường trong 39 tệp; chạy trên bản `nien-hieu.json` trước `0e8be40` thì đỏ với 6 lỗi.

### ⚠️ 2026-12-24 — smoke S1 đỏ vì 4 cảnh báo trình điều khiển GL, có từ trước

`npm run smoke` cho 8 đạt · 1 hỏng. S1 đếm 4 dòng `[warning] GL Driver Message … GPU stall due to ReadPixels`; HTTP ≥ 400: 0, không lỗi trang. Chạy lại trên bản checkout sạch của commit đầu nhánh (không có thay đổi của đợt 2026-12-24) cho đúng 4 dòng đó, nên lỗi không do đợt này. Lượt smoke gần nhất được ghi là 9/0 (2026-09-23). **Chỉ đỏ trên máy làm việc:** bước smoke trong lượt `deploy.yml` 51520706228 (ubuntu-latest, cùng cờ swiftshader) xanh ngày 2026-12-24. Bọc `WebGLRenderingContext.prototype.readPixels` trước khi trang tải rồi chờ 16 giây: 0 lời gọi từ mã trang (lượt đo đó không ghi console, nên chưa đối chiếu được với 4 cảnh báo).
- [x] Tìm nơi gọi `readPixels` trên context WebGL lúc tải trang (`src/` không có lời gọi trực tiếp) rồi quyết: sửa nơi gọi, hay cho S1 bỏ qua thông điệp hiệu năng của trình điều khiển. Nới bộ lọc của S1 là nới một cổng — chủ dự án duyệt. **S** **Xong 2026-12-24**: chủ dự án duyệt cho S1 bỏ qua đúng chuỗi cảnh báo đó.

### Bảy bản vá cứu từ phiên 2026-07-26 — phán quyết đã đối chiếu mã hiện tại

| Bản vá | Việc | Phán quyết |
|---|---|---|
| **1a** era nạp lười | `map.on("load")` `addSource` cả 3 era vô điều kiện | ✅ **ĐÃ ÁP** — cùng bản vá `landmarks3d.ts` và cổng gác `verify_chu_quyen.mjs` |
| 1b Nam tiến nạp lười | | ✅ **ĐÃ ÁP** — `ensureNamTienGeo()` đã có |
| 2 `forceContextLoss` | | ✅ **ĐÃ ÁP** — `figures3d.ts`, `models3d.ts` |
| **3** fontstack union type | 5 literal `"text-font"` rải rác `main.ts` | ✅ **ĐÃ ÁP** 2026-08-05 — `src/map-fonts.ts` |
| **4** `fetchJson` bỏ `as T` | Gốc của 7+ sink XSS | ✅ **ĐÃ ÁP** 2026-08-05 — `types/parse.ts` + `util/fetch.ts`, gộp luôn `fetchJsonSafe` của `search.ts` |
| **5** tách `overlays-config.ts` | Khối nay ~750 dòng, lớn hơn lúc viết bản vá | ✅ **ĐÃ ÁP** 2026-08-05 — `src/overlays-config.ts` 629 dòng, `main.ts` 3.363 → 2.943 |
| 6a panel registry | | ✅ **ĐÃ ÁP** cho battle/olympia/story/namtien |
| **6b** `esc()` dedup | 4 file còn giữ bản `esc` cục bộ | ✅ **ĐÃ ÁP** 2026-08-05 — 9 bản sao (kể cả `escHtml` khác tên của `search.ts`) về 1 |
| **7** `npm run smoke` | | ✅ **ĐÃ ÁP** 2026-08-05 — `smoke` + `verify:chuquyen` đã là bước chặn trong `deploy.yml` |

🔴 **Bẫy kiểu đã bắt được nhờ DIFF-4** (đo trên dữ liệu thật, không phải suy đoán): `nam` khai `string | number` nhưng thật ra 513 số + 35 chuỗi; `xep_hang` khai `number` nhưng 82/104 giá trị là **chuỗi**, có mục là cả một câu văn dài. Lời khai kiểu trong `main.ts` sai với chính dữ liệu của dự án — đó là lý do `esc()` bị bỏ qua ở những trường "vốn là số". Nay mọi trường hiển thị đều ép về `string` ở hàm parse.

✅ **Bẫy `landmarks3d.ts:281` đã vá cùng commit** — đổi từ ghim `era-phapthuoc-fill` sang dò lớp era đang có theo thứ tự vẽ thật. Cùng lúc phát hiện **nửa thứ hai của cùng cái bẫy**: `ensureEra` phải truyền `beforeId = "chu-quyen-labels"`, nếu không lớp era sinh ra sau sẽ chèn lên trên và **phủ mất nhãn Hoàng Sa / Trường Sa** — không lỗi console, không cổng dữ liệu nào bắt được.

### Cổng gác mới — `npm run verify:chuquyen`

Chrome headless riêng (swiftshader, WebGL thật), không phụ thuộc cửa sổ nào. Quét cả 13 thời kỳ, kiểm 3 điều: nhãn chủ quyền render được · mọi lớp era nằm dưới `chu-quyen-labels` · era nạp lười 1/3 nguồn. **13/13 xanh**, và đã tự chứng minh biết đỏ bằng ca dương tính (bỏ `beforeId` → V2 đỏ đúng chỗ).

✅ **Đã gắn vào CI 2026-08-05** — `deploy.yml` chạy `verify:chuquyen` rồi `smoke` sau bước build, đều là bước CHẶN. Tra bảng runner-images cùng ngày: `ubuntu-24.04` (= `ubuntu-latest`) có sẵn Google Chrome 150 ở `/usr/bin/google-chrome`; hai script đã nới danh sách dò đường dẫn và tự thêm `--no-sandbox` khi thấy biến `CI`.

⚠️ Vẫn **cố ý không** gắn vào `npm run validate`: cổng đó phải chạy được ở máy không có Chrome và trong vài giây, còn hai cổng này mất ~1–2 phút mỗi lượt.

⚠️ Bản đầu của cổng này **đỏ giả 10/13** vì đòi đủ 5 đảo ở mọi thời kỳ. Ba đảo Thổ Chu / Bạch Long Vĩ / Phú Quý sống trong file ranh giới tỉnh, mà thời kỳ cổ không có lớp ranh giới nào — chúng chưa bao giờ được **vẽ** ở đó. Lý do đã ghi trong đầu file script để không ai sửa ngược.

- [x] ~~`S2b-1` bị chấm như một cổng gác nên luôn đỏ~~ — 2026-08-03: đổi sang `ok = null` (BỎ QUA). Vẫn in ra con số context bị thu hồi, không cộng vào tổng hỏng.
- [x] ~~**`scripts/smoke.mjs` đỏ 4/9**~~ — 2026-08-03: **9 đạt · 0 hỏng · 1 bỏ qua / 10 kịch bản**. Ba kịch bản còn lại xanh nhờ DIFF-1a + sổ đăng ký panel đã áp trước đó; `S2b-1` là ca bỏ qua có chủ ý. Giờ đã đủ điều kiện cân nhắc gắn `smoke` + `verify:chuquyen` vào cổng CI.
- [x] ~~Toạ độ: 34% CSDL nằm trong cụm dưới 500 m.~~ Cú bấm vào điểm chồng nhau mở danh sách mọi mục tại điểm đó (`mucTaiDiem` trong `src/main.ts`). Không dời điểm để tránh hiển thị vị trí mà nguồn không ghi.
- [x] ~~**CSP vô hiệu trên GitHub Pages.**~~ **XONG 2026-08-11** (`4bddab7`) — meta-CSP cùng policy `_headers` trừ `frame-ancestors` (meta không hỗ trợ). Nghiệm thu Chrome: bản đồ/tile/worker/21 iframe chạy, console 0 vi phạm. Câu hỏi Q6 coi như đã xử theo phương án meta; muốn cả frame-ancestors thì vẫn cần Cloudflare.
- [x] ~~Email cá nhân hardcode trong User-Agent 2 script.~~ **XONG 2026-08-11** (commit `cb54c0d`) — thay bằng URL repo công khai, thoả chính sách UA của Wikimedia/Nominatim. Grep toàn `scripts/ src/ public/` = 0 khớp còn lại.
- [x] ~~Nâng Vite 5.4.21 → 6.4.3.~~ **XONG 2026-08-11** (`10b0297`) — build xanh · smoke 9/0 · verify:chuquyen 13/13 · audit prod 0 lỗ hổng.
- [x] ~~`unesco.json` thiếu `nguon[]` riêng, chưa STRICT_SOURCE.~~ Kiểm 2026-08-11: 13/13 mục ĐÃ có `nguon` riêng từ trước (số PLAN lỗi thời) — chỉ còn thiếu cổng; đã thêm vào STRICT_SOURCE (`74bcc35`) + id (`85f474c`).
- [x] ~~Gộp **91 ảnh nhân vật** đã soạn (phủ ảnh 142 → 226/1.040). Chưa có script gộp.~~ **Mục này đã lỗi thời — kiểm lại 2026-08-05**: file cứu về có **195** bản ghi (không phải 91), và cả 195 **đã nằm trong dữ liệu**, URL khớp bản đã soạn từng ký tự. Độ phủ thật hiện là **558/2.347 mục lớp phủ (23,8%)**, không phải 226/1.040. 0 mục thiếu `anh_nguon`, 0 thiếu `anh_giay_phep`, 0 ảnh nằm ngoài `upload.wikimedia.org` (CSP chỉ cho host này).
- [x] ~~**Chưa kiểm được 558 URL ảnh.**~~ **XONG 2026-08-11** — quét tuần tự 1,1 s/URL đúng chính sách: **548/551 sống · 0 dính 429 · 3 hỏng ĐÃ VÁ** (2 URL `/thumb/` thiếu hậu tố kích cỡ → về ảnh gốc; 1 URL thiếu cặp thư mục hash `/5/57/` → tra Commons API ra URL đúng). Thumb 320px của 3 file này trả 400 — đặc thù file scan, dùng ảnh gốc + `loading=lazy`.

---

## 6. Vỉa đã đóng — có bằng chứng, ĐỪNG cử agent vào lại

- **Ảnh từ cổng thông tin nhà nước và báo chí Việt Nam**: rào cản **hệ thống**, không phải tìm chưa kỹ. Khác Commons (mỗi file một giấy phép), web chính quyền và báo chí VN gần như đồng loạt tuyên bố "All Rights Reserved" toàn trang. Đã kiểm: cổng Lạng Sơn ghi rõ bản quyền toàn trang · VietnamPlus/TTXVN cấm sao chép dưới mọi hình thức nếu không có chấp thuận bằng văn bản · báo Lâm Đồng 404. Muốn dùng phải **xin phép trực tiếp từng Sở / toà soạn** — việc khác hẳn.
- **82 bia tiến sĩ Văn Miếu trên Commons**: category "Steles in Vietnam" chủ yếu là bia Chăm Mỹ Sơn và bia chùa lẻ, **không** phải bia theo khoa thi. Cần catalogue đã xuất bản.
- **Bảo tàng Lịch sử quốc gia / Mỹ thuật Việt Nam trên Commons**: 0 khớp, chưa số hoá hiện vật gắn tên nhân vật.
- **Tra ảnh theo trường `dia_diem`**: sai ~75%. Địa điểm ngắn khớp rời rạc từng từ — "Phủ Trịnh" ăn nhầm sang phường "Phú Trinh" Phan Thiết. Chỉ dùng khi tên đủ dài và riêng.
- **`di-tich-quoc-gia.json` làm nguồn folklore**: thử 17 đền/hang, 17/17 đã có sẵn.
- ⚠️ Cổng Sở VHTTDL Phú Thọ trả **lỗi chứng chỉ SSL, domain trỏ sang site lạ**. Không cố vượt qua.
- 🔴 **`baohoabinh.com.vn` ĐÃ ĐỔI CHỦ.** Mọi URL — kể cả trang chủ — trả **HTTP 200 với đúng 44.810 byte** của **«HỘI NHÀ BÁO TỈNH BẮC NINH»**, một ấn phẩm khác hẳn. Kho bài Báo Hoà Bình không còn ở đó. Đây tệ hơn 404: mã HTTP xanh nên mọi phép kiểm URL đều lọt. Đừng cử agent vào lại.
- 🔴 **Nhánh chính `qdnd.vn` / `www.qdnd.vn` chặn từ môi trường này** — 302 lặp vô hạn, cả curl lẫn WebFetch, cả `http` lẫn `https`, cả bản có và không có `www`. **`sknc.qdnd.vn` (Sự kiện & Nhân chứng) thì mở được** — dùng nhánh đó.
- **Anh hùng người dân tộc thiểu số qua công cụ tìm kiếm: đã chạm đáy** sau 5 vòng. Các con số tổng xác nhận CÓ người (163 anh hùng DTTS toàn quốc · 393 cá nhân Quân khu 4 · 9 cá nhân Gia Lai), nhưng danh sách TÊN kèm dân tộc chưa được số hoá công khai, trừ hai trang hiếm (Sở VHTTDL Điện Biên, Công an Quảng Ngãi) đã khai thác hết. Chăm và Ê Đê: hai vòng tìm theo họ đặc trưng, 0 kết quả. Muốn thêm phải có bộ sách *Anh hùng người dân tộc thiểu số* (NXB Chính trị quốc gia) hoặc kho lưu trữ ngoài Google-index.

---

## 7. Quyết định đã chốt — bất biến

1. **Không Wikipedia** làm nguồn nội dung, kể cả nguồn phụ. Commons chỉ làm kho **ảnh**.
2. Không bịa dữ liệu. Không nguồn thì không có mục.
3. **Không sinh ảnh chân dung người có thật.** Sinh ảnh chỉ cho bối cảnh, huyền sử, icon, phục dựng — luôn gắn nhãn "hình dung nghệ thuật". Đặc tả: `docs/image-generation-spec.xml`.
4. **Agent không ghi thẳng vào repo** ở các sóng dữ liệu — viết ra scratchpad, main hợp nhất sau dry-run đối chiếu chéo. Ngoại lệ có kiểm soát: agent thi công code được cấp vùng file riêng, không chồng lấn.
5. Mục dữ liệu mới mặc định `trang_thai: "draft"`, chờ cổng §9.
6. **Dò trùng phải so CỤM DANH TỪ RIÊNG**, không chỉ so tên mục. "Sự tích núi Tô Thị" = "Nàng Tô Thị".
7. Bỏ lớp chia theo **vùng miền**; chỉ chia theo **lĩnh vực**.
8. `xep_hang` bắt buộc: cấp + số QĐ + ngày, trích từ nguồn đã fetch. Không tra được thì ghi "chưa xác minh được" — **tuyệt đối không bịa số**.
9. Cụm `di-tich-qgdb` / `bao-vat-quoc-gia` / `unesco` giữ riêng, popup khác nhau — đây là ba **sổ đăng ký nhà nước**, gộp sẽ mất dữ liệu đăng ký chuẩn.
10. Schema **thư viện** dùng `sources` ở từng mục; schema **overlay** dùng `nguon`. Đừng nhầm. *(Đang thống nhất — xem mục 2.)*
11. Toạ độ: ưu tiên tượng đài / đền / khu lưu niệm. Chỉ biết cấp huyện/tỉnh → `do_tin_cay_toa_do` = trung/thấp.
12. Ảnh chỉ dùng Commons/PD/CC + nhúng. **Không rehost ảnh có bản quyền.**
13. Phim tài liệu: chỉ nhúng `youtube-nocookie` đã kiểm oEmbed = 200. Kênh nhà nước (`kenh_loai=state`) auto `reviewed`, còn lại chờ người duyệt.
14. Tên đường: **Phương án A** — bảng liên kết tĩnh + centroid qua Overpass. Không vẽ hình học đầy đủ ở v1.
15. Cương vực Việt cổ chỉ mang tính minh hoạ giáo dục, **không** dùng làm căn cứ yêu sách lãnh thổ hiện đại. Không đặt cạnh lớp chủ quyền Hoàng Sa–Trường Sa theo cách gây hiểu lầm hai loại "ranh giới" tương đương.
17. **Neo TÂM XÃ cho mục đủ nguồn mà thiếu toạ độ — chủ dự án duyệt 2026-09-23 (phương án A).** Ghi `phuong_phap_toa_do: "tam-xa"` + `ma_xa` (mã QĐ 19/2025) + `don_vi_neo`; toạ độ lấy ĐÚNG điểm trong `docs/research/tam-xa-2025.json` (sinh bởi `scripts/build_tam_xa.mjs` — hình học của NXB TN-MT&BĐ VN / sapnhap.bando.com.vn). Bản đồ vẽ đĩa mờ rộng, popup ghi «vị trí gần đúng». Cổng `validate_tam_xa` chặn: thiếu nguồn, toạ độ tự đặt, mã xã lạ, neo đặc khu quần đảo. Neo tâm HUYỆN vẫn cấm. Sai số trung vị: Sơn La 7,5 km · Lai Châu 8,8 · HN 2,8 · HCM 2,4.
16. **Static JSON/GeoJSON in-repo, không backend.** Đây là thứ giữ cho hosting miễn phí. Không thêm phụ thuộc server mà không nói rõ.

---

## 8. Bẫy kỹ thuật — đừng vấp lại

1. **PowerShell 5.1 `Set-Content -Encoding UTF8` LUÔN ghi BOM** → `JSON.parse` chết. Ghi JSON bằng Node.
2. **`node -e` với chữ tiếng Việt mất output** trong môi trường này. Viết file `.mjs` rồi chạy.
3. **Fontstack**: endpoint glyph `demotiles.maplibre.org` chỉ phục vụ `Open Sans Semibold` và `Noto Sans Regular`. Dùng stack khác → 404 → MapLibre gom mọi fontstack của **cùng một source** vào một `Promise.all`, một reject làm hỏng **toàn bộ lớp**, kể cả lớp line không cần font. Đây là nguyên nhân gốc khiến "lớp sông núi không hiển thị" lặp lại nhiều đợt.
4. **`renderer.dispose()` KHÔNG trả WebGL context về trình duyệt** — phải gọi thêm `forceContextLoss()`. Nhưng đừng gọi trong `landmarks3d.ts` (dùng chung canvas với MapLibre).
5. **Xoá/đổi tên file dữ liệu thì phải quét tham chiếu TOÀN REPO**, không chỉ `src/`.
6. `colorExprFor` dùng `["at", ["%",["id"],N], ["literal", pal]]` không bọc `["to-color", …]` → style-spec từ chối `setPaintProperty` **im lặng** → giữ màu mặc định.
7. **`validate_overlays.mjs` kiểm bbox KHÔNG bắt được sai tỉnh.** Bbox pass không có nghĩa toạ độ đúng.
8. `matchKey` khớp tên đường OSM cần phân biệt thanh điệu (Bình ≠ Bính, Thủy ≡ Thuỷ). Nới lỏng sai sẽ match nhầm người khác.
9. **HTTP 200 KHÔNG chứng minh nội dung còn đó.** Tên miền báo tỉnh bị đổi chủ sau sáp nhập 2025 vẫn trả 200 kèm hàng chục KB — của tờ báo KHÁC. Phép kiểm duy nhất đứng vững: **tên người có xuất hiện trên trang không**. Đừng bao giờ kết luận «nguồn còn sống» chỉ từ mã HTTP.
10. **Bản chuyển đổi tệp `.doc` làm SAI TÊN NGƯỜI.** Danh sách Mẹ VNAH Quảng Bình: công cụ đọc `.doc` trả «Nguyễn Thị Tái / Trần Thị Tiểu / Lê Thị Bản», văn bản gốc là «Nguyễn Thị **Tôi** / Trần Thị **Tiệu** / Lê Thị **Bòn**»; tên xã «Vân Ninh / Vũ Ninh» thật ra là «**Vạn Ninh / Võ Ninh**». Sai tên người là lỗi nặng nhất trong lớp dữ liệu về người. **Cách đúng**: tải tệp về rồi giải mã **UTF-16LE** thẳng từ bản nhị phân (`.doc` cũ là Composite Document File). Chính tệp gốc cũng có hàng hỏng mã — bỏ hàng đó, đừng đoán.
11. **Cổng dò tên người trên trang nguồn có bốn cách sai, đã trả giá đủ cả bốn**: (a) không giải mã **thực thể HTML có tên** (`&acirc;` `&ecirc;` `&ograve;` — cổng `.gov.vn` dùng đầy) thì chữ Việt thành vô nghĩa; (b) soi **tên hiển thị kèm danh xưng** («Mẹ Việt Nam Anh hùng X») mà nguồn không bao giờ viết liền như vậy; (c) `includes()` khớp **chuỗi con** — «nguyen thi be» nằm lọt trong «nguyen thi ben», hai người khác nhau; (d) phép phụ hỏi «họ có trên trang?» VÀ «tên cuối có trên trang?» rồi và lại — trang danh sách nhiều người thì cả hai đều có ở **hai chỗ khác nhau**. Cổng quá lỏng cho lọt đồ sai; **cổng quá nghiêm tố oan người soạn** — cả hai đều tai hại.
12b. **Ảnh Wikimedia Commons chỉ có bản thu nhỏ ở MỘT SỐ MỐC BỀ RỘNG** (đo 2026-09-19 trên 7 tấm bản đồ cổ): **960 và 1280 nạp được 7/7**, còn 320 · 480 · 640 · 800 · 1024 **hỏng 7/7**. Mốc ngoài danh sách trả lỗi chứ Wikimedia không tự dựng. Suy một con số «nghe hợp lý» là ra ô ảnh vỡ, không lỗi console. Ghi chú cũ của mục Blaeu nói «URL thumbnail Commons trả HTTP 400» chính là ca này, nay đã có lời giải.
    ⚠️ **Đừng đo bằng `curl`**: tầng chống bot của Wikimedia trả 400/429 cho MỌI mốc, kể cả mốc đúng. Phép đo duy nhất tin được là `new Image()` trong trình duyệt thật.

12c. **`gallica.bnf.fr` trả 403 với WebFetch nhưng mở bình thường bằng `curl` kèm User-Agent trình duyệt.** Đã có hai agent kết luận «Gallica không mở được» — đó là triệu chứng CÔNG CỤ. Gallica còn cho **hotlink** (gọi kèm Referer từ tên miền khác vẫn trả 200) và IIIF cho khai bề rộng tuỳ ý (`/full/1200,/0/native.jpg` = 300 KB thay vì 5–10 MB bản full). Điều khoản: tái sử dụng **phi thương mại tự do**, **bắt buộc** giữ chuỗi ghi công `Source gallica.bnf.fr / Bibliothèque nationale de France` — cổng `validate_media.mjs` nay ép chuỗi này.

12d. **Grid có cột `auto` thì co theo `max-content` — một tấm ảnh nội tại 960px sẽ kéo phình cả hàng.** Đo thật 2026-09-19: popup rộng 360px, `<ul>` 314px, nhưng `<li>` phình **892px**, ảnh tràn ra ngoài và bị cắt. Không lỗi console, `tsc` vẫn xanh. Vá bằng `grid-template-columns: minmax(0, 1fr)`. Áp cho mọi grid sắp nhận nội dung có kích thước nội tại.

12. **Bóc dấu tiếng Việt là con dao hai lưỡi.** Nó giúp khớp khi nguồn viết thiếu dấu, nhưng tiếng Việt phân biệt nghĩa BẰNG DẤU: «Tâm» và «Tám», «Tiệu» và «Tiểu» chập làm một sau khi bóc. Cổng dò trùng vì thế phải **báo cho người xét**, tuyệt đối không tự xoá.

13. **Bản đồ sáp nhập tỉnh 2025 → tên miền báo còn sống.** Sau sáp nhập, báo tỉnh bị gộp thường **mất kho bài cũ** hoặc **đổi chủ tên miền** (bẫy 9). Bảng dưới là kết quả dò thật trong phiên 2026-08-26 — dùng luôn, đừng dò lại:

    | Tỉnh cũ | Nay thuộc | Tên miền còn dùng được |
    |---|---|---|
    | Bến Tre · Trà Vinh · Vĩnh Long | **Vĩnh Long** | `baovinhlong.com.vn` · Bến Tre thêm `dongkhoi.baovinhlong.vn` |
    | Kon Tum · Quảng Ngãi | **Quảng Ngãi** | `baoquangngai.vn` |
    | Kiên Giang · An Giang | **An Giang** | `baoangiang.com.vn` · `congan.angiang.gov.vn` |
    | Bà Rịa – Vũng Tàu · Bình Dương · TP.HCM | **TP. Hồ Chí Minh** | `sggp.org.vn` |
    | Phú Yên · Đắk Lắk | **Đắk Lắk** | `phuyen.baodaklak.vn` |
    | Quảng Nam · Đà Nẵng | **Đà Nẵng** | `baodanang.vn` |
    | Bình Định · Gia Lai | **Gia Lai** | `baogialai.com.vn` |
    | Bình Thuận · Lâm Đồng | **Lâm Đồng** | `baolamdong.vn` (tìm kèm «Bình Thuận (cũ)») |
    | Hoà Bình · Phú Thọ | **Phú Thọ** | ⚠️ `baohoabinh.com.vn` ĐÃ ĐỔI CHỦ — xem mục 6 |
    | Long An · Tây Ninh | **Tây Ninh** | `baotayninh.vn` · `congan.tayninh.gov.vn` (đăng chéo cả bài Long An) |
    | Bạc Liêu · Cà Mau | **Cà Mau** | `baocamau.vn` · ⚠️ `congan.camau.gov.vn` phục vụ nội dung **Bạc Liêu** |

    ⚠️ **Hệ quả cho toạ độ, không chỉ cho nguồn**: sau sáp nhập, **tên xã trùng nhau giữa hai nửa tỉnh**. «Tân Thạnh», «Hoà Hưng», «Vĩnh Hoà» ở tỉnh An Giang mới có thể thuộc An Giang cũ hoặc Kiên Giang cũ. Không xác định được thì **đặt toạ độ ở cấp tỉnh và ghi rõ**, đừng đoán xã — đoán sai là đặt người lên bản đồ ở chỗ họ chưa từng sống.
9. **Overpass API**: `area["name"=...]` dễ 504, phải geocode trước. Dùng bbox + mirror `overpass.kumi.systems` ổn hơn. Một con đường thật = **nhiều** `way` segment, phải gộp theo tên + khu vực.
10. 🔴 **Ba lần cổng kiểm tra tự nói sai trong một đợt.** (a) Đo byte GeoJSON lúc khởi động bỏ sót vì MapLibre nạp trong **web worker**, miền `Network` của CDP gắn vào page target không thấy. (b) Lọc chuỗi `/font/` lỗi thời sau khi tự host đổi path thành `/fonts/` — cổng mất tác dụng đúng lúc cần nhất. (c) Cờ `__tuNguyen` phân biệt nhả context sai vì three.js gọi `loseContext()` ngầm qua extension. **Một cổng xanh mà chưa tự chứng minh bằng một ca dương tính biết trước thì không đáng tin hơn việc không có cổng.**
11. **Dedup tự thân của agent không đủ.** Luôn cần script gộp đối chiếu chéo toàn bộ file dry-run trước khi nạp — đã bắt được lỗi khác hoa/thường và trùng toạ độ khít mà 4 vòng tự kiểm của agent đều lọt.
12. `loai` lệch tập theo từng lớp — chuẩn hoá tập giá trị cho phép trước khi agent ghi.
13. Biến thể chính tả y/i (Quýt/Quít) lọt qua strip-accent kernel dò trùng ("quyt" ≠ "quit").
14. Reload nhiều lần trong Chrome test làm **cạn WebGL context** → bản đồ trắng dù build xanh. Không phải lỗi code.
15. **Sandbox agent chặn WebGL hoàn toàn** + chặn tải tile CARTO → không nghiệm thu map trong agent được. Phải nghiệm thu ở Chrome thật.
16. **Bản quyền dịch giả tách khỏi bản quyền tác giả.** Thơ chữ Hán public-domain vẫn có thể có bản dịch thơ còn bảo hộ → dùng dịch nghĩa văn xuôi khi không chắc.
17. Danh mục Commons trả 0 file trông như vỉa rỗng thực ra có thể là **sai quy ước tên category** (`Category:Dong Thap` không dấu, không chữ "Province"). Sửa truy vấn trước khi kết luận.
18. 🔴 **Harness đo bản đồ tự nói sai — ba ca mới, cùng họ với bẫy #10.**
    (a) `querySourceFeatures` **chỉ trả feature trong khung nhìn**. Kịch bản duyệt nhiều lớp, nhảy tới lớp trước rồi hỏi lớp sau, sẽ nhận 0 feature và chấm là hỏng. Đọc `getSource(id)._data` mới độc lập với viewport.
    (b) Gieo payload thử vào **đúng một mục** rồi bấm marker: cú bấm rơi trúng mục khác (điểm chồng nhau ở zoom xa), popup trả về là của mục sạch, và phép thử «đạt» mà chẳng chứng minh gì. Gieo vào **mọi** mục thì bấm trúng ai cũng là ca hợp lệ.
    (c) Quét URL ảnh bằng nhiều luồng song song vào Wikimedia → **429 hàng loạt**, trông y hệt «ảnh chết». Báo cáo đó mà tin là đi sửa hàng trăm mục lành. Quét chậm, tuần tự, và phân biệt 429 với 404.
19. **Google Sheets**: `/export?format=csv` trả **401**; `/gviz/tq?tqx=out:csv` **mở**. Lấy tab khác bằng `&sheet=<tên URL-encoded>`.
20. 🔴 **`npm run build:index` từng dựng catalog TRƯỚC chỉ mục sa đồ**, nên `validate_catalog_freshness` đỏ ngay sau khi vừa dựng lại chỉ mục — lệnh đó chưa bao giờ ra được catalog tươi khi thư mục `battles/` đổi. Đã đảo thứ tự (sado → catalog → entries) ngày 2026-08-06. Thêm bước sinh file mới thì **kiểm lại thứ tự phụ thuộc**.
21. 🔴 **Ba bẫy đo mô hình 3D — cùng họ với #10 và #18.**
    (a) `import("three")` trong `Runtime.evaluate` **không phân giải được**: Vite chỉ viết lại định danh trần ở khâu biến đổi mã nguồn, không phải lúc chạy. Đo hộp bao bằng tay từ `geometry.attributes.position` + `matrixWorld.elements`.
    (b) `ctx2d.drawImage(canvasWebGL)` trả khung **TRẮNG TRƠN** vì `WebGLRenderer` không đặt `preserveDrawingBuffer`. Lượt đầu cho 0% hiển thị trên **CẢ 8 mô hình cũ đang chạy tốt** — nhóm đối chứng là thứ bắt được lỗi phép đo. Chụp bằng `Page.captureScreenshot` của CDP (ảnh hợp thành) mới đúng.
    (c) **Kích thước ảnh chỉ chứng minh «có gì đó được vẽ».** Câu «ngôi sao có đúng chỗ không» phải MỞ ẢNH RA XEM — và xem **nhiều góc**: lá cờ Ba Đình có sao dựng đúng nhưng chỉ ở một mặt, ba góc đầu đều thấy vải đỏ trơn. Một góc thiếu sao suýt làm tôi bắt làm lại một bản vá vốn đã đúng.
22. **`ShapeGeometry` là mặt phẳng 0 độ dày** → ở góc nhìn gần song song thì diện tích chiếu gần 0 và chi tiết biến mất. `DoubleSide` KHÔNG cứu được vì đây là vấn đề góc chiếu, không phải mặt sau. Dùng `ExtrudeGeometry` cho chi tiết phải luôn thấy.
23. **`cyl()` luôn đối xứng quanh TÂM**, không phải quanh một đầu. Đặt `position` theo ý «đây là điểm nối» thực ra đặt điểm giữa; xoay lệch hai trục cùng lúc thì đầu gần trôi khỏi chỗ nối. Dùng nhóm có gốc ở một đầu (quy ước `makeSword`/`makeSpear`/`makeRod`).

---

## 9. Cổng nghiệm thu

```bash
npm run validate         # 12 cổng dữ liệu — run_validators.mjs tự phát hiện mọi validate_*.mjs
npx tsc --noEmit         # type check
npm run build            # tsc + vite build
node scripts/audit_sovereignty.mjs   # chủ quyền mức DỮ LIỆU — CI chạy riêng, bắt buộc
npm run verify:chuquyen  # chủ quyền mức HIỂN THỊ, 13 thời kỳ (cần Chrome) — CI chặn
npm run smoke            # 10 kịch bản qua CDP (cần Chrome) — CI chặn
npm run verify:tuongphan # WCAG 1.4.3, mọi chữ đang hiện, 14 trạng thái × 3 chế độ (cần Chrome, ~15 phút)
                         # TP_CHI=<tên trạng thái> đo một phần · TP_ANH=<thư mục> chụp ảnh từng trạng thái
```

⚠️ Đừng chạy `verify:tuongphan` song song với `smoke`: tranh CPU làm S7 hỏng giả.

**Một build xanh KHÔNG chứng minh bản đồ đúng.** Đụng bản đồ hay ranh giới thì phải **mở trình duyệt, nhìn bằng mắt, xác nhận Hoàng Sa + Trường Sa còn hiện**. Đụng cảnh 3D thì render, xem console sạch và khung hình không tụt trên laptop tầm trung.

---

## 10. Chỉ thị chủ dự án 2026-08-05 — chương trình đang chạy

Chủ dự án giao 13 hạng mục. Tiến độ ở đây, chi tiết kỹ thuật ở `RELEASE.md`.

| # | Việc | Trạng thái |
|---|---|---|
| 1 | Bỏ qua GitHub Actions khi hết quota — gói miễn phí, không nâng cấp | ✅ `deploy.yml` thêm `paths-ignore` cho `**/*.md` + `docs/**`: push chỉ sửa tài liệu không còn đốt phút nào. **Quy ước: không đuổi theo lỗi CI do hết quota.** |
| 2 | Màu sắc | ✅ chốt, không đụng nữa |
| 3 | Zoom sâu thì 3D tự thành 2D | ✅ Xong. Nguyên nhân: `setEra` tắt hẳn lớp khối từ zoom 7,5. Nay khối sống ở **mọi** mức zoom; cái lo thật (mặt khối che mặt đất) chữa bằng `fill-extrusion-opacity` giảm dần 0,85 → 0,28. |
| 4 | Icon trên bản đồ 3D phải là 3D, đúng cỡ, bấm được | ✅ **XONG 2026-08-05.** Vùng bấm 3 → 12 px, đo lại sau khi thay mô hình: popup vẫn mở. **12 nguyên mẫu theo loại đối tượng** (đền · chùa · tháp Chăm · thành · bia rùa · lăng · trận · bảo tàng · núi · nghề · tượng · cầu) thay cho 5 kiểu dùng chung. Kiểu gánh nhiều nhất **72,6 % → 27,2 %**. |
| 5 | Học cách dựng mô hình 3D cho đối tượng lớp phủ | ✅ **XONG 2026-08-05** — `src/mohinh-lop-phu.ts` (mới, 586 dòng). Dáng gánh phần nhận dạng chứ không phải màu. Lệnh vẽ 27 → ≤12: mỗi mẫu nướng thành một `BufferGeometry` màu-vào-đỉnh, 12 kiểu chung một material. |
| 6 | Mốc dòng thời gian: gắn vị trí, hiện note khi kéo; đủ 4000 năm | ✅ **XONG 2026-08-05.** `src/moc-lich-su.ts` + `.css`: vạch đính theo năm, note bung khi kéo, ◂ ▸ đi hết mốc trong kỳ, bấm vạch nhảy đúng thời kỳ. **62 → 181 mốc, phủ đủ 13/13 đoạn** (trước đó 7 đoạn trống, nửa đầu 4000 năm trắng). Đo Chrome thật: vạch năm 602 rơi 491,1 px / lý thuyết 491,1 px — lệch 0. Nhóm huyền sử: `nam` chỉ là khoá sắp xếp, `nam_hien_thi` (thứ duy nhất hiện ra) ghi rõ «không có năm xác định». |
| 7 | Ngục trung nhật ký xếp theo thứ tự bài | ✅ Xong |
| 8 | Thư viện: chế độ đọc kiểu Kindle, chế độ lật, mở rộng cửa sổ, tuỳ chỉnh, bỏ biểu tượng thừa, sắp theo chủ đề + thời gian/tác giả, link trang tỉnh, bổ sung tác phẩm | ✅ **XONG 2026-08-05.** `src/thuvien.ts` (1.470 dòng) + `.css` (671); `main.ts` 3.051 → 2.467. 14 tab chủ đề kèm số lượng · 3 bộ sắp xếp · khung đọc chỉnh cỡ chữ/giãn dòng/phông/nền/cột · lật trang · phóng 560→1100 px · nút mở trang tỉnh · 0 emoji trang trí còn sót. **+144 tác phẩm** (705 mục). Người thi công ĐO trước khi viết hàm so sánh và dữ liệu bác giả định: 157 mục không có trường năm nào, 0/127 ca dao có tác giả → ô «sắp theo tác giả» tự tắt ở chủ đề khuyết danh thay vì cho thứ tự vô nghĩa. |
| 9 | Hành trình lịch sử | ✅ **XONG 2026-08-06. 6 → 22 chặng**, phân kỳ đủ 5 nhóm (Dựng nước 1 · Bắc thuộc 5 · Kỷ nguyên độc lập 8 · Nhà Nguyễn–Pháp thuộc 4 · Thời hiện đại 4). 🔴 **Chỗ nghẽn KHÔNG phải thiếu nội dung** như mục này từng ghi: `validate_journey.mjs` đòi `figure_id` có builder thật và chỉ có **8 builder, tất cả trước năm 1800** — viết bao nhiêu chặng cũng không nạp được. Mở khoá bằng 14 builder mới (xem #13b). Lấp hai mảng trống lớn nhất: trước Ngô Quyền (chỉ có mỗi Hùng Vương) và sau Quang Trung (**trắng hoàn toàn**, mất cả TK XIX lẫn XX). 4 chặng TK20 dựng quanh **hiện vật** thay chân dung — quyết định của chủ dự án 2026-08-06. |
| 10 | Sa đồ chiến dịch | ✅ **XONG 2026-08-06. 136 → 240/241.** Đợt 8 chạy 5 lô song song (A trước 1802 · B 1802–1921 · C 1946–1965 · D 1966–1974 · E 1975–1984 nhạy cảm). **1 mục duy nhất bỏ**: `khoi-nghia-doi-an-lang-son-1921` — chính overlay tự khai nguồn «RẤT ÍT, chỉ một dòng tóm tắt». Không đợt nào phải quay lại sửa nội dung. Dry-run độc lập của main trên cả 105 file: 0 lỗi. |
| 13b | 22 mô hình nhân vật/hiện vật 3D | ✅ **XONG 2026-08-06, 8 → 22.** 10 nhân vật (Bà Triệu · Lý Bí · Mai Thúc Loan · Lê Hoàn · Lý Thường Kiệt · Trần Nhân Tông · Nguyễn Ánh · Trương Định · Hàm Nghi · Phan Bội Châu) + **4 hiện vật thay chân dung TK20** (tàu Latouche-Tréville · lễ đài Ba Đình · pháo Điện Biên · xe tăng 390). |
| 11 | Lớp phủ chia theo lĩnh vực/chủ đề/giai đoạn, **không chia theo giới tính** | ✅ **XONG 2026-08-05.** Lớp `nu-danh-nhan-lich-su` và nhóm «Nữ danh nhân · Dân tộc thiểu số» đã bỏ; 34 → 33 lớp. 38 mục về 8 lớp lĩnh vực. 4 vụ trùng người (Võ Thị Sáu, Út Tịch, Hoàng Thiều Hoa, Xuân Nương) tự kiểm xác nhận — không chép sang, không xoá bản cũ. Mục gộp «Mười nữ liệt sĩ Đồng Lộc» bỏ vì 9/10 đã có bản cá nhân; chuyển Võ Thị Tần sang cho đủ 10. Thêm `loai: bieu-tuong-khang-chien` cho 2 người chưa tra ra danh hiệu chính thức — gán `anh-hung-llvt` cho họ là khẳng định danh hiệu nhà nước mà nguồn không nói. |
| 12 | UI lag khi di chuyển | 🔄 **Tìm ra một nguồn tải lớn, đã cắt; chưa tuyên bố hết lag.** Đo bằng cách bọc `queryRenderedFeatures` rồi ĐẾM (fps ở harness này vô nghĩa, nhưng số lời gọi thì tất định): 30 lần rê chuột → **240 lời gọi** khi không lớp phủ, **4.200** khi bật 33 lớp = **140 lần dò mỗi `mousemove`**, mà `mousemove` bắn ~60 lần/giây. Kéo bản đồ tốn **0** — chốt chữ ký khung nhìn vẫn tốt. Nghĩa là giật nằm ở RÊ CHUỘT chứ không phải kéo bản đồ; suốt trước đó tôi đo fps lúc kéo, tức đo nhầm chỗ. Nguyên nhân: `mouseenter`/`mouseleave` gắn theo TỪNG lớp, MapLibre dò riêng cho mỗi lượt đăng ký. Gộp về một handler + một lượt dò → **270 lời gọi**, ít hơn 15,6 lần. **Còn lại**: 33 nguồn GeoJSON + 33 lớp vòng tròn + 33 lớp icon vẫn là chi phí cấu trúc chưa đụng (gom nguồn / clustering / LOD), và cần đo trên máy có GPU thật mới biết người dùng cảm nhận ra sao. |
| 13 | Nâng cấp bản đồ 3D | ✅ **XONG 2026-08-05** cùng #4/#5. Sửa thêm một lỗi thật bắt được bằng ẢNH DỰNG chứ không phải đọc mã: `queryRenderedFeatures` chỉ thấy thứ ĐÃ VẼ nên nhảy Hà Nội → Huế thì 38 điểm có vòng tròn mà 0 mô hình; `map.areTilesLoaded()` không bắt được vì ngay sau `jumpTo` nó vẫn trả `true`. Chữa bằng lượt quét bù 600 ms chỉ sau cú nhảy xa. |

### Sa đồ 2026-08-25 — «đi kèm bản đồ + ký hiệu đẹp + theo văn tịch» (chỉ thị chủ dự án)

✅ Đã ship trong phiên (5 commit `c444f76`→`c0d0dfc`): bản đồ định vị mini trong
Màn B (sinh từ ranh giới thật bởi `scripts/build_minimap_vn.mjs`, hằng chiếu
build/runtime PHẢI khớp nhau — lệch là chấm rơi sai tỉnh không lỗi console);
trường `trich_van_tich[]` + validator + khối «Văn tịch chép»; 22 trận nền trơn
có địa hình theo nguồn; vá class chết `.tide-len/.tide-xuong`. Nghiệm thu Chrome
thật từng phần, ảnh chụp lưu scratchpad phiên.

Còn lại:
- [x] **Trích văn tịch — 290/290 trận · 523 đoạn** (2026-12-30).
  Kỷ luật: sách không rõ ghi «Không rõ» kèm chú thích, KHÔNG bịa tên sách/số
  quyển; đoạn chỉ thấy trên nguồn cấm thì bỏ. **L**
  
  🔴 **BẪY ĐO ĐÃ VẤP HAI LẦN — đọc trước khi kết luận «trang này không có gì».**
  (1) Một số toà soạn mã hoá cả chữ có dấu thành thực thể HTML — baochinhphu.vn
  trả `&#x110;&#x1ED1;i`, baocaobang.vn trả `N&ocirc;ng Văn V&acirc;n`. Không
  giải mã đủ thì bộ dò nháy kép không khớp gì và ta tưởng trang rỗng. (2) Trang
  trả 403 kèm body ~700 byte cũng không rỗng, nên bị tính thành «lệch nguyên
  văn». Cả hai đã vá trong `verify_trich_van_tich.mjs`; **10 đoạn «lệch» rơi
  xuống còn 5** sau khi vá — nghĩa là 5 đoạn từng bị tố oan.
  
  ⚠️ **Nhận xét «mạch nguồn gãy làm đôi» ghi lượt trước là SAI MỘT PHẦN** (nó
  dựa trên số đo hỏng ở trên). Bản đúng: trước 1428 thì `mocban.vn` và Bảo tàng
  Lịch sử quốc gia chép nguyên văn chính sử kèm *quyển* + *mặt khắc* — năng suất
  cao nhất. Từ Trịnh–Nguyễn trở đi trang VẪN có đoạn trích, nhưng phần lớn
  **không khớp bước nào của trận** (bài nói chuyện khác). Nút thắt là KHỚP BƯỚC,
  không phải thiếu nguồn.
  
  🔧 **Bộ đồ nghề, đừng dựng lại**: `scripts/verify_trich_van_tich.mjs` (cổng
  nguyên văn; cần mạng nên CỐ Ý ngoài `npm run validate`). Ba công cụ tạm ở
  scratchpad phiên 2026-08-26: `boc_trich.mjs` (bóc mọi đoạn trong ngoặc kép +
  ngữ cảnh), `nganhcanh.mjs` (đoạn đó thuộc sách nào), `dodo.mjs` (dò điểm gãy).
  
  ✅ **Đã đóng: 115/115 đoạn khớp nguyên văn, 0 lệch.** Không trích dẫn nào sai —
  cả 10 đoạn từng bị báo «lệch» đều là trích dẫn thật, lỗi nằm ở cổng. Cổng đã
  tự báo động giả **bốn** lần, mỗi lần suýt thành một kết luận sai: (1) trang trả
  403 kèm body ~700 byte; (2) thực thể HTML không giải mã đủ; (3) dấu chú thích
  `([1])` xen giữa câu; (4) dấu lược `...` ASCII và dấu `/` xuống dòng câu đối.
  Tất cả đã vá và ghi lý do ngay trong `verify_trich_van_tich.mjs`.
  
  📌 **Mạch nguồn theo thời kỳ — đo thật, dùng để chọn cách tra:**
  · **trước 1428** — `mocban.vn` + Bảo tàng Lịch sử quốc gia chép NGUYÊN VĂN
    chính sử kèm *quyển* + *mặt khắc*. Năng suất cao nhất.
  · **1428–1801** — trang có trích nhưng phần lớn không khớp bước nào của trận.
    Nút thắt là KHỚP BƯỚC, không phải thiếu nguồn.
  · **1802–1884** — `mocban.vn` có Đại Nam thực lục nhưng chỉ vài bài nhân vật
    (Hoàng Diệu, Trương Định). Nhóm khởi nghĩa nội trị phải tra báo tỉnh từng trận.
  · **1885–1944** — mạch TỐT: văn bản gốc của chính phong trào (dụ, hịch, truyền
    đơn, thư, lời khai toà án, hồ sơ lưu trữ thuộc địa Pháp).
  · **1945+ (110 trận, chưa chạm)** — dự kiến là điện, chỉ thị, nhật lệnh, hồi ký
    tướng lĩnh, Văn kiện Đảng toàn tập. Chưa thử.
- [x] ~~**`journey.ts` chưa phát `sado:mo-tran`**~~ **XONG 2026-08-26** (`59e4641`)
  — nút «Xem sa đồ trận này» phát CustomEvent kèm `battle_id`; nghiệm thu Chrome
  thật mở đúng Màn B của `khoi-nghia-hai-ba-trung-40`.
- [x] ~~**Hợp nhất renderer `bach-dang-938` sang tong-quat**~~ **XONG 2026-08-26**
  (`4063272`) — gỡ 133 dòng: `buildBachDangSvg` + 5 hàm chỉ nó dùng + hằng
  `BACH_DANG_MUI_TEN` + nhánh rẽ theo `sa_do_kieu` + khối `#battle-water` đã chết.
  Dữ liệu dựng lại thành 4 khối `dia_hinh` + 9 `phan_tu` theo đúng lối
  `bach-dang-981`/`bach-dang-1288`. **«coc-ngam»/«coc-lo» gộp về MỘT bãi cọc** —
  ngầm hay lộ là việc của con nước, không phải hai vật thể.
  🔴 **Cổng thay thế, đừng gỡ**: `validate_battles.mjs` nay đòi `sa_do_kieu =
  "tong-quat"` và đòi mọi khoá `buoc[].hien` có trong `phan_tu[]`. Hai luật này
  bắt đúng loại hỏng CÂM mà việc gỡ trình dựng tạo ra: thiếu trường thì render
  RỖNG, gõ sai khoá thì phần tử lặng lẽ không hiện — cả hai console đều sạch.
  Đo lúc thêm cổng: 240 hồ sơ / 2.456 khoá `hien` — 0 lệch.
- [x] `dai-don-chi-hoa-1861` + 4 trận lô 2 còn khoảng thiếu trích đã ghi lý do **Đóng 2026-12-30:** cả 290 trận đã có ít nhất một đoạn trích.
  trong `_khong_tra_duoc` (scratchpad phiên) — bổ sung khi có nguồn mới. **S**

- [x] ~~**CSS mồ côi sau khi làm lại Hành trình**~~ **XONG 2026-08-26** (`80a874d`). Xoá 9 bộ chọn chết trong `style.css` (`.journey-controls` `.journey-counter` `.journey-scene` `.journey-narration` `.journey-context` `.journey-battle-btn` `.battle-controls` `.battle-step-count` `.battle-step`) — journey.ts nay chỉ phát `jn-*`, battle.ts chỉ phát `sd-*`. **Giữ lại đúng hai thứ PLAN đã cảnh báo**: `.journey-stage` (figures3d đọc kích thước container qua nó) và `.tide-indicator`.
  Xoá xong lộ ra chuyện lớn hơn: **ba file khai lại khối vùng chạm bằng `rem` trần** nên nút của chúng chưa bao giờ đạt 44px — `sado.css` (nút sa đồ), `hanhtrinh.css` (◀ ▶ + «Toàn bộ lộ trình»), `theme.css` (menu «Khám phá», ô chọn thời kỳ). Đo Chrome thật: **41×41 → 44×44 ở cả bốn khối**. Nay không còn `min-height: 2.75rem` trần nào trong `src/*.css`.

✅ ~~**LỚP TRẬN ĐÁNH LỆCH NẶNG VỀ TK XX** — 1789–1858 chỉ 1 mục.~~ **Số liệu này ĐÃ LỖI THỜI và suýt gây cử agent trùng lần nữa (2026-08-11).** Đợt ≥60 mục đã chạy xong từ trước: agent đếm trực tiếp file được **34 mục 1785–1858** (đủ Phan Bá Vành ×3, Nông Văn Vân ×3, Lê Văn Khôi ×2, Cao Bá Quát ×3, Lê Duy Lương ×2, Tây Sơn cuối ×7, 3 cuộc chiến Việt–Xiêm…), TK1–6 cũng kín. Đợt 2026-08-11 nạp thêm 10 mục vỉa MỚI (chống cướp biển Tàu Ô 1802–1849 ×8 theo visithue.vn trích Đại Nam thực lục — đã fetch xác minh cả 8 sự kiện; Trường Lũy 1819; cứu Vạn Tượng 1827–28) → **251 mục**. Vỉa trận đánh cận đại coi như no; còn thiếu thì là TK7–9 và các trận lẻ Lê–Mạc.

⚠️ **Trùng toạ độ KHÍT làm một mục không bấm được và mất mô hình 3D.** `main.ts` khử trùng mô hình theo khoá toạ độ làm tròn 5 chữ số (≈1 m). Không cổng nào bắt được: dữ liệu hợp lệ hoàn toàn, chỉ là một mục âm thầm không tới được. Quét 2026-08-05 ra **8 chùm CÓ SẴN từ trước**; đã gỡ 6, gộp 1 trùng nội dung thật (hai mục Hai Bà Trưng tại đền Hát Môn), giữ 2 chùm có lý do (Đồ Bàn 1377 ⟷ Trà Bàn 1471 cùng MỘT toà thành thật cách nhau 94 năm; Củ Chi 1965 ⟷ 1967 tra ra Bến Súc nhưng chỉ có nguồn Wikipedia/blog nên TỪ CHỐI dùng).
   **Nguyên tắc**: một điểm SAI CHỖ tệ hơn hai điểm chồng nhau — chồng nhau thì thấy được, sai chỗ thì không. Đừng rải toạ độ ngẫu nhiên để làm sạch cảnh báo.
   **Và**: vị trí chấm quyết định bởi TÊN mục, không phải nơi giao tranh chính. Ca 1592 «Hạ thành Thăng Long» từng suýt bị dời 68 km sang Hải Dương vì trận thuỷ chiến quyết định ở đó — nhưng người tra «hạ thành Thăng Long» mà thấy nó ở Hải Dương thì bản đồ đang nói dối họ. Cặp `mac-dang-dung-soan-ngoi-1527` ⟷ `ha-thanh-thang-long-diet-mac-1592` cách 76 m là CỐ Ý sau quyết định đó, không phải lỗi mới.
   ⚠️ Dò trùng phải so **mọi cặp**, kể cả mục mới với NHAU — không chỉ mới-với-cũ. Lỗ hổng này của tôi từng suýt để 7 mục chồng một điểm ở Hà Nội lọt vào repo.

🔴 **`2.75rem` KHÔNG phải 44px.** `theme.css` đặt `html { font-size: 0.94rem }` nên 1rem = 15,04px và `2.75rem` chỉ ra **41,4px** — đo trên Chrome được 41px. Khối CSS mang tên «VÙNG CHẠM TỐI THIỂU 44px» ở `style.css` chưa bao giờ đạt 44px kể từ khi ra đời, và nó chi phối nút sa đồ, hành trình, quiz, panel. Đã đổi 10 chỗ sang `max(2.75rem, 44px)` ngày 2026-08-05 (đo lại: nút dưới 44px **170 → 0**). **Đừng viết lại thành `rem` trần.**

⚠️ **Nghiệm thu trình duyệt trong harness này KHÔNG tất định — và có MỘT nguồn sai hệ thống đã truy ra.** Đo 2026-08-05: 5 lượt chạy cùng một bộ sa đồ cho 0/8/1/2/0 "hỏng", mỗi lượt chỉ ra file khác; `npm run smoke` hỏng lượt đầu rồi 9 đạt/0 hỏng lượt sau; fps hai lượt cùng cấu hình lệch tới 1,9×.
   **Nguồn sai hệ thống**: probe mở cả 135 sa đồ TUẦN TỰ TRONG MỘT TAB. Tới cuối danh sách (theo thứ tự chữ cái) trang đã nặng nên hai file gần cuối — `tran-thi-nai-1792` và `tran-thi-nai-1801` — hỏng ở CẢ HAI lượt, trông y như lỗi thật. Chạy RIÊNG hai file đó với thời gian chờ dài hơn: **cả hai dựng đủ 4 và 5 bước, console sạch**. Không phải lỗi dữ liệu, không phải lỗi renderer.
   **Quy tắc**: lượt hỏng lặp lại chưa đủ để kết luận là lỗi thật — phải chạy RIÊNG file đó mới biết. Và probe nên nạp lại trang định kỳ thay vì dồn 135 lượt vào một tab. Tín hiệu đáng tin hơn số đếm: console có sạch không (sạch ở mọi lượt).

🔴 **THAM CHIẾU TỈNH: dùng slug lấy từ TÊN FILE trong `provinces/`, KHÔNG phải tên trong geojson.** Dự án có hai khoá cho TP HCM — `boundaries/vn-34-tinh-2025.geojson` ghi «TP HCM» (→ `tp-hcm`), còn trang tỉnh là `provinces/thanh-pho-ho-chi-minh.json` (→ `thanh-pho-ho-chi-minh`). `validate_slug_tinh.mjs` lọc theo tên file, nên ghi `tp-hcm` là bản ghi **vô hình** trên trang tỉnh. 2026-08-05 tôi đã vá NGƯỢC 2 mục theo geojson rồi phải sửa lại — đừng lặp lại. Cũng đừng ghi tên hiển thị («Quảng Ninh») vào chỗ đợi slug.

🔴 **Thanh thời gian: 7/13 đoạn TRỐNG mốc.** Đo ngày 2026-08-05 sau khi nối dây, chia 4000 năm thành 13 đoạn: Xích Quỷ 0 · Văn Lang 0 · Âu Lạc 0 · Nam Việt 0 · Giao Chỉ/Bắc thuộc I–II 0 · Vạn Xuân 0 · Bắc thuộc III→Tự chủ 4 · Đại Cồ Việt 3 · Đại Việt **31** · Đại Nam 13 · Pháp thuộc 10 · 1945–2025 **1** · từ 1/7/2025 **0**.
   Nghĩa là **toàn bộ lịch sử trước năm 602 không có một mốc nào** — kéo thanh trượt qua nửa đầu 4000 năm thì không hiện gì. Đây đúng là chỗ chủ dự án nói "chưa đủ cho 4000 năm", nay có số. Đợt tra cứu đang chạy đã nhận thứ tự ưu tiên mới: trước-602 trước nhất, rồi 1945–2025, rồi mốc sắp xếp 34 tỉnh (lấy số nghị quyết từ `timeline/events.json`, đừng tra lại rồi ghi số khác).

- [x] ~~🔴 **Tương phản chữ sa đồ chưa đạt 4,5:1.**~~ **XONG 2026-08-06 — và hoá ra hỏng HAI ca, không phải một.**
   Lượt trước chỉ đo bảng màu mặc định ở chế độ trẻ em rồi kết luận «chế độ người lớn đạt hết». Đo lại đủ 4 tổ hợp (2 chế độ × ngoại xâm/nội chiến), **đọc token thẳng từ `theme.css`** thay vì chép tay hex:
   · ❌ trẻ em · ngoại xâm `--dung-chu` #15803d → 4,38 bờ / 4,11 sông
   · ❌ **người lớn · nội chiến** `--nhan` #b3791f → **3,33 / 3,23** ← tệ hơn hẳn, chưa ai đo
   · ✅ người lớn · ngoại xâm 5,06 / 4,91 · ✅ trẻ em · nội chiến 4,97 / 4,67
   Chữa bằng 2 token mới trong `theme.css` (`--sd-ta-chu-ngoai-xam` #166534, `--sd-ta-chu-noi-chien` #92400e), đè đúng hai ca hỏng trong `sado.css`, **không** hạ tối `--dung-chu`/`--nhan` vì quiz/olympia/badge dùng chúng trên nền sáng hơn.
   Nghiệm thu Chrome thật: trẻ em 6,22 / 5,84. **Halo giữ nhưng nay chỉ là lớp phụ — lấy halo làm bằng chứng đạt ngưỡng là sai, lượt trước mắc đúng lỗi đó.**
   Phạm vi thật hẹp hơn tưởng: **chỉ bản vẽ tay `bach-dang-938`** dùng `--sd-ta-chu` làm màu chữ; trình dựng tổng quát dùng `--chu` trên quầng `--mat` (15:1).

⚠️ **`loai_xung_dot` — số 0/240 ĐÃ LỖI THỜI.** Đếm lại 2026-08-11: **62/251 mục** đã khai (31 nội-chiến + 22 ngoại-xâm trước đợt, +9 mục mới theo đúng thông lệ: khởi nghĩa Nguyễn = nội-chiến, chống Xiêm/cướp biển = ngoại-xâm; riêng ca cứu Vạn Tượng 1827 CỐ Ý không gán vì chiến sự ngoài lãnh thổ — chờ người duyệt). Bảng màu nội chiến giờ CÓ dữ liệu bật. Phần dưới của mục này (nguyên tắc không tự gán đại trà) vẫn đúng cho ~189 mục còn lại. `battle.ts` dựng sẵn cả một bảng màu riêng cho nội chiến vì cặp «đúng/sai» xanh-đỏ *«đọc như phán xét đạo đức một bên»* — nhưng Mạc–Lê, Trịnh–Nguyễn, Lê Duy Lương, Nông Văn Vân đang bị tô xanh «đúng» cho một bên và đỏ «sai» cho bên kia, đúng thứ bảng màu kia sinh ra để tránh.
   **Chưa tự gán**: phân loại một cuộc khởi nghĩa nông dân thời Nguyễn là «nội chiến» hay «khởi nghĩa» là quyết định biên tập có sức nặng, không phải việc máy. Ca vá `--sd-ta-chu-noi-chien` ở chế độ người lớn hiện là **bản vá ngủ** cho tới khi có file bật cờ. **M**

⚠️ **Chưa đo được lag thật.** Harness headless chạy trên swiftshader (GPU phần mềm) nên **mọi** cấu hình đều tụt xuống 3–6 fps, kể cả 2D không lớp phủ — sàn đó nuốt mất thứ cần đo. Chỉ so tương đối được: lớp phủ tốn ~21%, chế độ 3D tốn ~23%, cộng gần như tuyến tính, **không điểm nghẽn bất thường nào lộ ra**. Muốn tìm nguyên nhân thật phải đo trên máy có GPU thật (Chrome Performance panel), việc harness này không làm được.

Chi phí cấu trúc đã biết, chưa tối ưu: bật hết lớp phủ là **34 nguồn GeoJSON + 34 lớp vòng tròn + 34 lớp icon**, mỗi lớp một lượt vẽ.

---

## 11. Chờ chủ dự án quyết

| # | Câu hỏi | Chặn việc gì |
|---|---|---|
| ~~1~~ | ~~Bảng "Muôn xã Muôn phường"~~ | ✅ **Đã trả lời 2026-08-03**: dùng làm danh mục gợi ý, tự tra nguồn chính thống |
| ~~9~~ | ~~Chính sử bản in (ĐVSKTT, Cương Mục, Đại Nam thực lục) có phải nguồn hợp lệ?~~ | ✅ **Đã trả lời 2026-08-05: HỢP LỆ.** Ba sóng trước hụt chỉ tiêu (62/250 mốc, 21/120 trận, 44/150 tác phẩm) đều vì cùng lý do này. Ghi nguồn in theo mẫu `"Đại Việt sử ký toàn thư — Bản kỷ, quyển V"`: nêu kỷ + quyển, KHÔNG kèm URL. **Quyển/kỷ tra được, số trang thì không** (mỗi bản in một khác) — không chắc quyển nào thì ghi tên sách + đời vua rồi đặt `can_tra_them`, bịa một số quyển nghe hợp lý là lỗi nặng hơn để trống. |
| ~~2~~ | ~~Mở lớp "chợ truyền thống"? 17 mục đang treo (chợ Rồng, Đà Lạt, Cồn, Hàn, Viềng, Đông Ba, Đầm, 3 chợ nổi, Thành Thị Nại, cầu Bình Lợi)~~ | ✅ **Đã trả lời 2026-12-31:** mở lớp mới «Chợ truyền thống» (28 chợ). |
| ~~3~~ | ~~Nguồn báo chí ngoài báo Đảng (Tuổi Trẻ, Thanh Niên, Dân Việt, VnExpress) có được dùng cho `cong-trinh-ky-luc` không? Treo qua 2 sóng~~ | ✅ **Đã trả lời 2026-12-31:** dùng như nguồn chính cho `cong-trinh-ky-luc`; một bài của Tuổi Trẻ, Thanh Niên, Dân Việt hoặc VnExpress là đủ. |
| ~~4~~ | ~~Mua **Đào Duy Anh — "Đất nước Việt Nam qua các đời"**? Không có thì Bắc thuộc/Lý/Hồ/Mạc mãi ở mức "đủ một phần"~~ | ✅ **Đã trả lời 2026-12-31:** tìm bản công khai trước. Đã tìm, không có bản công khai hợp pháp; lối còn lại là mua sách. |
| ~~5~~ | ~~Mở PDF `DeClercq_Tome17` hoặc `BienGioi_VN-TQ_UBBGQG` bằng mắt cho số trang Điều 3 Công ước 26/6/1887~~ | ✅ **Đã trả lời 2026-12-31:** phiên làm việc tự tìm bản quét. Đã đọc: công ước không có Điều 3, đoạn cần dẫn ở khoản 2°, trang 387. |
| ~~6~~ | ~~Chuyển sang Cloudflare Pages (để CSP có tác dụng) hay giữ GitHub Pages và dùng `<meta>` CSP?~~ | ✅ **Đã trả lời 2026-12-31:** giữ GitHub Pages. |
| ~~7~~ | ~~Email cá nhân trong User-Agent 2 script — repo công khai. Thay bằng gì?~~ | ✅ **Đã trả lời 2026-12-31:** giữ lịch sử git hiện tại. |
| ~~8~~ | ~~Art trang phục 54 dân tộc cho chế độ thiếu nhi — ai hiệu đính văn hoá?~~ | ✅ **Đã trả lời 2026-12-31:** vẽ theo tư liệu, chủ dự án xem đủ 54 hình trước khi đăng. |
| 10 | ~~Gộp nhánh làm việc vào `main` để xuất bản?~~ **Đã duyệt và làm xong 2026-12-24** (`main` = `497ecf9`, xem khối trạng thái đầu file). | — |
| ~~11~~ | ~~Gửi thư xin phép CartoMundi / IGN (`docs/references/thu-xin-phep-cartomundi-ign.md`)?~~ | ✅ **Đã trả lời 2026-12-24:** chủ dự án tự gửi từ hộp thư của mình. Bản nháp có bản tiếng Pháp và bản tiếng Anh; còn chỗ `[Email]`. Ghi ngày gửi và thư trả lời vào `docs/references/links-nguoi-dung.md`. |
| ~~12~~ | ~~337 bản ghi BnF đang hoãn: giữ mốc 1945 hay mở tới 1954? Hải đồ có nạp dạng thư mục (chỉ nhan đề) trước khi đọc mặt giấy không?~~ | ✅ **Đã làm 2026-12-24:** mở tới 1954; 112 bản ghi có nhan đề nêu biển, đảo, bờ biển chỉ ghi thư mục, không dẫn tới bản quét. Căn cứ là câu «những tài liệu chia sẻ công khai thì cứ dùng» của chủ dự án; phiên làm việc diễn giải câu đó thành hai lựa chọn này, chủ dự án chưa xác nhận riêng từng lựa chọn. |
