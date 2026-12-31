// `ghi_chu` là chữ người đọc thấy; nhật ký tra cứu nằm ở `ghi_chu_bien_tap`.
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DATA = path.join(path.dirname(fileURLToPath(import.meta.url)), "../public/data");
const VAN_NOI_BO =
  /tra thêm|chưa kết nối|nguồn cấm|wikipedia|webfetch|\bcurl\b|HTTP \d{3}|đừng sửa|\bagent\b|ánh xạ 20\d\d|(?:sửa|dị bản|tra lại|cập nhật) 20\d\d-\d\d-\d\d|🔎|không mở được|bị chặn/i;

const VAN_TRA_CUU = /\bneo theo\b|tạm neo|dù đã tìm|không tra được|cần tra thêm|đừng (?:chọn|gộp|xoá)|\bfetch\b|\bsearch\b|single source|\bkho ghi\b/i;

const tep = [
  ...readdirSync(path.join(DATA, "overlays")).filter((f) => f.endsWith(".json")).map((f) => `overlays/${f}`),
  "geo/don-vi-hanh-chinh-xua.json",
  "media/ban-do-co.json",
  "timeline/moc-lich-su.json",
  "timeline/nien-hieu.json",
  "timeline/tieu-su-ho-chi-minh.json",
];

let dem = 0;
const loi = [];
const duyet = (o, noi, id) => {
  if (Array.isArray(o)) return o.forEach((x, i) => duyet(x, noi, id || `[${i}]`));
  if (!o || typeof o !== "object") return;
  const ten = String(o.id ?? o.ten ?? id);
  for (const [k, v] of Object.entries(o)) {
    if (k === "ghi_chu" && typeof v === "string") {
      dem++;
      const m = VAN_NOI_BO.exec(v);
      if (m) loi.push(`${noi} · ${ten}: «${m[0]}» trong ghi_chu — …${v.slice(Math.max(0, m.index - 40), m.index + 60)}…`);
    } else if ((k === "mo_ta" || k === "dia_diem" || k === "xep_hang") && typeof v === "string") {
      const m = VAN_TRA_CUU.exec(v);
      if (m) loi.push(`${noi} · ${ten}: «${m[0]}» trong ${k}`);
    } else if (typeof v === "object") duyet(v, noi, ten);
  }
};
for (const t of tep) {
  const d = JSON.parse(readFileSync(path.join(DATA, t), "utf8"));
  // `ghi_chu` ở gốc tệp mô tả cả tệp, không màn nào in.
  if (!Array.isArray(d)) delete d.ghi_chu;
  duyet(d, t, "");
}
if (dem < 100) loi.push(`chỉ đọc được ${dem} trường ghi_chu: cấu trúc tệp đã đổi, cổng không còn đo đúng chỗ`);
for (const l of loi) console.error(`❌ ${l}`);
console.log(`${loi.length ? "❌" : "✅"} ghi_chu: ${dem} trường trong ${tep.length} tệp, ${loi.length} lỗi`);
process.exit(loi.length ? 1 : 0);
