// Cổng của màn «Vì sao?»: public/data/vi-sao/vi-sao.json và _index/ngay-nay.json.
//
// Điểm và đường phải nằm trong khung hình của bước (lệch toạ độ thì điểm biến mất mà không lỗi
// nào nổ ra), mỗi bước có nguồn kèm địa chỉ, mỗi liên kết trỏ tới mục có thật.
//   node scripts/validate_vi_sao.mjs [tệp khác để kiểm bản nháp]
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { dung } from "./build_ngay_nay.mjs";

const DL = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "data");
const doc = (p) => JSON.parse(readFileSync(p, "utf8"));
const { items } = doc(process.argv[2] ?? join(DL, "vi-sao", "vi-sao.json"));
const loi = [];
const nguoi = new Set(doc(join(DL, "_index/nhan-vat.json")).nguoi.flatMap((n) => [n.id, ...(n.them ?? []).map((t) => t.split("#")[1])]));
const moHinh = new Set(doc(join(DL, "_index/mo-hinh.json")).items.map((m) => m.id));
const bai = new Set(doc(join(DL, "games/bai-hoc.json")).chuong.flatMap((c) => c.bai.map((b) => b.id)));
const CO = {
  tran: (id) => existsSync(join(DL, "battles", `${id}.json`)),
  "nhan-vat": (id) => nguoi.has(id),
  "mo-hinh": (id) => moHinh.has(id),
  "bai-hoc": (id) => bai.has(id),
};
const LOAI = ["thanh", "tran", "quan-ta", "quan-dich", "dao", "kho"];
const trong = (k, lon, lat) => lon >= k.tay && lon <= k.dong && lat >= k.nam && lat <= k.bac;

const ids = new Set();
for (const c of items) {
  if (ids.has(c.id)) loi.push(`${c.id}: id trùng`);
  ids.add(c.id);
  for (const k of ["cau_hoi", "mo_dau", "nam_hien_thi", "ket_luan", "chua_ro"]) if (!c[k]) loi.push(`${c.id}: thiếu ${k}`);
  if (!(c.buoc?.length >= 4)) loi.push(`${c.id}: cần ít nhất 4 bước`);
  for (const [i, b] of (c.buoc ?? []).entries()) {
    const o = `${c.id}[${i + 1}]`;
    const k = b.khung ?? {};
    if (!b.tieu_de || !b.loi) loi.push(`${o}: thiếu tieu_de hoặc loi`);
    if (!(k.dong > k.tay && k.bac > k.nam && k.tay > 95 && k.dong < 125 && k.nam > 3 && k.bac < 30)) loi.push(`${o}: khung không hợp lệ`);
    if (!b.nguon?.length || !b.nguon.some((n) => /https?:\/\//.test(n))) loi.push(`${o}: thiếu nguồn có địa chỉ`);
    for (const d of b.diem ?? []) {
      if (!LOAI.includes(d.loai)) loi.push(`${o}: loại điểm lạ «${d.loai}»`);
      if (!trong(k, d.lon, d.lat)) loi.push(`${o}: «${d.ten}» nằm ngoài khung`);
    }
    for (const d of b.duong ?? []) {
      if (!["ta", "dich"].includes(d.phe) || d.toa_do?.length < 2) loi.push(`${o}: đường thiếu phe hoặc thiếu điểm`);
      else if (!trong(k, ...d.toa_do.at(-1))) loi.push(`${o}: đầu mũi tên nằm ngoài khung`);
    }
    if (b.trich && (!b.trich.cau || !b.trich.tu)) loi.push(`${o}: trích dẫn thiếu câu hoặc xuất xứ`);
  }
  for (const l of c.lien_ket ?? []) if (!CO[l.loai]?.(l.id) || !l.ten) loi.push(`${c.id}: liên kết không có thật ${l.loai}:${l.id}`);
  const q = c.cau_kiem_tra ?? {};
  if (!q.cau || !q.dap_an || !q.giai_thich || new Set([q.dap_an, ...(q.nhieu ?? [])]).size !== 4) loi.push(`${c.id}: câu kiểm tra cần một đáp án và ba phương án khác nhau`);
}
if (JSON.stringify(dung()) !== JSON.stringify(doc(join(DL, "_index/ngay-nay.json")))) loi.push("_index/ngay-nay.json lệch dữ liệu: chạy node scripts/build_ngay_nay.mjs");

if (loi.length) {
  for (const l of loi) console.error(`❌ ${l}`);
  process.exit(1);
}
console.log(`✅ Vì sao?: ${items.length} câu hỏi, ${items.reduce((s, c) => s + c.buoc.length, 0)} bước; ngay-nay.json khớp dữ liệu`);
