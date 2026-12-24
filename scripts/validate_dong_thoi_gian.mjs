// Cổng cho hai lớp dữ liệu mà màn «Mốc lịch sử» vẽ thêm vào thẻ mốc:
//  1. Ảnh của mốc (moc-lich-su.json: anh, anh_nguon, anh_giay_phep, anh_chu_thich,
//     anh_tu) phải đúng bằng thứ build_anh_moc_lich_su.mjs chép từ mục gốc. Mục
//     gốc đổi ảnh hoặc giấy phép mà quên sinh lại thì thẻ mốc ghi công sai.
//  2. data/timeline/the-gioi-cung-thoi.json: mỗi sự kiện có id riêng, năm nguyên,
//     khu vực thuộc 4 giá trị giao diện biết, và ít nhất một nguồn có URL https.
//     Sự kiện thiếu nguồn bị src/dong-thoi-gian.ts lặng lẽ bỏ khi vẽ, nên cổng
//     này là nơi duy nhất báo ra.
//  3. Chữ hiển thị của sự kiện thế giới không dùng tên gọi nước ngoài cho Biển
//     Đông, Hoàng Sa, Trường Sa (bất biến chủ quyền của dự án).
// Chạy: node scripts/validate_dong_thoi_gian.mjs
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const GOC = join(dirname(fileURLToPath(import.meta.url)), "..");
const loi = [];

const kiem = spawnSync(process.execPath, [join(GOC, "scripts", "build_anh_moc_lich_su.mjs"), "--kiem"], {
  cwd: GOC,
  encoding: "utf8",
});
if (kiem.status !== 0) loi.push(`ảnh của mốc lệch mục gốc: ${(kiem.stderr || kiem.stdout || "").trim().split("\n")[0]}`);

const moc = JSON.parse(readFileSync(join(GOC, "public", "data", "timeline", "moc-lich-su.json"), "utf8"));
let soAnh = 0;
// CC BY buộc nêu tác giả cạnh ảnh; ghi-cong-anh.ts lấy tên từ phần đứng trước URL.
const tacGiaTrong = (nguon) =>
  String(nguon ?? "").replace(/^Wikimedia Commons\s*—\s*/, "").replace(/\s*·?\s*https:\/\/\S+.*$/, "").replace(/[\u200b\u200e\u200f]/g, "").trim();
for (const m of moc.items) {
  if (!m.anh) continue;
  soAnh++;
  if (!String(m.anh).startsWith("https://upload.wikimedia.org/"))
    loi.push(`mốc ${m.id}: ảnh ngoài upload.wikimedia.org, CSP của trang sẽ chặn`);
  for (const k of ["anh_nguon", "anh_giay_phep", "anh_chu_thich", "anh_tu"])
    if (!String(m[k] ?? "").trim()) loi.push(`mốc ${m.id}: có ảnh nhưng thiếu ${k}`);
  if (/^cc by/i.test(m.anh_giay_phep ?? "") && !tacGiaTrong(m.anh_nguon))
    loi.push(`mốc ${m.id}: giấy phép ${m.anh_giay_phep} nhưng anh_nguon không nêu tác giả`);
}

const KHU_VUC = ["trung-quoc", "chau-a", "phuong-tay", "the-gioi"];
const TEN_NUOC_NGOAI = /Nam Hải|South China Sea|Mer de Chine|Tây Sa|Nam Sa|Paracel|Spratly|Xisha|Nansha/i;
const tg = JSON.parse(readFileSync(join(GOC, "public", "data", "timeline", "the-gioi-cung-thoi.json"), "utf8"));
const daCo = new Set();
for (const x of tg.items ?? []) {
  const w = `thế giới ${x.id ?? "(thiếu id)"}`;
  if (!x.id || daCo.has(x.id)) loi.push(`${w}: id thiếu hoặc trùng`);
  daCo.add(x.id);
  if (!Number.isInteger(x.nam)) loi.push(`${w}: nam phải là số nguyên, đang là ${JSON.stringify(x.nam)}`);
  if (!KHU_VUC.includes(x.khu_vuc)) loi.push(`${w}: khu_vuc «${x.khu_vuc}» không thuộc ${KHU_VUC.join(", ")}`);
  for (const k of ["ten", "mo_ta", "nam_hien_thi"]) if (!String(x[k] ?? "").trim()) loi.push(`${w}: thiếu ${k}`);
  const nguon = Array.isArray(x.nguon) ? x.nguon : [];
  if (!nguon.some((n) => /https:\/\/\S+/.test(typeof n === "string" ? n : String(n?.url ?? ""))))
    loi.push(`${w}: không có nguồn nào kèm URL https`);
  const lot = TEN_NUOC_NGOAI.exec(`${x.ten} ${x.mo_ta}`);
  if (lot) loi.push(`${w}: chữ hiển thị dùng tên gọi nước ngoài «${lot[0]}»`);
}
if (!(tg.items ?? []).length) loi.push("the-gioi-cung-thoi.json không có mục nào");

if (loi.length) {
  console.error(`❌ validate_dong_thoi_gian: ${loi.length} lỗi`);
  for (const l of loi.slice(0, 30)) console.error("   " + l);
  process.exit(1);
}
console.log(`✅ validate_dong_thoi_gian: ${soAnh} ảnh mốc khớp mục gốc · ${tg.items.length} sự kiện thế giới đủ nguồn.`);
