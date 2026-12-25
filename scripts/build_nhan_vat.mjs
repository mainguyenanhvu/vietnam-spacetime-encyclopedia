// Sinh public/data/_index/nhan-vat.json — danh bạ nhân vật cho màn «Nhân vật».
//
// 20 lớp phủ mang người, thêm figures/danh-nhan.json và figures/nhan-vat-bo-sung.json.
// Bản ghi ở đây chỉ đủ để vẽ thẻ và lọc; hồ sơ đầy đủ nạp từ tệp gốc theo `tep` + `id`.
//
//   node scripts/build_nhan_vat.mjs [--kiem]     (--kiem: chỉ so với tệp trên đĩa)
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { CUNG_NGUOI, KY, LA_NAM, LA_NU, NAM, VAI_DANH_NHAN, VAI_LOP } from "./nhan-vat-chot-tay.mjs";

const DATA = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "data");
const RA = join(DATA, "_index", "nhan-vat.json");
const doc = (p) => JSON.parse(readFileSync(join(DATA, p), "utf8"));

// Thứ tự là thứ tự hiện trên màn hình. `den` là năm cuối của khoảng.
export const THOI_KY = [
  ["huyen-su", "Hồng Bàng – Văn Lang", null],
  ["au-lac-nam-viet", "Âu Lạc – Nam Việt", -111],
  ["bac-thuoc", "Nghìn năm Bắc thuộc", 904],
  ["tu-chu", "Họ Khúc, Ngô, Đinh, Tiền Lê", 1008],
  ["ly", "Nhà Lý", 1225],
  ["tran-ho", "Nhà Trần, nhà Hồ", 1407],
  ["lam-son-le-so", "Lam Sơn, Lê sơ", 1527],
  ["mac-le-trung-hung", "Mạc, Lê trung hưng", 1777],
  ["tay-son", "Tây Sơn", 1802],
  ["nguyen", "Nhà Nguyễn", 1858],
  ["chong-phap", "Chống Pháp 1858–1945", 1944],
  ["khang-chien", "Kháng chiến 1945–1975", 1975],
  ["hien-dai", "Từ 1975 đến nay", 9999],
  ["chua-ro", "Chưa rõ niên đại", null],
];
export const VAI = [
  ["vua", "Vua, chúa, hoàng tộc"],
  ["tuong", "Danh tướng"],
  ["nu-tuong", "Nữ tướng"],
  ["thu-linh", "Thủ lĩnh khởi nghĩa"],
  ["quan", "Quan lại, sứ thần"],
  ["hoc-gia", "Khoa bảng, học giả"],
  ["van-nghe", "Văn học, nghệ thuật"],
  ["khoa-hoc", "Khoa học, y học"],
  ["chi-si", "Chí sĩ, nhà cách mạng"],
  ["anh-hung-llvt", "Anh hùng, liệt sĩ"],
  ["thieu-nien", "Thiếu niên anh hùng"],
  ["me-vnah", "Mẹ Việt Nam Anh hùng"],
  ["tang-ni", "Thiền sư, cao tăng"],
  ["nhan-vat-truyen-thuyet", "Truyền thuyết, thành hoàng"],
  ["nghe-nhan", "Tổ nghề, nghệ nhân"],
  ["the-thao", "Thể thao"],
  ["khac", "Lĩnh vực khác"],
];
const iTK = Object.fromEntries(THOI_KY.map(([id], i) => [id, i]));
const iVai = Object.fromEntries(VAI.map(([id], i) => [id, i]));

