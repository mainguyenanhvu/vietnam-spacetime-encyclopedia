# Công ước Pháp – Thanh 1887 / 1895 — phán quyết nguồn

**Nguồn**: *Biên giới trên đất liền Việt Nam – Trung Quốc*, Bộ Ngoại giao — Uỷ ban Biên giới quốc gia (dự án có trợ giúp của Bộ Di trú và Quốc tịch Ôxtrâylia). Bản PDF đặt trên cổng Sở Ngoại vụ tỉnh Quảng Ninh.
**Cách đọc được**: PDF là bản quét, không có lớp chữ. Ảnh trang là JPEG (`DCTDecode`) nên rút thẳng ra `.jpg` bằng Node thuần rồi đọc — khác De Clercq Tome 17 dùng `CCITTFaxDecode`, không rút kiểu này được.
**Trích từ trang 11–12** (mục B.I của sách).

---

## 1. Giải hai mâu thuẫn đang treo

| Câu hỏi | Phán quyết | Trích |
|---|---|---|
| Công ước bổ sung ngày **20/6** hay **26/6/1895**? | **20/6/1895** | «Công ước 26/6/1887 và Công ước bổ sung 20/6/1895 giữa Chính phủ Pháp (nhân danh Việt Nam) và Triều đình Mãn Thanh Trung Quốc» |
| Số mốc quốc giới | **314 mốc**, từ Móng Cái đến ngã ba biên giới Việt Nam – Trung Quốc – Lào | như trên |

Nguồn hải ngoại từng ghi 26/6/1895 — **không dùng**. Nguồn nhà nước Việt Nam ghi 20/6/1895.

---

## 2. Phán quyết bất ngờ: KHÔNG số hoá được đường biên 1887 ở độ chính xác bản đồ

Chính Uỷ ban Biên giới quốc gia nêu giới hạn của bộ văn kiện này:

> «Do việc hoạch định, phân giới và cắm mốc được tiến hành từ hơn 100 năm trước đây với phương tiện và điều kiện thô sơ, nên **lời văn và bản đồ về nhiều đoạn biên giới không được đầy đủ, rõ ràng, chính xác**. Đường biên giới được thể hiện trên bản đồ tỷ lệ lớn (1/100.000) với nền địa hình được thể hiện tổng hợp, **nhiều nơi rất khác so với địa hình tự nhiên trên thực địa**. Việc phân giới, cắm mốc cũng có những hạn chế nhất định: **toàn bộ mốc giới không được xác định bằng lưới toạ độ**, vị trí mốc giới cũng không được mô tả chính xác. Hơn nữa, trải qua hơn một thế kỷ, nhiều văn bản gốc bị thất lạc, nhiều mốc bị hư hỏng, thậm chí bị mất, một số mốc bị xê dịch so với vị trí vẽ trên bản đồ.»

**Hệ quả cho dự án**: đi tìm ảnh bản đồ gốc Gallica để georef đường biên 1887 là **theo đuổi một độ chính xác không tồn tại**. Bản thân mốc giới thời đó không có toạ độ; bản đồ 1/100.000 có nền địa hình lệch thực địa. Dù mở được 7 ark Gallica cũng không dựng được đường biên đáng tin ở mức bản đồ tương tác.

Đồng thời sách khẳng định giá trị pháp lý của bộ văn kiện:

> «Hai Công ước 1887, 1895 đã xác lập được một đường biên giới có tính pháp lý quốc tế duy nhất đầu tiên ở Việt Nam và về cơ bản gần giống với đường biên giới truyền thống vốn có trong lịch sử và đang tồn tại hiện nay.»

---

## 3. Cách thể hiện được khuyến nghị

- **KHÔNG vẽ** đường biên 1887/1895 như một polyline chính xác. Vẽ là bịa ra độ chính xác mà chính nhà nước nói không có.
- **NÊN** thể hiện bằng **mốc sự kiện + điểm neo có thật**: lễ ký, số mốc (314), đoạn Móng Cái, ngã ba biên giới Việt – Trung – Lào, thác Bản Giốc, cửa sông Bắc Luân.
- Đường biên **chính xác** duy nhất đáng số hoá là **Hiệp ước 1999 + Nghị định thư phân giới cắm mốc 2009** — đã cắm mốc bằng toạ độ hiện đại. Nhưng nó gần trùng lớp 34/63 tỉnh đã có, nên giá trị thêm thấp.
- Kinh tuyến 105°43' Paris (= 108°03' Greenwich, chạy qua mũi đông đảo Trà Cổ): **không render như ranh giới biển** khi chưa có xác nhận của Uỷ ban Biên giới quốc gia. Vịnh Bắc Bộ phân định bằng Hiệp định 2000.

---

## 4. Điều sách này KHÔNG có

Đây là ấn phẩm phổ biến 39 trang, **không có phụ lục toàn văn công ước**. Nguyên văn đã đọc 2026-12-31 trong De Clercq, tập XVII, trang 387–389: văn bản chỉ đánh số hai khoản 1° và 2°, không có Điều 3; đoạn về Quảng Đông, đảo Trà Cổ và kinh tuyến 105°43′ Paris ở khoản 2°, trang 387 (`docs/research/dot-2026-12-31/cong-uoc-1887.json`).

Nhưng theo mục 2, **nguyên văn cũng không cứu được độ chính xác**: vấn đề nằm ở chỗ mốc giới gốc vốn không có toạ độ, chứ không phải ở chỗ ta chưa đọc được lời văn.
