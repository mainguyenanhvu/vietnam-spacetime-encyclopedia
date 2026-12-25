// Danh mục mô hình 3D chốt tay cho màn «Mô hình 3D».
//
// Tên, lời giới thiệu, địa điểm và nguồn đọc từ mục `muc` trong kho dữ liệu; các
// trường ghi ở đây thay cho trường của mục khi mục nói về cả quần thể.
// `hinh` nêu những chi tiết mà mô hình thể hiện. `nguonThem` là nguồn của chi tiết
// không có trong mục gốc.
export const NHOM = [
  ["cong-trinh", "Công trình"],
  ["bao-vat", "Bảo vật, cổ vật"],
  ["giu-nuoc", "Vũ khí, phương tiện"],
  ["truyen", "Truyền thuyết, cổ tích"],
  ["nhan-vat", "Nhân vật"],
  ["doi-song", "Đời sống, lễ hội"],
];
const DT = "overlays/di-tich-quoc-gia";
const DB = "overlays/di-tich-qgdb";
const BV = "overlays/bao-vat-quoc-gia";
const TR = "literature/truyen-co-tich";
const QS = "overlays/danh-nhan-quan-su-co-trung-dai";
const VH = "overlays/vua-hoang-de";
const CT = "overlays/danh-nhan-cac-trieu";
const HT = "journey/hanh-trinh";

