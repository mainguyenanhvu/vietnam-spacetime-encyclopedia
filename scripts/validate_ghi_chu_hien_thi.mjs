// `ghi_chu` hiện ra cho người đọc (popup bản đồ, dòng thời gian, bảng đơn vị xưa).
// Nhật ký biên tập (tên công cụ, ngày sửa, việc còn dở) phải nằm ở
// `ghi_chu_bien_tap`, trường không nơi nào render.
// Chạy: node scripts/validate_ghi_chu_hien_thi.mjs
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const DATA = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "data");

const CHU_BIEN_TAP =
  /tra thêm|chưa kết nối|nguồn cấm|wikipedia|wikidata|WebFetch|curl|HTTP \d{3}|đừng sửa|agent|ánh xạ 20\d\d|20\d\d-\d\d-\d\d\s*[—:-]|🔎|không mở được|bị chặn/i;

// Lời dặn người biên tập viết ở thể mệnh lệnh, tên file dữ liệu và trạng thái
// duyệt: cùng lớp lỗi, lần quét 2026-12-24 bắt 15 mục ở moc-lich-su.json mà mẫu
// trên bỏ sót. Phân biệt hoa thường: «KHÔNG» viết hoa là dấu hiệu của lời dặn.
const LOI_DAN =
  /\.json|§9|\bdraft\b|den_nam|MỤC NHẠY CẢM|[Nn]êu cả hai|nêu chênh lệch|không tự chọn|KHÔNG tự chọn|không lặng lẽ|KHÔNG khẳng định|KHÔNG suy đoán|hiển thị rõ|Trình bày là|chữ số thập phân/;

const files = [
  ...readdirSync(join(DATA, "overlays")).filter((f) => f.endsWith(".json")).map((f) => `overlays/${f}`),
  "geo/don-vi-hanh-chinh-xua.json",
  "timeline/moc-lich-su.json",
  "timeline/nien-hieu.json",
];

const errors = [];
let count = 0;
for (const file of files) {
  const data = JSON.parse(readFileSync(join(DATA, file), "utf8"));
  const items = Array.isArray(data) ? data : (data.items ?? []);
  for (const item of items) {
    if (typeof item?.ghi_chu !== "string") continue;
    count++;
    const chu = item.ghi_chu.normalize("NFC");
    const hit = chu.match(CHU_BIEN_TAP) ?? chu.match(LOI_DAN);
    if (hit) errors.push(`❌ ${file}/${item.id ?? item.ten ?? item.nien_hieu}: «${hit[0]}»`);
  }
}

if (errors.length) {
  for (const e of errors) console.error(e);
  console.error(`❌ validate_ghi_chu_hien_thi: ${errors.length} mục có chữ biên tập trong ghi_chu (${count} ghi_chu, ${files.length} file)`);
  process.exit(1);
}
console.log(`✅ validate_ghi_chu_hien_thi: ${count} ghi_chu trên ${files.length} file không có chữ biên tập`);
