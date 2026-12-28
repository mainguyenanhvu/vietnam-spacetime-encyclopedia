// Cổng cho public/data/_index/thoi-ky.json: khớp đúng thứ build_thoi_ky.mjs soạn từ dữ
// liệu hiện tại.
import { existsSync, readFileSync } from "node:fs";
import { TEP, dungThoiKy } from "./build_thoi_ky.mjs";

const moi = await dungThoiKy();
const cu = existsSync(TEP) ? JSON.parse(readFileSync(TEP, "utf8")) : { ky: {} };
const lech = Object.keys(moi.ky).filter((k) => moi.ky[k] !== cu.ky[k]);
if (lech.length || Object.keys(cu.ky).length !== Object.keys(moi.ky).length) {
  console.error(`❌ validate_thoi_ky: thoi-ky.json lệch dữ liệu gốc ở ${lech.join(", ") || "danh sách thời kỳ"} — chạy lại: node scripts/build_thoi_ky.mjs`);
  process.exit(1);
}
console.log(`✅ validate_thoi_ky: ${Object.keys(moi.ky).length} thời kỳ khớp dữ liệu gốc`);
