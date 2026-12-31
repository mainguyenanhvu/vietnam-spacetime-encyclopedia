// Biến hình ranh giới giữa hai thời kỳ: đường ranh dịch liên tục từ hình cũ sang hình mới.
//
// Mọi thời kỳ có ranh giới trên trang đều là một cách GOM 63 tỉnh (xem build_vung_don_vi_xua.mjs),
// nên hai thời kỳ chỉ khác nhau ở nhãn của từng tỉnh. Mỗi ô lưới nhận một thời điểm đổi nhãn T
// tính từ khoảng cách tới phần đất giữ nguyên đơn vị; đường ranh đang dịch là đường T = t.
// 🔴 Lớp vẽ chỉ phủ đất liền và nằm dưới nhãn Hoàng Sa, Trường Sa (bất biến #1); hình trung gian
// là nội suy của máy, dòng chữ trên màn hình phải nói rõ điều đó.
import "./bien-hinh.css";

export interface PhanVung {
  id: string;
  /** Nhãn đơn vị của từng tỉnh theo thứ tự `ten` của lưới; "" là ngoài phạm vi thời kỳ. */
  nhom: string[];
  mau: (nhom: string) => string;
  duc: number;
  vien: string;
}

interface Doan {
  a: number[];
  b: number[];
  i: number;
  j: number;
}

export interface LuoiTinh {
  ten: string[];
  tinhMoi: string[];
  o: Int16Array;
  doan: Doan[];
}

const TAY = 102;
const DONG = 109.6;
const NAM = 8.3;
const BAC = 23.5;
const BUOC = 0.03;
const RONG = Math.round((DONG - TAY) / BUOC);
const CAO = Math.round((BAC - NAM) / BUOC);
const THOI_LUONG = 1900;
const GIU_CHU = 2200;
const VO_CUC = 1e12;

let luoi: Promise<LuoiTinh | null> | null = null;

const vong = (g: GeoJSON.Geometry): GeoJSON.Position[][] =>
  g.type === "Polygon" ? g.coordinates : g.type === "MultiPolygon" ? g.coordinates.flat() : [];

export function dungLuoi(gj: GeoJSON.FeatureCollection): LuoiTinh {
  const tinh = gj.features.filter((f) => typeof f.properties?.ten_tinh_cu === "string");
  const ten = [...new Set(tinh.map((f) => String(f.properties?.ten_tinh_cu)))];
  const tinhMoi = ten.map((t) => String(tinh.find((f) => f.properties?.ten_tinh_cu === t)?.properties?.ten_tinh ?? ""));
  const o = new Int16Array(RONG * CAO).fill(-1);
  const canh = new Map<string, Doan>();
  for (const f of tinh) {
    const so = ten.indexOf(String(f.properties?.ten_tinh_cu));
    const cat: number[][] = Array.from({ length: CAO }, () => []);
    for (const v of vong(f.geometry))
      for (let k = 1; k < v.length; k++) {
        const a = v[k - 1];
        const b = v[k];
        // Đảo xa bờ do lớp đứng yên vẽ; nét của lớp này đi qua đó sẽ đè lên nhãn chủ quyền.
        if (a[0] > DONG && b[0] > DONG) continue;
        const khoa = a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]) ? `${a}|${b}` : `${b}|${a}`;
        const cu = canh.get(khoa);
        if (cu) cu.j = so;
        else canh.set(khoa, { a, b, i: so, j: -1 });
        if (a[1] === b[1]) continue;
        const [d, t] = a[1] < b[1] ? [a, b] : [b, a];
        const h0 = Math.max(0, Math.ceil((BAC - t[1]) / BUOC - 0.5));
        const h1 = Math.min(CAO - 1, Math.ceil((BAC - d[1]) / BUOC - 0.5) - 1);
        for (let h = h0; h <= h1; h++) {
          const lat = BAC - (h + 0.5) * BUOC;
          cat[h].push((d[0] + ((lat - d[1]) / (t[1] - d[1])) * (t[0] - d[0]) - TAY) / BUOC - 0.5);
        }
      }
    cat.forEach((xs, h) => {
      xs.sort((p, q) => p - q);
      for (let k = 1; k < xs.length; k += 2)
        for (let c = Math.max(0, Math.ceil(xs[k - 1])); c <= Math.min(RONG - 1, Math.floor(xs[k])); c++) o[h * RONG + c] = so;
    });
  }
  return { ten, tinhMoi, o, doan: [...canh.values()] };
}

