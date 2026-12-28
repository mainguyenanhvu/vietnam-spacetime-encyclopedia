// Cổng cho public/data/_index/tinh-trang.json: phải khớp số đếm từ tệp gốc.
// `dungTinhTrang` cũng ném lỗi khi có mục không nguồn mà chưa được giải thích.
// Chạy: node scripts/validate_tinh_trang.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dungTinhTrang } from "./build_tinh_trang.mjs";

const TEP = fileURLToPath(new URL("../public/data/_index/tinh-trang.json", import.meta.url));
try {
  if (JSON.stringify(JSON.parse(readFileSync(TEP, "utf8"))) !== JSON.stringify(dungTinhTrang()))
    throw new Error("tinh-trang.json lệch dữ liệu gốc — chạy lại: node scripts/build_tinh_trang.mjs");
  console.log("✅ validate_tinh_trang: số liệu khớp dữ liệu gốc, mọi tệp có nguồn hoặc lời giải thích");
} catch (e) {
  console.error(`❌ validate_tinh_trang: ${e.message}`);
  process.exit(1);
}
