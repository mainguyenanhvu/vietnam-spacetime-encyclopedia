// Neo hạng mục của cụm di tích vào tâm xã, phường theo địa chỉ ghi trong `dia_diem`.
// Chỉ nhận khi tên xã và tên tỉnh cùng khớp đúng một đơn vị của bảng 2025; còn lại để trống.
// Chạy: node scripts/neo_diem_thanh_phan.mjs, rồi npm run build:index
import { readFileSync, writeFileSync } from "node:fs";

const TEP = new URL("../public/data/overlays/di-tich-qgdb.json", import.meta.url);
const bang = JSON.parse(readFileSync(new URL("../docs/research/tam-xa-2025.json", import.meta.url), "utf8")).don_vi;
// Mã tỉnh theo Quyết định 19/2025/QĐ-TTg.
const TINH = { "01": "Hà Nội", "04": "Cao Bằng", "08": "Tuyên Quang", 11: "Điện Biên", 12: "Lai Châu", 14: "Sơn La", 15: "Lào Cai", 19: "Thái Nguyên", 20: "Lạng Sơn", 22: "Quảng Ninh", 24: "Bắc Ninh", 25: "Phú Thọ", 31: "Hải Phòng", 33: "Hưng Yên", 37: "Ninh Bình", 38: "Thanh Hoá", 40: "Nghệ An", 42: "Hà Tĩnh", 44: "Quảng Trị", 46: "Huế", 48: "Đà Nẵng", 51: "Quảng Ngãi", 52: "Gia Lai", 56: "Khánh Hoà", 66: "Đắk Lắk", 68: "Lâm Đồng", 75: "Đồng Nai", 79: "Hồ Chí Minh", 80: "Tây Ninh", 82: "Đồng Tháp", 86: "Vĩnh Long", 91: "An Giang", 92: "Cần Thơ", 96: "Cà Mau" };

// Giữ dấu thanh: bỏ dấu làm «Đình» trùng «Đinh», «Hồ» trùng «Hổ».
const chuan = (s) => s.normalize("NFC").toLowerCase().replace(/^(?:tỉnh|thành phố|tp\.?)\s+/, "").replace(/òa/g, "oà").replace(/óa/g, "oá").replace(/ủy/g, "uỷ").replace(/\s+/g, " ").trim();
const theoTen = new Map();
for (const x of bang) {
  const k = `${chuan(x.ten_day_du)}|${chuan(TINH[x.ma_tinh])}`;
  theoTen.set(k, [...(theoTen.get(k) ?? []), x]);
}

/** «xã Trường Yên (nay Tây Hoa Lư), tỉnh Ninh Bình»: tên sau «nay» thay cho tên cũ. */
function timXa(diaDiem) {
  const nay = /(xã|phường)\s+[^,;()]+\(nay (?:là )?(?:(xã|phường)\s+)?([^,;()]+)\)/i.exec(diaDiem);
  const tinh = /(?:tỉnh|thành phố|TP\.?)\s+([^,;()—–]+)(?:\([^)]*\))?\s*(?:[—–].*)?$/i.exec(diaDiem)?.[1];
  if (!tinh) return null;
  const thu = [];
  if (nay) thu.push(...(nay[2] ? [`${nay[2]} ${nay[3]}`] : [`xã ${nay[3]}`, `phường ${nay[3]}`]));
  // Có tên huyện trong địa chỉ tức là tên xã cũ: chỉ nhận khi địa chỉ ghi thẳng xã rồi tới tỉnh.
  else {
    const thang = /((?:xã|phường)\s+[^,;()—–]+?)\s*(?:\([^)]*\))?\s*,\s*(?:tỉnh|thành phố|TP\.?)\s/i.exec(diaDiem);
    if (thang) thu.push(thang[1]);
  }
  const hop = thu.flatMap((t) => theoTen.get(`${chuan(t)}|${chuan(tinh)}`) ?? []);
  return hop.length === 1 && !hop[0].khong_neo ? hop[0] : null;
}

const goc = readFileSync(TEP, "utf8");
const d = JSON.parse(goc);
let co = 0;
let tong = 0;
for (const cum of d.items) {
  for (const h of cum.diem_thanh_phan ?? []) {
    tong++;
    const x = timXa(h.dia_diem ?? "");
    if (!x || !(h.nguon?.length || cum.nguon?.length)) {
      for (const k of ["lat", "lon", "ma_xa", "don_vi_neo", "phuong_phap_toa_do", "do_tin_cay_toa_do"]) delete h[k];
      continue;
    }
    if (!h.nguon?.length) h.nguon = cum.nguon;
    Object.assign(h, { lat: x.lat, lon: x.lon, ma_xa: x.ma, don_vi_neo: x.ten_day_du, phuong_phap_toa_do: "tam-xa", do_tin_cay_toa_do: "thap" });
    co++;
  }
}
writeFileSync(TEP, JSON.stringify(d, null, 2) + (goc.endsWith("\n") ? "\n" : ""));
console.log(`Neo ${co}/${tong} hạng mục vào tâm xã, phường.`);
