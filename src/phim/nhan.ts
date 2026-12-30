// Xếp nhãn của phim sa bàn. Vị trí tính một lần cho cả cảnh, trên mọi vị trí máy
// quay của cảnh đó: nhãn giữ một độ lệch cố định so với điểm nó chỉ, nên không nhảy
// chỗ giữa hai khung hình và không đè lên nhau lúc máy quay di chuyển.
//
// Nhãn không còn chỗ trống thì đổi thành số tròn cạnh điểm neo, chữ chuyển vào bảng
// chú giải của cảnh. Cổng: npm run verify:nhanphim.

export interface O {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Một nhãn cần đặt: cỡ hộp chữ và điểm neo trên khung hình ở từng thời điểm lấy mẫu. */
export interface NhanCanDat {
  w: number;
  h: number;
  /** x, y của chân nhãn; NaN khi điểm neo ở sau máy quay. */
  chan: Float32Array;
  /** Khoảng từ chân lên đỉnh vật được chỉ, để hộp chữ không che chính nó. */
  cao: number;
  /** Được đặt chữ ngay trên điểm neo: tên sông, tên núi, hướng tiến quân. */
  tam?: boolean;
}

export interface KhungXep {
  W: number;
  H: number;
  /** Mép dưới của vùng đặt nhãn. */
  duoi: number;
  /** Hộp chữ cố định của khung hình: thẻ cảnh, thước tỉ lệ, bản đồ nhỏ. */
  can: O[];
  /** Vật nên tránh, nhưng được phép che một phần khi hết chỗ. */
  mem?: O[];
  /** Như `mem`, cho vật đổi chỗ trên khung theo máy quay: một danh sách cho mỗi thời điểm lấy mẫu. */
  memTheo?: O[][];
  dem: number;
}

const giao = (ax: number, ay: number, aw: number, ah: number, bx: number, by: number, bw: number, bh: number, d: number): boolean =>
  ax < bx + bw + d && ax + aw + d > bx && ay < by + bh + d && ay + ah + d > by;

/** Điểm neo còn trong vùng nhìn: ngoài vùng này nhãn ẩn. */
export const trongKhung = (k: KhungXep, x: number, y: number): boolean => x > 0 && x < k.W && y > 0 && y < k.duoi;

/** Góc trên trái của hộp chữ khi điểm neo ở (x, y); hộp được giữ trong khung. */
export function viTriHop(k: KhungXep, x: number, y: number, w: number, h: number, lech: readonly [number, number]): [number, number] {
  return [Math.max(k.dem, Math.min(k.W - w - k.dem, x + lech[0])), Math.max(k.dem, Math.min(k.duoi - h, y + lech[1]))];
}

const HUONG = Array.from({ length: 16 }, (_, i) => [Math.sin((i * Math.PI) / 8), -Math.cos((i * Math.PI) / 8)] as const);

function ungVien(n: NhanCanDat, dem: number): [number, number, number][] {
  const ra: [number, number, number][] = [];
  const goc = dem * 2.4;
  ra.push([-n.w / 2, -n.h / 2, n.tam ? 0 : 1e6]);
  for (const xa of [0, 1, 2.2, 3.8, 6, 9, 13])
    for (const [ux, uy] of HUONG) {
      // Tâm hộp nằm trên tia, sao cho mép hộp cách chân nhãn đúng `kc`.
      const kc = goc + xa * dem * 4 + (uy < -0.3 ? n.cao * -uy : 0);
      const t = Math.min(Math.abs(ux) > 1e-3 ? (n.w / 2 + kc) / Math.abs(ux) : Infinity, Math.abs(uy) > 1e-3 ? (n.h / 2 + kc) / Math.abs(uy) : Infinity);
      ra.push([ux * t - n.w / 2, uy * t - n.h / 2, kc + (1 + uy) * dem * 3 + Math.abs(ux) * dem]);
    }
  return ra;
}

/** Đoạn thẳng cắt hộp chữ (dùng cho đường dẫn). */
function catHop(x1: number, y1: number, x2: number, y2: number, x: number, y: number, w: number, h: number): boolean {
  let a = 0;
  let b = 1;
  for (const [p, q] of [[x1 - x2, x1 - x], [x2 - x1, x + w - x1], [y1 - y2, y1 - y], [y2 - y1, y + h - y1]]) {
    if (p === 0) {
      if (q < 0) return false;
    } else if (p < 0) a = Math.max(a, q / p);
    else b = Math.min(b, q / p);
  }
  return a < b;
}

/** Hai đoạn thẳng cắt nhau. */
function catNhau(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, dx: number, dy: number): boolean {
  const h = (px: number, py: number, qx: number, qy: number, rx: number, ry: number): number => (qx - px) * (ry - py) - (qy - py) * (rx - px);
  return h(ax, ay, bx, by, cx, cy) * h(ax, ay, bx, by, dx, dy) < 0 && h(cx, cy, dx, dy, ax, ay) * h(cx, cy, dx, dy, bx, by) < 0;
}

/**
 * Tìm độ lệch cho từng nhãn. Trả `null` ở nhãn không có chỗ nào khỏi đè lên chữ khác
 * trong suốt cảnh. `uuTien` là độ lệch của lần xếp trước, dùng khi người xem tự xoay máy.
 */
export function xepNhan(k: KhungXep, ds: NhanCanDat[], uuTien?: (readonly [number, number] | undefined)[]): ([number, number] | null)[] {
  const n = ds.length;
  if (!n) return [];
  const so = ds[0].chan.length / 2;
  const uv = ds.map((d) => ungVien(d, k.dem));
  const M = uv[0].length;
  // Hộp chữ của nhãn i, ứng viên c, thời điểm s.
  const hop = ds.map((d, i) => {
    const v = new Float32Array(M * so * 2);
    for (let c = 0; c < M; c++)
      for (let s = 0; s < so; s++) {
        const x = d.chan[s * 2];
        const y = d.chan[s * 2 + 1];
        const o = (c * so + s) * 2;
        if (!trongKhung(k, x, y)) v[o] = NaN;
        else [v[o], v[o + 1]] = viTriHop(k, x, y, d.w, d.h, [uv[i][c][0], uv[i][c][1]]);
      }
    return v;
  });
  const rieng = ds.map((d, i) => {
    const ra = new Float32Array(M);
    for (let c = 0; c < M; c++) {
      let hong = 0;
      let xau = 0;
      for (let s = 0; s < so; s++) {
        const o = (c * so + s) * 2;
        const x = hop[i][o];
        if (Number.isNaN(x)) continue;
        const y = hop[i][o + 1];
        if (k.can.some((q) => giao(x, y, d.w, d.h, q.x, q.y, q.w, q.h, k.dem))) hong++;
        // Hộp bị giữ lại ở mép khung có thể đè lên chính điểm nó chỉ, hoặc lên điểm của nhãn khác.
        for (const q of k.memTheo?.[s] ?? k.mem ?? []) {
          const phu = Math.max(0, Math.min(x + d.w, q.x + q.w) - Math.max(x, q.x)) * Math.max(0, Math.min(y + d.h, q.y + q.h) - Math.max(y, q.y));
          if (phu) xau += 0.6 + (12 * phu) / Math.min(d.w * d.h, q.w * q.h);
        }
        for (let j = 0; j < n; j++) if (!(j === i && d.tam) && giao(x, y, d.w, d.h, ds[j].chan[s * 2], ds[j].chan[s * 2 + 1], 0, 0, k.dem * 0.6)) xau++;
      }
      const u = uuTien?.[i];
      ra[c] = hong * 1e6 + uv[i][c][2] + (xau / so) * k.dem * 14 + (u ? Math.min(k.dem * 12, Math.hypot(uv[i][c][0] - u[0], uv[i][c][1] - u[1])) * 1.2 : 0);
    }
    return ra;
  });
  const dat = new Int32Array(n).fill(-1);
  // Ứng viên xếp theo giá riêng: gặp giá riêng vượt giá tốt nhất thì dừng tìm.
  const theoGia = rieng.map((r) => Array.from({ length: M }, (_, c) => c).sort((a, b) => r[a] - r[b]));
  const cham = (i: number, c: number, tran = Infinity): number => {
    let ra = 0;
    for (let j = 0; j < n; j++) {
      if (j === i || dat[j] < 0) continue;
      if (ra >= tran) return ra;
      for (let s = 0; s < so; s++) {
        const a = (c * so + s) * 2;
        const b = (dat[j] * so + s) * 2;
        const ax = hop[i][a];
        const bx = hop[j][b];
        if (Number.isNaN(ax) || Number.isNaN(bx)) continue;
        const ay = hop[i][a + 1];
        const by = hop[j][b + 1];
        if (giao(ax, ay, ds[i].w, ds[i].h, bx, by, ds[j].w, ds[j].h, k.dem)) ra += 1e6;
        else if (s % 4 === 0) {
          const [cx, cy, dx, dy] = [ds[i].chan[s * 2], ds[i].chan[s * 2 + 1], ds[j].chan[s * 2], ds[j].chan[s * 2 + 1]];
          if (catHop(cx, cy, ax + ds[i].w / 2, ay + ds[i].h / 2, bx, by, ds[j].w, ds[j].h)) ra += (k.dem * 360) / so;
          if (catHop(dx, dy, bx + ds[j].w / 2, by + ds[j].h / 2, ax, ay, ds[i].w, ds[i].h)) ra += (k.dem * 360) / so;
          if (catNhau(cx, cy, ax + ds[i].w / 2, ay + ds[i].h / 2, dx, dy, bx + ds[j].w / 2, by + ds[j].h / 2)) ra += (k.dem * 200) / so;
        }
      }
    }
    return ra;
  };
  const chon = (i: number): number => {
    let tot = 0;
    let gia = Infinity;
    for (const c of theoGia[i]) {
      const v = rieng[i][c];
      if (v >= gia) break;
      const t = v + cham(i, c, gia - v);
      if (t < gia) {
        gia = t;
        tot = c;
      }
    }
    dat[i] = tot;
    return gia;
  };
  // Nhãn rộng và đông láng giềng đặt trước; sau đó lần lượt xếp lại nhãn còn vướng.
  const thuTu = ds.map((_, i) => i).sort((a, b) => ds[b].w * ds[b].h - ds[a].w * ds[a].h || a - b);
  for (const i of thuTu) chon(i);
  for (let lan = 0; lan < 6; lan++) {
    let doi = false;
    for (const i of thuTu) {
      const cu = dat[i];
      chon(i);
      if (dat[i] !== cu) doi = true;
    }
    if (!doi) break;
  }
  // Còn vướng: bỏ nhãn vướng nhiều nhất cho tới khi phần còn lại sạch.
  const bo = new Set<number>();
  for (;;) {
    let te = -1;
    let nhieu = 0;
    for (let i = 0; i < n; i++) {
      if (bo.has(i)) continue;
      const v = Math.floor((rieng[i][dat[i]] + cham(i, dat[i])) / 1e6);
      if (v > nhieu) {
        nhieu = v;
        te = i;
      }
    }
    if (te < 0) break;
    bo.add(te);
    dat[te] = -1;
    for (const i of thuTu) if (!bo.has(i)) chon(i);
  }
  return ds.map((_, i) => (bo.has(i) ? null : [uv[i][dat[i]][0], uv[i][dat[i]][1]]));
}
