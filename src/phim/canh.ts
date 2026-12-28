// Dựng một khung hình của phim tại thời điểm `t`. Toàn bộ vị trí tính từ `t` và
// số gieo, không giữ trạng thái giữa hai khung, nên tua và quay phim cho cùng hình.
import type { BanDoNho } from "../ban-do-nho";
import type { Diem } from "../sado-dia-hinh";
import type { BoVeSaBan, MayQuay, Vat } from "./bo-ve";
import type { LoaiHinh, MauPhe } from "./hinh-linh";
import { dungKichBan, type CanhPhim, type Doan, type KichBan, type TranPhim } from "./kich-ban";
import type { DiaHinhThat } from "./dia-hinh-that";
import { dungNen, trenNuoc, type Nen } from "./nen";
import { phongDai } from "./nen-that";

export interface TuyChonVe {
  muiTen: boolean;
  nhan: boolean;
  phuDe: boolean;
  /** Thẻ tên cảnh ở góc trên. */
  the: boolean;
  /** Máy quay do người xem điều khiển; null = theo phim. */
  mayRieng: MayQuay | null;
  banDo: BanDoNho | null;
  /** Vị trí trận trên bản đồ nhỏ. */
  viTri: [number, number] | null;
}

/** Độ dồn của tiếng trống tại `t`: 1 khi hai phe đang giao chiến. */
export function doDon(kb: KichBan, t: number): number {
  const c = kb.canh[canhTai(kb, t)];
  return c.doan.some((d) => d.danh) && t - c.bat > c.dai * 0.45 ? 1 : 0.15;
}

export const MAU_PHE: Record<MauPhe, { dam: string; sang: string }> = {
  xanh: { dam: "#1d4588", sang: "#2c62b8" },
  do: { dam: "#8c2417", sang: "#b8341f" },
  vang: { dam: "#735211", sang: "#9d741b" },
};

