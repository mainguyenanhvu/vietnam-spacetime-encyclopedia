// Cổng của màn «Mô hình 3D»: danh mục khớp dữ liệu nguồn; mỗi mục có bộ dựng
// trong mã, có tên, lời giới thiệu và nguồn; mỗi bộ dựng di sản có mục trong danh mục.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { dungMoHinh } from "./build_mo_hinh.mjs";

const GOC = join(dirname(fileURLToPath(import.meta.url)), "..");
const doc = (p) => readFileSync(join(GOC, p), "utf8").replace(/\r\n/g, "\n");
const loi = [];
const moi = dungMoHinh();
if (doc("public/data/_index/mo-hinh.json") !== moi) loi.push("_index/mo-hinh.json không khớp nguồn — chạy: node scripts/build_mo_hinh.mjs");

const ma = (tep, dau, mau) => {
  const s = doc(tep);
  const i = s.indexOf(dau);
  if (i < 0) throw new Error(`${tep}: không thấy «${dau}»`);
  return new Set([...s.slice(i).matchAll(mau)].map((m) => m[1]));
};
const BO = {
  "di-san": ma("src/mo-hinh-di-san.ts", "export const DI_SAN_3D", /^  "([a-z0-9-]+)": \{/gm),
  "nhan-vat": ma("src/figures3d.ts", "const DS: Omit<Figure3DDef", /^  \{ id: "([a-z0-9-]+)"/gm),
  mau: ma("src/models3d.ts", "export const MODELS3D", /^  \{ id: "([a-z0-9-]+)"/gm),
};
const { items } = JSON.parse(moi);
const thay = new Set();
for (const m of items) {
  if (thay.has(m.id)) loi.push(`${m.id}: id trùng`);
  thay.add(m.id);
  if (!BO[m.ve]?.has(m.id)) loi.push(`${m.id}: không có bộ dựng «${m.ve}» trong src/`);
  for (const k of ["ten", "mo_ta"]) if (!m[k]?.trim()) loi.push(`${m.id}: thiếu ${k}`);
  if (!m.nguon.length) loi.push(`${m.id}: thiếu nguồn`);
}
for (const id of [...BO["di-san"], ...BO["nhan-vat"]]) if (!thay.has(id)) loi.push(`${id}: có bộ dựng mà không có trong danh mục, người xem không mở được`);
if (loi.length) {
  console.error(`❌ validate_mo_hinh: ${loi.length} lỗi\n` + loi.map((l) => "  - " + l).join("\n"));
  process.exit(1);
}
console.log(`✅ validate_mo_hinh: ${items.length} mô hình có bộ dựng, lời giới thiệu và nguồn`);