export function taiLuoi(): Promise<LuoiTinh | null> {
  luoi ??= fetch(`${import.meta.env.BASE_URL}data/boundaries/vn-63-tinh-truoc-2025.geojson`)
    .then((r) => (r.ok ? (r.json() as Promise<GeoJSON.FeatureCollection>) : null))
    .then((g) => g && dungLuoi(g))
    .catch(() => null)
    .then((l) => {
      if (!l) luoi = null;
      return l;
    });
  return luoi;
}

/** Nhãn đơn vị xưa của từng tỉnh, đọc từ vung-don-vi-xua.geojson. */
export function nhomTheoVung(l: LuoiTinh, vung: GeoJSON.Feature[], ky: string): string[] {
  const m = new Map<string, string>();
  for (const f of vung) if (f.properties?.ky_id === ky) m.set(String(f.properties.tinh_63), String(f.properties.don_vi_id));
  return l.ten.map((t) => m.get(t) ?? "");
}

/** Đường viền của các đơn vị, bỏ ranh giới giữa hai tỉnh nay thuộc cùng một đơn vị. */
export function vienDonVi(l: LuoiTinh, nhom: string[]): number[][][] {
  const n = (i: number): string => (i < 0 ? "" : nhom[i]);
  const con = new Set(l.doan.filter((d) => n(d.i) !== n(d.j)));
  const dau = new Map<string, Doan[]>();
  for (const d of con)
    for (const k of [`${d.a}`, `${d.b}`]) {
      const ds = dau.get(k);
      if (ds) ds.push(d);
      else dau.set(k, [d]);
    }
  // Nối các đoạn thành đường dài: nét đứt vẽ trên từng đoạn hai điểm sẽ thành nét liền.
  const noi = (duong: number[][]): void => {
    for (;;) {
      const cuoi = duong[duong.length - 1];
      const d = dau.get(`${cuoi}`)?.find((x) => con.has(x));
      if (!d) return;
      con.delete(d);
      duong.push(`${d.a}` === `${cuoi}` ? d.b : d.a);
    }
  };
  const ra: number[][][] = [];
  for (const d of con) {
    con.delete(d);
    const duong = [d.a, d.b];
    noi(duong);
    duong.reverse();
    noi(duong);
    ra.push(duong);
  }
  return ra;
}

/** Khoảng cách Euclid tới ô gần nhất thuộc tỉnh có `dich[tinh + 1] = 1` (chỉ số 0 là ngoài đất liền), trong khung chữ nhật (Felzenszwalb và Huttenlocher, 2012). */
function khoangCach(o: Int16Array, dich: Uint8Array, x0: number, y0: number, x1: number, y1: number): Float32Array {
  const w = x1 - x0 + 1;
  const h = y1 - y0 + 1;
  const d = new Float64Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[y * w + x] = dich[o[(y + y0) * RONG + x + x0] + 1] ? 0 : VO_CUC;
  motChieu(d, w, h);
  return Float32Array.from(d, Math.sqrt);
}

