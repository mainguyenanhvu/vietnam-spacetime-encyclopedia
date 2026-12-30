// Mặt đất của phim sa bàn: từ `dia_hinh` của hồ sơ trận dựng ra ba lớp số liệu
// (màu, độ cao, nước) cho bo-ve.ts quét. Dựng một lần cho mỗi trận.
//
// Ruộng, bờ ruộng và cây rải trên nền là hình minh hoạ; sông, núi, rừng, đường,
// thành lấy đúng vị trí trong hồ sơ.
import {
  bamChuoi,
  bienTuDuong,
  boSo,
  diemHopLe,
  dienTich,
  layMau,
  netMem,
  type DiaHinh,
  type Diem,
} from "../sado-dia-hinh";
import type { DiaHinhThat } from "./dia-hinh-that";
import { dungMatDat } from "./nen-that";
import { CONG_TRINH } from "./hinh-cong-trinh";

/** Phạm vi thế giới, đơn vị của khung sa đồ 1000×600 cộng lề để camera nhìn ra ngoài. */
export const TG = { x: -240, y: -240, w: 1480, h: 1080 } as const;

export interface Nen {
  /** Số điểm lưới trên một đơn vị sa đồ. */
  ti: number;
  w: number;
  h: number;
  /** Màu 0xAABBGGRR; byte A = 0 là mặt nước. */
  mau: Int32Array;
  /** Màu (trung bình) và độ cao (lớn nhất) thu nhỏ 2, 4, 8 lần cho mặt đất ở xa. */
  xa: { w: number; h: number; mau: Int32Array; cao: Float32Array }[];
  cao: Float32Array;
  /** Cây, nhà: đứng yên suốt phim. */
  vat: VatNen[];
  anhNho: HTMLCanvasElement;
}

export interface VatNen {
  x: number;
  y: number;
  loai: "cay" | "tre" | "nha" | "leu" | "coc";
  co: number;
}

export interface ThanhLuy {
  x: number;
  y: number;
  loai: "thanh" | "cong-su";
  /** Có hình 3D: chỉ vẽ nền đất và hào; tường, nhà do bo-ve.ts dựng. */
  hinh?: { khoa: string; k: number; xoay: number };
}

const RUONG = ["#9c9160", "#8f8b5e", "#84875a", "#878a7f", "#90917f", "#8a855a", "#988a5d", "#7c8355", "#85887c", "#958f64", "#8c8468"];
const KHO = ["#9d8c62", "#93855c", "#89835a", "#a39168", "#847d56"];

const canvas = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) throw new Error("Trình duyệt không cấp canvas 2D");
  return [c, g];
};

