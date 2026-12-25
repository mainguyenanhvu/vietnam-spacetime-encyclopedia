// Cổng của «Học sử»: public/data/games/bai-hoc.json.
//
// Mỗi thẻ phải dẫn về mục có thật trong kho (`tu`: "tệp#id"), và mọi con số trong
// câu hỏi, đáp án, lời giải phải có mặt trong mục được dẫn. Đây là chỗ bắt được
// năm tháng do người soạn điền từ trí nhớ: câu hỏi sai năm vẫn đúng cú pháp.
//
//   node scripts/validate_bai_hoc.mjs [đường dẫn tệp khác để kiểm bản nháp]
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const GOC = join(dirname(fileURLToPath(import.meta.url)), "..");
const TEP = process.argv[2] ?? join(GOC, "public/data/games/bai-hoc.json");
const doc = (p) => JSON.parse(readFileSync(p, "utf8"));

const loi = [];
const khoTep = new Map();
function mucTheoMa(ma) {
  const [tep, id] = String(ma).split("#");
  if (!khoTep.has(tep)) {
    const p = join(GOC, "public/data", tep ?? "");
    const bang = new Map();
    if (tep && existsSync(p)) {
      const j = doc(p);
      // Vỏ của tệp lớp phủ cũng có `id`, nên gom cả vỏ lẫn mọi mảng bên trong.
      const ds = Array.isArray(j) ? j : [j, ...Object.values(j).filter(Array.isArray).flat()];
      for (const m of ds) if (m?.id) bang.set(m.id, m);
    }
    khoTep.set(tep, bang);
  }
  return khoTep.get(tep).get(id);
}
// Dấu chấm giữa hai cụm ba chữ số là dấu ngăn hàng nghìn, không phải ngày tháng.
const cacSo = (s) => (String(s).replace(/(\d)\.(?=\d{3}(?!\d))/g, "$1").match(/\d+/g) ?? []).map((x) => String(Number(x)));

const { chuong } = doc(TEP);
if (!Array.isArray(chuong) || !chuong.length) loi.push("thiếu mảng chuong[]");
const idDung = new Set();
let soThe = 0;
const demKieu = {};
for (const c of chuong ?? []) {
  for (const k of ["id", "ten", "thoi_gian", "mo_ta"]) if (!c[k]) loi.push(`chương ${c.id ?? "?"}: thiếu ${k}`);
  for (const b of c.bai ?? []) {
    const o = `${c.id}/${b.id}`;
    if (idDung.has(b.id)) loi.push(`${o}: id bài trùng`);
    idDung.add(b.id);
    if (!b.ten || !b.kien_thuc) loi.push(`${o}: thiếu ten hoặc kien_thuc`);
    if (!Array.isArray(b.the) || b.the.length < 6) loi.push(`${o}: cần ít nhất 6 thẻ`);
    const nguonBai = new Set();
    (b.the ?? []).forEach((t, i) => {
      soThe++;
      demKieu[t.kieu] = (demKieu[t.kieu] ?? 0) + 1;
      const at = `${o}[${i}] ${t.kieu}`;
      if (!t.cau) loi.push(`${at}: thiếu cau`);
      const muc = (t.tu ?? []).map((ma) => {
        const m = mucTheoMa(ma);
        if (!m) loi.push(`${at}: không có mục ${ma}`);
        return m;
      });
      if (!muc.length) loi.push(`${at}: thiếu tu[]`);
      (t.tu ?? []).forEach((ma) => nguonBai.add(ma));
      const van = JSON.stringify(muc.filter(Boolean));
      const soCo = new Set(cacSo(van));
      const { tu: _tu, kieu: _k, lon: _x, lat: _y, nhieu: _n, ...noi } = t;
      for (const n of new Set(cacSo(JSON.stringify(noi))))
        if (!soCo.has(n)) loi.push(`${at}: số ${n} không có trong ${(t.tu ?? []).join(", ")}`);
      if (t.kieu === "chon" || t.kieu === "dien") {
        const lc = [t.dap_an, ...(t.nhieu ?? [])];
        if (!t.dap_an || lc.length !== 4 || new Set(lc).size !== 4) loi.push(`${at}: cần đúng 4 lựa chọn khác nhau`);
        if (t.kieu === "dien" && !t.cau.includes("___")) loi.push(`${at}: câu điền thiếu ___`);
        if (!t.giai_thich) loi.push(`${at}: thiếu giai_thich`);
      } else if (t.kieu === "dung-sai") {
        if (typeof t.dung !== "boolean" || !t.giai_thich) loi.push(`${at}: thiếu dung hoặc giai_thich`);
      } else if (t.kieu === "sap-xep") {
        const nam = (t.thu_tu ?? []).map((x) => x.nam);
        if (nam.length < 3 || nam.some((n) => typeof n !== "number") || nam.some((n, k) => k && n <= nam[k - 1]))
          loi.push(`${at}: thu_tu phải tăng nghiêm ngặt theo nam`);
      } else if (t.kieu === "ghep") {
        const cap = t.cap ?? [];
        if (cap.length < 3 || new Set(cap.map((x) => x[0])).size !== cap.length || new Set(cap.map((x) => x[1])).size !== cap.length)
          loi.push(`${at}: cần ≥3 cặp, hai vế không lặp`);
      } else if (t.kieu === "ban-do") {
        const g = muc[0];
        if (!g || g.lon !== t.lon || g.lat !== t.lat) loi.push(`${at}: lon/lat phải chép từ mục dẫn đầu tiên`);
        if (!t.ten_diem) loi.push(`${at}: thiếu ten_diem`);
      } else loi.push(`${at}: kiểu lạ`);
    });
    // Phần đọc trước bài được kiểm số theo toàn bộ mục mà bài đó dẫn.
    const soBai = new Set(cacSo(JSON.stringify([...nguonBai].map(mucTheoMa))));
    for (const n of new Set(cacSo(b.kien_thuc ?? "")))
      if (!soBai.has(n)) loi.push(`${o}: kien_thuc có số ${n} ngoài các mục đã dẫn`);
  }
}
if (loi.length) {
  console.error(`❌ validate_bai_hoc: ${loi.length} lỗi`);
  for (const l of loi.slice(0, 80)) console.error("  - " + l);
  process.exit(1);
}
console.log(`✅ validate_bai_hoc: ${chuong.length} chương · ${idDung.size} bài · ${soThe} thẻ (${Object.entries(demKieu).map(([k, v]) => `${k} ${v}`).join(", ")})`);
