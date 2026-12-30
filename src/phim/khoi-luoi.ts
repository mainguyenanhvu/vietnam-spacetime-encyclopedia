// Lưới tam giác nhẹ cho hình 3D của phim sa bàn và bộ quét lưới thành ảnh nhỏ.
//
// Toạ độ mô hình tính bằng mét: x sang phải, y về phía trước mặt, z lên cao, gốc ở
// chân giữa. Không dùng three.js vì phim quét điểm ảnh bằng CPU trong bộ đệm riêng.

export type V3 = readonly [number, number, number];

export class Luoi {
  /** 9 số cho mỗi tam giác. */
  d: number[] = [];
  /** Màu 0xRRGGBB của từng tam giác. */
  m: number[] = [];

  tam(a: V3, b: V3, c: V3, mau: number): this {
    this.d.push(...a, ...b, ...c);
    this.m.push(mau);
    return this;
  }
  tu(a: V3, b: V3, c: V3, d: V3, mau: number): this {
    return this.tam(a, b, c, mau).tam(a, c, d, mau);
  }
  /** Hộp đáy w×d ở z0, đỉnh wt×dt ở z1, tâm (x, y); `xoay` quanh trục đứng. */
  hop(x: number, y: number, z0: number, z1: number, w: number, d: number, mau: number, wt = w, dt = d, xoay = 0): this {
    const c = Math.cos(xoay);
    const s = Math.sin(xoay);
    const p = (u: number, v: number, z: number): V3 => [x + u * c - v * s, y + u * s + v * c, z];
    const a = [p(-w / 2, -d / 2, z0), p(w / 2, -d / 2, z0), p(w / 2, d / 2, z0), p(-w / 2, d / 2, z0)];
    const b = [p(-wt / 2, -dt / 2, z1), p(wt / 2, -dt / 2, z1), p(wt / 2, dt / 2, z1), p(-wt / 2, dt / 2, z1)];
    for (let i = 0; i < 4; i++) this.tu(a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i], mau);
    return this.tu(b[0], b[1], b[2], b[3], mau);
  }
  /** Thanh tròn nối hai điểm; r2 = 0 thành hình nón. */
  ong(a: V3, b: V3, r1: number, mau: number, r2 = r1, canh = 5): this {
    const h = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const l = Math.hypot(h[0], h[1], h[2]) || 1;
    const [hx, hy, hz] = h.map((v) => v / l);
    // Hai véc-tơ vuông góc với trục thanh.
    const q = Math.abs(hz) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let ux = hy * q[2] - hz * q[1];
    let uy = hz * q[0] - hx * q[2];
    let uz = hx * q[1] - hy * q[0];
    const k = Math.hypot(ux, uy, uz);
    ux /= k;
    uy /= k;
    uz /= k;
    const [vx, vy, vz] = [hy * uz - hz * uy, hz * ux - hx * uz, hx * uy - hy * ux];
    const vong = (o: V3, r: number): V3[] =>
      Array.from({ length: canh }, (_, i) => {
        const g = (i * 6.28319) / canh;
        const c = Math.cos(g) * r;
        const s = Math.sin(g) * r;
        return [o[0] + ux * c + vx * s, o[1] + uy * c + vy * s, o[2] + uz * c + vz * s];
      });
    const A = vong(a, r1);
    const B = vong(b, r2);
    for (let i = 0; i < canh; i++) {
      const j = (i + 1) % canh;
      if (r2 > 0) this.tu(A[i], A[j], B[j], B[i], mau).tam(B[i], B[j], b, mau);
      else this.tam(A[i], A[j], b, mau);
      if (r1 > 0) this.tam(A[j], A[i], a, mau);
    }
    return this;
  }
  /** Khối bầu dục. */
  cau(x: number, y: number, z: number, rx: number, ry: number, rz: number, mau: number, n = 6): this {
    const p = (i: number, j: number): V3 => {
      const a = (i * 6.28319) / n;
      const b = (j * Math.PI) / 4 - Math.PI / 2;
      return [x + Math.cos(a) * Math.cos(b) * rx, y + Math.sin(a) * Math.cos(b) * ry, z + Math.sin(b) * rz];
    };
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < n; i++) {
        if (j) this.tam(p(i, j), p(i + 1, j), p(i + 1, j + 1), mau);
        if (j < 3) this.tam(p(i, j), p(i + 1, j + 1), p(i, j + 1), mau);
        else this.tam(p(i, j), p(i + 1, j), p(i, 4), mau);
        if (!j) this.tam(p(i, 0), p(i + 1, 1), p(i, 1), mau);
      }
    return this;
  }
  /** Đùn đa giác (nhìn từ trên) từ z0 lên z1. */
  dun(ds: readonly (readonly [number, number])[], z0: number, z1: number, mau: number, mauNoc = mau): this {
    const n = ds.length;
    for (let i = 0; i < n; i++) {
      const [ax, ay] = ds[i];
      const [bx, by] = ds[(i + 1) % n];
      this.tu([ax, ay, z0], [bx, by, z0], [bx, by, z1], [ax, ay, z1], mau);
    }
    const cx = ds.reduce((s, p) => s + p[0], 0) / n;
    const cy = ds.reduce((s, p) => s + p[1], 0) / n;
    for (let i = 0; i < n; i++) this.tam([ds[i][0], ds[i][1], z1], [ds[(i + 1) % n][0], ds[(i + 1) % n][1], z1], [cx, cy, z1], mauNoc);
    return this;
  }
  /** Tường dày chạy theo đường gấp khúc; `kin` thì khép vòng. */
  tuong(ds: readonly (readonly [number, number])[], day: number, z0: number, z1: number, mau: number, kin = true, chan = day * 1.35): this {
    const n = ds.length;
    for (let i = 0; i < (kin ? n : n - 1); i++) {
      const [ax, ay] = ds[i];
      const [bx, by] = ds[(i + 1) % n];
      const l = Math.hypot(bx - ax, by - ay) || 1;
      this.hop((ax + bx) / 2, (ay + by) / 2, z0, z1, l + day * 0.6, chan, mau, l + day * 0.6, day, Math.atan2(by - ay, bx - ax));
    }
    return this;
  }
  /** Mái hai dốc, nóc chạy theo trục x. */
  mai(x: number, y: number, z: number, w: number, d: number, cao: number, mau: number, xoay = 0, thu = 0): this {
    const c = Math.cos(xoay);
    const s = Math.sin(xoay);
    const p = (u: number, v: number, t: number): V3 => [x + u * c - v * s, y + u * s + v * c, z + t];
    const [a, b, e, f] = [p(-w / 2, -d / 2, 0), p(w / 2, -d / 2, 0), p(w / 2, d / 2, 0), p(-w / 2, d / 2, 0)];
    const g = p(-w / 2 + thu, 0, cao);
    const h = p(w / 2 - thu, 0, cao);
    return this.tu(a, b, h, g, mau).tu(e, f, g, h, mau).tam(b, e, h, mau).tam(f, a, g, mau);
  }
  /** Chép lưới khác vào, phóng `k`, xoay quanh trục đứng, dời tới (x, y, z). */
  them(o: Luoi, x = 0, y = 0, z = 0, xoay = 0, k = 1): this {
    const c = Math.cos(xoay) * k;
    const s = Math.sin(xoay) * k;
    for (let i = 0; i < o.d.length; i += 3) this.d.push(x + o.d[i] * c - o.d[i + 1] * s, y + o.d[i] * s + o.d[i + 1] * c, z + o.d[i + 2] * k);
    for (const m of o.m) this.m.push(m);
    return this;
  }
}