/** lớp phủ → [vai mặc định, {loai: vai}, thời kỳ ép (tuỳ chọn)] */
const LOP = {
  "huyen-su-khai-quoc": ["nhan-vat-truyen-thuyet", {}, "huyen-su"],
  "vua-hoang-de": ["vua", { "danh-than": "quan" }],
  "danh-nhan-quan-su-co-trung-dai": ["tuong", { "nu-tuong": "nu-tuong", "khoi-nghia": "thu-linh", "thu-linh": "thu-linh", "tu-chu": "thu-linh" }],
  "danh-nhan-cac-trieu": ["hoc-gia", { vua: "vua", "van-hoc": "van-nghe", "y-hoc": "khoa-hoc", "khai-pha": "quan" }],
  "khoa-bang-danh-nhan": ["hoc-gia", { "quan-thanh-liem": "quan", "quan-dai-than": "quan", "danh-than": "quan" }],
  "su-than-ngoai-giao": ["quan", {}],
  "thien-su-cao-tang": ["tang-ni", {}],
  "danh-y-luong-y": ["khoa-hoc", {}],
  "nghia-si-can-vuong": ["thu-linh", {}, "chong-phap"],
  "chi-si-cach-mang": ["chi-si", {}],
  "danh-nhan-van-hoa-can-hien-dai": ["van-nghe", { "chi-si": "chi-si", "khoa-hoc-y": "khoa-hoc", "hoc-gia": "hoc-gia", "khoa-hoc": "khoa-hoc" }],
  "anh-hung-can-hien-dai": ["anh-hung-llvt", { "dai-tuong": "tuong", "tuong-linh-hien-dai": "tuong", "ah-lao-dong": "khac" }],
  "thieu-nien-anh-hung": ["thieu-nien", {}],
  "me-vnah": ["me-vnah", {}, "khang-chien"],
  "danh-nhan-dan-toc-thieu-so": ["khac", { "anh-hung-dtts": "anh-hung-llvt", "tri-thuc-dtts": "hoc-gia", "thu-linh": "thu-linh", "thu-linh-khoi-nghia": "thu-linh", "van-nghe-si-dan-toc": "van-nghe", "nghe-nhan-di-san": "nghe-nhan", "nha-cach-mang-dan-toc": "chi-si" }],
  "tri-thuc-khoa-hoc-tk20": ["khoa-hoc", { "hoc-gia": "hoc-gia", "nha-giao": "hoc-gia", "su-gia": "hoc-gia", su: "hoc-gia", "triet-gia": "hoc-gia", "ngon-ngu-hoc": "hoc-gia", "tu-dien-hoc": "hoc-gia", "dich-gia": "hoc-gia" }],
  "nghe-nhan-di-san": ["nghe-nhan", {}],
  "to-nghe-danh-than": ["nghe-nhan", { "thanh-hoang": "nhan-vat-truyen-thuyet" }],
  "thanh-hoang-danh-than": ["nhan-vat-truyen-thuyet", {}],
  "nha-the-thao-lich-su": ["the-thao", {}],
};
/** Mục là nơi chốn hoặc tập thể nằm trong lớp người. */
const BO_LOAI = new Set(["tuong-dai-me-vnah", "lang-nghe", "chu-quyen", "bieu-tuong-khang-chien"]);
const BO_TEN = /^(?:Văn Miếu|Tượng đài|Thành Bản Phủ|Khu di tích|Làng )/;

const LOAI_TK = {
  "khang-tong-ly": "ly", "khang-nguyen-tran": "tran-ho", "lam-son-le": "lam-son-le-so",
  "tay-son": "tay-son", "hau-tran-khang-minh": "lam-son-le-so",
};
const TU_KHOA = [
  [/hai bà trưng|bắc thuộc|chống (?:đông hán|nhà đường|đông ngô)/i, "bac-thuoc"],
  [/tây sơn/i, "tay-son"], [/lam sơn|lê sơ/i, "lam-son-le-so"],
  [/(?:thời|nhà|triều|đời) (?:hậu )?trần|nhà hồ|thời hồ/i, "tran-ho"],
  [/(?:thời|nhà|triều|đời) lý(?! nam)/i, "ly"],
  [/(?:thời|nhà|triều|đời) (?:ngô|đinh|tiền lê)/i, "tu-chu"],
  [/(?:thời|nhà|triều) mạc|lê trung hưng|chúa (?:trịnh|nguyễn)|lê – trịnh/i, "mac-le-trung-hung"],
  [/(?:thời|nhà|triều) nguyễn|gia long|minh mạng/i, "nguyen"],
  [/hùng vương|hồng bàng|văn lang|vua hùng|hùng duệ|huyền sử/i, "huyen-su"], [/an dương vương|âu lạc/i, "au-lac-nam-viet"],
];

