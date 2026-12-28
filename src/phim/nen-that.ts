// Mặt đất của phim khi trận có địa hình thật: độ cao, sông, biển, rừng lấy từ
// dia-hinh-that.ts; màu ruộng, tán rừng, đá, nắng và bóng đổ tính theo độ dốc và
// độ cao. Ô ruộng và thân cây là minh hoạ, không phải ruộng, cây đã đo.
import { bamChuoi, boSo } from "../sado-dia-hinh";
import { CAO_H, CAO_W, LA_DUONG, LA_NUOC, LA_RUNG, LOP_H, LOP_W, type DiaHinhThat } from "./dia-hinh-that";
import { TG, nhieu, type VatNen } from "./nen";

/** Số lần chiều cao được phóng so với chiều ngang, làm tròn để ghi lên phim. */
export function phongDai(d: { km: number; cao: [number, number] }): number {
  const chenh = (d.cao[1] - d.cao[0]) / d.km;
  const tran = d.km <= 60 ? 3.5 : d.km <= 150 ? 8 : 16;
  return Math.max(0.6, Math.min(tran, 92 / Math.max(chenh, 1)));
}

/** Làm mờ hộp hai chiều, bán kính `r` ô. */
function mo(v: Float32Array, w: number, h: number, r: number): Float32Array {
  const a = new Float32Array(v.length);
  const b = new Float32Array(v.length);
  const chia = 1 / (2 * r + 1);
  for (let y = 0; y < h; y++) {
    let s = 0;
    const o = y * w;
    for (let k = -r; k <= r; k++) s += v[o + Math.max(0, Math.min(w - 1, k))];
    for (let x = 0; x < w; x++) {
      a[o + x] = s * chia;
      s += v[o + Math.min(w - 1, x + r + 1)] - v[o + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < w; x++) {
    let s = 0;
    for (let k = -r; k <= r; k++) s += a[Math.max(0, Math.min(h - 1, k)) * w + x];
    for (let y = 0; y < h; y++) {
      b[y * w + x] = s * chia;
      s += a[Math.min(h - 1, y + r + 1) * w + x] - a[Math.max(0, y - r) * w + x];
    }
  }
  return b;
}

/** Phóng lưới lên w×h bằng B-spline bậc ba, tách hai chiều. */
function phong(v: Float32Array, vw: number, vh: number, w: number, h: number): Float32Array {
  const he = (n: number, m: number): { o: Int32Array; k: Float32Array } => {
    const o = new Int32Array(n * 4);
    const k = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) * m) / n - 0.5;
      const g = Math.floor(x);
      const t = x - g;
      const q = [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t * t + 4) / 6, (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6, t ** 3 / 6];
      for (let j = 0; j < 4; j++) {
        o[i * 4 + j] = Math.max(0, Math.min(m - 1, g - 1 + j));
        k[i * 4 + j] = q[j];
      }
    }
    return { o, k };
  };
  const nx = he(w, vw);
  const ny = he(h, vh);
  const a = new Float32Array(w * vh);
  for (let y = 0; y < vh; y++)
    for (let x = 0; x < w; x++) {
      const i = x * 4;
      const r = y * vw;
      a[y * w + x] = v[r + nx.o[i]] * nx.k[i] + v[r + nx.o[i + 1]] * nx.k[i + 1] + v[r + nx.o[i + 2]] * nx.k[i + 2] + v[r + nx.o[i + 3]] * nx.k[i + 3];
    }
  const b = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const i = y * 4;
    const [r0, r1, r2, r3] = [ny.o[i] * w, ny.o[i + 1] * w, ny.o[i + 2] * w, ny.o[i + 3] * w];
    const [k0, k1, k2, k3] = [ny.k[i], ny.k[i + 1], ny.k[i + 2], ny.k[i + 3]];
    for (let x = 0, o = y * w; x < w; x++, o++) b[o] = a[r0 + x] * k0 + a[r1 + x] * k1 + a[r2 + x] * k2 + a[r3 + x] * k3;
  }
  return b;
}

