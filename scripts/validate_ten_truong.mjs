// Cổng tên trường: mục dùng `nguon`, tệp dùng `sources`, khoá GeoJSON ranh giới là snake_case.
// Mã đọc không còn nhận tên cũ, nên một mục viết theo tên cũ sẽ hiện ra mà không có nguồn.
// Chạy: node scripts/validate_ten_truong.mjs [thư mục dữ liệu]
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const GOC = process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), "..", "public", "data");
const CAM_O_MUC = ["sources", "nguon_chinh", "source"];
const loi = [];
let soTep = 0;
let soMuc = 0;

function duyet(thuMuc) {
  for (const e of readdirSync(thuMuc, { withFileTypes: true })) {
    const p = join(thuMuc, e.name);
    if (e.isDirectory()) {
      if (e.name !== "_index") duyet(p);
    } else if (/\.(geo)?json$/.test(e.name)) xet(p);
  }
}

function xet(p) {
  const ten = relative(GOC, p).replace(/\\/g, "/");
  const j = JSON.parse(readFileSync(p, "utf8"));
  soTep++;
  if (!Array.isArray(j) && "nguon_chinh" in j) loi.push(`${ten}: trường cấp tệp «nguon_chinh» phải là «sources»`);
  for (const [khoa, ds] of Object.entries(Array.isArray(j) ? { "": j } : j)) {
    if (!Array.isArray(ds)) continue;
    ds.forEach((m, i) => {
      if (!m || typeof m !== "object" || Array.isArray(m)) return;
      soMuc++;
      const muc = m.properties ?? m;
      for (const c of CAM_O_MUC)
        if (Array.isArray(muc[c])) loi.push(`${ten} ${khoa}[${i}] ${muc.id ?? muc.ten ?? ""}: «${c}» phải là «nguon»`);
    });
  }
  if (ten.startsWith("boundaries/")) {
    const sai = new Set(j.features.flatMap((f) => Object.keys(f.properties)).filter((k) => !/^[a-z][a-z0-9_]*$/.test(k)));
    for (const k of sai) loi.push(`${ten}: khoá «${k}» phải viết không dấu, chữ thường, nối bằng gạch dưới`);
  }
}

duyet(GOC);
if (loi.length) {
  for (const l of loi) console.error(`❌ ${l}`);
  process.exit(1);
}
console.log(`✅ Tên trường: ${soTep} tệp, ${soMuc} mục dùng đúng «nguon»/«sources»; khoá ranh giới không dấu`);