function namDaiDien(m) {
  const s = [m.nam_sinh, m.nam_mat].every((n) => typeof n === "number") ? `${m.nam_sinh}–${m.nam_mat}` : String(m.nam_hien_thi || m.thoi_ky || m.nam_sinh || "");
  if (/TCN/.test(s)) return -Number(s.match(/(\d+)\s*(?:–\s*\d+\s*)?TCN/)?.[1] ?? 200);
  const tk = s.match(/(?:thế kỷ|the ky|tk)\s*([IVXL]+|\d{1,2})\b/i);
  const nam = (s.match(/\d{2,4}/g) ?? []).map(Number).filter((n) => n >= 39 && n <= 2030);
  if (nam.length && !(tk && nam.length === 1 && nam[0] <= 21)) {
    if (/^\s*\?/.test(s)) return nam[0] - 5;
    // Có cả năm sinh và năm mất: lấy tuổi 35, không vượt năm mất.
    if (nam.length >= 2 && nam[1] > nam[0] && nam[1] - nam[0] <= 110) return Math.min(nam[0] + 35, nam[1]);
    // Năm lẻ thường là năm đỗ, năm hy sinh hoặc năm phong; chỉ cộng tuổi khi đó là năm sinh.
    return /sinh|^\s*\d{4}\s*[–-]\s*(?:\?|,|$|nay)/i.test(s) || nam[0] === m.nam_sinh ? nam[0] + 30 : nam[0];
  }
  if (tk) {
    const lm = { I: 1, V: 5, X: 10, L: 50 };
    const g = /^\d/.test(tk[1]) ? Number(tk[1]) : [...tk[1].toUpperCase()].reduce((a, c, i, r) => a + (lm[c] < (lm[r[i + 1]] ?? 0) ? -lm[c] : lm[c]), 0);
    return (g - 1) * 100 + 50;
  }
  return null;
}
function thoiKy(m, ep) {
  if (m.thoi_ky && iTK[m.thoi_ky] !== undefined) return m.thoi_ky;
  if (ep) return ep;
  if (LOAI_TK[m.loai]) return LOAI_TK[m.loai];
  const chu = `${m.nam_hien_thi ?? ""} ${m.thoi_ky ?? ""}`;
  const n = namDaiDien(m);
  // Năm tháng cụ thể thắng từ khoá: «đời vua thứ 4 nhà Nguyễn, 1848–1883».
  if (n !== null && !/thế kỷ|the ky/i.test(chu)) return THOI_KY.find(([, , den]) => den !== null && n <= den)[0];
  for (const [re, id] of TU_KHOA) if (re.test(chu)) return id;
  if (n !== null) return THOI_KY.find(([, , den]) => den !== null && n <= den)[0];
  if (/đương đại|đang hoạt động|đổi mới|nghệ nhân ưu tú/i.test(chu)) return "hien-dai";
  if (/chống Mỹ/.test(chu)) return "khang-chien";
  if (/Tự Đức/.test(chu)) return "nguyen";
  // Không có năm sinh: lấy năm đầu tiên mà phần kể chiến công nêu.
  const ke = Number(`${m.chien_cong ?? ""} ${m.mo_ta ?? ""}`.match(/\b(?:18[5-9]\d|19\d\d|20[0-2]\d)\b/)?.[0] ?? NaN);
  if (ke) return THOI_KY.find(([, , den]) => den !== null && ke <= den)[0];
  return "chua-ro";
}
const sach = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const cat = (s, n) => (s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, "") + "…");
const chuan = (s) => sach(s).split(/ — | – (?=[A-ZĐ«])|\(/)[0].normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
const namSinh = (s) => String(s).match(/\d{3,4}/)?.[0] ?? "";
const NU = /(?:^|\s)(?:Thị|Bà|Mẹ|Quốc Mẫu|Thánh Mẫu|Mẫu Thượng|Nàng|Nương|công chúa|Công chúa|Công Chúa|hoàng hậu|Hoàng hậu|thái hậu|Thái hậu|phu nhân|Âu Cơ|Lê Chân|Hồ Đề|Phùng Há|chị em)(?:\s|$|,|\)|–)/u;

