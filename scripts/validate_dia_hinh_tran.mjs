// Cổng cho public/data/battles-dia-hinh/: mỗi trận có đúng một nền, mỗi nền có trận,
// tâm nền nằm trong vùng chiến sự của kho và điểm neo nằm trong khung sa đồ.
//   node scripts/validate_dia_hinh_tran.mjs [thư mục gốc dữ liệu]
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const GOC = process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), "..", "public", "data");
const NEN = join(GOC, "battles-dia-hinh");
const loi = [];
const tran = readdirSync(join(GOC, "battles"))
  .filter((f) => f.endsWith(".json") && !f.startsWith("_"))
  .map((f) => f.slice(0, -5));
const chiMuc = JSON.parse(readFileSync(join(NEN, "_index.json"), "utf8"));
if (!chiMuc.nguon?.length) loi.push("_index.json thiếu nguon");
for (const id of tran) if (!chiMuc.tran[id]) loi.push(`${id}: chưa có nền, chạy node scripts/build_dia_hinh_tran.mjs ${id}`);
for (const [id, m] of Object.entries(chiMuc.tran)) {
  if (!tran.includes(id)) loi.push(`${id}: có nền mà không có trận`);
  if (!existsSync(join(NEN, `${id}.png`))) loi.push(`${id}: thiếu tệp ${id}.png`);
  if (!(m.km > 0)) loi.push(`${id}: km = ${m.km}`);
  if (!(m.lon > 98 && m.lon < 118 && m.lat > 5 && m.lat < 25)) loi.push(`${id}: tâm ${m.lon}, ${m.lat} ngoài vùng 98–118 kinh, 5–25 vĩ`);
  if (!(m.cao?.[1] >= m.cao?.[0])) loi.push(`${id}: độ cao ${m.cao}`);
  for (const [ten, x, y] of m.neo ?? []) if (!(x >= 0 && x <= 1000 && y >= 0 && y <= 730)) loi.push(`${id}: neo ${ten} ở (${x}, ${y}) ngoài khung`);
}
if (loi.length) {
  for (const l of loi) console.error(`❌ validate_dia_hinh_tran: ${l}`);
  process.exit(1);
}
console.log(`✅ validate_dia_hinh_tran: ${tran.length} trận đều có nền địa hình`);
