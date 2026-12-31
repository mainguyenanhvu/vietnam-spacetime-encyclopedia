// Hình vẽ trang phục truyền thống 54 dân tộc, dựng từ đặc tả trong
// public/data/trang-phuc/54-dan-toc.json (kiểu, độ dài, màu, dải hoa văn theo nguồn).
// Không vẽ nét mặt. Phần nguồn không ghi màu vẽ bằng nét gạch chéo, không tô màu.

export interface Dai {
  viTri: string;
  mau: string[];
  hinh: string;
}
export interface BoTrangPhuc {
  ao: { kieu: string; tay: string; dai: string; mau: string[]; vien: string; hoaVan: string };
  duoi: { kieu: string; dai: string; mau: string[]; daiHoaVan: Dai[] };
  yem: { mau: string[]; moTa: string } | null;
  thatLung: { mau: string[]; moTa: string } | null;
  dau: { kieu: string; mau: string[]; trangTri: string };
  trangSuc: string[];
  phuKien: string[];
}

const MAU: Record<string, string> = {
  "đen": "#24211f", "chàm": "#2c3a63", "chàm đen": "#1e2540", "trắng": "#f7f4ec", "trắng mộc": "#e6dabd", "đỏ": "#c0272d", "vàng": "#e8b423",
  "cam": "#e07b2a", "hồng": "#e88aa0", "tím": "#6b3f7c", "nâu": "#6b4226", "xanh lá": "#3c8a4a", "xanh lam": "#2f5fa8", "xanh lơ": "#8cc4dc",
};
const TEN_MAU = Object.keys(MAU).sort((a, b) => b.length - a.length);
const DA = "#dba87c";
const DA_TOI = "#c08d63";
const TOC = "#2a211d";
const BAC = "#d5d9dd";
const DONG = "#b98236";

const ve = (d: string, to: string, them = ""): string => `<path d="${d}" fill="${to}"${them}/>`;
const net = (d: string, mau: string, day = 1.5, them = ""): string => `<path d="${d}" fill="none" stroke="${mau}" stroke-width="${day}" stroke-linecap="round" stroke-linejoin="round"${them}/>`;
const so = (n: number): string => n.toFixed(1).replace(/\.0$/, "");

/** Tên màu nêu trong một câu tả, theo thứ tự xuất hiện. */
export function mauTrongChu(s: string): string[] {
  const thay: [number, string][] = [];
  let con = s.toLowerCase();
  for (const t of TEN_MAU) {
    for (let i = con.indexOf(t); i >= 0; i = con.indexOf(t)) {
      thay.push([i, t]);
      con = con.slice(0, i) + "·".repeat(t.length) + con.slice(i + t.length);
    }
  }
  return [...new Set(thay.sort((a, b) => a[0] - b[0]).map(([, t]) => t))];
}

