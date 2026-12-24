// Cổng cho public/data/_index/trang-dau.json:
//  1. file khớp đúng thứ build_trang_dau.mjs sinh ra từ dữ liệu hiện tại
//     (mục gốc đổi ảnh, đổi giấy phép mà quên sinh lại thì đỏ);
//  2. mỗi thời kỳ trong PERIODS của src/main.ts có đúng một thẻ ảnh;
//  3. mọi ảnh nằm trên upload.wikimedia.org (CSP chỉ cho host này) và có đủ
//     nguồn + giấy phép.
// Chạy: node scripts/validate_trang_dau.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { dungTrangDau } from "./build_trang_dau.mjs";

const GOC = join(dirname(fileURLToPath(import.meta.url)), "..");
const TEP = join(GOC, "public", "data", "_index", "trang-dau.json");
const loi = [];

let ghi;
try {
  ghi = JSON.parse(readFileSync(TEP, "utf8"));
} catch (e) {
  console.error(`❌ validate_trang_dau: không đọc được ${TEP}: ${e.message}`);
  process.exit(1);
}

const moi = dungTrangDau();
if (JSON.stringify(ghi) !== JSON.stringify(moi))
  loi.push("trang-dau.json lệch dữ liệu gốc — chạy lại: node scripts/build_trang_dau.mjs");

const main = readFileSync(join(GOC, "src", "main.ts"), "utf8");
const khoi = main.slice(main.indexOf("const PERIODS"), main.indexOf("];", main.indexOf("const PERIODS")));
const idKy = [...khoi.matchAll(/\{\s*id:\s*"([^"]+)"/g)].map((m) => m[1]);
if (idKy.length < 10) loi.push(`đọc được ${idKy.length} thời kỳ từ src/main.ts — mẫu tìm PERIODS đã lệch`);
for (const id of idKy) if (!ghi.thoi_ky?.[id]) loi.push(`thời kỳ «${id}» chưa có thẻ ảnh`);
for (const id of Object.keys(ghi.thoi_ky ?? {}))
  if (!idKy.includes(id)) loi.push(`thẻ ảnh «${id}» không ứng với thời kỳ nào trong PERIODS`);

// CC BY buộc nêu tác giả cạnh ảnh; ghi-cong-anh.ts lấy tên từ phần đứng trước URL.
const tacGiaTrong = (nguon) =>
  String(nguon ?? "").replace(/^Wikimedia Commons\s*—\s*/, "").replace(/\s*·?\s*https:\/\/\S+.*$/, "").replace(/[\u200b\u200e\u200f]/g, "").trim();
for (const [nhom, bang] of [["thoi_ky", ghi.thoi_ky ?? {}], ["anh", ghi.anh ?? {}]])
  for (const [k, t] of Object.entries(bang)) {
    for (const truong of ["anh", "anh_goc"])
      if (!/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\//.test(t[truong] ?? ""))
        loi.push(`${nhom}.${k}.${truong}: không nằm trên upload.wikimedia.org`);
    for (const truong of ["chu_thich", "anh_nguon", "anh_giay_phep"])
      if (typeof t[truong] !== "string" || !t[truong].trim()) loi.push(`${nhom}.${k}: thiếu ${truong}`);
    if (/^cc by/i.test(t.anh_giay_phep ?? "") && !tacGiaTrong(t.anh_nguon))
      loi.push(`${nhom}.${k}: giấy phép ${t.anh_giay_phep} nhưng anh_nguon không nêu tác giả`);
  }

if (loi.length) {
  for (const l of loi) console.error(`❌ trang-dau: ${l}`);
  process.exit(1);
}
console.log(
  `✅ validate_trang_dau: ${Object.keys(ghi.thoi_ky).length} thẻ thời kỳ + ${Object.keys(ghi.anh).length} ảnh, khớp dữ liệu gốc, đủ nguồn và giấy phép.`,
);
