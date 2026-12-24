// CỔNG KHO ẢNH BẢN ĐỒ XƯA — public/data/media/kho-ban-do-xua.json.
//
// Kho này lấy ảnh từ Wikimedia Commons nên cổng giữ ba điều: đủ trường và đúng
// máy chủ ảnh; giấy phép và xuất xứ đạt chuẩn; không lọt tờ nào dính chủ quyền
// biển đảo. Tờ có nhắc Hoàng Sa / Trường Sa là chứng cứ, phải vào bộ ban-do-co
// có cổng riêng sau khi soát mặt giấy — không tự động vào kho ảnh.
//
// Chạy: node scripts/validate_kho_ban_do_xua.mjs [đường-dẫn-file]
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const FILE = process.argv[2] ? resolve(process.argv[2]) : join(ROOT, "public", "data", "media", "kho-ban-do-xua.json");

const CHUOI = [
  "id", "ten", "nam_hien_thi", "tac_gia", "noi_luu_giu", "pham_vi",
  "anh", "trang_commons", "anh_giay_phep", "anh_nguon",
];
const PHAM_VI = new Set(["toan-quoc", "bac-ky", "trung-ky", "nam-ky", "do-thi", "ven-bien", "dong-duong"]);
// Tờ có vùng biển chỉ được hiện ảnh sau khi có người đọc mặt giấy và ghi lại điều
// đã thấy ở vùng Hoàng Sa, Trường Sa. Tờ chưa đọc nằm ở
// docs/research/kho-ban-do-xua-cho-doc-mat-giay.json (71 tờ ngày 2026-12-24).
const PHAM_VI_CO_BIEN = new Set(["toan-quoc", "dong-duong", "ven-bien"]);
// 'pham_vi' gắn tay theo nhan đề nên không đủ: tờ bản đồ một tỉnh, một xứ vẫn có
// thể vẽ biển. Mỗi tờ hiện ảnh phải mang kết quả XEM KHUNG HÌNH: 'khung_hinh'
// = «dat-lien» kèm ngày xem, hoặc 'da_doc_mat_giay' khi khung hình có biển.
const TEN_NEU_BIEN = /hydrograph|marine|maritime|archipel|golfe|\bbaies?\b|\brades?\b|\bc[oô]tes?\b|\b[iî]les?\b|(?<!bri[eè]re de l['’])\bisles?\b|\bp[ou]{1,2}lo\b|\bmers?\b|\bsea\b|coast|\bisland|\bbay\b|harbou?r|\bgulf\b|hải đồ|vịnh|quần đảo/i;
const NGAY = /^\d{4}-\d{2}-\d{2}$/;
const GIAY_PHEP = /^(public domain|pd-[\w.-]+|cc0(\s?1\.0)?|cc by(-sa)? \d\.\d( [a-z]{2,3})?)$/i;
const XUAT_XU_XAU = /blog|wordpress|blogspot|own work|tự chụp|facebook/i;
const DUONG_LUOI_BO = /nine[- ]dash|eleven[- ]dash|ten[- ]dash|u[- ]shaped line|nansha|xisha|zhongsha|南海|ha[iï][- ]?nan\b/i;
const QUAN_DAO = /paracel|pracel|parac[ée]ls|ho[àa]ng[- ]?sa|c[áa]t[- ]v[àa]ng|spratl|tr[uư][oờ]ng[- ]?sa/i;

// Kết quả đọc mặt giấy từng tờ (nha / giu) và danh sách tờ còn giữ. Kho ảnh
// phải khớp hai tệp này: chữ trong 'da_doc_mat_giay' tự nó không chứng minh gì.
const DOC = JSON.parse(readFileSync(join(ROOT, "docs", "research", "kho-ban-do-xua-ket-qua-doc-mat-giay.json"), "utf8")).items;
const KET_QUA = new Map(DOC.map((r) => [r.id, r]));
const DANG_GIU = new Set(
  JSON.parse(readFileSync(join(ROOT, "docs", "research", "kho-ban-do-xua-cho-doc-mat-giay.json"), "utf8")).items.map((x) => x.id),
);

const errors = [];
let data;
try {
  data = JSON.parse(readFileSync(FILE, "utf8"));
} catch (e) {
  console.error(`❌ validate_kho_ban_do_xua: không đọc được ${FILE} — ${e.message}`);
  process.exit(1);
}

for (const k of ["ghi_chu", "ngay_thu"]) if (!data[k]) errors.push(`thiếu trường cấp file '${k}'`);
if (!Array.isArray(data.sources) || !data.sources.length) errors.push("thiếu 'sources[]' cấp file");
const items = Array.isArray(data.items) ? data.items : [];
if (!items.length) errors.push("'items' rỗng hoặc không phải mảng");

const ids = new Set();
items.forEach((it, i) => {
  const err = (m) => errors.push(`items[${i}] ${it.id ?? "?"}: ${m}`);
  for (const k of CHUOI) if (typeof it[k] !== "string" || !it[k].trim()) err(`thiếu trường '${k}'`);
  if (!Number.isInteger(it.nam) || it.nam > 1954) err(`'nam' phải là số nguyên ≤ 1954, đang là ${JSON.stringify(it.nam)}`);
  if (!Number.isInteger(it.anh_rong) || ![960, 1280].includes(it.anh_rong)) err(`'anh_rong' phải là 960 hoặc 1280`);
  if (!Array.isArray(it.nguon) || !it.nguon.length || !it.nguon.every((n) => typeof n === "string" && n))
    err("thiếu 'nguon[]'");
  const anh = String(it.anh ?? "");
  if (!anh.startsWith("https://upload.wikimedia.org/wikipedia/commons/thumb/") || !/\/(960|1280)px-/.test(anh))
    err(`'anh' không phải bản thu nhỏ 960/1280 trên upload.wikimedia.org → ${anh.slice(0, 100)}`);
  if (!String(it.trang_commons ?? "").startsWith("https://commons.wikimedia.org/wiki/File:"))
    err("'trang_commons' không phải trang tệp trên Commons");
  if (!PHAM_VI.has(it.pham_vi)) err(`'pham_vi' lạ: ${it.pham_vi}`);
  const daDoc = String(it.da_doc_mat_giay ?? "").trim();
  if (PHAM_VI_CO_BIEN.has(it.pham_vi) && !daDoc)
    err(`pham_vi «${it.pham_vi}» có vùng biển nhưng thiếu 'da_doc_mat_giay' — tờ chưa đọc mặt giấy không được hiện ảnh`);
  const neuBien = `${it.ten ?? ""} | ${it.tac_gia ?? ""}`.match(TEN_NEU_BIEN);
  if (neuBien && !daDoc) err(`nhan đề hoặc tác giả nêu «${neuBien[0]}» nhưng thiếu 'da_doc_mat_giay'`);
  if (!daDoc && !(it.khung_hinh === "dat-lien" && NGAY.test(String(it.ngay_xem_khung ?? ""))))
    err("chưa có kết quả xem khung hình: cần 'khung_hinh' = «dat-lien» kèm 'ngay_xem_khung', hoặc 'da_doc_mat_giay'");
  if (it.khung_hinh != null && it.khung_hinh !== "dat-lien" && it.khung_hinh !== "co-bien") err(`'khung_hinh' lạ: ${it.khung_hinh}`);
  if (it.khung_hinh === "co-bien" && !daDoc) err("khung hình có biển nhưng thiếu 'da_doc_mat_giay'");
  const kq = KET_QUA.get(it.id);
  if (DANG_GIU.has(it.id)) err("tờ này đang nằm ở danh sách chờ đọc mặt giấy, không được hiện ảnh");
  if (kq?.ket_luan === "giu") err(`kết quả đọc mặt giấy là «giu»: ${String(kq.ly_do).slice(0, 80)}`);
  if (kq?.co_bien && it.khung_hinh !== "co-bien") err("kết quả đọc ghi khung hình có biển nhưng 'khung_hinh' không phải «co-bien»");
  if (daDoc && kq?.ket_luan !== "nha") err("có 'da_doc_mat_giay' nhưng không có bản ghi «nha» trong kho-ban-do-xua-ket-qua-doc-mat-giay.json");
  if (daDoc && !(/^\d{4}-\d{2}-\d{2}/.test(daDoc) && /Hoàng Sa/.test(daDoc) && /Trường Sa/.test(daDoc)))
    err("'da_doc_mat_giay' phải mở đầu bằng ngày đọc và nêu điều đã thấy ở vùng Hoàng Sa, Trường Sa");
  if (!GIAY_PHEP.test(String(it.anh_giay_phep ?? ""))) err(`giấy phép ngoài danh sách: ${it.anh_giay_phep}`);
  const xau = String(it.anh_nguon ?? "").match(XUAT_XU_XAU);
  if (xau) err(`xuất xứ ảnh không đạt: «${xau[0]}» trong 'anh_nguon'`);
  if (ids.has(it.id)) err("trùng id");
  ids.add(it.id);
  for (const k of ["ten", "anh_nguon"]) {
    const s = String(it[k] ?? "").normalize("NFC");
    const m = s.match(DUONG_LUOI_BO) ?? s.match(QUAN_DAO);
    if (m) err(`bộ lọc chủ quyền: «${m[0]}» trong '${k}'`);
  }
});

if (errors.length) {
  console.error(`❌ validate_kho_ban_do_xua: ${errors.length} lỗi trên ${items.length} bản đồ`);
  for (const e of errors.slice(0, 60)) console.error("  - " + e);
  if (errors.length > 60) console.error(`  … và ${errors.length - 60} lỗi nữa`);
  process.exit(1);
}
console.log(`✅ validate_kho_ban_do_xua: ${items.length} bản đồ đủ trường, giấy phép và xuất xứ đạt, không tờ nào dính bộ lọc chủ quyền`);
