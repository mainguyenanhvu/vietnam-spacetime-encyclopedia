// Cổng dữ liệu trang phục 54 dân tộc: đủ 54 mục, có nguồn mở được, và mọi kiểu áo, váy,
// khăn, tên màu đều nằm trong tập mà src/trang-phuc-ve.ts vẽ được. Kiểu hoặc màu lạ làm
// hình vẽ sai mà không báo lỗi, nên phải chặn ở đây.
// Chạy: node scripts/validate_trang_phuc.mjs [tệp]
import { readFileSync } from "node:fs";

const goc = new URL("..", import.meta.url);
const d = JSON.parse(readFileSync(process.argv[2] ?? new URL("public/data/trang-phuc/54-dan-toc.json", goc), "utf8"));
const ma = readFileSync(new URL("src/trang-phuc-ve.ts", goc), "utf8");
const MAU = new Set([...ma.match(/const MAU[^{]*\{([\s\S]*?)\};/)[1].matchAll(/"([^"]+)":/g)].map((m) => m[1]));
const AO = new Set(["tu-than", "xe-nguc", "cai-nach", "chui-dau", "ao-dai", "choang", "khong"]);
const DUOI = new Set(["vay-ong", "vay-quan", "vay-xoe", "quan", "kho"]);
const DAU = new Set(["khan-van", "khan-vuong", "khan-dung", "khan-piêu", "mu", "khong"]);
const loi = [];
const ids = new Set();
for (const x of d.items) {
  if (ids.has(x.id)) loi.push(`${x.id}: trùng id`);
  ids.add(x.id);
  if (!x.nguon?.length || x.nguon.some((n) => !n.ten || !/^https?:\/\//.test(n.url ?? ""))) loi.push(`${x.id}: thiếu nguồn hoặc nguồn không có URL`);
  if ((x.muc_chac === "thap") !== Boolean(x.ghi_chu_tu_lieu)) loi.push(`${x.id}: mức tư liệu «${x.muc_chac}» không khớp với ghi_chu_tu_lieu (mức thấp phải có câu ghi rõ cho người đọc)`);
  for (const [vai, b] of Object.entries({ nu: x.trang_phuc?.nu, nam: x.trang_phuc?.nam })) {
    if (!b) {
      if (vai === "nu") loi.push(`${x.id}: thiếu trang phục nữ`);
      continue;
    }
    if (!AO.has(b.ao.kieu)) loi.push(`${x.id}/${vai}: kiểu áo lạ «${b.ao.kieu}»`);
    if (!DUOI.has(b.duoi.kieu)) loi.push(`${x.id}/${vai}: kiểu váy, quần lạ «${b.duoi.kieu}»`);
    if (!DAU.has(b.dau.kieu)) loi.push(`${x.id}/${vai}: kiểu khăn lạ «${b.dau.kieu}»`);
    const yl = b.yem_that_lung ?? {};
    const mau = [b.ao, b.duoi, b.dau, yl.yem, yl.that_lung, ...(b.duoi.dai_hoa_van ?? [])].flatMap((k) => k?.mau ?? []);
    for (const m of mau) if (!MAU.has(m)) loi.push(`${x.id}/${vai}: màu «${m}» không có trong bảng màu`);
  }
}
if (d.items.length !== 54) loi.push(`có ${d.items.length} mục, cần đúng 54`);
if (loi.length) {
  console.error(`❌ ${loi.length} lỗi trang phục:\n   ${loi.slice(0, 30).join("\n   ")}`);
  process.exit(1);
}
console.log(`✅ Trang phục 54 dân tộc: ${d.items.length} mục, đủ nguồn, kiểu và màu đều vẽ được.`);
