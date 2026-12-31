// Dựng public/data/media/to-dia-hinh.json: danh mục tờ bản đồ địa hình 1:25.000–1:1.000.000
// của Sở Địa dư Đông Dương, từ bản ghi thư viện trong docs/research/.
//
// Chỉ giữ tờ có khung chạm đất Việt Nam; tờ thư viện không ghi khung nằm ở `khong_khung`
// của báo cáo in ra, không vào tệp. Chạy: node scripts/build_to_dia_hinh.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const GOC = join(dirname(fileURLToPath(import.meta.url)), "..");
const VAO = join(GOC, "docs", "research", "dot-2026-12-31-lan-2", "chi-muc-to-dia-hinh.json");
export const RA = join(GOC, "public", "data", "media", "to-dia-hinh.json");

const goc = (d, p = 0, g = 0) => d + p / 60 + g / 3600;
/** «E 105°50'45" - E 105°56'04" / N 18°20'27" - N 18°13'40"» → [tây, nam, đông, bắc]. */
export function docKhung(s) {
  const phan = String(s ?? "").split("/");
  if (phan.length !== 2) return null;
  const [e, n] = phan.map((p) => p.split(/\s*[-–]+\s*/).map((x) => (x.match(/\d+(?:\.\d+)?/g) ?? []).map(Number)));
  if ([...e, ...n].some((x) => !x.length || x[1] >= 60 || x[2] >= 60) || e.length !== 2 || n.length !== 2) return null;
  for (const v of [e, n]) for (const i of [0, 1]) v[i] = goc(...v[i]);
  const k = [Math.min(...e), Math.min(...n), Math.max(...e), Math.max(...n)];
  return k[0] < k[2] && k[1] < k[3] && k[0] > 98 && k[2] < 112 && k[1] > 7 && k[3] < 25 ? k.map((x) => Math.round(x * 1e4) / 1e4) : null;
}

const trong = ([x, y], v) => {
  let t = false;
  for (let i = 0, j = v.length - 1; i < v.length; j = i++)
    if (v[i][1] > y !== v[j][1] > y && x < ((v[j][0] - v[i][0]) * (y - v[i][1])) / (v[j][1] - v[i][1]) + v[i][0]) t = !t;
  return t;
};

export function dungToDiaHinh() {
  const d = JSON.parse(readFileSync(VAO, "utf8"));
  const tinh = JSON.parse(readFileSync(join(GOC, "public", "data", "boundaries", "vn-34-tinh-2025.geojson"), "utf8"))
    .features.filter((f) => f.properties.ten_tinh)
    .map((f) => {
      const vong = f.geometry.type === "Polygon" ? [f.geometry.coordinates[0]] : f.geometry.coordinates.map((p) => p[0]);
      return { ten: f.properties.ten_tinh.replace(/^(Tỉnh|Thành phố)\s+/i, ""), vong };
    });
  const tinhCua = ([w, s, e, n]) =>
    tinh.filter(({ vong }) =>
      vong.some(
        (v) =>
          v.some(([x, y]) => x > w && x < e && y > s && y < n) ||
          [0.05, 0.35, 0.65, 0.95].some((a) => [0.05, 0.35, 0.65, 0.95].some((b) => trong([w + (e - w) * a, s + (n - s) * b], v))),
      ),
    ).map((t) => t.ten);
  const dem = { khong_khung: 0, ngoai_viet_nam: 0 };
  const items = [];
  for (const it of d.items) {
    const khung = docKhung(it.khung_ghi);
    if (!khung) { dem.khong_khung++; continue; }
    const ds = tinhCua(khung);
    if (!ds.length) { dem.ngoai_viet_nam++; continue; }
    items.push({
      id: it.url.replace(/^https:\/\/(www\.)?/, "").replace(/[^a-z0-9]+/gi, "-").toLowerCase(),
      ten: it.to, so_hieu: it.so_hieu ?? "", bo: it.bo, ty_le: it.ty_le, nam: it.nam ?? null, khung, tinh: ds, nguon: [it.url],
    });
  }
  const mau = (t) => Number(t.ty_le.slice(2).replace(/\D/g, ""));
  items.sort((a, b) => mau(b) - mau(a) || b.khung[3] - a.khung[3] || a.khung[0] - b.khung[0]);
  return {
    dem,
    tep: {
      ghi_chu:
        "SINH TỰ ĐỘNG bởi scripts/build_to_dia_hinh.mjs. Danh mục tờ bản đồ địa hình của Sở Địa dư Đông Dương và các lần in lại tới năm 1954. Mỗi dòng là một bản ghi thư viện; tên tờ chép nguyên văn. `tinh` là các tỉnh, thành phố hiện nay mà khung toạ độ do thư viện ghi chạm tới, do máy tính. Dự án chưa xem mặt giấy các tờ này.",
      giay_phep: "Siêu dữ liệu: Sudoc (Abes) và Bibliothèque nationale de France, Licence Ouverte / Open Licence (Etalab).",
      ngay_thu: "2026-12-31",
      sources: [
        "Sudoc, Abes — danh mục liên hợp thư viện đại học Pháp — https://www.sudoc.fr/",
        "Bibliothèque nationale de France — Catalogue général — https://catalogue.bnf.fr/",
      ],
      items,
    },
  };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { dem, tep } = dungToDiaHinh();
  writeFileSync(RA, JSON.stringify(tep) + "\n");
  console.log(`✅ to-dia-hinh.json: ${tep.items.length} tờ chạm đất Việt Nam; bỏ ${dem.ngoai_viet_nam} tờ ngoài Việt Nam, ${dem.khong_khung} tờ không đọc được khung`);
}
