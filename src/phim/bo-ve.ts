// Bộ vẽ phim sa bàn trên CPU: quét mặt đất có độ cao theo từng cột điểm ảnh rồi
// chép hình lính, cây lên trên, có che khuất theo độ sâu.
//
// Vẽ bằng CPU vì Chrome trên máy chủ dự án có lúc không có WebGL (đo 2026-12-24,
// 2026-12-25); phim phải chạy như nhau ở cả hai trạng thái. Phối cảnh giữ trục
// đứng thẳng (dời đường chân trời thay vì nghiêng máy quay) nên hình lính không
// phải xoay theo máy quay.
import { TG, type Nen } from "./nen";
import { CO_HINH, layHinh, nacCo, type LoaiHinh, type MauPhe } from "./hinh-linh";
import { quetTam } from "./khoi-luoi";
import { layAnh } from "./mo-hinh-phim";

export interface MayQuay {
  /** Điểm nhìn trên mặt đất. */
  x: number;
  y: number;
  /** Bề rộng vùng đất thấy được ngang qua điểm nhìn (đơn vị sa đồ). */
  rong: number;
  /** Góc xoay quanh điểm nhìn, 0 = nhìn về phía bắc. */
  xoay: number;
  /** Độ dốc nhìn xuống: tỉ số chiều cao máy quay trên khoảng cách. */
  doc: number;
}

export interface Vat {
  x: number;
  y: number;
  /** Độ cao trên mặt đất. */
  z: number;
  loai: LoaiHinh;
  phe: MauPhe;
  pha: number;
  lat: boolean;
  co: number;
  /** 0–1. */
  mo: number;
  /** Phần chân chìm dưới nước, 0–1. */
  ngam?: number;
  /** Hình 3D: khoá hình, trang phục, hướng mặt trước (véc-tơ trên sa đồ), số thứ tự trong đội. */
  mh?: { khoa: string; tp: string; hx: number; hy: number; i: number };
}

/** Công trình đã đặt lên mặt đất: đỉnh tam giác tính sẵn theo toạ độ sa đồ. */
export interface KhoiTinh {
  x: number;
  y: number;
  /** Bán kính bao. */
  r: number;
  so: number;
  d: Float32Array;
  n: Float32Array;
  m: Uint8Array;
}

/** Bảng sin 4.096 mức: sóng nước tính cho từng điểm nhìn thấy, gọi Math.sin bốn lần mỗi điểm quá chậm. */
const RA = 4096 / (Math.PI * 2);
const SIN = Float32Array.from({ length: 4096 }, (_, i) => Math.sin(i / RA));
interface CotDat {
  w: number; h: number; px: Uint32Array; sau: Float32Array;
  f: number; cx: number; cy: number; cz: number; sin: number; cos: number; chan: number;
  ti: number; nw: number; nh: number; n: number;
  D: Float32Array; TI: Float32Array; suong: Uint16Array; moc: number[];
  kenh: Pick<Nen, "mau" | "cao" | "w" | "h">[]; song: number;
}
const SUONG = [196, 205, 203] as const;
/** Màu trời ở đỉnh khung. */
const TROI = [104, 146, 184] as const;
const TIEU_CU = 1.25;

export class BoVeSaBan {
  readonly canvas: HTMLCanvasElement;
  private g: CanvasRenderingContext2D;
  private anh!: ImageData;
  private px!: Uint32Array;
  private sau!: Float32Array;
  w = 0;
  h = 0;
  // Trạng thái máy quay của khung hình đang vẽ, dùng lại khi chiếu nhãn.
  private f = 1;
  private cx = 0;
  private cy = 0;
  private cz = 0;
  private sin = 0;
  private cos = 1;
  private chan = 0;

  constructor() {
    this.canvas = document.createElement("canvas");
    const g = this.canvas.getContext("2d", { willReadFrequently: true });
    if (!g) throw new Error("Trình duyệt không cấp canvas 2D");
    this.g = g;
  }

  datCo(w: number, h: number): void {
    if (w === this.w && h === this.h) return;
    this.w = this.canvas.width = w;
    this.h = this.canvas.height = h;
    this.anh = this.g.createImageData(w, h);
    this.px = new Uint32Array(this.anh.data.buffer);
    this.sau = new Float32Array(w * h);
  }