const RUONG = [0x8fa24e, 0x7e9645, 0x9fa957, 0xb5ab5c, 0x86994f, 0xa39f58, 0x74904a, 0x8d9f62, 0xc0b061, 0x7f9a5a];
const kenh = (m: number): [number, number, number] => [m >> 16, (m >> 8) & 255, m & 255];
const muot = (a: number, b: number, v: number): number => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export interface MatDat {
  mau: Int32Array;
  cao: Float32Array;
  vat: VatNen[];
}

/**
 * `phu` là lớp vẽ đè (đường, thành luỹ, nền làng) đã quét ở cỡ w×h; `go` là phần
 * tường nổi lên khỏi mặt đất. `trong` trả true ở chỗ không trồng cây.
 */
export function dungMatDat(id: string, d: DiaHinhThat, w: number, h: number, ti: number, phu: Uint8ClampedArray, go: Uint8ClampedArray, trong: (x: number, y: number) => boolean): MatDat {
  const hat = bamChuoi(id);
  const rnd = boSo(hat);
  const n1 = nhieu(hat ^ 0x51ed);
  const n2 = nhieu(hat ^ 0xa3b1);
  const heSo = ((d.cao[1] - d.cao[0]) / 255 / d.km) * phongDai(d);

  let thua: Float32Array = new Float32Array(CAO_W * CAO_H);
  for (let i = 0; i < thua.length; i++) thua[i] = d.doCao[i] * heSo;
  thua = mo(thua, CAO_W, CAO_H, 1);

  // Bóng đổ của núi: dò về phía mặt trời (tây bắc, cao chừng 32 độ).
  const bong = new Float32Array(CAO_W * CAO_H);
  for (let y = 0; y < CAO_H; y++)
    for (let x = 0; x < CAO_W; x++) {
      const z = thua[y * CAO_W + x];
      let che = 0;
      for (let k = 1; k < 22; k++) {
        const u = x - Math.round(k * 0.8);
        const v = y - Math.round(k * 0.6);
        if (u < 0 || v < 0) break;
        che = Math.max(che, thua[v * CAO_W + u] - z - k * 4 * 0.6);
      }
      bong[y * CAO_W + x] = Math.min(1, che / 5);
    }
  const rong = mo(thua, CAO_W, CAO_H, 7);
  const lom = new Float32Array(thua.length);
  for (let i = 0; i < lom.length; i++) lom[i] = thua[i] - rong[i];

  const nuoc = new Float32Array(LOP_W * LOP_H);
  const rung = new Float32Array(LOP_W * LOP_H);
  const lo = new Float32Array(LOP_W * LOP_H);
  for (let i = 0; i < nuoc.length; i++) {
    nuoc[i] = d.lop[i] === LA_NUOC ? 1 : 0;
    rung[i] = d.lop[i] === LA_RUNG ? 1 : 0;
    lo[i] = d.lop[i] === LA_DUONG ? 1 : 0;
  }
  const Z = phong(thua, CAO_W, CAO_H, w, h);
  const B = phong(mo(bong, CAO_W, CAO_H, 1), CAO_W, CAO_H, w, h);
  const K = phong(lom, CAO_W, CAO_H, w, h);
  const N = phong(nuoc, LOP_W, LOP_H, w, h);
  const Q = phong(lo, LOP_W, LOP_H, w, h);
  const S = phong(mo(nuoc, LOP_W, LOP_H, 7), LOP_W, LOP_H, w, h);
  const R = phong(mo(rung, LOP_W, LOP_H, 2), LOP_W, LOP_H, w, h);

  // Ruộng: từng khoảnh có hướng riêng; càng thu nhỏ bản đồ thì ô ruộng càng mờ.
  const co = Math.max(9, Math.min(24, 260 / d.km));
  const roRuong = d.km < 60 ? 1 : d.km < 140 ? 0.55 : 0.28;
  const KHOANH = 150;
  const nx = Math.ceil(TG.w / KHOANH) + 3;
  const ny = Math.ceil(TG.h / KHOANH) + 3;
  const tamK = new Float32Array(nx * ny * 4);
  for (let i = 0; i < nx * ny; i++) {
    const g = rnd() * 3.14;
    tamK[i * 4] = ((i % nx) - 1 + 0.15 + rnd() * 0.7) * KHOANH;
    tamK[i * 4 + 1] = (Math.floor(i / nx) - 1 + 0.15 + rnd() * 0.7) * KHOANH;
    tamK[i * 4 + 2] = Math.cos(g);
    tamK[i * 4 + 3] = Math.sin(g);
  }
  const bam = (a: number, b: number, c: number): number => {
    let q = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 2147483647)) | 0;
    q = Math.imul(q ^ (q >>> 13), 1274126177);
    return ((q ^ (q >>> 16)) >>> 0) / 4294967296;
  };
  const mauRuong = RUONG.map(kenh);
  const hatNho = new Uint8Array(65536);
  for (let i = 0; i < hatNho.length; i++) hatNho[i] = (rnd() * 256) | 0;

  const mau = new Int32Array(w * h);
  const cao = new Float32Array(w * h);
  const donVi = 1 / ti;
  const docRung = d.km < 60 ? 0.34 : 0.42;
  for (let j = 0; j < h; j++) {
    const y = j * donVi;
    for (let i = 0; i < w; i++) {
      const o = j * w + i;
      const x = i * donVi;
      const p = o * 4;
      let z = Z[o];
      const dx = (Z[i + 1 < w ? o + 1 : o] - Z[i ? o - 1 : o]) * ti * 0.5;
      const dy = (Z[j + 1 < h ? o + w : o] - Z[j ? o - w : o]) * ti * 0.5;
      const doc = Math.sqrt(dx * dx + dy * dy);
      const to1 = n1(x / 34, y / 34);
      const to2 = n2(x / 9, y / 9);
      const min = hatNho[(i * 7 + j * 131) & 65535] / 255 - 0.5;
      if (N[o] > 0.5) {
        const sau = muot(0.45, 1, S[o]);
        const v = (to1 - 0.5) * 10;
        const r = 104 - 62 * sau + v;
        const g = 142 - 44 * sau + v;
        const b = 138 - 6 * sau + v;
        cao[o] = z - 0.5;
        mau[o] = ((b | 0) << 16) | ((g | 0) << 8) | (r | 0);
        continue;
      }
      // Rừng: nơi OpenStreetMap ghi có rừng, thêm sườn dốc mà lớp đó thường bỏ trống.
      const la = Math.max(R[o] * 1.15, muot(docRung * 0.6, docRung * 1.5, doc + (to1 - 0.5) * 0.3) * 0.95);
      const kRung = muot(0.35, 0.65, la + (to2 - 0.5) * 0.35);
      let r: number;
      let g: number;
      let b: number;
      // Đồng bằng.
      let gan = 1e9;
      let kk = 0;
      const ci = Math.floor(x / KHOANH) + 1;
      const cj = Math.floor(y / KHOANH) + 1;
      if (kRung < 0.98) {
        // Bờ ruộng uốn theo đất, nếu để thẳng thì cả cánh đồng trông như tường gạch.
        const wx = x + (n2(x / 46, y / 46) - 0.5) * 26 + (to2 - 0.5) * 2.4;
        const wy = y + (n1(x / 46 + 31, y / 46 + 17) - 0.5) * 26 + (to2 - 0.5) * 2.4;
        for (let v = cj - 1; v <= cj + 1; v++)
          for (let u = ci - 1; u <= ci + 1; u++) {
            const q = (v * nx + u) * 4;
            const ex = wx - tamK[q];
            const ey = wy - tamK[q + 1];
            const kc = ex * ex + ey * ey;
            if (kc < gan) {
              gan = kc;
              kk = q;
            }
          }
        const c = tamK[kk + 2];
        const s = tamK[kk + 3];
        const u = (wx * c + wy * s) / co;
        const v = (wy * c - wx * s) / (co * 0.55);
        const hang = Math.floor(v);
        const dai = 0.75 + bam(hang, kk, 3) * 0.8;
        const uu = u / dai + bam(hang, kk, 1);
        const cot = Math.floor(uu);
        // Màu các ô trong một khoảnh chỉ lệch nhẹ quanh màu chung của khoảnh.
        const m0 = mauRuong[(bam(kk, 7, 5) * mauRuong.length) | 0];
        const m1 = mauRuong[(bam(cot, hang, kk) * mauRuong.length) | 0];
        const mep = Math.min((uu - cot) * dai, (1 - uu + cot) * dai, (v - hang) * 0.55, (1 - v + hang) * 0.55) * co;
        const bo = (1 - muot(0.2, 1.1, mep)) * 0.3;
        const lay = (e: 0 | 1 | 2, toi: number): number => {
          const v0 = m0[e] + (m1[e] - m0[e]) * 0.34 + (to1 - 0.5) * 16;
          return v0 + (toi - v0) * bo;
        };
        const dong = roRuong * (1 - muot(0.1, 0.24, doc)) * (0.3 + 0.7 * muot(0.34, 0.6, n1(x / 88 + 7, y / 88 + 3)));
        // Đất cỏ giữa các ô ruộng và trên gò thấp.
        const cr = 134 + (to1 - 0.5) * 44;
        const cg = 142 + (to1 - 0.5) * 30;
        const cb = 78 + (to2 - 0.5) * 22;
        r = cr + (lay(0, 92) - cr) * dong;
        g = cg + (lay(1, 108) - cg) * dong;
        b = cb + (lay(2, 58) - cb) * dong;
      } else r = g = b = 0;
      if (kRung > 0.02) {
        const tan = n2(x / 3.1, y / 3.1);
        const fr = 52 + tan * 40 + to1 * 14;
        const fg = 82 + tan * 44 + to1 * 14;
        const fb = 38 + tan * 24;
        r += (fr - r) * kRung;
        g += (fg - g) * kRung;
        b += (fb - b) * kRung;
        z += kRung * tan * 1.5;
      }
      const da = muot(1.15, 1.9, doc + (to2 - 0.5) * 0.5) * 0.7;
      r += (142 - r) * da;
      g += (134 - g) * da;
      b += (112 - b) * da;
      // Bãi cát, bãi bồi ven nước.
      const bai = muot(0.12, 0.42, N[o]) * (1 - kRung);
      r += (190 - r) * bai * 0.75;
      g += (174 - g) * bai * 0.75;
      b += (126 - b) * bai * 0.75;

      if (Q[o] > 0.42) {
        const k = muot(0.42, 0.6, Q[o]) * 0.85;
        r += (188 - r) * k;
        g += (164 - g) * k;
        b += (118 - b) * k;
      }

      // Nắng xiên, lòng khe tối, đỉnh sáng.
      const nx1 = -dx * 1.35;
      const ny1 = -dy * 1.35;
      const dai = 1 / Math.sqrt(nx1 * nx1 + ny1 * ny1 + 1);
      const chieu = Math.max(0, (nx1 * -0.58 + ny1 * -0.44 + 0.68) * dai);
      let s = 0.44 + chieu * 0.86 * (1 - 0.5 * B[o]);
      s *= 1 + Math.max(-0.2, Math.min(0.14, K[o] * 0.018));
      s += min * 0.07;

      const dp = phu[p + 3] / 255;
      if (dp > 0) {
        r += (phu[p] - r) * dp;
        g += (phu[p + 1] - g) * dp;
        b += (phu[p + 2] - b) * dp;
      }
      if (go[p + 3] > 90) {
        z += 8;
        s = 1;
      }
      const am = s > 1 ? 1.03 : 1;
      r = Math.min(255, Math.max(0, r * s * am));
      g = Math.min(255, Math.max(0, g * s));
      b = Math.min(255, Math.max(0, b * s + (1 - Math.min(1, s)) * 14));
      cao[o] = z;
      mau[o] = (255 << 24) | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0);
    }
  }

  const vat: VatNen[] = [];
  const nho = d.km < 8 ? 0.8 : d.km < 40 ? 0.62 : 0.46;
  for (let k = 0; k < 9000 && vat.length < 1500; k++) {
    const x = rnd() * TG.w;
    const y = rnd() * TG.h;
    const o = Math.floor(y * ti) * w + Math.floor(x * ti);
    if (N[o] > 0.2 || trong(x + TG.x, y + TG.y)) continue;
    const la = R[o];
    if (la > 0.5 ? rnd() < 0.55 : rnd() < 0.045) vat.push({ x: x + TG.x, y: y + TG.y, loai: la <= 0.5 && rnd() < 0.4 ? "tre" : "cay", co: nho * (0.75 + rnd() * 0.5) });
  }
  return { mau, cao, vat };
}