/** Một dải hoa văn ngang từ `y0` tới `y1`, phủ hết bề ngang; nơi gọi cắt theo hình áo hoặc váy. */
function daiHoaVan(y0: number, y1: number, mau: string[], hinh: string, nen: string): string {
  const cao = y1 - y0;
  const m = mau.map((t) => MAU[t] ?? "#999");
  if (!m.length) return "";
  if (/sọc đứng|sọc dọc|dải dọc/.test(hinh)) {
    let o = "";
    for (let x = 60, i = 0; x < 160; x += 4, i++) o += `<rect x="${x}" y="${so(y0)}" width="4" height="${so(cao)}" fill="${m[i % m.length]}"/>`;
    return o;
  }
  const hinhKhoi = /thoi|trám|tam giác|răng cưa|zích zắc|sóng|chà gạc|thêu|dệt|hoa|hình học|rồng|bướm|mặt trời|sáp ong|vuông/.test(hinh);
  if (!hinhKhoi) {
    const n = Math.max(m.length, Math.round(cao / 9) * 1);
    const h = Math.min(3.4, cao / (n * 1.5));
    if (/trơn/.test(hinh)) return `<rect x="50" y="${so(y0)}" width="120" height="${so(cao)}" fill="${m[0]}"/>`;
    return Array.from({ length: n }, (_, i) => `<rect x="50" y="${so(y0 + ((i + 0.5) * cao) / n - h / 2)}" width="120" height="${so(h)}" fill="${m[i % m.length]}"/>`).join("");
  }
  const hang = Math.max(1, Math.round(cao / 11));
  const h = cao / hang;
  let o = m.length > 1 && cao < 26 ? `<rect x="50" y="${so(y0)}" width="120" height="${so(cao)}" fill="${m[0]}"/>` : "";
  const tren = o ? m.slice(1) : m;
  for (let k = 0; k < hang; k++) {
    const y = y0 + (k + 0.5) * h;
    const mk = tren[k % tren.length];
    const mp = tren[(k + 1) % tren.length];
    if (/tam giác|răng cưa|zích zắc|sóng/.test(hinh)) {
      let d = `M50 ${so(y + h * 0.3)}`;
      for (let x = 50, u = true; x <= 170; x += 5, u = !u) d += `L${x + 5} ${so(y + (u ? -h * 0.3 : h * 0.3))}`;
      o += net(d, mk, Math.min(2.4, h * 0.26));
    } else if (/hoa|mặt trời|bướm|rồng/.test(hinh) && !/hoa văn/.test(hinh)) {
      for (let x = 56; x < 170; x += 12)
        o += `<circle cx="${x}" cy="${so(y)}" r="${so(Math.min(3.6, h * 0.36))}" fill="${mk}"/><circle cx="${x}" cy="${so(y)}" r="1.3" fill="${mp === mk ? nen : mp}"/><circle cx="${x + 6}" cy="${so(y)}" r="1.1" fill="${mp}"/>`;
    } else {
      const r = Math.min(4.6, h * 0.42);
      for (let x = 55; x < 170; x += 11)
        o += `<path d="M${so(x - r)} ${so(y)}L${x} ${so(y - r)}L${so(x + r)} ${so(y)}L${x} ${so(y + r)}z" fill="${mk}"/><circle cx="${x}" cy="${so(y)}" r="${so(r * 0.32)}" fill="${mp === mk ? nen : mp}"/>`;
    }
    if (hang > 1 && k) o += net(`M50 ${so(y0 + k * h)}h120`, mp, 0.9);
  }
  return o + net(`M50 ${so(y0 + 0.6)}h120M50 ${so(y1 - 0.6)}h120`, m[m.length - 1], 0.9);
}

/** Khoảng dọc của một dải trong hình váy, theo chữ tả vị trí. */
function khoangDai(viTri: string, y0: number, y1: number, hinh: string, thu: number): [number, number] {
  const c = y1 - y0;
  const v = viTri.toLowerCase();
  const manh = /mảnh|viền trơn|đường kẻ/.test(hinh);
  if (/cạp|đầu váy|ngang ngực/.test(v)) return [y0 + (/dưới/.test(v) ? 12 : 0), y0 + (/dưới/.test(v) ? 24 : 12)];
  if (/dưới gối|đầu gối trở xuống/.test(v)) return [218, y1 - 4];
  if (/gấu|chân váy|gấu trong/.test(v)) return manh ? [y1 - 5, y1 - 1] : [y1 - Math.min(20, c * 0.24), y1 - 2];
  if (/nửa trên|trên thân/.test(v)) return [y0 + 14, y0 + c * 0.5];
  if (/nửa dưới/.test(v)) return [y0 + c * 0.52, y1 - 3];
  if (/hai dải giữa/.test(v)) return [y0 + c * 0.42, y0 + c * 0.6];
  if (/giữa|dải vải nối/.test(v)) return [y0 + c * 0.42, y0 + c * 0.6];
  if (/viền|mép|đường viền/.test(v)) return [y1 - 6 - thu * 7, y1 - 2 - thu * 7];
  return [y0 + c * 0.16, y1 - c * 0.24];
}

const TREN = 134;
const daiDuoi = (chu: string): number => {
  const c = chu.toLowerCase();
  if (/ống chân|bắp chân|hở bắp/.test(c)) return 240;
  if (/gối/.test(c)) return /dưới/.test(c) ? 224 : 216;
  if (/60 cm/.test(c)) return 216;
  if (/79 cm|15 cm|10 cm/.test(c)) return 256;
  if (/gót|bàn chân/.test(c)) return 280;
  return 272;
};
const GAU_AO: Record<string, number> = { eo: 140, hong: 162, goi: 216, "co-chan": 262 };

