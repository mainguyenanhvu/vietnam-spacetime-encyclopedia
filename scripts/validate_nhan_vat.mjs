// Cổng của danh bạ nhân vật và kho truyện:
//   1. _index/nhan-vat.json khớp dữ liệu nguồn (build_nhan_vat.mjs --kiem);
//   2. nhan-vat-bo-sung.json và truyen-co-tich.json đủ trường, có nguồn dạng
//      «Cơ quan — Tiêu đề — https://…», thời kỳ và vai nằm trong danh mục;
//   3. không lọt trường nội bộ (bang_chung, ghi_chu_bien_tap) ra dữ liệu công khai.
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { THOI_KY, VAI } from "./build_nhan_vat.mjs";

const DIR = dirname(fileURLToPath(import.meta.url));
const doc = (p) => JSON.parse(readFileSync(join(DIR, "..", "public", "data", p), "utf8")).items;
const loi = [];
const r = spawnSync(process.execPath, [join(DIR, "build_nhan_vat.mjs"), "--kiem"], { encoding: "utf8" });
if (r.status !== 0) loi.push(r.stderr.trim());

const ky = new Set(THOI_KY.map(([id]) => id));
const vai = new Set(VAI.map(([id]) => id));
function kiem(tep, them) {
  const ds = doc(tep);
  const id = new Set();
  for (const m of ds) {
    const o = `${tep}#${m.id}`;
    if (!/^[a-z0-9-]+$/.test(m.id ?? "")) loi.push(`${o}: id sai dạng`);
    if (id.has(m.id)) loi.push(`${o}: id trùng`);
    id.add(m.id);
    for (const k of ["ten", "mo_ta"]) if (!m[k]?.trim()) loi.push(`${o}: thiếu ${k}`);
    if (!Array.isArray(m.nguon) || !m.nguon.length) loi.push(`${o}: thiếu nguon`);
    for (const n of m.nguon ?? []) if (!/^\S.* — .+ — https?:\/\/\S+$/.test(n)) loi.push(`${o}: nguồn sai dạng «${n}»`);
    for (const k of ["bang_chung", "ghi_chu_bien_tap"]) if (k in m) loi.push(`${o}: lọt trường nội bộ ${k}`);
    them(m, o);
  }
  return ds.length;
}
const a = kiem("figures/nhan-vat-bo-sung.json", (m, o) => {
  if (!ky.has(m.thoi_ky)) loi.push(`${o}: thoi_ky lạ «${m.thoi_ky}»`);
  if (!vai.has(m.vai)) loi.push(`${o}: vai lạ «${m.vai}»`);
});
const b = kiem("literature/truyen-co-tich.json", (m, o) => {
  if (!Array.isArray(m.ke) || m.ke.length < 3) loi.push(`${o}: cần ít nhất 3 đoạn kể`);
});
const danhBa = JSON.parse(readFileSync(join(DIR, "..", "public", "data", "_index", "nhan-vat.json"), "utf8"));
const kho = new Map();
const muc = (tep, id) => {
  if (!kho.has(tep)) kho.set(tep, new Map(doc(tep).map((m) => [m.id, m])));
  return kho.get(tep).get(id);
};
const coNguonThat = (n) => {
  const tinh = /^Hồ sơ tỉnh.*provinces\/([a-z-]+)\.json/.exec(n)?.[1];
  if (!tinh) return n.trim() !== "";
  try {
    return JSON.parse(readFileSync(join(DIR, "..", "public", "data", "provinces", `${tinh}.json`), "utf8")).sources?.length > 0;
  } catch {
    return false;
  }
};
// Địa chỉ #nhan-vat/<id> chỉ mang id: hai người chung id thì một người không mở được.
const chuId = new Map();
for (const n of danhBa.nguoi) {
  const o = `danh bạ ${n.tep}#${n.id}`;
  const hs = [`${n.tep}#${n.id}`, ...(n.them ?? [])];
  for (const h of hs) {
    const [tep, id] = h.split("#");
    if (chuId.has(id) && chuId.get(id) !== n) loi.push(`${o}: id «${id}» trùng với ${chuId.get(id).tep}#${chuId.get(id).id}`);
    chuId.set(id, n);
  }
  // Nguồn «Hồ sơ tỉnh…» trỏ vào chính kho dữ liệu; màn Nhân vật thay bằng sources[] của tỉnh đó.
  if (!hs.flatMap((h) => muc(...h.split("#"))?.nguon ?? []).some(coNguonThat)) loi.push(`${o}: không có nguồn nào hiện được trên hồ sơ`);
}
if (loi.length) {
  console.error(`❌ validate_nhan_vat: ${loi.length} lỗi`);
  for (const l of loi.slice(0, 60)) console.error("  - " + l);
  process.exit(1);
}
console.log(`✅ validate_nhan_vat: danh bạ khớp nguồn · ${a} nhân vật bổ sung · ${b} truyện`);