  datMay(nen: Nen, m: MayQuay): void {
    const { w, h } = this;
    this.f = TIEU_CU * Math.min(w, h * 1.35);
    const xa = (m.rong * this.f) / w;
    this.sin = Math.sin(m.xoay);
    this.cos = Math.cos(m.xoay);
    this.cx = m.x - this.sin * xa;
    this.cy = m.y + this.cos * xa;
    const dat = this.docCao(nen, m.x, m.y) * 0.5;
    // Máy quay không chui vào sườn núi ngay dưới nó.
    this.cz = Math.max(dat + xa * m.doc, this.docCao(nen, this.cx, this.cy) + 14);
    this.chan = h * 0.52 - (this.f * (this.cz - dat)) / xa;
  }

  docCao(nen: Nen, x: number, y: number): number {
    const i = Math.round((x - TG.x) * nen.ti);
    const j = Math.round((y - TG.y) * nen.ti);
    return i < 0 || j < 0 || i >= nen.w || j >= nen.h ? 0 : nen.cao[j * nen.w + i];
  }

  /** Điểm thế giới → điểm ảnh của bộ đệm; null khi ở sau máy quay. */
  chieu(x: number, y: number, z: number): { x: number; y: number; sau: number; ti: number } | null {
    const dx = x - this.cx;
    const dy = y - this.cy;
    const sau = dx * this.sin - dy * this.cos;
    if (sau < 8) return null;
    const ti = this.f / sau;
    return { x: this.w / 2 + (dx * this.cos + dy * this.sin) * ti, y: this.chan + (this.cz - z) * ti, sau, ti };
  }

  veDat(nen: Nen, t: number): void {
    const { w, h, px, sau, f, cx, cy, cz, sin, cos, chan } = this;
    const [sr, sg, sb] = SUONG;
    // Bầu trời: sương dày dần về đường chân trời.
    for (let y = 0; y < h; y++) {
      const k = Math.min(1, Math.max(0, (chan - y) / (h * 0.7)));
      const mau = (255 << 24) | ((sb + (TROI[2] - sb) * k) << 16) | ((sg + (TROI[1] - sg) * k) << 8) | (sr + (TROI[0] - sr) * k);
      px.fill(mau >>> 0, y * w, (y + 1) * w);
    }
    sau.fill(1e9);

    const gan = Math.max(6, ((f * cz) / (h - chan)) * 0.74);
    const xaNhat = Math.min(2600, gan * 40);
    const ds: number[] = [];
    for (let d = gan; d < xaNhat; d += Math.max(0.4, (1.25 * d * d) / (f * cz))) ds.push(d);
    const n = ds.length;
    const D = Float32Array.from(ds);
    const TI = Float32Array.from(ds, (d) => f / d);
    const suong = new Uint16Array(n);
    // Bước đầu tiên phải chuyển sang cấp thu nhỏ kế tiếp; ở xa đọc bản nhỏ của cả
    // màu lẫn độ cao để vùng nhớ đọc tới nằm gọn trong bộ đệm của CPU.
    const moc = [n, n, n, n];
    // Sương tính theo khoảng cách so với điểm nhìn, không theo mét tuyệt đối.
    const xaNhin = (cz * f) / Math.max(1, h * 0.52 - chan);
    for (let i = 0; i < n; i++) {
      suong[i] = Math.round(232 * (1 - Math.exp(-Math.pow(Math.max(0, D[i] - xaNhin * 0.9) / (xaNhin * 1.5 + 170), 1.25))));
      const texel = (D[i] / f) * nen.ti;
      for (let c = 0; c < 3; c++) if (moc[c] === n && texel >= 1.4 * (1 << c)) moc[c] = i;
    }
    const { mau, cao, xa, ti } = nen;
    const nw = nen.w;
    const nh = nen.h;
    const kenh = [{ mau, cao, w: nw, h: nh }, ...xa];
    const song = t * 1.7;

    const chung: CotDat = { w, h, px, sau, f, cx, cy, cz, sin, cos, chan, ti, nw, nh, n, D, TI, suong, moc, kenh, song };
    for (let sx = 0; sx < w; sx++) this.veCot(sx, chung);
  }

