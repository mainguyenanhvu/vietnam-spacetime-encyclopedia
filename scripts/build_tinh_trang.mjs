// Sinh public/data/_index/tinh-trang.json: số liệu cho màn «Tình trạng dữ liệu»
// (src/tinh-trang.ts). Đếm từ tệp gốc bằng đúng cách bọc của build_catalog.mjs.
// Dừng khi một tệp không có trường nguồn mà bảng NGUON_CUA_TEP chưa giải thích.
// Chạy: node scripts/build_tinh_trang.mjs   (sau build_catalog.mjs)
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getItems, getWrap } from "./build_catalog.mjs";

const GOC = join(dirname(fileURLToPath(import.meta.url)), "..");
const DATA = join(GOC, "public", "data");
const RA = join(DATA, "_index", "tinh-trang.json");
const doc = (p) => JSON.parse(readFileSync(join(DATA, p), "utf8"));

export const TEN_MIEN = {
  overlays: "Lớp phủ trên bản đồ",
  battles: "Sa đồ trận đánh",
  "battles-dia-hinh": "Địa hình thật cho phim sa bàn",
  figures: "Nhân vật theo tỉnh và bổ sung",
  provinces: "Hồ sơ 34 tỉnh, thành phố",
  timeline: "Dòng thời gian, niên hiệu, sự kiện",
  literature: "Thư viện tác phẩm",
  media: "Bản đồ cổ, ảnh, thư mục bản đồ",
  documentaries: "Phim tài liệu",
  streets: "Tên đường",
  journey: "Hành trình lịch sử, Nam tiến",
  geo: "Sông núi, đơn vị hành chính xưa",
  boundaries: "Ranh giới hành chính",
  games: "Trò chơi, bài học, truyện",
  story: "Truyện thiếu nhi",
  phim: "Quân phục, khí tài trong phim sa bàn",
  "pho-xua": "Phố xưa: tờ bản đồ thành phố và địa điểm",
  "vi-sao": "Câu hỏi «Vì sao?»",
  "trang-phuc": "Trang phục 54 dân tộc",
};

/** Tệp không mang trường nguồn: nói rõ nội dung lấy từ đâu. */
export const NGUON_CUA_TEP = {
  "vi-sao/vi-sao.json": "Nguồn ghi ở từng bước của câu hỏi, hiện ngay dưới bước đó.",
  "battles/_index.json": "Danh sách mã trận sinh từ các hồ sơ sa đồ; nguồn nằm ở từng hồ sơ.",
  "boundaries/vn-34-tinh-2025.geojson":
    "Hình học: LacaProvinceMap (github.com/lqtue/LacaProvinceMap); hai quần đảo: Free-GIS-Data (github.com/nguyenduy1133/Free-GIS-Data); danh sách sắp xếp: Nghị quyết 202/2025/QH15.",
  "boundaries/vn-63-tinh-truoc-2025.geojson":
    "Hình học: LacaProvinceMap (github.com/lqtue/LacaProvinceMap); hai quần đảo: Free-GIS-Data (github.com/nguyenduy1133/Free-GIS-Data).",
  "boundaries/vn-phap-thuoc-1887-1945.geojson":
    "Dẫn xuất từ ranh giới 63 tỉnh, gắn nhãn Bắc Kỳ, Trung Kỳ, Nam Kỳ theo Hiệp ước Patenôtre 1884.",
  "documentaries/phim-tai-lieu.json": "Mỗi mục là một phim nhúng từ YouTube; kênh phát là nguồn của phim.",
  "games/bai-hoc.json": "Mỗi thẻ dẫn về một mục trong kho; nguồn nằm ở mục đó.",
  "geo/vung-don-vi-xua.geojson": "Sinh từ danh mục đơn vị hành chính xưa; nguồn nằm ở danh mục đó.",
  "literature/_chu-de.json": "Bảng phân loại của Thư viện, không chứa dữ kiện lịch sử.",
  "media/dia-danh.json": "Trích từ mục kiến trúc của hồ sơ 34 tỉnh; nguồn nằm ở hồ sơ tỉnh.",
  "phim/hinh.json":
    "Chọn quân phục, khí tài cho từng trận theo nguồn ghi ở docs/research/phim trong kho mã.",
  "story/chapters.json": "Truyện sáng tác cho thiếu nhi, có nhân vật hư cấu.",
};

const co = (v) => (Array.isArray(v) ? v.length > 0 : typeof v === "string" ? v.trim() !== "" : Boolean(v));

export function dungTinhTrang() {
  const catalog = doc("_index/catalog.json");
  const mien = new Map(Object.keys(TEN_MIEN).map((m) => [m, { id: m, ten: TEN_MIEN[m], tep: 0, muc: 0, nguon_muc: 0, nguon_tep: 0, giai_thich: 0, nhap: 0 }]));
  const thieu = [];
  const chuaGiaiThich = [];
  for (const f of catalog.files) {
    const m = mien.get(f.mien);
    if (!m) throw new Error(`miền «${f.mien}» chưa có tên trong TEN_MIEN`);
    const json = doc(f.file);
    m.tep++;
    m.muc += f.so_muc;
    let khong = 0;
    for (const it of getItems(json, getWrap(f.file, f.mien))) {
      const x = it?.properties ?? it ?? {};
      if (x.trang_thai === "draft") m.nhap++;
      if (co(x.nguon) || co(x.sources)) m.nguon_muc++;
      else khong++;
    }
    if (!khong && f.so_muc) continue;
    if (f.truong_nguon_cap_file && co(json[f.truong_nguon_cap_file])) m.nguon_tep += khong;
    else if (NGUON_CUA_TEP[f.file]) {
      m.giai_thich += khong;
      thieu.push({ tep: f.file, muc: f.so_muc, giai_thich: NGUON_CUA_TEP[f.file] });
    } else chuaGiaiThich.push(`${f.file} (${khong} mục)`);
  }
  if (chuaGiaiThich.length)
    throw new Error(`mục không có nguồn ở mức nào, bổ sung nguồn hoặc giải thích trong NGUON_CUA_TEP:\n  ${chuaGiaiThich.join("\n  ")}`);
  const ds = [...mien.values()].filter((m) => m.tep);
  const cong = (k) => ds.reduce((a, m) => a + m[k], 0);
  const choDoc = JSON.parse(readFileSync(join(GOC, "docs/research/kho-ban-do-xua-cho-doc-mat-giay.json"), "utf8"));
  return {
    ghi_chu: "Sinh bởi scripts/build_tinh_trang.mjs — ĐỪNG sửa tay.",
    tong: { tep: cong("tep"), muc: cong("muc"), nguon_muc: cong("nguon_muc"), nguon_tep: cong("nguon_tep"), giai_thich: cong("giai_thich"), nhap: cong("nhap") },
    mien: ds.sort((a, b) => b.muc - a.muc),
    tep_dan_xuat: thieu,
    ban_do: {
      hien_anh: doc("media/kho-ban-do-xua.json").items.length + doc("media/ban-do-co.json").items.filter((x) => x.anh).length,
      cho_doc: (choDoc.items ?? choDoc).length,
    },
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const d = dungTinhTrang();
  writeFileSync(RA, JSON.stringify(d, null, 2) + "\n");
  console.log(`✅ tinh-trang.json: ${JSON.stringify(d.tong)} · bản đồ ${JSON.stringify(d.ban_do)}`);
}