// [id, bộ dựng, nhóm, tệp#id, phần thay và bổ sung]
export const MO_HINH = [
  ["chua-mot-cot", "di-san", "cong-trinh", `${DT}#chua-mot-cot`, { hinh: "Toà lầu vuông đặt trên một cột đá giữa hồ sen, có thang gạch dẫn lên cửa." }],
  ["khue-van-cac", "di-san", "cong-trinh", `${DB}#van-mieu-quoc-tu-giam-qgdb`, {
    ten: "Khuê Văn Các", nam: "",
    moTa: "Gác hai tầng trong khu Văn Miếu – Quốc Tử Giám (Hà Nội). Tầng dưới là bốn trụ gạch, bốn bề trống; tầng trên bằng gỗ, có hai tầng mái. Bốn cửa sổ tròn với các thanh gỗ toả ra tượng trưng cho tia sáng của sao Khuê.",
    hinh: "Bốn trụ vuông, gác gỗ, bốn cửa sổ tròn và hai tầng mái.",
    nguonThem: ["Trung tâm Hoạt động Văn hoá Khoa học Văn Miếu – Quốc Tử Giám — Khuê Văn Các — https://vanmieu.gov.vn/vi/visit/architecture/khue-van-pavilion"],
  }],
  ["cot-co-ha-noi", "di-san", "cong-trinh", `${DT}#cot-co-ha-noi`, { hinh: "Ba tầng đế, thân cột bát giác và lá cờ trên đỉnh." }],
  ["ngo-mon", "di-san", "cong-trinh", `${DB}#quan-the-kien-truc-co-do-hue`, {
    ten: "Ngọ Môn, Hoàng thành Huế", nam: "Xây dựng năm 1833",
    moTa: "Cổng chính phía nam của Hoàng thành Huế, xây năm 1833 dưới triều Minh Mạng. Nền đài hình chữ U có năm lối đi; phía trên là lầu Ngũ Phụng với chín bộ mái, bộ mái giữa lợp ngói hoàng lưu ly, các bộ mái khác lợp ngói thanh lưu ly. Vua Bảo Đại làm lễ thoái vị tại đây ngày 30/8/1945.",
    hinh: "Nền đài chữ U, ba cửa vuông ở giữa, hai cửa vòm ở hai cánh và chín bộ mái.",
    nguonThem: ["Cục Du lịch Quốc gia Việt Nam — Ngọ Môn - biểu tượng kiến trúc cung đình Huế — https://vietnamtourism.gov.vn/post/30042"],
  }],
  ["chua-cau", "di-san", "cong-trinh", `${DT}#chua-cau-hoi-an`, { hinh: "Cầu vòm có mái che trên các trụ đá, gian thờ ở cạnh cầu." }],
  ["thap-po-klong-garai", "di-san", "cong-trinh", `${DB}#thap-po-klong-garai`, { nam: "Thế kỷ 13–14", hinh: "Tháp chính bằng gạch, các tầng thu nhỏ dần, tháp nhỏ ở góc và tiền sảnh phía trước." }],
  ["thap-pho-minh", "di-san", "cong-trinh", `${DB}#den-tran-va-chua-pho-minh`, {
    ten: "Tháp Phổ Minh", nam: "Thời Trần", hinh: "Tháp 14 tầng, bệ đá chạm cánh sen, đỉnh hình búp sen.",
    nguonThem: ["Cục Di sản văn hoá — Di tích lịch sử và kiến trúc nghệ thuật đền Trần và chùa Phổ Minh — https://dsvh.gov.vn/di-tich-lich-su-va-kien-truc-nghe-thuat-den-tran-va-chua-pho-minh-2959"],
  }],
  ["nha-rong-cong-chieng", "di-san", "cong-trinh", "overlays/di-san-phi-vat-the#khong-gian-van-hoa-cong-chieng-tay-nguyen", { ten: "Nhà rông và cồng chiêng Tây Nguyên", diaDiem: "Vùng Tây Nguyên", hinh: "Nhà sàn mái cao, giàn chiêng và cây nêu trước sân. Kiểu dáng rút gọn, không theo riêng một buôn làng nào." }],
  ["cho-ben-thanh", "di-san", "cong-trinh", `${DT}#cho-ben-thanh`, { nam: "Khánh thành 1914", hinh: "Cổng Nam với tháp đồng hồ và các dãy nhà lồng." }],
  ["cau-long-bien", "di-san", "cong-trinh", `${DT}#cau-long-bien`, { nam: "Xây 1899–1902", hinh: "Ba nhịp dàn thép tiêu biểu, đường sắt ở giữa và đoàn tàu; cầu thật có nhiều nhịp hơn." }],
  ["thanh-co-loa", "di-san", "cong-trinh", `${DB}#co-loa`, {
    ten: "Thành Cổ Loa", nam: "Thế kỷ 3 TCN", hinh: "Ba vòng thành đất Nội, Trung, Ngoại và hào nước. Ba vòng vẽ thành hình đều; thành thật uốn theo gò và đầm tự nhiên.",
    nguonThem: ["Ban Quản lý Khu di tích Cổ Loa — Kinh đô Cổ Loa, thành tựu đặc sắc của nhà nước Âu Lạc — https://thanhcoloa.vn/kinh-do-co-loa-thanh-tuu-dac-sac-cua-nha-nuoc-au-lac"],
  }],
  ["cot-co-lung-cu", "di-san", "cong-trinh", "overlays/danh-thang-thien-nhien#cot-co-lung-cu", { hinh: "Đỉnh núi Rồng, thân cột bát giác với phù điêu trống đồng và lá cờ." }],
  ["dia-dao-cu-chi", "di-san", "cong-trinh", `${DB}#dia-dao-cu-chi`, { nam: "", hinh: "Mặt cắt ngang ba tầng hầm: bếp, phòng họp, kho, chỗ nghỉ và giếng nước. Cách bố trí là minh hoạ." }],

  ["trong-dong", "mau", "bao-vat", `${BV}#trong-dong-ngoc-lu`, { nam: "Khoảng thế kỷ 3–2 TCN", hinh: "Mặt trống có hình mặt trời 14 tia, chim bay và thuyền trên tang trống; số vành hoa văn đã rút gọn." }],
  ["dan-da-khanh-son", "di-san", "bao-vat", `${BV}#suu-tap-dan-da-khanh-son`, { hinh: "Mười hai thanh đá xếp thành hai hàng, mỗi hàng sáu thanh." }],
  ["bia-tien-si", "di-san", "bao-vat", `${BV}#82-bia-tien-si-van-mieu-quoc-tu-giam`, { nam: "1442–1779 (các khoa thi)", hinh: "Một tấm bia đá đặt trên lưng rùa; dòng chữ được thay bằng vạch khắc." }],
  ["cuu-dinh", "di-san", "bao-vat", `${BV}#bo-cuu-dinh`, { nam: "Đúc 1835–1837", hinh: "Một trong chín đỉnh đồng: hai quai, ba chân và các hình đúc nổi quanh thân." }],
  ["cuu-vi-than-cong", "di-san", "bao-vat", `${BV}#bo-cuu-vi-than-cong`, { nam: "Đúc 1803–1804", hinh: "Một trong chín khẩu thần công đặt trên giá gỗ." }],

  ["no-lien-chau", "di-san", "giu-nuoc", "overlays/to-nghe-danh-than#thanh-hoang-cao-lo", { ten: "Nỏ liên châu của Cao Lỗ", nguoi: "thanh-hoang-cao-lo", hinh: "Nỏ gỗ nhiều mũi tên và ống đựng tên. Hình dáng dựng theo truyền thuyết; chưa tìm thấy chiếc nỏ nguyên vẹn." }],
  ["coc-bach-dang", "di-san", "giu-nuoc", "overlays/chien-dich-tran-danh#bach-dang-938", { ten: "Bãi cọc sông Bạch Đằng năm 938", tran: "bach-dang-938", nguoi: "ngo-quyen", hinh: "Mặt cắt lòng sông với cọc gỗ đầu bịt sắt và thuyền mắc cạn khi nước rút." }],
  ["thuyen-doi-hoang-sa", "di-san", "giu-nuoc", "overlays/huyen-su-khai-quoc#hai-doi-hoang-sa", {
    ten: "Thuyền của đội Hoàng Sa", nam: "Thế kỷ 17–19", hinh: "Thuyền buồm gỗ chở lương thực ra quần đảo Hoàng Sa. Hình dáng thuyền là hình dung minh hoạ.",
  }],
  ["tau-latouche-treville", "nhan-vat", "giu-nuoc", `${HT}#nguyen-ai-quoc-ra-di-tim-duong`, { ten: "Tàu Amiral Latouche-Tréville", nam: "5/6/1911", hinh: "Tàu hơi nước với ống khói và hai cột buồm, dựng rút gọn." }],
  ["le-dai-ba-dinh", "nhan-vat", "cong-trinh", `${HT}#cach-mang-thang-tam-1945`, { ten: "Lễ đài Ba Đình ngày 2/9/1945", nam: "2/9/1945", hinh: "Lễ đài gỗ dựng tạm và lá cờ đỏ sao vàng, dựng rút gọn." }],
  ["phao-dien-bien", "nhan-vat", "giu-nuoc", `${HT}#chien-thang-dien-bien-phu-1954`, { ten: "Pháo kéo tay ở Điện Biên Phủ", nam: "13/3 – 7/5/1954", tran: "dien-bien-phu-1954", hinh: "Khẩu pháo trên hai bánh xe và dây kéo." }],
  ["xe-dap-tho", "di-san", "giu-nuoc", `${BV}#kv-xe-dap-tho-dien-bien-phu`, { tran: "dien-bien-phu-1954", hinh: "Xe đạp có tay lái nối dài bằng tre, chất các bao lương thực." }],
  ["tau-khong-so", "di-san", "giu-nuoc", `${BV}#bvqg-tau-hq-671`, { hinh: "Tàu vỏ sắt mang số 671 với buồng lái phía sau và cần cẩu." }],
  ["mig-21-4324", "di-san", "giu-nuoc", `${BV}#bvqg-mig21-4324`, { hinh: "Máy bay cánh tam giác mang số hiệu 4324, đặt trên giá trưng bày." }],
  ["ten-lua-phong-khong", "di-san", "giu-nuoc", "overlays/chien-dich-tran-danh#tieu-doan-ten-lua-57-ha-2-b52-1972", { ten: "Trận địa tên lửa phòng không, tháng 12/1972", moTaTu: "ket_qua", tran: "tieu-doan-ten-lua-57-ha-2-b52-1972", hinh: "Đạn tên lửa hai tầng trên bệ phóng, quanh trận địa có bờ công sự." }],
  ["xe-tang-390", "nhan-vat", "giu-nuoc", `${BV}#bvqg-xe-tang-390`, { hinh: "Xe tăng với tháp pháo, hai dải xích." }],

  ["thanh-giong", "di-san", "truyen", `${TR}#thanh-giong-truyen`, { ten: "Thánh Gióng", hinh: "Tráng sĩ cưỡi ngựa sắt phun lửa, tay cầm khóm tre, bay lên trên mây." }],
  ["banh-chung-banh-giay", "di-san", "truyen", `${TR}#su-tich-banh-chung-banh-giay`, { ten: "Bánh chưng, bánh giầy", hinh: "Mâm bánh chưng vuông, bánh giầy tròn và một chiếc bánh chưng đã cắt." }],
  ["dua-hau-mai-an-tiem", "di-san", "truyen", `${TR}#su-tich-dua-hau`, { ten: "Đảo dưa hấu của Mai An Tiêm", hinh: "Đảo cát với những quả dưa đỏ, túp lều và đàn chim." }],
  ["rua-vang-ho-guom", "di-san", "truyen", `${TR}#su-tich-ho-guom-truyen`, { ten: "Rùa Vàng nhận gươm ở Hồ Gươm", hinh: "Rùa Vàng ngậm gươm giữa hồ. Tháp Rùa phía sau là công trình đời sau, thêm vào để nhận ra Hồ Gươm." }],
  ["phuong-hoang-cay-khe", "di-san", "truyen", `${TR}#cay-khe`, { ten: "Phượng hoàng và cây khế", hinh: "Phượng hoàng bay trên cây khế, dưới gốc có túi vàng." }],

  ["hung-vuong", "nhan-vat", "nhan-vat", "overlays/huyen-su-khai-quoc#hung-vuong"],
  ["hai-ba-trung", "nhan-vat", "nhan-vat", `${QS}#hai-ba-trung`, { hinh: "Một vị nữ tướng cưỡi voi, tay cầm cờ và kiếm." }],
  ["ba-trieu", "nhan-vat", "nhan-vat", `${QS}#ba-trieu`, { hinh: "Bà Triệu cưỡi voi ra trận." }],
  ["ly-bi", "nhan-vat", "nhan-vat", `${QS}#ly-nam-de`],
  ["mai-thuc-loan", "nhan-vat", "nhan-vat", `${QS}#mai-hac-de`],
  ["ngo-quyen", "nhan-vat", "nhan-vat", `${QS}#ngo-quyen`, { hinh: "Ngô Quyền cầm kiếm bên những cọc gỗ của trận Bạch Đằng." }],
  ["dinh-bo-linh", "nhan-vat", "nhan-vat", `${VH}#dinh-tien-hoang`, { hinh: "Đinh Bộ Lĩnh bên bó cờ lau." }],
  ["le-hoan", "nhan-vat", "nhan-vat", `${VH}#le-dai-hanh`],
  ["ly-thai-to", "nhan-vat", "nhan-vat", `${CT}#ly-thai-to`, { hinh: "Lý Thái Tổ cầm cuộn chiếu." }],
  ["ly-thuong-kiet", "nhan-vat", "nhan-vat", `${QS}#ly-thuong-kiet`],
  ["tran-hung-dao", "nhan-vat", "nhan-vat", `${QS}#tran-hung-dao`],
  ["tran-nhan-tong", "nhan-vat", "nhan-vat", `${CT}#tran-nhan-tong`, { hinh: "Trần Nhân Tông trong áo tu hành." }],
  ["le-loi", "nhan-vat", "nhan-vat", `${QS}#le-loi`, { hinh: "Lê Lợi giơ cao thanh gươm." }],
  ["quang-trung", "nhan-vat", "nhan-vat", `${QS}#quang-trung`, { hinh: "Quang Trung cưỡi ngựa, tay cầm kiếm." }],
  ["nguyen-anh", "nhan-vat", "nhan-vat", `${VH}#gia-long`],
  ["truong-dinh", "nhan-vat", "nhan-vat", "overlays/chien-dich-tran-danh#khoi-nghia-truong-dinh-go-cong", { ten: "Trương Định", nam: "1820–1864", nguoi: "dong-thap-truong-dinh" }],
  ["ham-nghi", "nhan-vat", "nhan-vat", `${VH}#ham-nghi`, { hinh: "Vua Hàm Nghi với cuộn chiếu Cần Vương." }],
  ["phan-boi-chau", "nhan-vat", "nhan-vat", "overlays/danh-nhan-van-hoa-can-hien-dai#phan-boi-chau"],

  ["chim-lac", "mau", "bao-vat", `${BV}#trong-dong-ngoc-lu`, { ten: "Chim trên trống đồng Ngọc Lũ", nam: "Khoảng thế kỷ 3–2 TCN", hinh: "Chim mỏ dài, đuôi dài, dựng khối từ hoa văn khắc trên mặt trống." }],
  ["non-la", "mau", "doi-song", "overlays/to-nghe-danh-than#lang-nghe-non-la-lang-chuong", { ten: "Nón lá làng Chuông", nam: "Nghề hơn 300 năm", hinh: "Nón chóp với vành và quai." }],
  ["bat-pho", "mau", "doi-song", "overlays/di-san-phi-vat-the#pho-ha-noi", { nam: "Di sản văn hoá phi vật thể quốc gia 2024", hinh: "Bát phở với bánh phở, nước dùng, hành và đôi đũa." }],
  ["con-trau", "mau", "doi-song", "overlays/le-hoi-truyen-thong#choi-trau-do-son", { ten: "Trâu chọi Đồ Sơn", nam: "Chính hội mùng 9 tháng Tám âm lịch", hinh: "Con trâu với cặp sừng cong." }],
  ["hoa-sen", "mau", "doi-song", "literature/tho-ve-bac#thap-muoi-dep-nhut-bong-sen", { ten: "Hoa sen Tháp Mười", nam: "Câu thơ sáng tác mùa hè 1946", moTa: "Hoa sen là hình ảnh của vùng Đồng Tháp Mười trong câu thơ của Bảo Định Giang, sáng tác mùa hè năm 1946: «Tháp Mười đẹp nhứt bông sen».", hinh: "Hoa sen ba lớp cánh, gương sen, lá và nụ." }],
];