  /**
   * Một cột điểm ảnh của mặt đất. Tách riêng vì khi cả vòng lặp nằm trong một hàm gọi một lần
   * mỗi khung, V8 giữ bản dịch tầng giữa: đo 280 ms một khung, so với 38 ms.
   */
  private veCot(sx: number, { w, h, px, sau, f, cx, cy, cz, sin, cos, chan, ti, nw, nh, n, D, TI, suong, moc, kenh, song }: CotDat): void {
    const [sr, sg, sb] = SUONG;
    const ngang = (sx - w / 2) / f;
    const rx = (sin + cos * ngang) * ti;
    const ry = (-cos + sin * ngang) * ti;
    const gx = (cx - TG.x) * ti;
    const gy = (cy - TG.y) * ti;
    let dinh = h;
    let c = 0;
    let lm = kenh[0].mau;
    let lc = kenh[0].cao;
    let lw = nw;
    let lh = nh;
    let hetCap = moc[0];
    for (let i = 0; i < n; i++) {
      const d = D[i];
      let u = (gx + rx * d) | 0;
      let v = (gy + ry * d) | 0;
      // Ngoài phạm vi: lật gương, phần này đã chìm trong sương.
      if (u < 0) u = -u;
      if (v < 0) v = -v;
      if (u >= nw) u = 2 * nw - 2 - u;
      if (v >= nh) v = 2 * nh - 2 - v;
      if (u < 0 || v < 0 || u >= nw || v >= nh) continue;
      while (i >= hetCap) {
        c++;
        lm = kenh[c].mau;
        lc = kenh[c].cao;
        lw = kenh[c].w;
        lh = kenh[c].h;
        hetCap = moc[c];
      }
      const uu = u >> c;
      const vv = v >> c;
      const o = (vv >= lh ? lh - 1 : vv) * lw + (uu >= lw ? lw - 1 : uu);
      const sy = (chan + (cz - lc[o]) * TI[i]) | 0;
      if (sy >= dinh) continue;
      const m = lm[o] | 0;
      let r = m & 255;
      let g = (m >> 8) & 255;
      let b = (m >> 16) & 255;
      if (m >>> 24 < 128) {
        const s = SIN[((u * 0.11 + SIN[(v * 0.07 * RA) & 4095] * 2.3 + song) * RA) & 4095] + SIN[((v * 0.31 + SIN[(u * 0.05 * RA) & 4095] * 3.1 - song * 0.8) * RA) & 4095];
        const k = s > 1.6 ? 20 : s * 4;
        r += k;
        g += k;
        b += k;
        r = r > 255 ? 255 : r < 0 ? 0 : r;
        g = g > 255 ? 255 : g < 0 ? 0 : g;
        b = b > 255 ? 255 : b < 0 ? 0 : b;
      }
      const k = suong[i];
      r += ((sr - r) * k) >> 8;
      g += ((sg - g) * k) >> 8;
      b += ((sb - b) * k) >> 8;
      const diem = (255 << 24) | (b << 16) | (g << 8) | r;
      const y0 = sy < 0 ? 0 : sy;
      for (let y = y0, q = y0 * w + sx; y < dinh; y++, q += w) {
        px[q] = diem;
        sau[q] = d;
      }
      dinh = y0;
      if (dinh === 0) break;
    }
  }