let dem = 0;

/** Trả thẻ `<svg>`; chữ của dữ liệu chỉ dùng để chọn hình, không chèn vào mã. */
export function svgTrangPhuc(b: BoTrangPhuc, nu: boolean): string {
  const ma = `tp${++dem}`;
  const gach = `url(#${ma}g)`;
  const to = (t: string[], i = 0): string => MAU[t[i] ?? t[0]] ?? gach;
  const vai = nu ? 27 : 31;
  const eo = nu ? 18 : 22;
  const o: string[] = [];
  const cat: string[] = [];
  const catHinh = (ten: string, d: string, trong: string): string => {
    if (!trong) return "";
    cat.push(`<clipPath id="${ma}${ten}"><path d="${d}"/></clipPath>`);
    return `<g clip-path="url(#${ma}${ten})">${trong}</g>`;
  };
  const suc = b.trangSuc.concat(b.ao.vien, b.phuKien).join("; ").toLowerCase();
  const X = (dx: number): string => so(110 + dx);

  // Chân, bàn chân.
  for (const k of [-1, 1]) {
    o.push(ve(`M${X(k * 3)} 150L${X(k * 20)} 150L${X(k * 17)} 214L${X(k * 14.5)} 284L${X(k * 6)} 284L${X(k * 4)} 214z`, DA));
    o.push(`<ellipse cx="${X(k * 11.5)}" cy="288" rx="8" ry="4.200" fill="${DA_TOI}"/>`);
  }
  // Thân trần, chỉ lộ ra khi áo không che.
  o.push(ve(`M${X(-vai)} 88Q110 78 ${X(vai)} 88L${X(eo - 2)} 134L${X(eo)} 156H${X(-eo)}L${X(-eo + 2)} 134z`, DA));

  // Đồ mặc phía dưới.
  const d = b.duoi;
  const y1 = daiDuoi(d.dai);
  const caoNach = b.ao.kieu === "khong";
  const y0 = caoNach ? 94 : TREN;
  const mauDuoi = to(d.mau);
  const haiMau = d.mau.length > 1 && !d.daiHoaVan.length;
  if (d.kieu === "kho") {
    const vatDai = 206;
    o.push(ve(`M${X(-24)} 138H${X(24)}L${X(22)} 154Q110 170 ${X(-22)} 154z`, mauDuoi));
    const vat = `M${X(-9)} 148H${X(9)}L${X(10)} ${vatDai}H${X(-10)}z`;
    o.push(ve(vat, mauDuoi, ` stroke="#0003"`));
    o.push(catHinh("k", vat, d.daiHoaVan.map((v) => (/dọc|mép/.test((v.viTri + v.hinh).toLowerCase())
      ? v.mau.map((t, i) => net(`M${X((i - (v.mau.length - 1) / 2) * 5)} 148V${vatDai}`, MAU[t] ?? "#999", 2.4)).join("")
      : daiHoaVan(vatDai - 22, vatDai - 2, v.mau, v.hinh, mauDuoi))).join("")));
    const tua = d.daiHoaVan.find((v) => /tua/.test(v.hinh)) ? MAU["đỏ"] : mauDuoi;
    o.push(net(Array.from({ length: 7 }, (_, i) => `M${X(-9 + i * 3)} ${vatDai}v6`).join(""), tua, 1.3));
  } else if (d.kieu === "quan") {
    const ong = (k: number): string => `M${X(0)} 146L${X(k * 21)} 138L${X(k * 23)} 214L${X(k * 23)} ${y1}H${X(k * 4)}L${X(k * 1.5)} 172z`;
    o.push(ve(`M${X(-22)} 134H${X(22)}V158H${X(-22)}z`, mauDuoi));
    for (const k of [-1, 1]) o.push(ve(ong(k), mauDuoi, ` stroke="#0002"`));
    o.push(catHinh("q", ong(-1) + ong(1), d.daiHoaVan.map((v, i) => { const [a, z] = /ống quần/i.test(v.viTri) ? [196, y1 - 4] : khoangDai(v.viTri, 140, y1, v.hinh, i); return daiHoaVan(a, z, v.mau, v.hinh, mauDuoi); }).join("")));
  } else {
    const xoe = d.kieu === "vay-xoe";
    const h = xoe ? 46 : 27;
    const tren = caoNach ? 24 : 19;
    const hinh = xoe
      ? `M${X(-tren)} ${y0}H${X(tren)}C${X(30)} ${y0 + 20} ${X(h - 4)} ${y1 - 30} ${X(h)} ${y1}Q110 ${y1 + 9} ${X(-h)} ${y1}C${X(-h + 4)} ${y1 - 30} ${X(-30)} ${y0 + 20} ${X(-tren)} ${y0}z`
      : `M${X(-tren)} ${y0}H${X(tren)}L${X(caoNach ? 21 : 26)} ${caoNach ? 136 : 160}L${X(h)} ${y1}Q110 ${y1 + 5} ${X(-h)} ${y1}L${X(caoNach ? -21 : -26)} ${caoNach ? 136 : 160}z`;
    o.push(ve(hinh, mauDuoi, ` stroke="#0003"`));
    const trong = (haiMau ? `<rect x="50" y="${(y0 + y1) / 2}" width="120" height="200" fill="${to(d.mau, 1)}"/>` : "") +
      d.daiHoaVan.map((v, i) => { const [a, z] = khoangDai(v.viTri, y0, y1, v.hinh, i); return daiHoaVan(a, z, v.mau, v.hinh, mauDuoi); }).join("") +
      (xoe ? net(Array.from({ length: 11 }, (_, i) => `M${X((i - 5) * 3.6)} ${y0 + 8}L${X((i - 5) * 9)} ${y1 + 6}`).join(""), "#0000004d", 1) : "") +
      (d.kieu === "vay-quan" ? net(`M${X(-9)} ${y0}Q${X(-14)} ${(y0 + y1) / 2} ${X(-12)} ${y1 + 5}`, "#00000066", 1.6) : "");
    o.push(catHinh("v", hinh, trong));
  }

  // Yếm mặc trong: thấy ở cổ áo mở.
  const a = b.ao;
  const mauAo = to(a.mau);
  const chuAo = `${a.vien}; ${a.hoaVan}`.toLowerCase();
  const mo = (a.kieu === "tu-than" && b.yem !== null) || (a.kieu === "xe-nguc" && (b.yem !== null && !/ngoài/.test(b.yem.moTa)));
  if (b.yem && mo) o.push(ve(`M${X(-9)} 82Q110 92 ${X(9)} 82L${X(16)} 112L${X(13)} 142H${X(-13)}L${X(-16)} 112z`, to(b.yem.mau)));

  // Áo.
  const g = GAU_AO[a.dai] ?? 160;
  const no = g > 170 ? 27 : g > 150 ? 25 : eo + 1;
  const vienMau = mauTrongChu(a.vien)[0];
  const vienTo = vienMau ? MAU[vienMau] : null;
  const coV = /chữ v|trái tim/.test(chuAo) ? 104 : 93;
  const tayAo = (k: number): string => {
    if (a.tay === "khong") return "";
    const dai = a.tay === "ngan" ? 0.42 : 0.9;
    const x = vai + 18 * dai;
    const y = 90 + 72 * dai;
    return `M${X(k * (vai - 5))} 85Q${X(k * (vai + 5))} 87 ${X(k * (vai + 5))} 96L${X(k * (x + 5))} ${so(y - 1)}L${X(k * (x - 5))} ${so(y + 2)}L${X(k * (vai - 5))} 116z`;
  };
  for (const k of [-1, 1]) {
    o.push(net(`M${X(k * (vai - 1))} 92L${X(k * (vai + 16))} 156`, DA, 9.5), `<circle cx="${X(k * (vai + 17.5))}" cy="163" r="5.200" fill="${DA}"/>`);
  }
  if (a.kieu === "choang") {
    const choang = nu
      ? `M${X(-26)} 92Q110 104 ${X(26)} 92L${X(22)} 136H${X(-22)}z M${X(4)} 84L${X(28)} 88L${X(24)} 110L${X(-4)} 100z`
      : `M${X(8)} 81L${X(32)} 88L${X(27)} 134L${X(20)} 164L${X(-24)} 164L${X(-25)} 128z`;
    o.push(ve(choang, mauAo, ` stroke="#0003"`));
    const mv = mauTrongChu(chuAo).filter((t) => t !== a.mau[0]);
    if (!nu) o.push(net(`M${X(8)} 81L${X(-25)} 128`, mv.length ? MAU[mv[0]] : "#ffffff40", 2.4));
    else if (mv.length) o.push(net(`M${X(-24)} 95Q110 107 ${X(24)} 95`, MAU[mv[0]], 2.4));
  } else if (a.kieu !== "khong") {
    const khe = mo ? (a.kieu === "tu-than" ? 11 : 7) : 0;
    const than = `M${X(-vai)} 87Q${X(-16)} 81 ${X(-9)} 79Q110 ${coV} ${X(9)} 79Q${X(16)} 81 ${X(vai)} 87L${X(vai - 4)} 112L${X(eo)} 134L${X(no)} ${Math.min(g, 160)}L${X(no)} ${g}Q110 ${g + 4} ${X(-no)} ${g}L${X(-no)} ${Math.min(g, 160)}L${X(-eo)} 134L${X(-vai + 4)} 112z`;
    const manh = khe
      ? [-1, 1].map((k) => `M${X(k * 9)} 79Q${X(k * 16)} 81 ${X(k * vai)} 87L${X(k * (vai - 4))} 112L${X(k * eo)} 134L${X(k * no)} ${Math.min(g, 160)}L${X(k * no)} ${g}L${X(k * (khe - 3))} ${g + 2}L${X(k * (a.kieu === "tu-than" ? 4 : khe))} 136L${X(k * khe)} 108z`).join("")
      : than;
    const tay = tayAo(-1) + tayAo(1);
    if (tay) o.push(ve(tay, mauAo, ` stroke="#0003"`));
    o.push(ve(manh, mauAo, ` stroke="#0003"`));

    // Hoa văn trên áo: chỉ vẽ khi câu tả nêu màu.
    const hv = a.hoaVan.toLowerCase();
    const mauHv = /^(không|hầu như|nguồn|áo trơn)/.test(hv) ? [] : mauTrongChu(a.hoaVan).filter((t) => t !== a.mau[0] || mauTrongChu(a.hoaVan).length === 1);
    let trong = a.mau.length > 1 ? `<rect x="50" y="108" width="120" height="200" fill="${to(a.mau, 1)}"/>` : "";
    if (mauHv.length) {
      const kieu = /thoi|trám/.test(hv) ? "thoi" : /tam giác|răng cưa/.test(hv) ? "tam giác" : /sọc dọc|dọc thân|vạch sọc/.test(hv) ? "sọc dọc" : /dải|sọc|khoang/.test(hv) ? "dải ngang" : "hình học";
      if (/chữ v/.test(hv)) for (const k of [-1, 1]) for (let i = 0; i < 8; i++) trong += `<circle cx="${X(k * (9 - i * 0.9))}" cy="${84 + i * 8}" r="4" fill="${MAU[mauHv[0]]}"/>`;
      else if (kieu === "sọc dọc") trong += [-17, -12, 12, 17].map((x, i) => net(`M${X(x)} 84V${g + 4}`, MAU[mauHv[i % mauHv.length]], 2.2)).join("");
      else {
        const coGau = /gấu|nửa dưới|dưới ngực|bụng/.test(hv);
        const coNguc = /ngực|vai|thân|nẹp|vạt/.test(hv) || !coGau;
        if (coGau) trong += daiHoaVan(g - Math.min(22, (g - 90) * 0.4), g - 1, mauHv, kieu, mauAo);
        if (coNguc) trong += daiHoaVan(98, 116, mauHv, kieu, mauAo);
      }
    }
    if (/năm dải màu|vải màu|nhiều khoang|khoang vải màu/.test(chuAo) && !mauHv.length) trong += daiHoaVan(96, 104, ["đỏ", "vàng", "xanh lam"], "dải ngang", mauAo);
    o.push(catHinh("a", manh, trong));
    if (tay && (mauHv.length || vienTo || a.mau.length > 1)) {
      const m = /tay/.test(chuAo) && mauHv.length ? mauHv : vienTo && /tay/.test(chuAo) ? [vienMau] : a.mau.length > 1 ? [a.mau[1]] : [];
      const yt = a.tay === "ngan" ? 112 : 142;
      if (m.length) o.push(catHinh("t", tay, daiHoaVanRong(yt, yt + 13, m)));
    }

    // Nẹp, hàng khuy, cổ.
    const khuy = /bạc|đồng xu/.test(chuAo) ? BAC : /cúc đồng|khuy đồng|hoặc cúc đồng/.test(chuAo) ? DONG : null;
    const nepMau = vienTo && vienMau !== a.mau[0] ? vienTo : a.mau[0] === "trắng" || a.mau[0] === "trắng mộc" ? "#8a8171" : "#ffffff66";
    o.push(net(`M${X(-9)} 79Q110 ${coV} ${X(9)} 79`, nepMau, vienTo ? 3 : 1.8));
    const haNach = !mo && (a.kieu === "cai-nach" || (a.kieu === "ao-dai" && !/xẻ ngực|chữ v|giữa/.test(chuAo)));
    if (haNach) {
      o.push(net(`M110 ${(79 + coV) / 2 + 1}Q${X(-8)} 100 ${X(-vai + 5)} 108L${X(-eo - 2)} 134`, nepMau, vienTo ? 3 : 1.6));
      for (const [x, y] of [[-6, 96], [-14, 102], [-21, 110], [-20, 124]]) o.push(`<circle cx="${X(x)}" cy="${y}" r="1.700" fill="${khuy ?? nepMau}"/>`);
    } else if (a.kieu !== "chui-dau") {
      if (!mo) {
        o.push(net(`M110 ${so((79 + coV) / 2 + 1)}V${g}`, nepMau, vienTo ? 3 : 1.4));
        for (let y = 94; y < Math.min(g, 160) - 4; y += 8)
          o.push(khuy && /bướm/.test(suc) ? ve(`M110 ${y}l-5-3v6zM110 ${y}l5-3v6z`, khuy) : `<circle cx="110" cy="${y}" r="${khuy ? 2.2 : 1.5}" fill="${khuy ?? nepMau}"/>`);
      } else if (vienTo) o.push([-1, 1].map((k) => net(`M${X(k * 9)} 79L${X(k * 7)} 108V${g}`, vienTo, 2.6)).join(""));
    }
    if (g > 170 && a.kieu !== "tu-than") o.push(net(`M${X(-no)} 158V${g}M${X(no)} 158V${g}`, "#ffffff40", 1.4));
    if (a.kieu === "tu-than" && mo && !b.thatLung) o.push(ve(`M${X(-10)} 134h20v6h-20zM${X(-3)} 139l-5 22h6l2-20 4 20h6l-6-22z`, mauAo));
  }

  // Thắt lưng, chuỗi hông.
  if (b.thatLung) {
    const m = b.thatLung.mau;
    if (/khăn|chéo/.test(b.thatLung.moTa.toLowerCase()) && /vai/.test(b.thatLung.moTa.toLowerCase())) o.push(net(`M${X(20)} 88L${X(-20)} 140`, to(m), 11));
    else if (/cườm/.test(b.thatLung.moTa.toLowerCase())) m.forEach((t, i) => o.push(net(`M${X(-22)} ${137 + i * 3.4}Q110 ${142 + i * 3.4} ${X(22)} ${137 + i * 3.4}`, MAU[t] ?? "#999", 2.6, ` stroke-dasharray="0.1 3.4"`)));
    else {
      o.push(ve(`M${X(-eo - 2)} 130Q110 135 ${X(eo + 2)} 130V139Q110 144 ${X(-eo - 2)} 139z`, to(m)));
      if (nu) o.push(ve(`M${X(-2)} 138l-5 46h7l3-44z`, to(m)), ve(`M${X(2)} 138l5 40h-7l-3-38z`, to(m, 1), ` opacity=".92"`));
    }
  } else if (d.kieu !== "kho" && !caoNach && (GAU_AO[a.dai] ?? 160) < 150) o.push(net(`M${X(-19)} 137Q110 141 ${X(19)} 137`, "#00000055", 2));
  if (b.yem && !mo && /ngoài|vuông|dài|cúc|núm|xiêm|đính/.test(b.yem.moTa.toLowerCase())) {
    const y = `M${X(-7)} 90H${X(7)}L${X(15)} 116V${Math.max(158, Math.min(g - 6, 190))}H${X(-15)}V116z`;
    o.push(ve(y, to(b.yem.mau), ` stroke="#fff5" stroke-width="1.200"`));
  }

  // Đầu và tóc.
  const da = b.dau;
  const chuDau = da.trangTri.toLowerCase();
  if (nu) o.push(ve(`M${X(-19)} 60C${X(-22)} 32 ${X(-10)} 28 110 28S${X(22)} 32 ${X(19)} 60L${X(13)} 70H${X(-13)}z`, TOC));
  o.push(ve(`M${X(-6)} 64h12v16q-6 6-12 0z`, DA), ve(`M${X(-6)} 72q6 5 12 0v4q-6 5-12 0z`, "#0000001f"), `<ellipse cx="110" cy="54" rx="15" ry="18.500" fill="${DA}"/>`);
  o.push(nu ? ve(`M${X(-16)} 56C${X(-17)} 36 ${X(-6)} 32 110 33S${X(17)} 36 ${X(16)} 56Q${X(12)} 43 110 40Q${X(-12)} 43 ${X(-16)} 56z`, TOC) : ve(`M${X(-16)} 53C${X(-19)} 33 ${X(-7)} 31 110 31S${X(19)} 33 ${X(16)} 53Q${X(12)} 43 110 42Q${X(-12)} 43 ${X(-16)} 53z`, TOC));
  if (nu && (da.kieu === "khong" || /búi|chồng/.test(chuDau))) o.push(/đỉnh|chỏm|trên đầu/.test(chuDau) ? `<ellipse cx="110" cy="27" rx="8" ry="6.500" fill="${TOC}"/>` : `<ellipse cx="${X(14)}" cy="71" rx="5" ry="6" fill="${TOC}"/>`);
  if (da.kieu === "khong" && /cườm/.test(chuDau)) ["đỏ", "vàng", "xanh lam"].forEach((t, i) => o.push(net(`M${X(-16)} ${46 - i * 3}Q110 ${38 - i * 3} ${X(16)} ${46 - i * 3}`, MAU[t], 2.4, ` stroke-dasharray="0.1 3.2"`)));
  const mk = to(da.mau);
  const vienK = da.mau.slice(1).concat(mauTrongChu(da.trangTri).filter((t) => !da.mau.includes(t)));
  const trangTriK = (duong: string): string => (vienK.length ? vienK.slice(0, 3).map((t, i) => net(duong, MAU[t], 1.8, ` transform="translate(0 ${-i * 3.4})"`)).join("") : "");
  if (da.kieu === "khan-van" || da.kieu === "khan-dung") {
    const to2 = /xòe rộng|nhiều vòng|nhiều lớp|3 m|4 m/.test(chuDau) ? 5 : 0;
    o.push(ve(`M${X(-17 - to2)} 47Q${X(-20 - to2)} ${31 - to2} 110 ${28 - to2}Q${X(20 + to2)} ${31 - to2} ${X(17 + to2)} 47Q110 34 ${X(-17 - to2)} 47z`, mk, ` stroke="#0003"`));
    o.push(net(`M${X(-16 - to2)} 42Q110 ${30 - to2 / 2} ${X(16 + to2)} 42`, "#ffffff38", 1.2), trangTriK(`M${X(-16)} 44Q110 32 ${X(16)} 44`));
    if (/tua|sau gáy|rủ|thả/.test(chuDau)) o.push(ve(`M${X(15)} 44l9 26-6 2-6-22z`, mk));
  } else if (da.kieu === "khan-vuong") {
    o.push(ve(`M110 23L${X(20)} 48L${X(17)} 74L${X(13)} 52Q110 34 ${X(-13)} 52L${X(-17)} 74L${X(-20)} 48z`, mk, ` stroke="#0003"`), trangTriK(`M${X(-15)} 47Q110 32 ${X(15)} 47`));
  } else if (da.kieu.startsWith("khan-pi")) {
    o.push(ve(`M${X(-19)} 46L${X(-17)} 32Q110 25 ${X(17)} 32L${X(19)} 46Q110 36 ${X(-19)} 46z`, mk, ` stroke="#0003"`), ve(`M${X(14)} 36l10 4 1 40h-11z`, mk, ` stroke="#0003"`));
    if (!/không thêu/.test(chuDau)) o.push(catHinh("p", `M${X(14)} 36l10 4 1 40h-11z`, daiHoaVanRong(58, 79, /thêu|hoa văn/.test(chuDau) ? ["đỏ", "vàng", "xanh lá"] : [])), net(`M${X(-18)} 45Q110 35 ${X(18)} 45`, MAU["đỏ"], 1.8));
  } else if (da.kieu === "mu") {
    o.push(ve(`M${X(-18)} 47V32Q110 24 ${X(18)} 32V47Q110 37 ${X(-18)} 47z`, mk, ` stroke="#0003"`));
    if (/năm màu|len/.test(chuDau)) ["đỏ", "vàng", "trắng", "xanh lam", "hồng"].forEach((t, i) => o.push(net(`M${X(-17)} ${45 - i * 2.8}Q110 ${35 - i * 2.8} ${X(17)} ${45 - i * 2.8}`, MAU[t], 1.8)));
  }

  // Trang sức.
  if (/vòng cổ|dây chuyền|nhẫn cổ/.test(suc)) o.push(net(`M${X(-10)} 82Q110 ${/cườm/.test(suc) ? 108 : 102} ${X(10)} 82`, /đồng/.test(suc) && !/bạc/.test(suc) ? DONG : BAC, 2.6));
  if (/chuỗi|hạt|cườm/.test(suc) && !/khuy/.test(suc.split(";")[0] ?? "")) {
    const m = mauTrongChu(b.trangSuc.join(" "));
    (m.length ? m : ["đỏ", "vàng", "trắng"]).slice(0, 3).forEach((t, i) => o.push(net(`M${X(-11)} 81Q110 ${108 + i * 9} ${X(11)} 81`, MAU[t], 2.6, ` stroke-dasharray="0.1 3.6"`)));
  }
  if (/hoa tai|khuyên tai/.test(suc)) for (const k of [-1, 1]) o.push(`<circle cx="${X(k * 15.5)}" cy="62" r="${/lớn/.test(suc) ? 3.6 : 2.2}" fill="${/ngà|gỗ|tre/.test(suc) ? "#efe3c4" : BAC}" stroke="#0004" stroke-width=".6"/>`);
  if (/vòng tay|vòng đồng|vòng bạc|vòng ống/.test(suc)) for (const k of [-1, 1]) o.push(net(`M${X(k * (vai + 10))} 157l${so(k * 9)}-2`, /đồng/.test(suc) ? DONG : BAC, 3));
  if (/xà tích/.test(suc)) o.push(net(`M${X(15)} 138q10 14 2 34M${X(15)} 138q14 14 7 32`, BAC, 1.6, ` stroke-dasharray="2 1.600"`));
  if (nu && /nón/.test(suc)) o.push(ve(`M${X(-34)} 40Q110 52 ${X(34)} 40L110 12z`, "#e2cf97", ` stroke="#a98f4f"`), net(`M${X(-23)} 32Q110 42 ${X(23)} 32M${X(-12)} 23Q110 29 ${X(12)} 23`, "#b79c5a", 0.8));

  return `<svg class="tp-hinh" viewBox="50 6 120 292" aria-hidden="true" focusable="false"><defs><pattern id="${ma}g" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#d9d4ca"/><path d="M0 0v6" stroke="#8f887a" stroke-width="1.600"/></pattern>${cat.join("")}</defs>${o.join("")}</svg>`;
}

/** Dải kẻ ngang phủ cả hai tay áo hoặc đuôi khăn. */
function daiHoaVanRong(y0: number, y1: number, mau: string[]): string {
  const h = (y1 - y0) / Math.max(1, mau.length);
  return mau.map((t, i) => `<rect x="40" y="${so(y0 + i * h)}" width="140" height="${so(h * 0.72)}" fill="${MAU[t] ?? "#999"}"/>`).join("");
}