/** Lưới đã chuyển sang mảng số, kèm pháp tuyến để tô sáng. */
export interface LuoiSan {
  so: number;
  d: Float32Array;
  n: Float32Array;
  m: Uint8Array;
  /** Bán kính ngang lớn nhất và chiều cao. */
  r: number;
  cao: number;
  /** Nửa bề ngang và nửa bề dọc thân. */
  nx: number;
  ny: number;
}

export function sanSang(o: Luoi): LuoiSan {
  const so = o.m.length;
  const d = Float32Array.from(o.d);
  const n = new Float32Array(so * 3);
  const m = new Uint8Array(so * 3);
  let r = 0;
  let cao = 0;
  let nx = 0;
  let ny = 0;
  for (let i = 0; i < d.length; i += 3) {
    r = Math.max(r, Math.hypot(d[i], d[i + 1]));
    cao = Math.max(cao, d[i + 2]);
    nx = Math.max(nx, Math.abs(d[i]));
    ny = Math.max(ny, Math.abs(d[i + 1]));
  }
  for (let t = 0; t < so; t++) {
    const p = t * 9;
    const [ux, uy, uz, vx, vy, vz] = [d[p + 3] - d[p], d[p + 4] - d[p + 1], d[p + 5] - d[p + 2], d[p + 6] - d[p], d[p + 7] - d[p + 1], d[p + 8] - d[p + 2]];
    const [px, py, pz] = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    const l = Math.hypot(px, py, pz) || 1;
    n.set([px / l, py / l, pz / l], t * 3);
    m.set([o.m[t] >> 16, (o.m[t] >> 8) & 255, o.m[t] & 255], t * 3);
  }
  return { so, d, n, m, r, cao, nx, ny };
}

