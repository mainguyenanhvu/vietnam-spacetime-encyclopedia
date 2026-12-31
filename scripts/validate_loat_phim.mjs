// Cổng loạt phim: mã trận phải có tệp sa đồ và có mặt trong lớp trận đánh, không lặp trong
// một loạt, năm không giảm. Thiếu một điều thì nút «Phần sau» dẫn tới màn báo lỗi hoặc sai trình tự.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DL = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "data");
const doc = (p) => JSON.parse(readFileSync(join(DL, p), "utf8"));
const nam = new Map(doc("overlays/chien-dich-tran-danh.json").items.map((x) => [x.id, x.nam]));
const loat = doc(process.argv[2] ?? "phim/loat.json").items;
const loi = [];
const ma = new Set();
for (const l of loat) {
  if (ma.has(l.id)) loi.push(`${l.id}: trùng mã loạt`);
  ma.add(l.id);
  if (!l.ten || l.phim.length < 2) loi.push(`${l.id}: thiếu tên hoặc ít hơn 2 phim`);
  if (new Set(l.phim).size !== l.phim.length) loi.push(`${l.id}: một trận xuất hiện hai lần`);
  l.phim.forEach((id, i) => {
    if (!nam.has(id) || !existsSync(join(DL, "battles", `${id}.json`))) loi.push(`${l.id}: không có trận «${id}»`);
    else if (i && nam.get(id) < nam.get(l.phim[i - 1])) loi.push(`${l.id}: «${id}» (${nam.get(id)}) đứng sau «${l.phim[i - 1]}» (${nam.get(l.phim[i - 1])})`);
  });
}
if (loi.length) {
  for (const x of loi) console.error(`❌ ${x}`);
  process.exit(1);
}
console.log(`✅ Loạt phim: ${loat.length} loạt, ${loat.reduce((s, l) => s + l.phim.length, 0)} lượt phim, đúng mã và đúng trình tự năm`);
