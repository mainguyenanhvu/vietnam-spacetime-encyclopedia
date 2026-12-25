// Validator «Hành trình lịch sử» (chế độ hoá thân):
// - mỗi chặng có tieu_de + loi_dan + figure_id (khớp builder figures3d.ts);
// - battle_id (nếu có) phải trỏ tới file trong public/data/battles/;
// - lien_quan_tinh khớp slug tỉnh; nguon[] có >=1 nguồn chính sử ngoài wiki;
// - trang_thai ∈ {draft, reviewed};
// - ảnh: «anh_tu» ("<tệp>#<id>") phải trỏ tới mục có thật mang đủ anh +
//   anh_nguon + anh_giay_phep; ảnh khai thẳng phải đủ bốn trường và dùng bề
//   rộng thumbnail Commons còn chạy;
// - mỗi chặng phải có vị trí đọc được từ «vi_tri_tu» hoặc «anh_tu» (bản đồ lộ
//   trình không được thiếu chấm nào).
// Chạy: node scripts/validate_journey.mjs
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const FILE = join(ROOT, "public", "data", "journey", "hanh-trinh.json");
const PROV = join(ROOT, "public", "data", "provinces");
const BATTLES = join(ROOT, "public", "data", "battles");
const MODULE = join(ROOT, "src", "figures3d.ts");

let errors = 0;
const fail = (where, msg) => {
  console.error(`❌ ${where}: ${msg}`);
  errors++;
};
const isWiki = (s) => /wikipedia\.org|wikimedia\.org|\bwiki\b/i.test(s);

const DATA = join(ROOT, "public", "data");
const ANH_COMMONS = /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\//;
const TRANG_ANH = /https:\/\/commons\.wikimedia\.org\/wiki\/File:\S+/;
// Commons chỉ phục vụ vài mốc bề rộng thumbnail; mốc khác trả lỗi 4xx.
const BE_RONG_CHAY = new Set(["330", "500", "960", "1280"]);
const tepDaDoc = new Map();

/** "<tệp dưới public/data>#<id>" → { muc } hoặc { loi }. */
function docThamChieu(ref) {
  const m = /^([a-z0-9][a-z0-9_/-]*\.json)#([a-z0-9][a-z0-9-]*)$/.exec(String(ref ?? ""));
  if (!m) return { loi: `tham chiếu "${ref}" sai dạng "<tệp>.json#<id>"` };
  const [, tep, id] = m;
  if (!tepDaDoc.has(tep)) {
    const p = join(DATA, tep);
    let muc = null;
    if (existsSync(p)) {
      try {
        muc = JSON.parse(readFileSync(p, "utf8")).items ?? null;
      } catch {
        muc = null;
      }
    }
    tepDaDoc.set(tep, Array.isArray(muc) ? muc : null);
  }
  const ds = tepDaDoc.get(tep);
  if (!ds) return { loi: `tệp "${tep}" không có hoặc không có mảng items` };
  const muc = ds.find((x) => x.id === id);
  if (!muc) return { loi: `không có mục "${id}" trong ${tep}` };
  return { muc };
}

function kiemAnh(w, it) {
  const coThang = Boolean(it.anh || it.anh_nguon || it.anh_giay_phep);
  if (it.anh_tu && coThang) {
    fail(w, "khai cả anh_tu lẫn anh/anh_nguon/anh_giay_phep — chỉ chọn một");
    return false;
  }
  if (it.anh_tu) {
    const r = docThamChieu(it.anh_tu);
    if (r.loi) return fail(w, `anh_tu: ${r.loi}`), false;
    const thieu = ["anh", "anh_nguon", "anh_giay_phep"].filter((k) => !r.muc[k]);
    if (thieu.length) return fail(w, `anh_tu "${it.anh_tu}": mục thiếu ${thieu.join(", ")}`), false;
    if (!TRANG_ANH.test(r.muc.anh_nguon))
      return fail(w, `anh_tu "${it.anh_tu}": anh_nguon thiếu đường dẫn trang ảnh Commons`), false;
    return true;
  }
  if (!coThang) return false;
  const thieu = ["anh", "anh_nguon", "anh_giay_phep", "anh_chu_thich"].filter((k) => !it[k]);
  if (thieu.length) return fail(w, `ảnh khai thẳng thiếu ${thieu.join(", ")}`), false;
  if (!ANH_COMMONS.test(it.anh)) fail(w, "anh phải là tệp trên upload.wikimedia.org/wikipedia/commons");
  if (!TRANG_ANH.test(it.anh_nguon)) fail(w, "anh_nguon thiếu đường dẫn trang ảnh Commons (ghi công bắt buộc)");
  const rong = /\/(\d+)px-[^/]+$/.exec(it.anh)?.[1];
  if (rong && !BE_RONG_CHAY.has(rong)) fail(w, `bề rộng thumbnail ${rong}px không nằm trong mốc Commons còn chạy`);
  return true;
}

