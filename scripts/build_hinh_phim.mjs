// Gộp hai tệp tra cứu hình dáng quân, khí tài, công trình (docs/research/phim/) thành
// public/data/phim/hinh.json cho phim sa bàn. Dừng khi tệp tra cứu lệch với hồ sơ trận.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const goc = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const doc = (p) => JSON.parse(fs.readFileSync(path.join(goc, p), "utf8"));
const TEP = ["truoc-1885", "tu-1885"].map((t) => doc(`docs/research/phim/hinh-dung-${t}.json`));

// Phần tử mà hồ sơ trận nêu rõ hình nhưng tệp tra cứu không xét (mũi tên, địa danh).
// `kem`: hình đi cùng, [khoá, số hình]; `xoay`: góc của trục dài so với hướng đông (radian).
const THEM = {
  "ngoc-hoi-dong-da-1789": { "mui-cong-ngoc-hoi": { khoa: "voi-chien", kem: ["tam-van-rom", 6] }, "cau-phao": { khoa: "cau-phao" } },
  "khoi-nghia-nguyen-huu-cau-1741": { "mui-pha-vay": { khoa: "trau-lua" }, "hoa-nguu-tran": { khoa: "trau-lua", so: 12 } },
  "dai-don-chi-hoa-1861": { "khinh-khi-cau": { khoa: "khi-cau", so: 1 } },
  "dien-bien-phu-1954": { "san-bay-muong-thanh": { khoa: "san-bay", xoay: 1.4 } },
};

const KHONG_CAN_TA = new Set(["khong-ve"]);
const loi = [];
const mo_hinh = [{}, {}];
const tran = {};
const url = (s) => s.match(/https?:\/\/[^\s)]+/)?.[0];

TEP.forEach((t, ky) => {
  const ta = (k, v, muc) => {
    mo_hinh[ky][k] = { ten: v.ten, ta: v.ta_hinh, muc, nguon: (v.nguon ?? []).map((n) => ({ ten: n.ten, trich: n.trich })) };
  };
  for (const [k, v] of Object.entries(t.mo_hinh)) ta(k, v, v.muc);
  for (const v of t.de_nghi_khoa) if (!mo_hinh[ky][v.khoa]) ta(v.khoa, v, v.nguon?.length ? "co-nguon" : "suy-tu-thoi-ky");
  for (const [id, x] of Object.entries(t.tran)) {
    const tep = path.join(goc, `public/data/battles/${id}.json`);
    if (!fs.existsSync(tep)) {
      loi.push(`${id}: không có hồ sơ trận`);
      continue;
    }
    const ds = JSON.parse(fs.readFileSync(tep, "utf8")).phan_tu ?? [];
    const pt = {};
    for (const [p, v] of [...Object.entries(x.phan_tu ?? {}), ...Object.entries(THEM[id] ?? {})]) {
      if (!ds.some((q) => q.id === p)) loi.push(`${id}: hồ sơ không có phần tử ${p}`);
      pt[p] = { khoa: v.khoa, ...(v.so > 0 && v.so <= 24 ? { so: v.so } : {}), ...(v.kem ? { kem: v.kem } : {}), ...(v.xoay ? { xoay: v.xoay } : {}) };
      for (const k of [v.khoa, v.kem?.[0]]) if (k && !KHONG_CAN_TA.has(k) && !mo_hinh[ky][k]) loi.push(`${id}/${p}: khoá ${k} chưa có mô tả`);
    }
    for (const b of ["ta", "dich"]) if (x[b] && !mo_hinh[ky][x[b]]) loi.push(`${id}: trang phục ${x[b]} chưa có mô tả`);
    // Câu dẫn hồ sơ nội bộ đổi thành chữ người xem hiểu; địa chỉ web giữ nguyên.
    const chi_tiet = (x.chi_tiet ?? []).map((c) => c.replace(/hồ sơ (trận )?public\/data\/battles\/[\w-]+\.json/g, "hồ sơ trận trên trang này"));
    if (chi_tiet.some((c) => /public\/|docs\//.test(c))) loi.push(`${id}: chi tiết còn đường dẫn nội bộ`);
    tran[id] = { ky, ta: x.ta, dich: x.dich, co: x.co_ta ?? "khac", pt, chi_tiet };
  }
});
for (const id of Object.keys(THEM)) if (!tran[id]) loi.push(`THEM nêu trận không có: ${id}`);
for (const f of fs.readdirSync(path.join(goc, "public/data/battles"))) if (f.endsWith(".json") && !f.startsWith("_") && !tran[f.slice(0, -5)]) loi.push(`${f}: chưa có hình dáng`);
for (const m of mo_hinh) for (const [k, v] of Object.entries(m)) if (v.muc === "co-nguon" && !v.nguon.some((n) => url(n.ten) || n.trich)) loi.push(`${k}: ghi «có nguồn» nhưng thiếu nguồn`);
if (loi.length) {
  console.error(loi.join("\n"));
  process.exit(1);
}
fs.mkdirSync(path.join(goc, "public/data/phim"), { recursive: true });
fs.writeFileSync(path.join(goc, "public/data/phim/hinh.json"), JSON.stringify({ mo_hinh, tran }) + "\n");
console.log(`hinh.json: ${Object.keys(tran).length} trận, ${mo_hinh.map((m) => Object.keys(m).length).join(" + ")} hình`);