export interface AnhNho {
  w: number;
  h: number;
  /** Vị trí chân mô hình trong ảnh. */
  ox: number;
  oy: number;
  px: Uint8ClampedArray;
}

/**
 * Quét mô hình thành ảnh nhỏ theo phép chiếu của bo-ve.ts: trục đứng luôn đứng, điểm
 * càng xa càng dâng lên theo `doc`. `goc` là góc của mặt trước mô hình so với hướng nhìn.
 */
export function quetAnh(o: LuoiSan, goc: number, doc: number, ti: number, bong = true): AnhNho {
  const Q = 3;
  const s = Math.sin(goc);
  const c = Math.cos(goc);
  const N = o.so * 3;
  const X = new Float32Array(N);
  const Y = new Float32Array(N);
  const F = new Float32Array(N);
  let x0 = -o.r * 0.2;
  let x1 = o.r * 0.2;
  let y0 = 0;
  let y1 = 0;
  for (let i = 0; i < N; i++) {
    const [x, y, z] = [o.d[i * 3], o.d[i * 3 + 1], o.d[i * 3 + 2]];
    F[i] = -x * s + y * c;
    X[i] = x * c + y * s;
    Y[i] = -(z + F[i] * doc);
    x0 = Math.min(x0, X[i]);
    x1 = Math.max(x1, X[i]);
    y0 = Math.min(y0, Y[i]);
    y1 = Math.max(y1, Y[i]);
  }
  // Bóng đổ rộng hơn thân hình: nới khung ảnh cho đủ chỗ.
  const bo = Math.min(o.r, o.cao * 0.8);
  if (bong) {
    x0 = Math.min(x0, bo * -0.8);
    x1 = Math.max(x1, bo * 1.3);
    y1 = Math.max(y1, bo * Math.max(0.3, doc) * 0.8);
  }
  const w = Math.max(2, Math.ceil((x1 - x0) * ti) + 2);
  const h = Math.max(2, Math.ceil((y1 - y0) * ti) + 2);
  const W = w * Q;
  const H = h * Q;
  const k = ti * Q;
  const lon = new Uint32Array(W * H);
  const sau = new Float32Array(W * H).fill(1e9);
  const [dx, dy] = [Q - x0 * k, Q - y0 * k];
  for (let t = 0; t < o.so; t++) {
    const i = t * 3;
    // Pháp tuyến trong hệ của máy quay; nắng từ trên, bên trái, phía người xem.
    const nx = o.n[i] * c + o.n[i + 1] * s;
    const nf = -o.n[i] * s + o.n[i + 1] * c;
    const nz = o.n[i + 2];
    // Mặt quay lưng với hướng nhìn vẫn vẽ, vì lá cờ, cánh buồm chỉ có một lớp.
    const lung = nz * doc - nf < 0 ? -1 : 1;
    const sang = 0.52 + 0.62 * Math.max(0, (nx * -0.5 + nf * -0.42 + nz * 0.76) * lung);
    const [r, g, b] = [o.m[i] * sang, o.m[i + 1] * sang, o.m[i + 2] * sang];
    const mau = (255 << 24) | (Math.min(255, b) << 16) | (Math.min(255, g) << 8) | Math.min(255, r);
    quetTam(X[i] * k + dx, Y[i] * k + dy, F[i], X[i + 1] * k + dx, Y[i + 1] * k + dy, F[i + 1], X[i + 2] * k + dx, Y[i + 2] * k + dy, F[i + 2], W, H, sau, lon, mau);
  }
  const px = new Uint8ClampedArray(w * h * 4);
  const ox = -x0 * ti + 1;
  const oy = -y0 * ti + 1;
  const rb = bo * ti;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let v = 0; v < Q; v++)
        for (let u = 0; u < Q; u++) {
          const m = lon[(y * Q + v) * W + x * Q + u];
          if (!m) continue;
          r += m & 255;
          g += (m >> 8) & 255;
          b += (m >> 16) & 255;
          a++;
        }
      const q = (y * w + x) * 4;
      if (a) {
        px[q] = r / a;
        px[q + 1] = g / a;
        px[q + 2] = b / a;
        px[q + 3] = (a * 255) / (Q * Q);
      }
      if (bong && a < Q * Q) {
        const e = Math.hypot((x - ox - rb * 0.25) / (rb * 1.05), (y - oy) / (rb * Math.max(0.3, doc) * 0.8));
        if (e < 1 && px[q + 3] < 90) {
          px[q] = px[q + 1] = 20;
          px[q + 2] = 12;
          px[q + 3] = Math.max(px[q + 3], 92 * (1 - e * e));
        }
      }
    }
  return { w, h, ox, oy, px };
}

