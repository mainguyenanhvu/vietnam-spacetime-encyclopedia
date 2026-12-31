// Cổng của public/data/media/to-dia-hinh.json: tệp khớp kết quả dựng lại, chỉ dẫn tới bản ghi
// Sudoc hoặc BnF, không quá năm 1954, không có tên gọi biển đảo trái bất biến chủ quyền.
import { readFileSync } from "node:fs";
import { dungToDiaHinh, RA } from "./build_to_dia_hinh.mjs";

const CAM = /paracel|pracel|spratl|nansha|xisha|mers? de (la )?chine|china sea/i;
const URL_BAN_GHI = /^https:\/\/(www\.sudoc\.fr\/[0-9]+[0-9X]|catalogue\.bnf\.fr\/ark:\/12148\/cb[0-9a-z]+)$/;
const loi = [];
const chu = readFileSync(RA, "utf8");
const { items, giay_phep } = JSON.parse(chu);
if (chu !== JSON.stringify(dungToDiaHinh().tep) + "\n") loi.push("lệch với kết quả dựng lại: chạy node scripts/build_to_dia_hinh.mjs");
if (!/Licence Ouverte/.test(giay_phep)) loi.push("thiếu dòng giấy phép Licence Ouverte");
const ids = new Set();
for (const t of items) {
  if (ids.has(t.id)) loi.push(`${t.id}: trùng id`);
  ids.add(t.id);
  if (t.nguon.length !== 1 || !URL_BAN_GHI.test(t.nguon[0])) loi.push(`${t.id}: nguon «${t.nguon}» không phải một bản ghi Sudoc hoặc BnF`);
  if (t.nam !== null && t.nam > 1954) loi.push(`${t.id}: năm ${t.nam} sau 1954`);
  if (CAM.test(t.ten)) loi.push(`${t.id}: tên tờ «${t.ten}» nêu biển đảo, phải đọc mặt giấy trước`);
}
if (loi.length) {
  console.error(`❌ validate_to_dia_hinh: ${loi.length} lỗi\n  - ${loi.slice(0, 40).join("\n  - ")}`);
  process.exit(1);
}
console.log(`✅ to-dia-hinh.json: ${items.length} bản ghi, chỉ dẫn tới Sudoc và BnF`);