/** Nhiễu giá trị hai chiều, lặp lại theo `hat`. */
export function nhieu(hat: number): (x: number, y: number) => number {
  const o = new Float32Array(4096);
  const r = boSo(hat);
  for (let i = 0; i < o.length; i++) o[i] = r();
  const lay = (x: number, y: number): number => o[(x & 63) + ((y & 63) << 6)];
  return (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    let u = x - xi;
    let v = y - yi;
    u = u * u * (3 - 2 * u);
    v = v * v * (3 - 2 * v);
    const a = lay(xi, yi);
    const b = lay(xi + 1, yi);
    const c = lay(xi, yi + 1);
    const d = lay(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}

function trongDaGiac(p: Diem, ds: Diem[]): boolean {
  let trong = false;
  for (let i = 0, j = ds.length - 1; i < ds.length; j = i++) {
    const a = ds[i];
    const b = ds[j];
    if (a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) trong = !trong;
  }
  return trong;
}

/** Thu nhỏ màu (trung bình) và độ cao (lớn nhất) 2, 4, 8 lần. */
function thuNho(w: number, h: number, mau: Int32Array, cao: Float32Array): Nen["xa"] {
  const xa: Nen["xa"] = [];
  let truoc = { w, h, mau, cao };
  for (let c = 0; c < 3; c++) {
    const w2 = truoc.w >> 1;
    const h2 = truoc.h >> 1;
    const m2 = new Int32Array(w2 * h2);
    const c2 = new Float32Array(w2 * h2);
    const m = truoc.mau;
    const z = truoc.cao;
    for (let j = 0; j < h2; j++)
      for (let i = 0; i < w2; i++) {
        const k = j * 2 * truoc.w + i * 2;
        const a = m[k];
        const e = m[k + 1];
        const f = m[k + truoc.w];
        const q = m[k + truoc.w + 1];
        c2[j * w2 + i] = Math.max(z[k], z[k + 1], z[k + truoc.w], z[k + truoc.w + 1]);
        m2[j * w2 + i] =
          (((a >>> 2) & 0x3f3f3f3f) + ((e >>> 2) & 0x3f3f3f3f) + ((f >>> 2) & 0x3f3f3f3f) + ((q >>> 2) & 0x3f3f3f3f)) | 0;
      }
    truoc = { w: w2, h: h2, mau: m2, cao: c2 };
    xa.push(truoc);
  }
  return xa;
}

/** Điểm (đơn vị sa đồ) nằm trên mặt nước hay không. */
export function trenNuoc(nen: Nen, x: number, y: number): boolean {
  const i = Math.round((x - TG.x) * nen.ti);
  const j = Math.round((y - TG.y) * nen.ti);
  return i >= 0 && j >= 0 && i < nen.w && j < nen.h && nen.mau[j * nen.w + i] >>> 24 < 128;
}

interface DiaHinhCo extends DiaHinh {
  pts: Diem[];
}

function veDuong(g: CanvasRenderingContext2D, hop: DiaHinhCo[]): void {
  for (const d of hop)
    if (d.kieu === "duong") {
      const p = new Path2D(netMem(d.pts));
      g.strokeStyle = "rgba(94,74,42,.55)";
      g.lineWidth = 15;
      g.stroke(p);
      g.strokeStyle = "#bba372";
      g.lineWidth = 10;
      g.stroke(p);
    }
}

/** Tường thành, công sự, làng: vẽ nền lên `g`, phần tường nổi lên `gg`, nhà cửa vào `vat`. */
function veCongTrinh(g: CanvasRenderingContext2D, gg: CanvasRenderingContext2D, hop: DiaHinhCo[], thanh: ThanhLuy[], lang: Diem[], vat: VatNen[], rnd: () => number): void {
  // ── Thành luỹ: tường nổi, mái cổng ──
  const tuong = (ve: (k: CanvasRenderingContext2D) => void, day: number, sang: string): void => {
    for (const [k, mau, rong] of [[g, "#6b5a41", day + 3], [g, sang, day], [gg, "#fff", day]] as const) {
      k.strokeStyle = mau;
      k.lineWidth = rong;
      k.beginPath();
      ve(k);
      k.stroke();
    }
  };
  for (const d of hop)
    if (d.kieu === "thanh" && !thanh.some((t) => t.hinh && (trongDaGiac([t.x, t.y], d.pts) || d.pts.some((p) => Math.hypot(p[0] - t.x, p[1] - t.y) < 30)))) {
      const ds = d.pts;
      g.fillStyle = "rgba(150,130,92,.5)";
      g.beginPath();
      ds.forEach((p, n) => (n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
      g.fill();
      tuong((k) => {
        ds.forEach((p, n) => (n ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1])));
        k.closePath();
      }, 6, "#a99470");
    }
  for (const t of thanh) {
    if (t.hinh) {
      const c = CONG_TRINH[t.hinh.khoa];
      if (!c.nen) continue;
      const r = c.r * t.hinh.k;
      const bon = /^thanh-(dat|da)$|^don-dat$/.test(t.hinh.khoa);
      g.save();
      g.translate(t.x, t.y);
      g.rotate(t.hinh.xoay);
      const o = new Path2D();
      if (bon) o.roundRect(-r * 0.94, -r * 0.75, r * 1.88, r * 1.5, 4);
      else o.ellipse(0, 0, r, r * (c.hao ? 1 : 0.82), 0, 0, 7);
      if (c.hao) {
        g.strokeStyle = "#8d7a52";
        g.lineWidth = 9;
        g.stroke(o);
        g.strokeStyle = "#6f8b90";
        g.lineWidth = 5.5;
        g.stroke(o);
      }
      g.fillStyle = c.nen;
      g.globalAlpha = c.hao ? 1 : 0.75;
      g.fill(o);
      g.restore();
      continue;
    }
    const r = t.loai === "thanh" ? 30 : 17;
    g.fillStyle = t.loai === "thanh" ? "#a48f66" : "#9a8458";
    g.fillRect(t.x - r, t.y - r * 0.8, r * 2, r * 1.6);
    tuong((k) => k.rect(t.x - r, t.y - r * 0.8, r * 2, r * 1.6), t.loai === "thanh" ? 6 : 3.4, t.loai === "thanh" ? "#ab9a7c" : "#8a6f47");
    const n = t.loai === "thanh" ? 7 : 3;
    for (let k = 0; k < n; k++)
      vat.push({
        x: t.x + (((k % 3) - 1) * r) / 1.9 + (rnd() - 0.5) * 4,
        y: t.y + (Math.floor(k / 3) - 0.8) * r * 0.42 + (rnd() - 0.5) * 3,
        loai: t.loai === "thanh" ? "nha" : "leu",
        co: t.loai === "thanh" ? 1 : 0.8,
      });
  }
  for (const p of lang) {
    for (let k = 0; k < 9; k++) {
      const a = rnd() * 6.28;
      const r = 6 + rnd() * 17;
      vat.push({ x: p[0] + Math.cos(a) * r, y: p[1] - 24 + Math.sin(a) * r * 0.7, loai: "nha", co: 0.75 + rnd() * 0.3 });
    }
    for (let k = 0; k < 34; k++) {
      const a = (k / 34) * 6.28;
      vat.push({ x: p[0] + Math.cos(a) * (29 + rnd() * 6), y: p[1] - 24 + Math.sin(a) * (21 + rnd() * 5), loai: "tre", co: 0.7 + rnd() * 0.4 });
    }
  }
}

/** Nền cho trận có địa hình thật: sông, núi, rừng lấy từ số liệu; đường và thành luỹ từ hồ sơ. */
function dungNenThat(id: string, that: DiaHinhThat, hop: DiaHinhCo[], thanh: ThanhLuy[], lang: Diem[], ti: number): Nen {
  const w = Math.round(TG.w * ti);
  const h = Math.round(TG.h * ti);
  const rnd = boSo(bamChuoi(id) ^ 0x77);
  const [cPhu, g] = canvas(w, h);
  const [cGo, gg] = canvas(w, h);
  for (const k of [g, gg]) {
    k.setTransform(ti, 0, 0, ti, -TG.x * ti, -TG.y * ti);
    k.lineCap = "round";
    k.lineJoin = "round";
  }
  const vat: VatNen[] = [];
  veDuong(g, hop);
  veCongTrinh(g, gg, hop, thanh, lang, vat, rnd);
  const vuong = [...thanh.map((t) => ({ x: t.x, y: t.y, r: t.hinh ? (CONG_TRINH[t.hinh.khoa].r + 4) * t.hinh.k : t.loai === "thanh" ? 42 : 26 })), ...lang.map((p) => ({ x: p[0], y: p[1] - 24, r: 40 }))];
  const m = dungMatDat(id, that, w, h, ti, g.getImageData(0, 0, w, h).data, gg.getImageData(0, 0, w, h).data, (x, y) => vuong.some((v) => Math.hypot(v.x - x, v.y - y) < v.r));
  cPhu.width = cGo.width = 0;
  const [anhNho, gNho] = canvas(200, 120);
  const nho = gNho.createImageData(200, 120);
  const o32 = new Uint32Array(nho.data.buffer);
  for (let j = 0; j < 120; j++)
    for (let i = 0; i < 200; i++) o32[j * 200 + i] = m.mau[Math.round((j * 5 + 2 - TG.y) * ti) * w + Math.round((i * 5 + 2 - TG.x) * ti)] | (255 << 24);
  gNho.putImageData(nho, 0, 0);
  const nen: Nen = { ti, w, h, mau: m.mau, cao: m.cao, xa: thuNho(w, h, m.mau, m.cao), vat: [], anhNho };
  nen.vat = [...vat, ...m.vat].filter((q) => !trenNuoc(nen, q.x, q.y));
  return nen;
}

export function dungNen(
  id: string,
  diaHinh: DiaHinh[],
  thanh: ThanhLuy[],
  lang: Diem[],
  donVi: { x: number; y: number; thuyen: boolean; bo: boolean }[],
  ti: number,
  that: DiaHinhThat | null = null,
): Nen {
  const hop = diaHinh
    .map((d) => ({ ...d, pts: diemHopLe(d.diem) }))
    .filter((d) => d.pts.length > (d.kieu === "song" ? 1 : 0));
  if (that) return dungNenThat(id, that, hop, thanh, lang, ti);
  const w = Math.round(TG.w * ti);
  const h = Math.round(TG.h * ti);
  const hat = bamChuoi(id);
  const rnd = boSo(hat);
  const [cMau, g] = canvas(w, h);
  const [cNuoc, gn] = canvas(w, h);
  const [cGo, gg] = canvas(w, h);
  for (const k of [g, gn, gg]) {
    k.setTransform(ti, 0, 0, ti, -TG.x * ti, -TG.y * ti);
    k.lineCap = "round";
    k.lineJoin = "round";
  }
  const nui = hop.filter((d) => d.kieu === "nui");
  const nhieuNui = nui.length >= 3;

  // ── Ruộng: lưới lệch, mỗi ô một màu, bờ ruộng xanh ──
  g.fillStyle = "#8a8660";
  g.fillRect(TG.x, TG.y, TG.w, TG.h);
  const ox = 74;
  const oy = 58;
  const nx = Math.ceil(TG.w / ox) + 2;
  const ny = Math.ceil(TG.h / oy) + 2;
  const dinh: Diem[] = [];
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++)
      dinh.push([TG.x - ox / 2 + (i + (j % 2) * 0.4) * ox + (rnd() - 0.5) * ox * 0.62, TG.y - oy / 2 + j * oy + (rnd() - 0.5) * oy * 0.62]);
  const bang = nhieuNui ? KHO : RUONG;
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const k = j * (nx + 1) + i;
      const o = [dinh[k], dinh[k + 1], dinh[k + nx + 2], dinh[k + nx + 1]];
      const chia = rnd() < 0.55 ? 0.35 + rnd() * 0.3 : 0;
      const ve = (ds: Diem[]): void => {
        g.beginPath();
        ds.forEach((p, n) => (n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
        g.closePath();
        g.fillStyle = bang[(rnd() * bang.length) | 0];
        g.fill();
        g.strokeStyle = "rgba(98,106,62,.7)";
        g.lineWidth = 0.9 + rnd() * 1.3;
        g.stroke();
      };
      if (!chia) ve(o);
      else {
        const t = (a: Diem, b: Diem): Diem => [a[0] + (b[0] - a[0]) * chia, a[1] + (b[1] - a[1]) * chia];
        const m1 = t(o[0], o[1]);
        const m2 = t(o[3], o[2]);
        ve([o[0], m1, m2, o[3]]);
        ve([m1, o[1], o[2], m2]);
      }
    }

  // ── Rừng, đường, nước ──
  const vat: VatNen[] = [];
  const rungKin: Diem[][] = [];
  for (const d of hop)
    if (d.kieu === "rung") {
      const kin = d.pts.length >= 3 && dienTich(d.pts) >= 9000;
      const p = new Path2D(netMem(d.pts) + (kin ? " Z" : ""));
      g.fillStyle = "rgba(62,82,40,.82)";
      g.strokeStyle = "rgba(62,82,40,.6)";
      g.lineWidth = kin ? 16 : 54;
      if (kin) g.fill(p);
      g.stroke(p);
      if (kin) rungKin.push(d.pts);
      else
        for (const q of layMau(d.pts, 9))
          for (let k = 0; k < 3; k++)
            vat.push({ x: q[0] + (rnd() - 0.5) * 30, y: q[1] + (rnd() - 0.5) * 50, loai: "cay", co: 0.8 + rnd() * 0.5 });
    }
  for (const ds of rungKin) {
    const xs = ds.map((p) => p[0]);
    const ys = ds.map((p) => p[1]);
    const x0 = Math.min(...xs);
    const y0 = Math.min(...ys);
    const rx = Math.max(...xs) - x0;
    const ry = Math.max(...ys) - y0;
    const so = Math.min(420, Math.round((rx * ry) / 110));
    for (let k = 0; k < so; k++) {
      const p: Diem = [x0 + rnd() * rx, y0 + rnd() * ry];
      if (trongDaGiac(p, ds)) vat.push({ x: p[0], y: p[1], loai: "cay", co: 0.75 + rnd() * 0.55 });
    }
  }
  veDuong(g, hop);
  const nuocVe = (p: Path2D, rong: number): void => {
    if (rong) {
      g.strokeStyle = "#b9a878";
      g.lineWidth = rong + 11;
      g.stroke(p);
      g.strokeStyle = "#84999a";
      g.lineWidth = rong;
      g.stroke(p);
      g.strokeStyle = "#748f96";
      g.lineWidth = rong * 0.62;
      g.stroke(p);
      gn.strokeStyle = "#fff";
      gn.lineWidth = rong - 1;
      gn.stroke(p);
    } else {
      g.strokeStyle = "#c3b283";
      g.lineWidth = 16;
      g.stroke(p);
      g.fillStyle = "#648790";
      g.fill(p);
      gn.fillStyle = "#fff";
      gn.fill(p);
    }
  };
  /**
   * Sa đồ chỉ vẽ biển trong khung 1000×600; phim nhìn rộng hơn. Biển chiếm phần lớn
   * khung là trận ngoài khơi: toàn cảnh là nước. Còn lại, bờ khung kéo ra tới lề.
   */
  const bienKin = (ds: Diem[]): string => {
    if (Math.abs(dienTich(ds)) > 0.6 * 600000) return `M${TG.x} ${TG.y}h${TG.w}v${TG.h}h${-TG.w}Z`;
    const ra = (v: number, dai: number): number => (v < 45 ? v - 300 : v > dai - 45 ? v + 300 : v);
    return `${netMem(ds.map(([x, y]): Diem => [ra(x, 1000), ra(y, 600)]))} Z`;
  };
  /** Đầu sông không chạm nước khác thì kéo ra lề, để dòng nước không cụt giữa đồng. */
  const nuocKhac = (d: (typeof hop)[number]): Diem[] =>
    hop.filter((k) => k !== d && (k.kieu === "song" || k.kieu === "bien")).flatMap((k) => layMau(k.pts, 18));
  const keoDai = (d: (typeof hop)[number]): Diem[] => {
    const ds = d.pts;
    const khac = nuocKhac(d);
    const them = (a: Diem, b: Diem): Diem | null => {
      if (khac.some((q) => Math.hypot(q[0] - a[0], q[1] - a[1]) < 75)) return null;
      const l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
      return [a[0] + ((a[0] - b[0]) / l) * 700, a[1] + ((a[1] - b[1]) / l) * 700];
    };
    const dau = them(ds[0], ds[1]);
    const cuoi = them(ds[ds.length - 1], ds[ds.length - 2]);
    return [...(dau ? [dau] : []), ...ds, ...(cuoi ? [cuoi] : [])];
  };
  for (const d of hop)
    if (d.kieu === "bien")
      nuocVe(new Path2D(d.pts.length <= 3 ? bienTuDuong(d.pts, donVi, 300).d : bienKin(d.pts)), 0);
  for (const d of hop) if (d.kieu === "song") nuocVe(new Path2D(netMem(keoDai(d))), 30);

  veCongTrinh(g, gg, hop, thanh, lang, vat, rnd);

  const px = g.getImageData(0, 0, w, h).data;
  const nuoc = gn.getImageData(0, 0, w, h).data;
  const go = gg.getImageData(0, 0, w, h).data;

  // Cây lẻ trên bờ ruộng.
  const laNuoc = (x: number, y: number): boolean => {
    const i = Math.round((x - TG.x) * ti) + Math.round((y - TG.y) * ti) * w;
    return nuoc[i * 4 + 3] > 40;
  };
  for (let k = 0; k < (nhieuNui ? 420 : 190); k++)
    vat.push({ x: TG.x + rnd() * TG.w, y: TG.y + rnd() * TG.h, loai: rnd() < 0.3 ? "tre" : "cay", co: 0.55 + rnd() * 0.5 });

  // ── Độ cao: tính trên lưới thưa rồi nội suy ──
  const b = 4;
  const lw = Math.ceil(TG.w / b) + 2;
  const lh = Math.ceil(TG.h / b) + 2;
  const thua = new Float32Array(lw * lh);
  const n1 = nhieu(hat ^ 0x51ed);
  const n2 = nhieu(hat ^ 0xa3b1);
  const dinhNui = nui.flatMap((d) => {
    const mau = d.pts.length > 1 ? layMau(d.pts, 14) : d.pts;
    const cao = 40 + rnd() * 16;
    return mau.map((p) => ({ x: p[0] + (rnd() - 0.5) * 12, y: p[1] - 6 + (rnd() - 0.5) * 10, r: 46 + rnd() * 26, c: cao * (0.72 + rnd() * 0.45) }));
  });
  for (let j = 0; j < lh; j++)
    for (let i = 0; i < lw; i++) {
      const x = TG.x + i * b;
      const y = TG.y + j * b;
      let c = 0;
      for (const q of dinhNui) {
        const dx = x - q.x;
        const dy = (y - q.y) * 1.15;
        const t = 1 - Math.sqrt(dx * dx + dy * dy) / q.r;
        if (t > 0) {
          const v = q.c * t * t * (3 - 2 * t);
          if (v > c) c = v;
        }
      }
      const go1 = n1(x / 26, y / 26);
      const go2 = 1 - Math.abs(2 * n2(x / 13, y / 13) - 1);
      // Đồi xa ở lề bắc làm đường chân trời.
      const xaBac = Math.max(0, (-60 - y) / 180) * 34 * n1(x / 70 + 9, y / 90);
      thua[j * lw + i] = c * (0.62 + 0.26 * go1 + 0.24 * go2) + xaBac + go1 * 1.2;
    }
  const cao = new Float32Array(w * h);
  const mau = new Int32Array(w * h);
  const buoc = 1 / (ti * b);
  const hatNho = new Uint8Array(65536);
  for (let i = 0; i < hatNho.length; i++) hatNho[i] = (rnd() * 256) | 0;
  for (let j = 0; j < h; j++) {
    const fy = j * buoc;
    const yi = fy | 0;
    const v = fy - yi;
    for (let i = 0; i < w; i++) {
      const fx = i * buoc;
      const xi = fx | 0;
      const u = fx - xi;
      const k = yi * lw + xi;
      const a00 = thua[k];
      const a10 = thua[k + 1];
      const a01 = thua[k + lw];
      const a11 = thua[k + lw + 1];
      const tren = a00 + (a10 - a00) * u;
      const duoi = a01 + (a11 - a01) * u;
      let z = tren + (duoi - tren) * v;
      const o = j * w + i;
      const p = o * 4;
      const nc = nuoc[p + 3];
      const dx = a10 - a00;
      const dy = a01 - a00;
      // Nắng từ phía tây bắc.
      let s = 1 + (dx * 0.13 + dy * 0.05) + ((hatNho[(i * 7 + j * 131) & 65535] - 128) / 128) * 0.075;
      let r = px[p];
      let gr = px[p + 1];
      let bl = px[p + 2];
      if (z > 5 && !go[p + 3]) {
        const da = Math.min(1, (z - 5) / 16);
        const dat = hatNho[((i >> 2) * 13 + (j >> 2) * 57) & 65535] / 255;
        r += (88 + dat * 26 - r) * da;
        gr += (92 + dat * 20 - gr) * da;
        bl += (56 + dat * 14 - bl) * da;
      }
      if (go[p + 3] > 90) {
        z += 8;
        s = 1;
      }
      if (nc > 90) {
        z = 0;
        s = 1;
      }
      s = s < 0.5 ? 0.5 : s > 1.45 ? 1.45 : s;
      r = r * s > 255 ? 255 : r * s;
      gr = gr * s > 255 ? 255 : gr * s;
      bl = bl * s > 255 ? 255 : bl * s;
      cao[o] = z;
      mau[o] = ((nc > 90 ? 0 : 255) << 24) | (bl << 16) | (gr << 8) | (r | 0);
    }
  }

  const xa = thuNho(w, h, mau, cao);

  const [anhNho, gNho] = canvas(200, 120);
  gNho.drawImage(cMau, -TG.x * ti, -TG.y * ti, 1000 * ti, 600 * ti, 0, 0, 200, 120);
  for (const c of [cMau, cNuoc, cGo]) c.width = 0;

  return { ti, w, h, mau, xa, cao, vat: vat.filter((q) => !laNuoc(q.x, q.y) && !thanh.some((c) => c.hinh && Math.hypot(q.x - c.x, q.y - c.y) < CONG_TRINH[c.hinh.khoa].r * c.hinh.k)), anhNho };
}