/** Tô một tam giác phẳng có bộ đệm độ sâu (giá trị nhỏ nằm trước). */
export function quetTam(ax: number, ay: number, az: number, bx: number, by: number, bz: number, cx: number, cy: number, cz: number, W: number, H: number, sau: Float32Array, px: Uint32Array, mau: number): void {
  const dt = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  if (!(Math.abs(dt) > 1e-6)) return;
  const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5));
  const y1 = Math.min(H - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
  const zx = ((bz - az) * (cy - ay) - (cz - az) * (by - ay)) / dt;
  const zy = ((cz - az) * (bx - ax) - (bz - az) * (cx - ax)) / dt;
  for (let y = y0; y <= y1; y++) {
    const p = y + 0.5;
    let t = Infinity;
    let f = -Infinity;
    if (ay <= p !== by <= p) {
      const x = ax + ((p - ay) / (by - ay)) * (bx - ax);
      if (x < t) t = x;
      if (x > f) f = x;
    }
    if (by <= p !== cy <= p) {
      const x = bx + ((p - by) / (cy - by)) * (cx - bx);
      if (x < t) t = x;
      if (x > f) f = x;
    }
    if (cy <= p !== ay <= p) {
      const x = cx + ((p - cy) / (ay - cy)) * (ax - cx);
      if (x < t) t = x;
      if (x > f) f = x;
    }
    const xa = Math.max(0, Math.ceil(t - 0.5));
    const xb = Math.min(W - 1, Math.ceil(f - 0.5) - 1);
    let z = az + (xa + 0.5 - ax) * zx + (p - ay) * zy;
    for (let o = y * W + xa, het = y * W + xb; o <= het; o++, z += zx)
      if (z < sau[o]) {
        sau[o] = z;
        px[o] = mau;
      }
  }
}
