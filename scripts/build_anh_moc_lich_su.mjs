// Gắn ảnh cho mốc trong public/data/timeline/moc-lich-su.json.
//
// Mỗi dòng của bảng dưới chỉ khai «mốc → (file, id) của một mục đã có ảnh».
// Đường dẫn, nguồn và giấy phép chép nguyên từ mục đó vào bốn trường của mốc:
// `anh`, `anh_nguon`, `anh_giay_phep`, `anh_chu_thich`, kèm `anh_tu` ghi mục gốc.
// Chạy lại được: mốc không còn trong bảng thì bị gỡ ảnh.
//
// Luật chọn: chỉ gắn khi ảnh chụp đúng nơi, hiện vật hoặc tượng đài của sự
// kiện; không dùng chân dung không rõ xuất xứ; không gắn cho mốc về chủ quyền
// biển đảo (ảnh minh hoạ ở đó cần người duyệt).
//
// Chạy:  node scripts/build_anh_moc_lich_su.mjs
//        node scripts/build_anh_moc_lich_su.mjs --kiem   → chỉ so, lệch thì rc=1
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { anhThuNho } from "./build_trang_dau.mjs";

const DATA = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "data");
const TEP = join(DATA, "timeline", "moc-lich-su.json");
const QG = "overlays/di-tich-qgdb.json";
const QS = "overlays/danh-nhan-quan-su-co-trung-dai.json";
const TD = "overlays/chien-dich-tran-danh.json";
const BV = "overlays/bao-vat-quoc-gia.json";

/** id mốc → [file, id mục, chú thích khi ảnh không chụp đúng thứ tên mục gọi]. */
const BANG = {
  "trieu-dai-hung-vuong-van-lang": [QG, "den-hung", "Đền Thượng, khu di tích Đền Hùng"],
  "tac-pham-thanh-giong": [QG, "den-phu-dong", "Cổng đền Phù Đổng"],
  "su-kien-van-hoa-dong-son": [BV, "trong-dong-ngoc-lu"],
  "su-kien-thanh-co-loa-no-than": [QG, "co-loa", "Thành Cổ Loa"],
  "su-kien-han-diet-nam-viet-111tcn": [QS, "lu-gia", "Cổng đền thờ Lữ Gia, Nam Định"],
  "khoi-nghia-hai-ba-trung-40": [QG, "den-hat-mon"],
  "khoi-nghia-ba-trieu-248": [QG, "khu-di-tich-ba-trieu", "Đền Bà Triệu"],
  "khang-chien-trieu-quang-phuc-546": [QS, "trieu-viet-vuong", "Đền Triệu Việt Vương, Ninh Bình"],
  "khoi-nghia-phung-hung-766": [QS, "bo-cai-dai-vuong", "Đền Phùng Hưng"],
  "tran-bach-dang-938": [TD, "bach-dang-938", "Mô hình trận Bạch Đằng năm 938"],
  "nha-ngo-bat-dau-939": [QS, "ngo-quyen", "Đền thờ Ngô Quyền"],
  "nha-dinh-bat-dau-968": [QG, "co-do-hoa-lu"],
  "su-kien-dat-nien-hieu-thai-binh-970": ["overlays/vua-hoang-de.json", "dinh-tien-hoang", "Sập rồng trước đền Đinh Tiên Hoàng"],
  "nha-tien-le-bat-dau-980": ["overlays/vua-hoang-de.json", "le-dai-hanh", "Tượng Lê Đại Hành"],
  "nha-ly-bat-dau-1009": ["overlays/danh-nhan-cac-trieu.json", "ly-thai-to", "Tượng Lý Thái Tổ cạnh hồ Hoàn Kiếm, Hà Nội"],
  "su-kien-chieu-doi-do-1010": ["overlays/unesco.json", "hoang-thanh-thang-long", "Cổng Bắc, Hoàng thành Thăng Long"],
  "khang-chien-chong-tong-lan-2-1075": [QS, "ly-thuong-kiet", "Tượng Lý Thường Kiệt tại Bảo tàng Lịch sử Quân sự Việt Nam, Hà Nội"],
  "su-kien-lap-quoc-tu-giam-1076": [QG, "van-mieu-quoc-tu-giam-qgdb", "Hồ Văn, Văn Miếu – Quốc Tử Giám"],
  "nha-tran-bat-dau-1225": [QG, "den-tran-va-chua-pho-minh", "Đền Trần, Nam Định"],
  "tac-pham-hich-tuong-si-1284": [QS, "tran-hung-dao", "Tượng Trần Hưng Đạo ở công trường Mê Linh, Thành phố Hồ Chí Minh"],
  "tran-bach-dang-1288": [TD, "bach-dang-1288", "Cọc gỗ Bạch Đằng năm 1288"],
  "nha-ho-bat-dau-1400": ["overlays/unesco.json", "thanh-nha-ho-unesco", "Cổng Nam thành nhà Hồ"],
  "khoi-nghia-lam-son-1418": [QG, "lam-kinh"],
  "tran-chi-lang-xuong-giang-1427": [QG, "chi-lang"],
  "nha-le-so-bat-dau-1428": [QS, "le-loi", "Tượng Lê Lợi"],
  "tac-pham-binh-ngo-dai-cao-1428": ["overlays/khoa-bang-danh-nhan.json", "nguyen-trai", "Tượng Nguyễn Trãi"],
  "su-kien-dung-bia-tien-si-van-mieu-1484": [BV, "82-bia-tien-si-van-mieu-quoc-tu-giam"],
  "khoi-nghia-tay-son-1771": ["overlays/bao-tang.json", "bao-tang-quang-trung"],
  "tran-rach-gam-xoai-mut-1785": [TD, "rach-gam-xoai-mut-1785", "Trưng bày trận Rạch Gầm – Xoài Mút, Bảo tàng Lịch sử Thành phố Hồ Chí Minh"],
  "quang-trung-len-ngoi-1788": [QS, "quang-trung", "Tượng Quang Trung – Nguyễn Huệ ở gò Đống Đa"],
  "tran-ngoc-hoi-dong-da-1789": [QG, "go-dong-da"],
  "nha-nguyen-bat-dau-1802": ["overlays/unesco.json", "quan-the-di-tich-co-do-hue", "Kinh thành Huế"],
  "tac-pham-truyen-kieu": ["overlays/danh-nhan-cac-trieu.json", "nguyen-du", "Tượng Đại thi hào Nguyễn Du"],
  "tran-da-nang-1858": [QG, "thanh-dien-hai"],
  "khoi-nghia-yen-the-1884": ["overlays/le-hoi-truyen-thong.json", "le-hoi-yen-the", "Lễ hội Yên Thế"],
  "khoi-nghia-nam-ky-1940": ["overlays/di-tich-cach-mang.json", "khu-di-tich-nga-ba-giong", "Khu di tích Ngã Ba Giồng, Hóc Môn"],
  "khang-chien-chong-my-1954-1975": [QG, "dia-dao-cu-chi"],
  "chien-dich-ho-chi-minh-1975": [QG, "dinh-doc-lap"],
};