function kiemViTri(w, it) {
  const ref = it.vi_tri_tu ?? it.anh_tu;
  if (!ref) return fail(w, "không có vi_tri_tu hay anh_tu — chặng thiếu vị trí trên bản đồ lộ trình");
  const r = docThamChieu(ref);
  if (r.loi) return fail(w, `vị trí: ${r.loi}`);
  const { lon, lat } = r.muc;
  if (typeof lon !== "number" || typeof lat !== "number" || !Number.isFinite(lon) || !Number.isFinite(lat))
    return fail(w, `vị trí: mục "${ref}" không có lon/lat dạng số`);
  if (lon < 102 || lon > 118 || lat < 6 || lat > 23.5)
    fail(w, `vị trí: (${lon}, ${lat}) của "${ref}" nằm ngoài khung Việt Nam`);
}

if (!existsSync(FILE)) {
  console.error("❌ thiếu public/data/journey/hanh-trinh.json: panel «Hành trình lịch sử» đọc tệp này.");
  process.exit(1);
}
const slugs = new Set(
  readdirSync(PROV).filter((f) => f.endsWith(".json")).map((f) => f.replace(".json", "")),
);
const moduleSrc = existsSync(MODULE) ? readFileSync(MODULE, "utf8") : null;

const { items } = JSON.parse(readFileSync(FILE, "utf8"));
if (!Array.isArray(items) || items.length === 0) fail("journey", "items rỗng: không có chặng nào để kiểm");
const seen = new Set();
let coAnh = 0;
for (const it of Array.isArray(items) ? items : []) {
  const w = `journey/${it.id ?? "(thiếu id)"}`;
  if (!it.id) fail(w, "thiếu id");
  if (it.id && seen.has(it.id)) fail(w, "id trùng");
  seen.add(it.id);
  if (!it.tieu_de) fail(w, "thiếu tieu_de");
  if (!it.loi_dan) fail(w, "thiếu loi_dan");
  if (!it.figure_id) fail(w, "thiếu figure_id");
  else if (moduleSrc && !moduleSrc.includes(`"${it.figure_id}"`))
    fail(w, `figure_id "${it.figure_id}" không có builder trong figures3d.ts`);
  if (it.battle_id && !existsSync(join(BATTLES, `${it.battle_id}.json`)))
    fail(w, `battle_id "${it.battle_id}" không có file trong public/data/battles/`);
  if (Array.isArray(it.lien_quan_tinh))
    for (const s of it.lien_quan_tinh)
      if (!slugs.has(s)) fail(w, `slug tỉnh "${s}" không tồn tại`);
  if (!["draft", "reviewed"].includes(it.trang_thai))
    fail(w, "trang_thai phải là draft|reviewed");
  if (!Array.isArray(it.nguon) || it.nguon.length === 0) fail(w, "thiếu nguon[]");
  else if (!it.nguon.some((s) => !isWiki(s)))
    fail(w, "TẤT CẢ nguồn đều là wiki — cần >=1 nguồn chính sử");
  if (kiemAnh(w, it)) coAnh++;
  kiemViTri(w, it);
}

if (errors) {
  console.error(`\n❌ ${errors} lỗi hành trình lịch sử.`);
  process.exit(1);
}
console.log(`\n✅ Hành trình lịch sử hợp lệ: ${items.length} chặng, ${coAnh} chặng có ảnh, đủ vị trí.`);