function motChieu(d: Float64Array, w: number, h: number): void {
  const n = Math.max(w, h);
  const f = new Float64Array(n);
  const v = new Int32Array(n);
  const z = new Float64Array(n + 1);
  const mot = (goc: number, nhay: number, dai: number): void => {
    for (let q = 0; q < dai; q++) f[q] = d[goc + q * nhay];
    let k = 0;
    v[0] = 0;
    z[0] = -Infinity;
    z[1] = Infinity;
    for (let q = 1; q < dai; q++) {
      let s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * (q - v[k]));
      while (s <= z[k]) {
        k--;
        s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * (q - v[k]));
      }
      v[++k] = q;
      z[k] = s;
      z[k + 1] = Infinity;
    }
    k = 0;
    for (let q = 0; q < dai; q++) {
      while (z[k + 1] < q) k++;
      d[goc + q * nhay] = (q - v[k]) ** 2 + f[v[k]];
    }
  };
  for (let x = 0; x < w; x++) mot(x, w, h);
  for (let y = 0; y < h; y++) mot(y * w, 1, w);
}

export interface BienDoi {
  /** Thời điểm đổi nhãn của từng ô, 0–1; -1 ở ô giữ nguyên đơn vị hoặc ngoài đất liền. */
  t: Float32Array;
  /** Định danh đơn vị của từng tỉnh trước và sau; đơn vị kế thừa nhau có cùng định danh. */
  truoc: Int16Array;
  sau: Int16Array;
}

export function tinhBienDoi(l: LuoiTinh, a: string[], b: string[]): BienDoi {
  const soO = new Int32Array(l.ten.length);
  for (const i of l.o) if (i >= 0) soO[i]++;
  const chung = new Map<string, { a: string; b: string; n: number }>();
  l.ten.forEach((_, i) => {
    if (!a[i] || !b[i]) return;
    const k = `${a[i]}|${b[i]}`;
    const c = chung.get(k) ?? { a: a[i], b: b[i], n: 0 };
    c.n += soO[i];
    chung.set(k, c);
  });
  // Phần chung lớn nhất quyết định đơn vị nào kế thừa đơn vị nào; mỗi đơn vị ghép một lần.
  const dinhDanhA = new Map<string, number>();
  const dinhDanhB = new Map<string, number>();
  let so = 0;
  for (const c of [...chung.values()].sort((p, q) => q.n - p.n))
    if (!dinhDanhA.has(c.a) && !dinhDanhB.has(c.b)) {
      dinhDanhA.set(c.a, so);
      dinhDanhB.set(c.b, so++);
    }
  const keThua = so;
  const ma = (m: Map<string, number>, ten: string): number => {
    if (!ten) return -1;
    if (!m.has(ten)) m.set(ten, so++);
    return m.get(ten) ?? -1;
  };
  const truoc = Int16Array.from(a, (x) => ma(dinhDanhA, x));
  const sau = Int16Array.from(b, (x) => ma(dinhDanhB, x));

  const t = new Float32Array(RONG * CAO).fill(-1);
  const khung = new Map<number, [number, number, number, number]>();
  for (let o = 0; o < l.o.length; o++) {
    const i = l.o[o];
    if (i < 0) continue;
    const x = o % RONG;
    const y = (o - x) / RONG;
    for (const d of truoc[i] === sau[i] ? [truoc[i]] : [truoc[i], sau[i]]) {
      if (d < 0) continue;
      const k = khung.get(d);
      if (!k) khung.set(d, [x, y, x, y]);
      else {
        k[0] = Math.min(k[0], x);
        k[1] = Math.min(k[1], y);
        k[2] = Math.max(k[2], x);
        k[3] = Math.max(k[3], y);
      }
    }
  }
  const nho: Array<((o: number) => number) | undefined> = [];
  const bang = (ngoai: boolean, co: (i: number) => boolean): Uint8Array =>
    Uint8Array.from([ngoai, ...l.ten.map((_, i) => co(i))], Number);
  const LOAI = { loi: 0, "ria-truoc": 1, "ria-sau": 2 };
  const cach = (d: number, loai: keyof typeof LOAI): ((o: number) => number) => {
    const k = d * 3 + LOAI[loai];
    let f = nho[k];
    if (!f) {
      const [x0, y0, x1, y1] = khung.get(d) ?? [0, 0, 0, 0];
      const [u0, v0, u1, v1] = [Math.max(0, x0 - 1), Math.max(0, y0 - 1), Math.min(RONG - 1, x1 + 1), Math.min(CAO - 1, y1 + 1)];
      const m = loai === "ria-truoc" ? truoc : sau;
      const dich = bang(loai !== "loi", (i) => (loai === "loi" ? truoc[i] === d && sau[i] === d : m[i] !== d));
      const kc = khoangCach(l.o, dich, u0, v0, u1, v1);
      f = (o) => {
        const x = o % RONG;
        return kc[((o - x) / RONG - v0) * (u1 - u0 + 1) + x - u0];
      };
      nho[k] = f;
    }
    return f;
  };
  // Đất không thuộc đơn vị nào kế thừa: mặt sóng đi từ phần lãnh thổ đã có ra xa dần.
  const xa = (m: Int16Array): ((o: number) => number) => {
    const kc = khoangCach(l.o, bang(false, (i) => m[i] >= 0), 0, 0, RONG - 1, CAO - 1);
    let max = 1;
    l.o.forEach((i, o) => {
      if (i >= 0 && kc[o] < 1e5) max = Math.max(max, kc[o]);
    });
    return (o) => Math.min(kc[o] / max, 1);
  };
  let xaA: ((o: number) => number) | null = null;
  let xaB: ((o: number) => number) | null = null;
  for (let o = 0; o < l.o.length; o++) {
    const i = l.o[o];
    if (i < 0) continue;
    const h = truoc[i];
    const g = sau[i];
    if (h === g) continue;
    const coH = h >= 0 && h < keThua;
    const coG = g >= 0 && g < keThua;
    let v: number;
    if (coG) {
      const d = cach(g, "loi")(o);
      v = d / (d + (coH ? cach(h, "loi")(o) : cach(g, "ria-sau")(o)));
    } else if (coH) {
      const d = cach(h, "loi")(o);
      v = 1 - d / (d + cach(h, "ria-truoc")(o));
    } else if (h < 0) v = (xaA ??= xa(truoc))(o);
    else if (g < 0) v = 1 - (xaB ??= xa(sau))(o);
    else v = 0.5;
    t[o] = Math.min(Math.max(v, 0.002), 0.998);
  }
  return { t, truoc, sau };
}