const kep = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const muot = (v: number): number => {
  const k = kep(v);
  return k * k * (3 - 2 * k);
};
const bam = (a: number, b: number): number => {
  const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

export function canhTai(kb: KichBan, t: number): number {
  let i = kb.canh.length - 1;
  while (i > 0 && kb.canh[i].bat > t) i--;
  return i;
}

const giuaMay = (a: MayQuay, b: MayQuay, k: number): MayQuay => ({
  x: a.x + (b.x - a.x) * k,
  y: a.y + (b.y - a.y) * k,
  rong: a.rong * Math.pow(b.rong / a.rong, k),
  xoay: a.xoay + (b.xoay - a.xoay) * k,
  doc: a.doc + (b.doc - a.doc) * k,
});

export function mayTai(kb: KichBan, i: number, t: number): MayQuay {
  const c = kb.canh[i];
  const u = t - c.bat;
  const m = giuaMay(c.may[0], c.may[1], muot(u / c.dai));
  if (!i || u > 2.4) return m;
  return giuaMay(kb.canh[i - 1].may[1], m, muot(u / 2.4));
}

const LA_THUYEN = ["thuyen", "tau", "xuong"];

/**
 * Chỗ gần nhất trong tầm `xa` là nước (hoặc là đất) mà quanh nó phần lớn cũng vậy;
 * không có thì giữ nguyên chỗ. Tìm khoảng rộng trước, rồi mới nhận lòng sông hẹp.
 */
function dichVe(nen: Nen, p: Diem, nuoc: boolean, xa: number): Diem {
  for (const [ho, can] of nuoc ? ([[24, 6], [9, 5], [0, 0]] as const) : ([[20, 6], [0, 0]] as const))
    for (let r = 0; r <= xa; r += 6)
      for (let a = 0; a < (r ? 16 : 1); a++) {
        const q: Diem = [p[0] + Math.cos((a * Math.PI) / 8) * r, p[1] + Math.sin((a * Math.PI) / 8) * r];
        if (q[0] < -120 || q[0] > 1120 || q[1] < -120 || q[1] > 720 || trenNuoc(nen, q[0], q[1]) !== nuoc) continue;
        let dem = 0;
        for (let k = 0; k < 8; k++) if (trenNuoc(nen, q[0] + Math.cos((k * Math.PI) / 4) * ho, q[1] + Math.sin((k * Math.PI) / 4) * ho) === nuoc) dem++;
        if (dem >= can) return q;
      }
  return p;
}

/** Kịch bản và mặt đất của một trận. Thuyền, bãi cọc được dời xuống nước, quân bộ lên bờ. */
export function dungPhim(tran: TranPhim, dayDu: boolean, ti: number, san?: Nen): { kb: KichBan; nen: Nen } {
  const kb = dungKichBan(tran, dayDu);
  const nen = san ?? dungNen(tran.id, tran.diaHinh, kb.thanh, kb.lang, kb.donVi, ti, tran.that);
  for (const c of kb.canh)
    for (const d of c.doan) {
      const nuoc = LA_THUYEN.includes(d.loai);
      if (d.loai === "may-bay" || (!nuoc && (!tran.that || giuaBien(nen, d)))) continue;
      const den = dichVe(nen, d.den, nuoc, nuoc ? 260 : 70);
      for (const n of c.nhan) if (Math.hypot(n.x - d.den[0], n.y - d.den[1]) < 0.5) [n.x, n.y] = den;
      if (d.tu && d.giua) {
        const tu = dichVe(nen, d.tu, nuoc, nuoc ? 260 : 70);
        d.giua = [d.giua[0] + (den[0] - d.den[0] + tu[0] - d.tu[0]) / 2, d.giua[1] + (den[1] - d.den[1] + tu[1] - d.tu[1]) / 2];
        d.tu = tu;
      }
      d.den = den;
    }
  if (tran.that) {
    // Bãi cọc giữ hình rải của nó, dời cả cụm về giữa dòng.
    const coc = kb.trangTri.filter((v) => v.loai === "coc");
    if (coc.length) {
      const tam: Diem = [coc.reduce((s, v) => s + v.x, 0) / coc.length, coc.reduce((s, v) => s + v.y, 0) / coc.length];
      const den = dichVe(nen, tam, true, 200);
      for (const v of coc) {
        v.x = den[0] + (v.x - tam[0]) * 0.55;
        v.y = den[1] + (v.y - tam[1]) * 0.55;
      }
      kb.trangTri = kb.trangTri.filter((v) => v.loai !== "coc" || trenNuoc(nen, v.x, v.y));
      for (const c of kb.canh) for (const n of c.nhan) if (Math.hypot(n.x - tam[0], n.y - tam[1]) < 40 && /cọc/i.test(n.chu)) [n.x, n.y] = den;
    }
  }
  return { kb, nen };
}

/** Máy quay đi theo một đoàn quân của cảnh, ưu tiên đoàn đang hành quân. */
export function mayLinh(kb: KichBan, i: number, t: number): MayQuay {
  const c = kb.canh[i];
  const d = c.doan.find((x) => x.tu && !x.cu && x.loai !== "may-bay") ?? c.doan.find((x) => x.loai !== "may-bay");
  if (!d) return mayTai(kb, i, t);
  const u = t - c.bat;
  if (!d.tu) return { x: d.den[0], y: d.den[1], rong: 95, xoay: Math.sin(u * 0.12) * 0.7, doc: 0.24 };
  const dai = Math.hypot(d.den[0] - d.tu[0], d.den[1] - d.tu[1]) * 1.03;
  const p = d.cu ? 1 : muot((u - 0.5) / Math.max(3, c.dai * 0.68));
  const [x, y, hx, hy] = diemDuong(d, p * dai - 6, dai);
  return { x, y, rong: 90, xoay: Math.atan2(hx, -hy) + 0.45, doc: 0.24 };
}

const KHOANG: Partial<Record<LoaiHinh, number>> = { voi: 3.4, ky: 1.9, phao: 4.2, "cao-xa": 7, tang: 4.6, "may-bay": 9, thuyen: 5.4, tau: 11, xuong: 4 };

/** Điểm trên đường cong hành quân cách đầu đường `s` đơn vị; ngoài đường thì kéo dài theo tiếp tuyến. */
function diemDuong(d: Doan, s: number, dai: number): [number, number, number, number] {
  const tu = d.tu as Diem;
  const g = d.giua as Diem;
  const k = kep(s / dai);
  const u = 1 - k;
  const x = u * u * tu[0] + 2 * u * k * g[0] + k * k * d.den[0];
  const y = u * u * tu[1] + 2 * u * k * g[1] + k * k * d.den[1];
  let hx = 2 * u * (g[0] - tu[0]) + 2 * k * (d.den[0] - g[0]);
  let hy = 2 * u * (g[1] - tu[1]) + 2 * k * (d.den[1] - g[1]);
  const l = Math.hypot(hx, hy) || 1;
  hx /= l;
  hy /= l;
  const du = s < 0 ? s : s > dai ? s - dai : 0;
  return [x + hx * du, y + hy * du, hx, hy];
}

/** Bốn phía cách 45 đơn vị đều là nước: ngoài biển, khác với lòng sông. */
const giuaBien = (nen: Nen, d: Doan): boolean =>
  trenNuoc(nen, d.den[0], d.den[1]) && [[45, 0], [-45, 0], [0, 45], [0, -45]].filter(([x, y]) => trenNuoc(nen, d.den[0] + x, d.den[1] + y)).length > 2;

function quanCua(nen: Nen, d: Doan, c: CanhPhim, u: number, phaiX: number, phaiY: number, tam: Diem, ra: Vat[]): void {
  const kc = 3.2 * (KHOANG[d.loai] ?? 1);
  const hien = d.cu ? 1 : muot((u - 0.15) / 1.1);
  const danh = d.danh ? muot((u - c.dai * 0.42) / (c.dai * 0.22)) : 0;
  const bay = d.loai === "may-bay";
  const nuoc = LA_THUYEN.includes(d.loai);
  const so = d.so;
  const coNuoc = nuoc && (trenNuoc(nen, d.den[0], d.den[1]) || (d.tu ? trenNuoc(nen, d.tu[0], d.tu[1]) : false));
  if (d.tu) {
    const dai = Math.hypot(d.den[0] - d.tu[0], d.den[1] - d.tu[1]) * 1.03;
    const cot = d.loai === "giao" || d.loai === "sung" ? 7 : 2;
    const hang = Math.ceil(so / cot);
    const p = d.cu ? 1 : muot((u - 0.5) / Math.max(3, c.dai * 0.68));
    const dang = !d.cu && p > 0 && p < 1;
    for (let i = 0; i < so; i++) {
      const h1 = bam(i, d.hat % 997);
      const h2 = bam(i + 311, d.hat % 991);
      if (h1 > hien) continue;
      const hg = Math.floor(i / cot);
      let s = p * dai - hg * kc * 1.05;
      let ngang = ((i % cot) - (cot - 1) / 2) * kc * 0.95 + (h1 - 0.5) * 1.3;
      if (d.rut) {
        s += (h1 - 0.5) * hang * kc * 0.9;
        ngang += (h2 - 0.5) * 34;
      }
      const [x0, y0, hx, hy] = diemDuong(d, s, dai);
      day(x0 - hy * ngang, y0 + hx * ngang, hx, hy, i, h1, h2, dang);
    }
  } else {
    const cot = Math.ceil(Math.sqrt(so * 1.8));
    const hx = Math.sign(tam[0] - d.den[0]) || 1;
    for (let i = 0; i < so; i++) {
      const h1 = bam(i, d.hat % 997);
      const h2 = bam(i + 311, d.hat % 991);
      if (h1 > hien) continue;
      const cx = (i % cot) - (cot - 1) / 2;
      const cy = Math.floor(i / cot) - (Math.ceil(so / cot) - 1) / 2;
      let x = d.den[0] + cx * kc + (h1 - 0.5) * 1.2;
      const y = d.den[1] + 6 + cy * kc + (h2 - 0.5) * 1.2;
      if (bay) x += (((u * 30 + 130) % 260) - 130) * hx;
      day(x, y, hx, 0, i, h1, h2, bay);
    }
  }

  function day(x: number, y: number, hx: number, hy: number, i: number, h1: number, h2: number, dang: boolean): void {
    if (danh > 0 && d.danh) {
      const a = h1 * 6.2832;
      const r = Math.sqrt(h2) * (nuoc ? 60 : 38);
      const lech = Math.sign(d.den[0] - d.danh[0]) * 9;
      const k = danh * (0.5 + 0.5 * h2);
      x += (d.danh[0] + Math.cos(a) * r * 1.25 + lech - x) * k + Math.sin(u * 5 + i * 1.7) * 1.4 * danh;
      y += (d.danh[1] + Math.sin(a) * r * 0.85 - y) * k + Math.cos(u * 4.3 + i) * 1.1 * danh;
    }
    const chay = dang || danh > 0;
    const uot = !bay && trenNuoc(nen, x, y);
    if (coNuoc && !uot) return;
    ra.push({
      x,
      y,
      z: bay ? 58 + h2 * 14 : nuoc ? Math.sin(u * 1.6 + i) * 0.5 : 0,
      loai: d.loai,
      phe: d.phe,
      pha: chay || nuoc ? Math.floor(u * (danh > 0.5 ? 7 : 5) + h1 * 4) & 3 : 0,
      lat: hx * phaiX + hy * phaiY < 0,
      co: 0.94 + h2 * 0.12,
      mo: 1,
      // Bộ binh qua sông: lội ngang gối.
      ...(uot && !nuoc ? { ngam: 0.4 } : {}),
    });
  }
}

export function gomVat(kb: KichBan, nen: Nen, i: number, t: number, may: MayQuay): Vat[] {
  const c = kb.canh[i];
  const u = t - c.bat;
  const phaiX = Math.cos(may.xoay);
  const phaiY = Math.sin(may.xoay);
  const ra: Vat[] = [...nen.vat, ...kb.trangTri].map((v) => ({ x: v.x, y: v.y, z: 0, loai: v.loai, phe: "xanh", pha: 0, lat: false, co: v.co, mo: 1 }));
  // Cảnh mở, trích, kết không có quân riêng: giữ quân của cảnh diễn biến kề trước.
  const nguon = c.kieu === "buoc" ? c : (kb.canh.slice(0, i).reverse().find((x) => x.kieu === "buoc") ?? null);
  if (!nguon) return ra;
  const v = nguon === c ? u : nguon.dai;
  const tam: Diem = [
    nguon.doan.reduce((s, d) => s + d.den[0], 0) / (nguon.doan.length || 1),
    nguon.doan.reduce((s, d) => s + d.den[1], 0) / (nguon.doan.length || 1),
  ];
  for (const d of nguon.doan) {
    const boBinh = !LA_THUYEN.includes(d.loai) && d.loai !== "may-bay";
    // Đơn vị bộ đóng trên biển, bãi đá: cắm cờ đánh dấu, không xếp đội hình trên mặt nước.
    if (boBinh && giuaBien(nen, d)) ra.push({ x: d.den[0], y: d.den[1], z: 0, loai: "co", phe: d.phe, pha: Math.floor(t * 6) & 3, lat: false, co: d.cu ? 0.7 : 0.7 * muot((v - 0.3) / 1), mo: 1 });
    else quanCua(nen, d, nguon, v, phaiX, phaiY, tam, ra);
  }
  for (const k of nguon.co) {
    const h = k.cu ? 1 : muot((v - 0.6) / 1.2);
    if (h > 0.02) ra.push({ x: k.x, y: k.y, z: 0, loai: "co", phe: k.phe, pha: Math.floor(t * 6) & 3, lat: false, co: h, mo: 1 });
  }
  // Khói, lửa đạn ở điểm giao chiến; trước thời hoả khí chỉ có bụi.
  for (const d of nguon.doan) {
    if (d.phe !== "xanh" || !d.danh) continue;
    const k = muot((v - nguon.dai * 0.5) / 1.5);
    if (k <= 0) continue;
    for (let j = 0; j < 26; j++) {
      const chu = 2.6 + bam(j, 5) * 2;
      const q = (t + bam(j, 9) * chu) / chu;
      const dot = Math.floor(q);
      const p = q - dot;
      const a = bam(j, dot) * 6.2832;
      const r = Math.sqrt(bam(dot, j + 7)) * 46;
      const x = d.danh[0] + Math.cos(a) * r * 1.2;
      const y = d.danh[1] + Math.sin(a) * r * 0.8;
      ra.push({ x: x + p * 7, y, z: p * 9, loai: "khoi", phe: "xanh", pha: 0, lat: false, co: (nguon.sung ? 0.5 : 0.32) + p * 0.75, mo: k * (1 - p) * (nguon.sung ? 0.8 : 0.42) });
      if (nguon.sung && p < 0.07) ra.push({ x, y, z: 4, loai: "lua", phe: "xanh", pha: 0, lat: false, co: 1.1, mo: k });
    }
  }
  return ra;
}

// ── Lớp chữ và ký hiệu, vẽ ở độ phân giải của khung xuất ──

type G = CanvasRenderingContext2D;
const CHU = '"Be Vietnam Pro","Segoe UI",system-ui,sans-serif';
const CHU_TD = '"Playfair Display Variable","Playfair Display",Georgia,serif';

function xuongDong(g: G, chu: string, rong: number, toiDa = 99): string[] {
  const ra: string[] = [];
  let dong = "";
  for (const tu of chu.split(/\s+/)) {
    const thu = dong ? `${dong} ${tu}` : tu;
    if (g.measureText(thu).width > rong && dong) {
      ra.push(dong);
      dong = tu;
    } else dong = thu;
  }
  if (dong) ra.push(dong);
  if (ra.length > toiDa) {
    ra.length = toiDa;
    ra[toiDa - 1] = `${ra[toiDa - 1].replace(/[\s,.;:·–—]+$/, "")}…`;
  }
  return ra;
}

function hop(g: G, x: number, y: number, w: number, h: number, r: number, mau: string): void {
  g.fillStyle = mau;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}

function veMuiTen(g: G, bv: BoVeSaBan, nen: Nen, d: Doan, p: number, ti: number, mo: number): void {
  if (!d.tu || !d.giua || p <= 0.05) return;
  const dai = Math.hypot(d.den[0] - d.tu[0], d.den[1] - d.tu[1]) * 1.03;
  const cuoi = dai * p;
  const N = 18;
  const nua = Math.min(6, 2.5 + dai * 0.02);
  const trai: Diem[] = [];
  const phai: Diem[] = [];
  const diem = (x: number, y: number, o: Diem[]): void => {
    const q = bv.chieu(x, y, bv.docCao(nen, x, y) + 1.2);
    if (q) o.push([q.x * ti, q.y * ti]);
  };
  const than = Math.max(0, cuoi - nua * 3.4);
  for (let k = 0; k <= N; k++) {
    const [x, y, hx, hy] = diemDuong(d, (than * k) / N, dai);
    const n = nua * (0.35 + 0.65 * (k / N));
    diem(x - hy * n, y + hx * n, trai);
    diem(x + hy * n, y - hx * n, phai);
  }
  const [x, y, hx, hy] = diemDuong(d, than, dai);
  diem(x - hy * nua * 2.1, y + hx * nua * 2.1, trai);
  const [mx, my] = diemDuong(d, cuoi, dai);
  diem(mx, my, trai);
  diem(x + hy * nua * 2.1, y - hx * nua * 2.1, trai);
  const ds = [...trai, ...phai.reverse()];
  if (ds.length < 12) return;
  g.beginPath();
  ds.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
  g.closePath();
  g.fillStyle = MAU_PHE[d.phe].sang;
  g.globalAlpha = 0.86 * mo;
  g.fill();
  g.strokeStyle = "rgba(255,255,255,.92)";
  g.lineWidth = Math.max(1.2, ti * 1.1);
  g.lineJoin = "round";
  g.stroke();
  g.globalAlpha = 1;
}

function veNhan(g: G, bv: BoVeSaBan, nen: Nen, c: CanhPhim, u: number, ti: number, W: number, H: number, fs: number, tranTren: number, tranDuoi: number): void {
  const co = fs * 0.62;
  g.font = `600 ${co}px ${CHU}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  const mo = muot((u - 0.5) / 0.7);
  if (mo <= 0) return;
  const da: { x: number; y: number; w: number; h: number }[] = [];
  const ds = c.nhan
    .map((n) => ({ n, chan: bv.chieu(n.x, n.y, bv.docCao(nen, n.x, n.y) + 2), dinh: bv.chieu(n.x, n.y, bv.docCao(nen, n.x, n.y) + n.z) }))
    .filter((q) => q.chan && q.dinh && q.chan.x > 0 && q.chan.x < bv.w && q.chan.y > 0 && q.chan.y < bv.h)
    .sort((a, b) => (b.chan?.y ?? 0) - (a.chan?.y ?? 0));
  g.globalAlpha = mo;
  for (const { n, chan, dinh } of ds) {
    if (!chan || !dinh) continue;
    const dong = xuongDong(g, n.chu, W * (W < H ? 0.36 : 0.2), n.chu.includes("(ngoài khung") ? 4 : 2);
    const w = Math.max(...dong.map((s) => g.measureText(s).width)) + co * 1.1;
    const h = dong.length * co * 1.25 + co * 0.5;
    const x = kep(chan.x * ti - w / 2, 6, W - w - 6);
    let y = dinh.y * ti - h - co * 1.1;
    for (let lan = 0; lan < 14; lan++) {
      const v = da.find((q) => x < q.x + q.w + 4 && x + w + 4 > q.x && y < q.y + q.h + 4 && y + h + 4 > q.y);
      if (!v) break;
      y = v.y - h - 5;
    }
    if (y < tranTren || y + h > tranDuoi) {
      if (y + h > tranDuoi || y < tranTren - h * 2) continue;
      y = tranTren;
      if (da.some((q) => x < q.x + q.w && x + w > q.x && y < q.y + q.h && y + h > q.y)) continue;
    }
    da.push({ x, y, w, h });
    g.strokeStyle = "rgba(255,255,255,.9)";
    g.lineWidth = Math.max(1, ti);
    g.beginPath();
    g.moveTo(chan.x * ti, y + h);
    g.lineTo(chan.x * ti, chan.y * ti);
    g.stroke();
    g.fillStyle = "#fff";
    g.beginPath();
    g.arc(chan.x * ti, chan.y * ti, Math.max(2, ti * 1.6), 0, 7);
    g.fill();
    hop(g, x, y, w, h, 3, n.phe ? MAU_PHE[n.phe].dam : "#4a3f2a");
    g.strokeStyle = "rgba(255,255,255,.55)";
    g.lineWidth = 1;
    g.stroke();
    g.fillStyle = "#fff";
    dong.forEach((s, i) => g.fillText(s, x + w / 2, y + co * 0.25 + co * 1.25 * (i + 0.5)));
  }
  g.globalAlpha = 1;
}

function veBanDo(g: G, bd: BanDoNho, tinh: string[], vt: [number, number] | null, x: number, y: number, cao: number, t: number): void {
  const k = cao / bd.h;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.lineJoin = "round";
  for (const p of bd.tinh) {
    const d = new Path2D(p.d);
    g.fillStyle = tinh.includes(p.slug) ? "#b98a3c" : "#5c5138";
    g.fill(d);
    g.strokeStyle = "#8d7f5c";
    g.lineWidth = 0.7;
    g.stroke(d);
  }
  g.font = `600 13px ${CHU}`;
  for (const dv of bd.dao) {
    g.fillStyle = "#d8b56a";
    g.fill(new Path2D(dv.d));
    g.beginPath();
    g.arc(dv.x, dv.y, 3.5, 0, 7);
    g.fill();
    if (!dv.ten.startsWith("Quần đảo")) continue;
    g.fillStyle = "#f2e6c8";
    g.textAlign = "right";
    g.textBaseline = "alphabetic";
    g.fillText(dv.ten, bd.w - 4, dv.y + 20);
    g.fillText("(Việt Nam)", bd.w - 4, dv.y + 36);
  }
  if (vt) {
    const p = (t % 1.6) / 1.6;
    g.strokeStyle = `rgba(255,96,64,${1 - p})`;
    g.lineWidth = 3;
    g.beginPath();
    g.arc(vt[0], vt[1], 5 + p * 22, 0, 7);
    g.stroke();
    g.fillStyle = "#ff5a3c";
    g.beginPath();
    g.arc(vt[0], vt[1], 6, 0, 7);
    g.fill();
  }
  g.restore();
}

/** Bỏ địa chỉ web khỏi dòng nguồn để đọc được trên phim. */
export const boDiaChi = (n: string): string => n.replace(/\s*[—·-]?\s*https?:\/\/\S+/g, "").trim();

/** Điều người xem cần biết về nền của phim này. */
export function ghiDiaHinh(d: DiaHinhThat): string {
  const lan = phongDai(d);
  const so = d.neo.length;
  return `Địa hình ngày nay theo số liệu độ cao vệ tinh và OpenStreetMap, khung ngang ${d.km.toLocaleString("vi")} km${lan > 1.15 ? `, chiều cao phóng ${lan.toFixed(1).replace(".", ",")} lần` : ""}. ${so ? `${so} vị trí đặt theo toạ độ địa danh; các vị trí khác gần đúng theo sa đồ.` : "Vị trí các cánh quân gần đúng theo sa đồ."}${d.boHo ? " Hồ chứa nằm cao hơn mực nước biển trên 12 m không vẽ vì phần lớn đắp sau năm diễn ra trận." : ""}`;
}

/** Thẻ sử liệu trên nền giấy, đè lên cảnh đang chiếu. */
function veTrich(g: G, trich: { sach: string; doan: string; nguon: string }, mo: number, W: number, H: number, fs: number): void {
  g.globalAlpha = mo;
  g.fillStyle = "rgba(14,12,8,.42)";
  g.fillRect(0, 0, W, H);
  const le = fs * 1.5;
  const rong = Math.min(W * 0.86, fs * 27);
  g.font = `italic 600 ${fs * 1.08}px ${CHU_TD}`;
  const dong = xuongDong(g, `«${trich.doan.replace(/^[«“"]|[»”"]$/g, "")}»`, rong - le * 2, 12);
  g.font = `700 ${fs * 0.68}px ${CHU}`;
  const sach = xuongDong(g, trich.sach, rong - le * 2, 3);
  g.font = `500 ${fs * 0.56}px ${CHU}`;
  const nguon = trich.nguon ? xuongDong(g, `Dẫn theo: ${boDiaChi(trich.nguon)}`, rong - le * 2, 2) : [];
  const cao = le * 2 + fs * (1.3 + dong.length * 1.5 + 0.5 + sach.length * 0.95 + nguon.length * 0.8);
  const x = (W - rong) / 2;
  let y = (H - cao) / 2 + (1 - mo) * fs;
  g.save();
  g.shadowColor = "rgba(0,0,0,.5)";
  g.shadowBlur = fs;
  g.shadowOffsetY = fs * 0.3;
  hop(g, x, y, rong, cao, fs * 0.3, "#f3e8cd");
  g.restore();
  g.strokeStyle = "#b08d4c";
  g.lineWidth = Math.max(1, fs * 0.06);
  g.strokeRect(x + fs * 0.42, y + fs * 0.42, rong - fs * 0.84, cao - fs * 0.84);
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  y += le + fs * 0.55;
  g.fillStyle = "#9b2f1d";
  g.font = `700 ${fs * 0.62}px ${CHU}`;
  g.fillText("SỬ LIỆU", x + le, y);
  y += fs * 1.65;
  g.fillStyle = "#2b2117";
  g.font = `italic 600 ${fs * 1.08}px ${CHU_TD}`;
  for (const s of dong) {
    g.fillText(s, x + le, y);
    y += fs * 1.5;
  }
  y += fs * 0.1;
  g.fillStyle = "#5c4320";
  g.font = `700 ${fs * 0.68}px ${CHU}`;
  for (const s of sach) {
    g.fillText(s, x + le, y);
    y += fs * 0.95;
  }
  g.fillStyle = "#6b5838";
  g.font = `500 ${fs * 0.56}px ${CHU}`;
  for (const s of nguon) {
    g.fillText(s, x + le, y);
    y += fs * 0.8;
  }
  g.globalAlpha = 1;
}

/** La bàn và thước tỉ lệ: chỉ có nghĩa khi nền là địa hình thật. */
function veThuoc(g: G, km: number, may: MayQuay, W: number, fs: number): void {
  const moiKm = (W / may.rong) * (1000 / km);
  const so = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200].filter((k) => k * moiKm <= W * 0.17).pop();
  if (!so) return;
  const dai = so * moiKm;
  const x = W - fs * 1.2;
  const y = fs * 3.7;
  g.save();
  g.shadowColor = "rgba(0,0,0,.75)";
  g.shadowBlur = fs * 0.25;
  g.strokeStyle = g.fillStyle = "#fff";
  g.lineWidth = Math.max(1.5, fs * 0.09);
  g.beginPath();
  g.moveTo(x - dai, y - fs * 0.22);
  g.lineTo(x - dai, y);
  g.lineTo(x, y);
  g.lineTo(x, y - fs * 0.22);
  g.stroke();
  g.font = `600 ${fs * 0.56}px ${CHU}`;
  g.textAlign = "right";
  g.textBaseline = "alphabetic";
  g.fillText(`${String(so).replace(".", ",")} km`, x, y - fs * 0.4);
  g.translate(x - fs * 0.6, fs * 1.55);
  g.rotate(-may.xoay);
  g.beginPath();
  g.moveTo(0, -fs * 0.75);
  g.lineTo(fs * 0.3, fs * 0.5);
  g.lineTo(0, fs * 0.25);
  g.lineTo(-fs * 0.3, fs * 0.5);
  g.closePath();
  g.fill();
  g.rotate(may.xoay);
  g.textAlign = "right";
  g.textBaseline = "middle";
  g.fillText("Bắc", -fs * 0.65, 0);
  g.restore();
}

function veTam(g: G, kb: KichBan, c: CanhPhim, u: number, W: number, H: number, fs: number, tc: TuyChonVe, t: number): void {
  const doc = W < H;
  const mo = Math.min(muot(u / 0.6), c.kieu === "mo" ? muot((c.dai - u) / 0.7) : 1);
  g.globalAlpha = mo;
  if (c.trich) return veTrich(g, c.trich, mo, W, H, fs);
  g.fillStyle = c.kieu === "mo" ? "#1d1710" : "rgba(24,18,12,.84)";
  g.fillRect(0, 0, W, H);
  g.textBaseline = "alphabetic";
  const le = W * 0.08;
  const tr = kb.tran;
  if (c.kieu === "mo") {
    const cao = doc ? H * 0.5 : H * 0.86;
    if (tc.banDo) {
      const rong = (cao / tc.banDo.h) * tc.banDo.w;
      veBanDo(g, tc.banDo, tr.tinh, tc.viTri, doc ? (W - rong) / 2 : W - rong - W * 0.05, H * 0.05, cao, t);
    }
    const rong = doc ? W - le * 2 : W * 0.5;
    let y = doc ? H * 0.64 : H * 0.36;
    g.textAlign = "left";
    g.fillStyle = "#d9b468";
    g.font = `700 ${fs * 0.7}px ${CHU}`;
    g.fillText("PHIM SA BÀN", le, y - fs * 1.9);
    g.fillStyle = "#f7ecd2";
    g.font = `700 ${fs * 1.75}px ${CHU_TD}`;
    for (const s of xuongDong(g, tr.ten, rong, 3)) {
      g.fillText(s, le, y);
      y += fs * 2.1;
    }
    g.font = `500 ${fs * 0.8}px ${CHU}`;
    g.fillStyle = "#d8cbab";
    for (const dg of [tr.thoiGian, tr.diaDiem, tr.chiHuy && `Chỉ huy: ${tr.chiHuy}`, tr.doiThu && `Đối phương: ${tr.doiThu}`].filter(Boolean))
      for (const s of xuongDong(g, dg, rong, 2)) {
        g.fillText(s, le, y);
        y += fs * 1.2;
      }
  } else {
    g.textAlign = "center";
    const rong = Math.min(W - le * 2, fs * 30);
    g.font = `500 ${fs * 0.95}px ${CHU}`;
    const dong = xuongDong(g, tr.ketQua, rong, doc ? 14 : 9);
    let y = H / 2 - (dong.length * fs * 1.5) / 2;
    g.fillStyle = "#d9b468";
    g.save();
    g.font = `700 ${fs * 1.3}px ${CHU_TD}`;
    g.fillText("Kết quả", W / 2, y - fs * 1.1);
    g.restore();
    g.fillStyle = "#f7ecd2";
    y += fs;
    for (const s of dong) {
      g.fillText(s, W / 2, y);
      y += fs * 1.5;
    }
    g.fillStyle = "#d9b468";
    g.font = `600 ${fs * 0.7}px ${CHU}`;
    const chan = `Nguồn: ${tr.nguon.slice(0, 4).map(boDiaChi).join("; ")}`;
    y += fs * 0.4;
    for (const s of xuongDong(g, chan, rong, 4)) {
      g.fillText(s, W / 2, y);
      y += fs * 1;
    }
    g.fillStyle = "#cbbd9b";
    g.font = `400 ${fs * 0.6}px ${CHU}`;
    for (const s of xuongDong(g, `${tr.nhap ? "Bản nháp, đang kiểm chứng nguồn. " : ""}${tr.that ? ghiDiaHinh(tr.that) : tr.ghiChu}`, rong, 5)) {
      g.fillText(s, W / 2, y + fs * 0.4);
      y += fs * 0.9;
    }
  }
  g.globalAlpha = 1;
}

/** Vẽ khung hình tại `t` lên `g` (kích thước W×H). */
export function veKhung(g: G, bv: BoVeSaBan, kb: KichBan, nen: Nen, t: number, W: number, H: number, tc: TuyChonVe): void {
  const i = canhTai(kb, t);
  const c = kb.canh[i];
  const u = t - c.bat;
  const may = tc.mayRieng ?? mayTai(kb, i, t);
  const fs = W < H ? W / 21 : Math.min(H / 24, W / 34);
  const cheKin = c.kieu === "mo" && u > 0.7 && u < c.dai - 0.8 && !tc.mayRieng;
  const ti = W / bv.w;
  if (!cheKin) {
    bv.datMay(nen, may);
    bv.veDat(nen, t);
    bv.veVat(nen, gomVat(kb, nen, i, t, may));
    bv.xuat();
    g.imageSmoothingQuality = "high";
    g.drawImage(bv.canvas, 0, 0, W, H);
    const v = g.createRadialGradient(W / 2, H * 0.52, Math.min(W, H) * 0.45, W / 2, H * 0.52, Math.hypot(W, H) * 0.56);
    v.addColorStop(0, "rgba(20,16,8,0)");
    v.addColorStop(1, "rgba(20,16,8,.5)");
    g.fillStyle = v;
    g.fillRect(0, 0, W, H);
  }
  if (c.kieu !== "buoc") {
    if (!tc.mayRieng) veTam(g, kb, c, u, W, H, fs, tc, t);
    return;
  }

  if (tc.muiTen)
    // Mũi tên chỉ hướng rồi nhạt đi khi đoàn quân đã vào vị trí.
    for (const d of c.doan) if (d.tu) veMuiTen(g, bv, nen, d, d.cu ? 1 : muot((u - 0.3) / Math.max(1.6, c.dai * 0.3)), ti, 1 - 0.68 * (d.cu ? 1 : muot((u - c.dai * 0.45) / (c.dai * 0.2))));

  if (!tc.the) return;
  if (kb.tran.that) veThuoc(g, kb.tran.that.km, may, W, fs);

  // Thẻ tên cảnh.
  const le = fs * 0.9;
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  g.font = `700 ${fs * 0.86}px ${CHU_TD}`;
  const rongThe = W < H ? W - le * 2 : W * 0.46;
  const dong = xuongDong(g, c.tieuDe, rongThe - fs * 1.4, 2);
  let rong = Math.max(...dong.map((s) => g.measureText(s).width));
  g.font = `500 ${fs * 0.56}px ${CHU}`;
  const phu = xuongDong(g, c.phu, rongThe - fs * 1.4, 1);
  if (phu.length) rong = Math.max(rong, g.measureText(phu[0]).width);
  const caoThe = fs * (0.75 + dong.length * 1.1 + (phu.length ? 0.85 : 0));
  g.globalAlpha = muot((u - 0.2) / 0.5);
  hop(g, le, le, rong + fs * 1.4, caoThe, 4, "rgba(22,17,11,.84)");
  g.fillStyle = "#c8452f";
  g.fillRect(le, le, Math.max(3, fs * 0.16), caoThe);
  g.fillStyle = "#f7ecd2";
  g.font = `700 ${fs * 0.86}px ${CHU_TD}`;
  dong.forEach((s, k) => g.fillText(s, le + fs * 0.7, le + fs * (1.12 + k * 1.1)));
  g.fillStyle = "#dccfae";
  g.font = `500 ${fs * 0.56}px ${CHU}`;
  if (phu.length) g.fillText(phu[0], le + fs * 0.7, le + caoThe - fs * 0.5);
  g.globalAlpha = 1;

  let tranDuoi = H - le;
  const pd = tc.phuDe ? c.phuDe.find((p) => u >= p.tu && u < p.den) : undefined;
  if (tc.phuDe) tranDuoi = H - fs * (W < H ? 7.4 : 4.4);
  if (tc.nhan) veNhan(g, bv, nen, c, u, ti, W, H, fs, le * 1.3 + caoThe, tranDuoi);

  // Dải tối ở chân khung giữ chữ đọc được trên mọi màu đất.
  // Bước không có nguồn riêng thì dẫn nguồn chung của hồ sơ và gọi đúng tên như vậy.
  const rieng = c.nguon.length > 0;
  const nguon = tc.phuDe && c.kieu === "buoc" ? [...new Set((rieng ? c.nguon : kb.tran.nguon).map((n) => boDiaChi(n).split(" — ")[0]))].slice(0, 3).join(" · ") : "";
  if (pd || nguon) {
    const cao = fs * (W < H ? 9 : 6);
    const nen2 = g.createLinearGradient(0, H - cao, 0, H);
    nen2.addColorStop(0, "rgba(12,10,6,0)");
    nen2.addColorStop(1, "rgba(12,10,6,.82)");
    g.fillStyle = nen2;
    g.fillRect(0, H - cao, W, cao);
  }
  if (nguon) {
    g.font = `500 ${fs * 0.52}px ${CHU}`;
    g.textAlign = "left";
    g.textBaseline = "alphabetic";
    g.fillStyle = "#e6dabb";
    g.fillText(xuongDong(g, `${rieng ? "Nguồn" : "Nguồn của hồ sơ"}: ${nguon}`, W - le * 2, 1)[0] ?? "", le, H - fs * 0.45);
  }
  if (pd) {
    g.font = `600 ${fs}px ${CHU}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    const ds = xuongDong(g, pd.chu, Math.min(W * 0.88, fs * 26), 4);
    const y = H - ds.length * fs * 1.32 - fs * (W < H ? 3.4 : 1.2);
    g.lineJoin = "round";
    g.lineWidth = fs * 0.2;
    g.strokeStyle = "rgba(12,10,6,.85)";
    g.fillStyle = "#fff";
    ds.forEach((s, k) => {
      g.strokeText(s, W / 2, y + fs * 1.32 * (k + 0.5));
      g.fillText(s, W / 2, y + fs * 1.32 * (k + 0.5));
    });
  }
}
