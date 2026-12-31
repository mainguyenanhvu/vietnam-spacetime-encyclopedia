// Chỉ mục cho trang đầu và màn «Vì sao?»: sự kiện theo ngày tháng dương lịch, rút nguyên câu có
// nêu ngày trong hồ sơ, và các mục mà nguồn ghi khác nhau (`ghi_chu_dich`).
// Chạy: node scripts/build_ngay_nay.mjs   → public/data/_index/ngay-nay.json
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DL = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "data");
const RA = join(DL, "_index", "ngay-nay.json");
const doc = (p) => JSON.parse(readFileSync(join(DL, p), "utf8"));

const NGAY = /(?<![\d/–-]\s?)(\d{1,2})(?:\s*\/\s*(\d{1,2})\s*\/\s*|\s+tháng\s+(\d{1,2})(?:\s+năm\s+|\s*[,/-]\s*))(1[89]\d\d|20\d\d)(?!\d)/g;
// Ngày âm lịch không quy đổi được; ngày của văn bản không phải ngày của sự kiện.
const AM_LICH = /âm lịch|tháng Giêng|tháng Chạp|(?:Giáp|Ất|Bính|Đinh|Mậu|Kỷ|Canh|Tân|Nhâm|Quý) (?:Tý|Tí|Sửu|Dần|Mão|Thìn|Tỵ|Tị|Ngọ|Mùi|Thân|Dậu|Tuất|Hợi)/;
const VAN_BAN = /[Qq]uyết định|QĐ|xếp hạng|công nhận|truy tặng|phong tặng|tặng danh hiệu|phong Anh hùng|tuyên dương|ghi danh|Nghị định|Sắc lệnh|văn bản|báo cáo|theo Báo|Bằng khen|huy chương|dự kiến|mục tiêu hoàn thành/i;
const cau = (s) => s.replace(/\s+/g, " ").split(/(?<=[.!?])\s+(?=[\p{Lu}«“"\d])/u);

const LOP_NGUOI = ["chi-si-cach-mang", "danh-nhan-van-hoa-can-hien-dai", "anh-hung-can-hien-dai", "thieu-nien-anh-hung", "tri-thuc-khoa-hoc-tk20", "nghia-si-can-vuong"];

export function dung() {
  const ngay = {};
  const them = (loai, id, ten, s) => {
    if (AM_LICH.test(s) || VAN_BAN.test(s) || s.length > 260) return;
    const ds = [...s.matchAll(NGAY)];
    if (ds.length !== 1) return;
    const [, d, m1, m2, nam] = ds[0];
    const m = m1 ?? m2;
    // Ngày sinh của người có thể còn sống thì không đưa lên trang đầu.
    if (+nam > 1930 && /sinh ngày/i.test(s)) return;
    if (+m < 1 || +m > 12 || +d < 1 || +d > new Date(2024, +m, 0).getDate()) return;
    const k = `${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
    const o = (ngay[k] ??= []);
    if (!o.some((x) => x.id === id || x.cau === s)) o.push({ nam: +nam, loai, id, ten, cau: s });
  };
  const sa = new Set(doc("battles/_index.json").ids);
  for (const x of doc("overlays/chien-dich-tran-danh.json").items) for (const s of cau(x.mo_ta ?? "")) them(sa.has(x.id) ? "tran" : "moc", x.id, x.ten, s);
  for (const x of doc("timeline/moc-lich-su.json").items) {
    for (const s of cau(x.mo_ta ?? "")) them("moc", x.id, x.ten, s);
    if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(x.nam_hien_thi ?? "")) them("moc", x.id, x.ten, `Ngày ${x.nam_hien_thi}: ${x.ten}.`);
  }
  for (const x of doc("timeline/tieu-su-ho-chi-minh.json").items)
    if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(x.nam_hien_thi ?? "")) them("bac-ho", x.id, `Chủ tịch Hồ Chí Minh: ${x.ten}`, `Ngày ${x.nam_hien_thi}: ${x.ten}.`);
  for (const l of LOP_NGUOI) for (const x of doc(`overlays/${l}.json`).items) for (const s of cau(x.mo_ta ?? "")) them("nhan-vat", x.id, x.ten, s);
  for (const x of doc("overlays/cong-trinh-ky-luc.json").items) for (const s of cau(x.mo_ta ?? "")) them("cong-trinh", x.id, x.ten, s);
  const HANG = ["bac-ho", "tran", "moc", "nhan-vat", "cong-trinh"];
  for (const k of Object.keys(ngay)) ngay[k].sort((a, b) => HANG.indexOf(a.loai) - HANG.indexOf(b.loai) || a.nam - b.nam);

  const venh = [];
  const lay = (loai, x) => x.ghi_chu_dich && venh.push({ loai, id: x.id, ten: x.ten, nam: String(x.nam_hien_thi ?? x.nam ?? ""), chu: x.ghi_chu_dich });
  const namTran = new Map(doc("overlays/chien-dich-tran-danh.json").items.map((x) => [x.id, x.nam_hien_thi]));
  for (const f of readdirSync(join(DL, "battles"))) if (f.endsWith(".json") && !f.startsWith("_")) {
    const x = doc(`battles/${f}`);
    lay("tran", { ...x, nam_hien_thi: namTran.get(x.id) ?? x.nam });
  }
  const nguoi = new Set(doc("_index/nhan-vat.json").nguoi.map((n) => n.id));
  for (const f of ["figures/nhan-vat-bo-sung.json", ...readdirSync(join(DL, "overlays")).map((t) => `overlays/${t}`)]) for (const x of doc(f).items ?? []) lay(nguoi.has(x.id) ? "nhan-vat" : "dia-danh", x);
  for (const tp of ["ha-noi", "sai-gon"]) {
    const d = doc(`pho-xua/${tp}.json`);
    for (const x of d.dia_diem) lay("pho-xua", { ...x, id: `${tp}/${d.to[0].nam}/${x.id}` });
  }
  const hien_vat = doc("overlays/bao-vat-quoc-gia.json").items.filter((x) => x.anh && x.anh_nguon && x.anh_giay_phep)
    .map((x) => ({ id: x.id, ten: x.ten, noi: x.noi_luu_giu, mo_ta: cau(x.mo_ta)[0], anh: x.anh, anh_nguon: x.anh_nguon, anh_giay_phep: x.anh_giay_phep }));
  return { ghi_chu: "TỆP SINH RA bởi scripts/build_ngay_nay.mjs — đừng sửa tay.", ngay: Object.fromEntries(Object.entries(ngay).sort()), venh, hien_vat };
}

if (process.argv[1]?.endsWith("build_ngay_nay.mjs")) {
  const j = dung();
  writeFileSync(RA, JSON.stringify(j) + "\n");
  console.log(`✅ ngay-nay.json: ${Object.keys(j.ngay).length}/366 ngày, ${Object.values(j.ngay).flat().length} sự kiện, ${j.venh.length} mục nguồn ghi khác nhau`);
}