/** Các tên của một người: «Mai Hắc Đế (Mai Thúc Loan)» → hai tên. Chỉ nhận phần viết hoa mọi chữ. */
function cacTen(ten) {
  return ten
    .replace(/^(?:Nữ tướng|Hoàng đế|Vua|Đại tướng|Thiền sư|Hòa thượng|Thái hậu|Đại thi hào|Danh tướng)\s+/u, "")
    .split(/ — | – |[()«»,/]/)
    .map((x) => sach(x))
    .filter((x) => x.split(" ").length >= 2 && x.split(" ").every((w) => /^\p{Lu}/u.test(w)))
    .map(chuan)
    .filter((x) => !/^(?:to nghe|nu tuong|quoc cong|bac thuoc|hai ba|dong do|trung lam)/.test(x));
}
const cacNam = (s) => new Set(s.match(/\d{3,4}/g) ?? []);

/**
 * Một người nằm ở nhiều lớp (Mai Thúc Loan / Mai Hắc Đế) thành một thẻ; hồ sơ
 * còn lại ghi ở `them`. Chỉ gộp khi chung tên, chung thời kỳ và năm không
 * mâu thuẫn; từ thời chống Pháp trở đi phải trùng ít nhất một năm, vì người
 * trùng họ tên ở các lớp này là phổ biến.
 */
function gopTrung(ds) {
  const ra = [];
  const bang = new Map();
  for (const r of ds) {
    const tenR = cacTen(r.ten);
    const namR = cacNam(r.nam);
    const cu = tenR.flatMap((t) => bang.get(t) ?? []).find((c) => {
      if (c.tk !== r.tk || c.tep === r.tep) return false;
      const chung = [...cacNam(c.nam)].some((n) => namR.has(n));
      return chung || (r.tk < iTK["chong-phap"] && (!namR.size || !cacNam(c.nam).size || r.tk <= iTK["tu-chu"]));
    });
    if (cu) {
      cu.them = [...(cu.them ?? []), `${r.tep}#${r.id}`];
      if (!cu.anh && r.anh) cu.anh = r.anh;
      if (r.nu) cu.nu = 1;
      for (const t of tenR) if (!bang.get(t)?.includes(cu)) bang.set(t, [...(bang.get(t) ?? []), cu]);
      continue;
    }
    ra.push(r);
    for (const t of tenR) bang.set(t, [...(bang.get(t) ?? []), r]);
  }
  return ra;
}

const TINH = new Set(readdirSync(join(DATA, "provinces")).map((f) => f.replace(/\.json$/, "").replace(/-/g, " ")));
const kyCuaNam = (n) => THOI_KY.findIndex(([, , den]) => den !== null && n <= den);
/**
 * Trận đánh có nêu họ tên: khớp đủ dấu, nguyên từ, và năm trận nằm trong đời
 * người đó (thiếu năm sinh–mất thì cùng thời kỳ). Chỉ khớp tên thì đặc công
 * Trần Quang Khải sinh 1952 nhận trận Chương Dương 1285 (soát 2026-12-25).
 */