const TRUONG = ["anh", "anh_nguon", "anh_giay_phep", "anh_chu_thich", "anh_tu"];

const cache = new Map();
const mucCua = (tep, id) => {
  if (!cache.has(tep)) cache.set(tep, JSON.parse(readFileSync(join(DATA, tep), "utf8")));
  const m = cache.get(tep).items.find((x) => x.id === id);
  if (!m) throw new Error(`${tep}: không có mục «${id}»`);
  for (const k of ["anh", "anh_nguon", "anh_giay_phep"])
    if (typeof m[k] !== "string" || !m[k].trim()) throw new Error(`${tep}/${id}: thiếu ${k}`);
  return m;
};

const goc = readFileSync(TEP, "utf8");
const data = JSON.parse(goc);
const coMat = new Set(data.items.map((x) => x.id));
for (const id of Object.keys(BANG)) if (!coMat.has(id)) throw new Error(`Bảng ảnh nêu mốc không tồn tại: ${id}`);

let soAnh = 0;
for (const moc of data.items) {
  for (const k of TRUONG) delete moc[k];
  const khai = BANG[moc.id];
  if (!khai) continue;
  const [tep, id, chuThich] = khai;
  const m = mucCua(tep, id);
  moc.anh = anhThuNho(m.anh, 500);
  moc.anh_nguon = m.anh_nguon;
  moc.anh_giay_phep = m.anh_giay_phep;
  moc.anh_chu_thich = chuThich ?? m.ten;
  moc.anh_tu = `${tep}#${id}`;
  soAnh++;
}

const moi = JSON.stringify(data, null, 2) + "\n";
if (process.argv.includes("--kiem")) {
  if (moi !== goc) {
    console.error("❌ build_anh_moc_lich_su: ảnh của mốc lệch mục gốc — chạy lại: node scripts/build_anh_moc_lich_su.mjs");
    process.exit(1);
  }
  console.log(`✅ build_anh_moc_lich_su: ${soAnh}/${data.items.length} mốc có ảnh, khớp mục gốc.`);
} else {
  writeFileSync(TEP, moi);
  console.log(`✅ build_anh_moc_lich_su: ${soAnh}/${data.items.length} mốc có ảnh → ${TEP}`);
}
