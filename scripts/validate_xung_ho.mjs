// Cách gọi nhân vật trong chữ HIỆN RA cho người đọc.
//
// Lớp lỗi (chủ dự án bác 2026-12-25, câu «Chiến công nào gắn với tên này?»):
// đại từ chỉ định gọi trống không một người — «tên này», «ông này», «bà này»,
// «người này», «cái tên duy nhất…». «Tên» đứng trước «này» đọc ra loại từ chỉ
// người bị coi thường, không dùng cho anh hùng và các bậc tiền bối. Chữ đúng:
// nêu đích danh hoặc nêu danh xưng («Mẹ Việt Nam anh hùng Nguyễn Thị Thứ»).
//
// ĐỎ  = các mẫu trên, ở trường hiện ra của dữ liệu và ở chuỗi trong mã nguồn.
// VÀNG = «ông ta», «bà ta», «cô ta», «anh ta», «hắn», «y + động từ»: in số ca,
//        không chặn. Lượt quét 2026-12-25: các ca còn lại đều chỉ tướng lĩnh đối
//        phương hoặc nhân vật phản diện trong truyện kể.
//
// Không quét: `literature/` (nguyên văn tác phẩm), `_index/` (tệp sinh), và các
// trường trích nguyên văn hoặc không render (`doan`, `loi_trich`, nguồn,
// `ghi_chu_bien_tap`).
//
// Chạy: node scripts/validate_xung_ho.mjs        (VE_GOC=<thư mục> để quét cây khác)
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const GOC = process.env.VE_GOC ?? join(dirname(fileURLToPath(import.meta.url)), "..");

const DO = [
  /(?<![\p{L}])(?:tên|ông|bà|cô|lão|mụ|gã|thằng) này(?![\p{L}])/iu,
  /(?<![\p{L}])(?<!(?:hai|ba|bốn|năm|sáu|bảy|tám|chín|mười|những|các|lớp|số|nhóm|mấy|nhiều|\d) )người này(?![\p{L}])/iu,
  /(?<![\p{L}])cái tên (?:duy nhất|nổi bật|sáng giá|quen thuộc)/iu,
];
const VANG = /(?<![\p{L}])(?:ông ta|bà ta|cô ta|anh ta|hắn|[Yy] (?:bị|đã|cho|phải|sai|đem|bèn|liền|vốn|là))(?![\p{L}])/u;

const TRUONG_BO = new Set([
  "ghi_chu_bien_tap",
  "doan",
  "loi_trich",
  "nguon",
  "sources",
  "nguon_trich",
  "nguon_chinh",
  "ly_do",
]);

const loi = [];
let vang = 0;
let soChuoi = 0;

function soat(chu, noi) {
  soChuoi++;
  const s = chu.normalize("NFC");
  for (const re of DO) {
    const m = s.match(re);
    if (m) loi.push(`❌ ${noi}: «${s.slice(Math.max(0, m.index - 40), m.index + m[0].length + 30)}»`);
  }
  if (VANG.test(s)) vang++;
}

function duyet(v, noi) {
  if (typeof v === "string") soat(v, noi);
  else if (Array.isArray(v)) v.forEach((x, i) => duyet(x, `${noi}[${x?.id ?? i}]`));
  else if (v && typeof v === "object")
    for (const [k, con] of Object.entries(v)) if (!TRUONG_BO.has(k)) duyet(con, `${noi}.${k}`);
}

function quetDuLieu(thuMuc) {
  if (!existsSync(thuMuc)) return;
  for (const f of readdirSync(thuMuc, { withFileTypes: true })) {
    const p = join(thuMuc, f.name);
    if (f.isDirectory()) {
      if (f.name !== "_index" && f.name !== "literature") quetDuLieu(p);
    } else if (f.name.endsWith(".json")) {
      duyet(JSON.parse(readFileSync(p, "utf8")), relative(GOC, p).replace(/\\/g, "/"));
    }
  }
}

/** Mã nguồn: bỏ dòng chú thích và phần chú thích cuối dòng, soát phần còn lại. */
function quetMa(tep) {
  if (!existsSync(tep)) return;
  const ten = relative(GOC, tep).replace(/\\/g, "/");
  let trongKhoi = false;
  readFileSync(tep, "utf8")
    .split(/\r?\n/)
    .forEach((dong, i) => {
      let d = dong;
      if (trongKhoi) {
        if (!d.includes("*/")) return;
        d = d.slice(d.indexOf("*/") + 2);
        trongKhoi = false;
      }
      d = d.replace(/\/\*.*?\*\//g, "");
      if (d.includes("/*")) {
        trongKhoi = true;
        d = d.slice(0, d.indexOf("/*"));
      }
      d = d.replace(/(^|[^:"'`])\/\/.*$/, "$1");
      if (/["'`>]/.test(d)) soat(d, `${ten}:${i + 1}`);
    });
}

quetDuLieu(join(GOC, "public", "data"));
const src = join(GOC, "src");
if (existsSync(src))
  for (const f of readdirSync(src)) if (f.endsWith(".ts")) quetMa(join(src, f));
quetMa(join(GOC, "index.html"));

if (loi.length) {
  for (const l of loi) console.error(l);
  console.error(`❌ validate_xung_ho: ${loi.length} chỗ gọi trống không một nhân vật (${soChuoi} chuỗi)`);
  process.exit(1);
}
console.log(`✅ validate_xung_ho: ${soChuoi} chuỗi hiện ra không có «tên này», «ông này», «người này»… (${vang} chuỗi dùng «ông ta», «hắn», «y»: không chặn)`);