  /** Vẽ công trình bằng tam giác, chung bộ đệm độ sâu với mặt đất. Gọi sau `veDat`. */
  veKhoi(ds: readonly KhoiTinh[]): void {
    const { w, h, px, sau, cos, sin } = this;
    const xaNhin = this.xaNhin();
    for (const k of ds) {
      const giua = this.chieu(k.x, k.y, 0);
      // Máy quay ở giữa công trình: bỏ qua để không vẽ mặt cắt.
      if (!giua || giua.sau < k.r * 0.7 || giua.x + k.r * giua.ti < 0 || giua.x - k.r * giua.ti > w) continue;
      const suong = this.suong(giua.sau, xaNhin);
      const N = k.so * 3;
      const X = new Float32Array(N);
      const Y = new Float32Array(N);
      const F = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        const dx = k.d[i * 3] - this.cx;
        const dy = k.d[i * 3 + 1] - this.cy;
        const f = dx * sin - dy * cos;
        F[i] = f;
        if (f < 4) continue;
        const ti = this.f / f;
        X[i] = w / 2 + (dx * cos + dy * sin) * ti;
        Y[i] = this.chan + (this.cz - k.d[i * 3 + 2]) * ti;
      }
      for (let t = 0; t < k.so; t++) {
        const i = t * 3;
        if (F[i] < 4 || F[i + 1] < 4 || F[i + 2] < 4) continue;
        const [nx, ny, nz] = [k.n[i], k.n[i + 1], k.n[i + 2]];
        // Cùng hướng nắng tây bắc với mặt đất; mặt khuất nắng vẫn sáng đủ để đọc hình.
        const nhin = nx * (this.cx - k.d[i * 3]) + ny * (this.cy - k.d[i * 3 + 1]) + nz * (this.cz - k.d[i * 3 + 2]) < 0 ? -1 : 1;
        const s = 0.55 + 0.58 * Math.max(0, (nx * -0.52 + ny * -0.22 + nz * 0.82) * nhin) + (ny * nhin > 0.5 ? 0.12 : 0);
        let r = Math.min(255, k.m[i] * s);
        let g = Math.min(255, k.m[i + 1] * s);
        let b = Math.min(255, k.m[i + 2] * s);
        r += ((SUONG[0] - r) * suong) / 256;
        g += ((SUONG[1] - g) * suong) / 256;
        b += ((SUONG[2] - b) * suong) / 256;
        quetTam(X[i], Y[i], F[i], X[i + 1], Y[i + 1], F[i + 1], X[i + 2], Y[i + 2], F[i + 2], w, h, sau, px, ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0);
      }
    }
  }

  private xaNhin(): number {
    return (this.cz * this.f) / Math.max(1, this.h * 0.52 - this.chan);
  }
  private suong(xa: number, xaNhin: number): number {
    return Math.round(232 * (1 - Math.exp(-Math.pow(Math.max(0, xa - xaNhin * 0.9) / (xaNhin * 1.5 + 170), 1.25))));
  }

  veVat(nen: Nen, ds: Vat[]): void {
    const { w, h, sau, anh } = this;
    const dich = anh.data;
    const chieu = ds
      .map((v) => {
        const p = this.chieu(v.x, v.y, this.docCao(nen, v.x, v.y) + v.z);
        return p && p.x > -80 && p.x < w + 80 && p.y > 0 && p.y < h + 160 ? { v, p } : null;
      })
      .filter((q) => q !== null)
      .sort((a, b) => b.p.sau - a.p.sau);
    const xaNhin = this.xaNhin();
    for (const { v, p } of chieu) {
      const cao = CO_HINH[v.loai].cao * v.co * p.ti;
      if (cao < 2.2) continue;
      let hinh: { w: number; h: number; px: Uint8ClampedArray };
      let x0: number;
      let y0: number;
      let day: number;
      if (v.mh) {
        const { khoa, tp, hx, hy, i } = v.mh;
        const goc = Math.atan2(hx * this.cos + hy * this.sin, hx * this.sin - hy * this.cos);
        const doc = Math.max(0.05, (this.cz - this.docCao(nen, v.x, v.y) - v.z) / p.sau);
        const a = layAnh(khoa, tp, v.phe, v.pha, i, goc, doc, v.co * p.ti);
        hinh = a;
        x0 = Math.round(p.x - a.ox);
        const chim = v.ngam ? Math.round(a.oy * v.ngam) : 0;
        y0 = Math.round(p.y - a.oy) + chim;
        day = v.ngam ? a.oy - chim : a.h;
      } else {
        hinh = layHinh(v.loai, v.phe, v.pha, v.lat, nacCo(cao));
        x0 = Math.round(p.x - hinh.w / 2);
        day = v.ngam ? Math.round(hinh.h * (1 - v.ngam)) : hinh.h;
        y0 = Math.round(p.y - day);
      }
      const k = this.suong(p.sau, xaNhin);
      const gioi = p.sau - 7;
      const mo = Math.round(v.mo * 256);
      const px = hinh.px;
      for (let j = Math.max(0, -y0); j < day && y0 + j < h; j++) {
        let s = (j * hinh.w + Math.max(0, -x0)) * 4;
        let o = (y0 + j) * w + Math.max(0, x0);
        for (let i = Math.max(0, -x0); i < hinh.w && x0 + i < w; i++, s += 4, o++) {
          const a = (px[s + 3] * mo) >> 8;
          if (a < 8 || sau[o] < gioi) continue;
          const q = o * 4;
          const r = px[s] + (((SUONG[0] - px[s]) * k) >> 8);
          const g = px[s + 1] + (((SUONG[1] - px[s + 1]) * k) >> 8);
          const b = px[s + 2] + (((SUONG[2] - px[s + 2]) * k) >> 8);
          dich[q] += ((r - dich[q]) * a) >> 8;
          dich[q + 1] += ((g - dich[q + 1]) * a) >> 8;
          dich[q + 2] += ((b - dich[q + 2]) * a) >> 8;
        }
      }
    }
  }

  xuat(): void {
    this.g.putImageData(this.anh, 0, 0);
  }
}