function ganTran(ds) {
  const tran = doc("overlays/chien-dich-tran-danh.json").items.filter((t) => typeof t.nam === "number")
    .map((t) => ({ id: t.id, nam: t.nam, chu: ` ${[t.ten, t.mo_ta, t.chi_huy, t.ket_qua].filter(Boolean).join(" · ")} `.normalize("NFC") }));
  for (const r of ds) {
    const hienDai = ["me-vnah", "anh-hung-llvt"].includes(VAI[r.vai][0]);
    const ten = (hienDai ? r.ten.replace(/\([^)]*\)/g, "") : r.ten).normalize("NFC").split(/ — | – |[()«»,/]/)
      .map((x) => sach(x).replace(/^(?:(?:Đại|Thượng|Trung|Thiếu) t(?:ướng|á)|Nữ tướng|Anh hùng(?: LLVTND| Lao động)?|Liệt sĩ|Hoàng đế|Vua|Mẹ Việt Nam Anh hùng)\s+/u, ""))
      .filter((x) => x.split(" ").length >= 2 && x.split(" ").every((w) => /^\p{Lu}/u.test(w)) && !TINH.has(chuan(x)) && !/^(?:Cần Vương|Tây Sơn|Lam Sơn)$/.test(x));
    if (!ten.length) continue;
    const nam = [...String(r.nam).matchAll(/\b\d{3,4}\b/g)].map((x) => Number(x[0]));
    const trongDoi = (n) => (nam.length >= 2 && nam[1] > nam[0] && nam[1] - nam[0] <= 110 ? n >= nam[0] + 8 && n <= nam[1] + 1 : /sinh/i.test(r.nam) && nam.length ? n >= nam[0] + 8 && n <= nam[0] + 90 : kyCuaNam(n) === r.tk);
    const kq = tran.filter((t) => trongDoi(t.nam) && ten.some((x) => new RegExp(`(?<!\\p{L}|[Đđ]ường |mòn |[Cc]hiến dịch |[Tt]hành phố |TP\\.? )${x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?! ?\\p{Lu})(?!\\p{L})`, "u").test(t.chu))).slice(0, 8).map((t) => t.id);
    if (kq.length) r.tran = kq;
  }
  return ds;
}

/** «overlays/x.json» + id → khoá dùng trong bảng chốt tay. */
const khoa = (tep, id) => `${tep.replace(/^.*\//, "").replace(/\.json$/, "")}#${id}`;

/** Gộp theo bảng CUNG_NGUOI; khoá không còn trong dữ liệu thì dừng, để bảng không cũ đi mà không ai biết. */
function gopTay(ds) {
  const bang = new Map(ds.map((r) => [khoa(r.tep, r.id), r]));
  const bo = new Set();
  for (const [chinh, ...phu] of CUNG_NGUOI) {
    const c = bang.get(chinh);
    if (!c) throw new Error(`nhan-vat-chot-tay: không có mục ${chinh}`);
    for (const k of phu) {
      const p = bang.get(k);
      if (!p) throw new Error(`nhan-vat-chot-tay: không có mục ${k}`);
      c.them = [...(c.them ?? []), `${p.tep}#${p.id}`];
      if (!c.anh && p.anh) c.anh = p.anh;
      if (p.nu) c.nu = 1;
      bo.add(p);
    }
  }
  return ds.filter((r) => !bo.has(r));
}