const daTinh = new Map<string, BienDoi>();

/** Kết quả giữ lại theo cặp thời kỳ; chiều ngược là cùng một phép biến hình chạy lùi. */
export function chuanBi(l: LuoiTinh, a: PhanVung, b: PhanVung): BienDoi {
  const san = daTinh.get(`${a.id}|${b.id}`);
  if (san) return san;
  const nguoc = daTinh.get(`${b.id}|${a.id}`);
  const ra = nguoc
    ? { t: nguoc.t.map((x) => (x < 0 ? x : 1 - x)), truoc: nguoc.sau, sau: nguoc.truoc }
    : tinhBienDoi(l, a.nhom, b.nhom);
  daTinh.set(`${a.id}|${b.id}`, ra);
  return ra;
}

const RGB = (() => {
  const nho = new Map<string, [number, number, number]>();
  return (mau: string): [number, number, number] => {
    let c = nho.get(mau);
    if (!c) {
      const n = Number.parseInt(mau.slice(1), 16);
      c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      nho.set(mau, c);
    }
    return c;
  };
})();

const tron = (a: number, b: number, t: number): number => a + (b - a) * t;

let dungLuotTruoc: (() => void) | null = null;
export const dungBienHinh = (): void => dungLuotTruoc?.();

export interface ChayBienHinh {
  cha: HTMLElement;
  luoi: LuoiTinh;
  tu: PhanVung;
  den: PhanVung;
  /** Toạ độ địa lý → điểm ảnh CSS trong `cha`, đọc lại mỗi khung hình vì người xem có thể kéo bản đồ. */
  chieu: (lon: number, lat: number) => [number, number];
  xong: () => void;
}

