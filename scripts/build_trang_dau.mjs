// Sinh public/data/_index/trang-dau.json — ảnh và số liệu cho trang mở đầu.
//
// Ảnh KHÔNG gõ tay ở đây: mỗi thẻ chỉ khai (file, id) của một mục đã có ảnh
// trong dữ liệu; đường dẫn, nguồn và giấy phép được chép nguyên từ mục đó. Đổi
// ảnh của mục gốc thì chạy lại script; `validate_trang_dau.mjs` chặn khi lệch.
//
// Chạy:  node scripts/build_trang_dau.mjs   (sau build_catalog.mjs)
//        node scripts/build_trang_dau.mjs --in   → in JSON ra stdout, không ghi
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const GOC = join(dirname(fileURLToPath(import.meta.url)), "..");
const DATA = join(GOC, "public", "data");
const RA = join(DATA, "_index", "trang-dau.json");

/**
 * Thời kỳ (id trong PERIODS của src/main.ts) → mục có ảnh đại diện.
 * Phần tử thứ ba, nếu có, là chú thích khi ảnh chụp một vật khác với tên mục
 * (dịch từ tên tệp trên Commons): mục «Lữ Gia» mang ảnh cổng đền thờ ông.
 */
const ANH_THOI_KY = {
  "xich-quy": ["overlays/huyen-su-khai-quoc.json", "lac-long-quan", "Phù điêu Quốc tổ Lạc Long Quân dẫn 50 người con xuống biển"],
  "van-lang": ["overlays/bao-vat-quoc-gia.json", "trong-dong-ngoc-lu"],
  "au-lac": ["overlays/di-tich-qgdb.json", "co-loa"],
  "nam-viet": ["overlays/danh-nhan-quan-su-co-trung-dai.json", "lu-gia", "Cổng đền thờ Lữ Gia, Nam Định"],
  "bac-thuoc": ["overlays/di-tich-qgdb.json", "den-hai-ba-trung", "Đền Hai Bà Trưng, Hà Nội"],
  "van-xuan": ["overlays/danh-nhan-quan-su-co-trung-dai.json", "trieu-viet-vuong", "Đền Triệu Việt Vương, Ninh Bình"],
  "tinh-hai-quan": ["overlays/chien-dich-tran-danh.json", "bach-dang-938", "Mô hình trận Bạch Đằng năm 938"],
  "dai-co-viet": ["overlays/di-tich-qgdb.json", "co-do-hoa-lu"],
  "dai-viet-1490": ["overlays/bao-vat-quoc-gia.json", "82-bia-tien-si-van-mieu-quoc-tu-giam"],
  "dai-nam-1838": ["overlays/unesco.json", "quan-the-di-tich-co-do-hue", "Kinh thành Huế"],
  "phap-thuoc": ["overlays/di-tich-qgdb.json", "nha-tu-con-dao"],
  "vn-63": ["overlays/di-tich-qgdb.json", "dinh-doc-lap"],
  "vn-34": ["overlays/unesco.json", "vinh-ha-long-quan-dao-cat-ba", "Đảo Cát Bà, Hải Phòng"],
};

/** Ảnh lớn ở đầu trang và ảnh của ba lối vào chính (khoá = id nút trên thanh trên). */
const ANH_KHAC = {
  "dau-trang": ["media/ban-do-co.json", "an-nam-dai-quoc-hoa-do-1838", "An Nam Đại Quốc Hoạ Đồ (1838)"],
  "dtg-btn": ["overlays/chien-dich-tran-danh.json", "bach-dang-1288", "Cọc gỗ Bạch Đằng năm 1288"],
  "battle-btn": ["overlays/chien-dich-tran-danh.json", "rach-gam-xoai-mut-1785", "Trưng bày trận Rạch Gầm – Xoài Mút (1785), Bảo tàng Lịch sử Thành phố Hồ Chí Minh"],
  "library-btn": ["overlays/bao-vat-quoc-gia.json", "bia-vinh-lang"],
};

const docJson = (tuongDoi) => JSON.parse(readFileSync(join(DATA, tuongDoi), "utf8"));
const cache = new Map();
const mucCua = (tep, id) => {
  if (!cache.has(tep)) cache.set(tep, docJson(tep));
  const d = cache.get(tep);
  const m = (Array.isArray(d) ? d : d.items).find((x) => x.id === id);
  if (!m) throw new Error(`${tep}: không có mục «${id}»`);
  for (const k of ["anh", "anh_nguon", "anh_giay_phep"])
    if (typeof m[k] !== "string" || !m[k].trim()) throw new Error(`${tep}/${id}: thiếu ${k}`);
  return m;
};

/**
 * Đường dẫn ảnh thu nhỏ của Wikimedia Commons ở bề rộng `w`. Commons chỉ phục
 * vụ vài bề rộng chuẩn (330, 500, 960, 1280 …); bề rộng khác trả lỗi.
 */
export function anhThuNho(url, w) {
  const thumb = url.match(/^(https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/thumb\/[0-9a-f]\/[0-9a-f]{2}\/([^/]+))\/\d+px-[^/]+$/);
  if (thumb) return `${thumb[1]}/${w}px-${thumb[2]}`;
  const goc = url.match(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/([0-9a-f]\/[0-9a-f]{2})\/([^/]+)$/);
  if (goc) return `https://upload.wikimedia.org/wikipedia/commons/thumb/${goc[1]}/${goc[2]}/${w}px-${goc[2]}`;
  throw new Error(`Không phải đường dẫn ảnh Commons: ${url}`);
}

const the = ([tep, id, chuThich], w) => {
  const m = mucCua(tep, id);
  return {
    anh: anhThuNho(m.anh, w),
    anh_goc: m.anh,
    chu_thich: chuThich ?? m.ten,
    anh_nguon: m.anh_nguon,
    anh_giay_phep: m.anh_giay_phep,
    tep,
    muc: id,
  };
};

export function dungTrangDau() {
  const catalog = docJson("_index/catalog.json");
  const sado = docJson("battles/_index.json");
  const bnf = docJson("media/thu-muc-ban-do-bnf.json");
  return {
    ghi_chu:
      "Sinh bởi scripts/build_trang_dau.mjs — ĐỪNG sửa tay. Ảnh, nguồn và giấy phép chép từ mục gốc ghi ở `tep` + `muc`.",
    so_lieu: {
      so_muc: catalog.tong.so_muc,
      so_moc: docJson("timeline/moc-lich-su.json").items.length,
      so_sa_do: sado.so_luong ?? sado.ids.length,
      so_ban_do_co: docJson("media/ban-do-co.json").items.length,
      so_ban_do_co_anh: docJson("media/ban-do-co.json").items.filter((x) => x.anh).length,
      so_thu_muc_ban_do: (bnf.items ?? bnf).length,
      so_nhan_vat: docJson("_index/nhan-vat.json").nguoi.length,
      so_kho_ban_do: docJson("media/kho-ban-do-xua.json").items.length,
    },
    thoi_ky: Object.fromEntries(Object.entries(ANH_THOI_KY).map(([k, v]) => [k, the(v, 500)])),
    anh: Object.fromEntries(Object.entries(ANH_KHAC).map(([k, v]) => [k, the(v, k === "dau-trang" ? 960 : 500)])),
  };
}

const laLenhChinh = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (laLenhChinh) {
  const chuoi = JSON.stringify(dungTrangDau(), null, 2) + "\n";
  if (process.argv.includes("--in")) process.stdout.write(chuoi);
  else {
    writeFileSync(RA, chuoi);
    console.log(`✅ build_trang_dau: ${RA}`);
  }
}