export function dung() {
  const ra = [];
  const theoTen = new Map();
  const them = (m, tep, vai, tk, ten, nam, mo) => {
    const k0 = khoa(tep, m.id);
    const nu = !LA_NAM.has(m.id) && (LA_NU.has(m.id) || NU.test(ten.split(" — ")[0]) || vai === "nu-tuong" || vai === "me-vnah");
    if (vai === "tuong" && nu) vai = "nu-tuong";
    vai = VAI_LOP[k0] ?? vai;
    const r = {
      id: m.id, tep, ten: sach(ten), nam: NAM[k0] ?? (vai === "me-vnah" && /^\d{4}$/.test(nam) ? "" : sach(nam)), tk: iTK[KY[k0] ?? tk], vai: iVai[vai],
      mo: cat(sach(mo), 130),
      ...(nu ? { nu: 1 } : {}),
      ...(m.anh && m.anh_muc !== "vi-tri" ? { anh: m.anh } : {}),
    };
    ra.push(r);
    const k = chuan(ten);
    theoTen.set(k, [...(theoTen.get(k) ?? []), r]);
  };
  for (const [lop, [vaiMd, bang, ep]] of Object.entries(LOP)) {
    for (const m of doc(`overlays/${lop}.json`).items) {
      if (!m.id || BO_LOAI.has(m.loai) || BO_TEN.test(m.ten)) continue;
      const nam = m.nam_hien_thi || m.thoi_ky || (m.nam_sinh ? `sinh ${m.nam_sinh}` : "");
      them(m, `overlays/${lop}.json`, bang[m.loai] ?? vaiMd, thoiKy(m, ep), m.ten, nam, m.mo_ta || m.chien_cong || m.cong_trang);
    }
  }
  const BS = "figures/nhan-vat-bo-sung.json";
  if (existsSync(join(DATA, BS)))
    for (const m of doc(BS).items) them(m, BS, m.vai, m.thoi_ky, m.ten, m.nam_hien_thi, m.mo_ta);
  // Danh nhân theo tỉnh: người đã có ở các lớp trên thì bỏ qua, trừ mục mà
  // bảng CUNG_NGUOI gộp (hồ sơ tỉnh bổ sung lời kể và nguồn).
  let trung = 0;
  const coTay = new Set(CUNG_NGUOI.flat());
  for (const m of doc("figures/danh-nhan.json").items) {
    const k0 = `danh-nhan#${m.id}`;
    const co = theoTen.get(chuan(m.ten)) ?? [];
    const ns = namSinh(m.ten);
    if (!coTay.has(k0) && !VAI_DANH_NHAN[m.id]) {
      if (co.some((r) => !ns || !namSinh(r.nam) || r.nam.includes(ns)) || co.length > 1) { trung++; continue; }
    }
    const nam = (m.ten.match(/\(([^)]*(?:\d|thế kỷ)[^)]*)\)/)?.[1] ?? "").replace(/^[^\d?]*,\s*(?=[\d?])/, "");
    them(m, "figures/danh-nhan.json", VAI_DANH_NHAN[m.id] ?? "khac", thoiKy({ nam_hien_thi: nam }), m.ten.replace(/\s*\([^)]*\d[^)]*\)\s*$/, ""), nam, m.gioi_thieu);
  }
  const gop = ganTran(gopTrung(gopTay(ra)));
  const thieuVai = gop.filter((r) => r.tep === "figures/danh-nhan.json" && !VAI_DANH_NHAN[r.id] && !coTay.has(`danh-nhan#${r.id}`));
  if (thieuVai.length) throw new Error(`nhan-vat-chot-tay: khai vai trong VAI_DANH_NHAN cho ${thieuVai.map((r) => `${r.id} («${r.ten}»)`).join(", ")}`);
  const co = gop.sort((a, b) => a.tk - b.tk || a.vai - b.vai);
  return { ghi_chu: "TỆP SINH RA bởi scripts/build_nhan_vat.mjs — đừng sửa tay.", thoi_ky: THOI_KY.map(([id, ten]) => ({ id, ten })), vai: VAI.map(([id, ten]) => ({ id, ten })), nguoi: co, trung };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { trung, ...j } = dung();
  const chuoi = JSON.stringify(j).replace(/\},\{"id"/g, '},\n{"id"') + "\n";
  if (process.argv.includes("--kiem")) {
    if (!existsSync(RA) || readFileSync(RA, "utf8").replace(/\r/g, "") !== chuoi) {
      console.error("❌ _index/nhan-vat.json lệch dữ liệu nguồn — chạy: node scripts/build_nhan_vat.mjs");
      process.exit(1);
    }
  } else writeFileSync(RA, chuoi);
  const dem = (k, b) => b.map((x, i) => `${x.ten} ${j.nguoi.filter((r) => r[k] === i).length}`).join(" · ");
  console.log(`${j.nguoi.length} nhân vật (${j.nguoi.filter((r) => r.anh).length} có ảnh, ${trung} mục danh-nhan.json đã có ở lớp phủ)\n${dem("tk", j.thoi_ky)}\n${dem("vai", j.vai)}\n${(chuoi.length / 1024).toFixed(0)} KB`);
}