/** Trả về false khi hai thời kỳ cùng hình và cùng màu. */
export function chayBienHinh(c: ChayBienHinh): boolean {
  dungLuotTruoc?.();
  const { luoi: l, tu, den } = c;
  const { t: moc, truoc, sau } = chuanBi(l, tu, den);
  const mauA = tu.nhom.map((n) => (n ? RGB(tu.mau(n)) : null));
  const mauB = den.nhom.map((n) => (n ? RGB(den.mau(n)) : null));
  if (truoc.every((x, i) => x === sau[i]) && mauA.every((m, i) => String(m) === String(mauB[i]))) return false;

  const canvas = document.createElement("canvas");
  canvas.className = "bien-hinh";
  canvas.setAttribute("aria-hidden", "true");
  const chu = document.createElement("p");
  chu.className = "bien-hinh-chu";
  chu.textContent = "Hình chuyển tiếp giữa hai thời kỳ do máy nội suy, chỉ để minh hoạ, không phải ranh giới có nguồn.";
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;
  c.cha.querySelector(".bien-hinh-chu")?.remove();
  c.cha.append(canvas, chu);

  const anh = document.createElement("canvas");
  anh.width = RONG;
  anh.height = CAO;
  const actx = anh.getContext("2d");
  const diem = new ImageData(RONG, CAO);
  const dat: number[] = [];
  l.o.forEach((i, o) => {
    if (i >= 0) dat.push(o);
  });
  const veO = (t: number): void => {
    for (const o of dat) {
      const i = l.o[o];
      const m = moc[o];
      const k = m < 0 ? t : Math.min(Math.max((t - m) / 0.03 + 0.5, 0), 1);
      const a = mauA[i] ?? mauB[i];
      const b = mauB[i] ?? mauA[i];
      const p = o * 4;
      if (!a || !b) {
        diem.data[p + 3] = 0;
        continue;
      }
      diem.data[p] = tron(a[0], b[0], k);
      diem.data[p + 1] = tron(a[1], b[1], k);
      diem.data[p + 2] = tron(a[2], b[2], k);
      diem.data[p + 3] = 255 * tron(mauA[i] ? tu.duc : 0, mauB[i] ? den.duc : 0, k);
    }
    actx?.putImageData(diem, 0, 0);
  };

  // Mốc đổi nhãn đọc ở hai bên của mỗi đoạn ranh giới, lệch nửa ô về phía từng tỉnh.
  const mocBen = l.doan.map((d) => {
    const mx = (d.a[0] + d.b[0]) / 2;
    const my = (d.a[1] + d.b[1]) / 2;
    const dai = Math.hypot(d.b[0] - d.a[0], d.b[1] - d.a[1]) || 1;
    const nx = ((d.a[1] - d.b[1]) / dai) * BUOC;
    const ny = ((d.b[0] - d.a[0]) / dai) * BUOC;
    const doc = (so: number): number => {
      for (const q of [0.7, -0.7, 1.6, -1.6, 0]) {
        const o = Math.floor((BAC - my - ny * q) / BUOC) * RONG + Math.floor((mx + nx * q - TAY) / BUOC);
        if (l.o[o] === so) return moc[o];
      }
      return -1;
    };
    return [doc(d.i), d.j < 0 ? -1 : doc(d.j)];
  });
  const nay = (i: number, m: number, t: number): number => (i < 0 ? -1 : m >= 0 && t >= m ? sau[i] : truoc[i]);

  const cap = truoc.map((h, i) => (h === sau[i] ? -1 : (h + 1) * 4096 + sau[i] + 1));
  const oCat: number[] = [];
  for (const o of dat) {
    if (moc[o] < 0 || o % RONG === RONG - 1 || o + RONG >= l.o.length) continue;
    const k = cap[l.o[o]];
    if ([o + 1, o + RONG, o + RONG + 1].every((q) => l.o[q] >= 0 && cap[l.o[q]] === k)) oCat.push(o);
  }

  const veNet = (t: number, X: (lon: number) => number, Y: (lat: number) => number): void => {
    ctx.beginPath();
    l.doan.forEach((d, k) => {
      if (nay(d.i, mocBen[k][0], t) === nay(d.j, mocBen[k][1], t)) return;
      ctx.moveTo(X(d.a[0]), Y(d.a[1]));
      ctx.lineTo(X(d.b[0]), Y(d.b[1]));
    });
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (const o of oCat) {
      const a = moc[o] - t;
      const b = moc[o + 1] - t;
      const e = moc[o + RONG + 1] - t;
      const f = moc[o + RONG] - t;
      const am = Number(a < 0) + Number(b < 0) + Number(e < 0) + Number(f < 0);
      if (am === 0 || am === 4) continue;
      const lon = TAY + ((o % RONG) + 0.5) * BUOC;
      const lat = BAC - (Math.floor(o / RONG) + 0.5) * BUOC;
      const g: number[][] = [];
      if (a < 0 !== b < 0) g.push([lon + (BUOC * a) / (a - b), lat]);
      if (b < 0 !== e < 0) g.push([lon + BUOC, lat - (BUOC * b) / (b - e)]);
      if (f < 0 !== e < 0) g.push([lon + (BUOC * f) / (f - e), lat - BUOC]);
      if (a < 0 !== f < 0) g.push([lon, lat - (BUOC * a) / (a - f)]);
      for (let q = 1; q < g.length; q += 2) {
        ctx.moveTo(X(g[q - 1][0]), Y(g[q - 1][1]));
        ctx.lineTo(X(g[q][0]), Y(g[q][1]));
      }
    }
    ctx.stroke();
  };

  let ma = 0;
  let batDau = 0;
  const khung = (luc: number): void => {
    batDau ||= luc;
    const s = Math.min((luc - batDau) / THOI_LUONG, 1);
    const t = s * s * (3 - 2 * s);
    const w = c.cha.clientWidth;
    const h = c.cha.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    // MapLibre dùng Mercator, bản đồ SVG dùng lưới đều: chia dải vĩ độ để ảnh ô khớp cả hai.
    veO(t);
    const [xT] = c.chieu(TAY, 16);
    const [xD] = c.chieu(DONG, 16);
    const DAI = 16;
    for (let k = 0; k < DAI; k++) {
      const y0 = c.chieu(TAY, BAC - (k / DAI) * (BAC - NAM))[1];
      const y1 = c.chieu(TAY, BAC - ((k + 1) / DAI) * (BAC - NAM))[1];
      ctx.drawImage(anh, 0, (k * CAO) / DAI, RONG, CAO / DAI, xT, y0, xD - xT, y1 - y0);
    }
    ctx.lineCap = "round";
    ctx.strokeStyle = t < 0.5 ? tu.vien : den.vien;
    ctx.lineWidth = 1.2;
    const nhoY = new Map<number, number>();
    veNet(
      t,
      (lon) => xT + ((lon - TAY) / (DONG - TAY)) * (xD - xT),
      (lat) => {
        let y = nhoY.get(lat);
        if (y === undefined) nhoY.set(lat, (y = c.chieu(TAY, lat)[1]));
        return y;
      },
    );
    if (s < 1) ma = requestAnimationFrame(khung);
    else {
      dung();
      window.setTimeout(() => chu.remove(), GIU_CHU);
    }
  };
  const dung = (): void => {
    cancelAnimationFrame(ma);
    canvas.remove();
    if (dungLuotTruoc === huy) dungLuotTruoc = null;
    c.xong();
  };
  const huy = (): void => {
    dung();
    chu.remove();
  };
  dungLuotTruoc = huy;
  ma = requestAnimationFrame(khung);
  return true;
}
