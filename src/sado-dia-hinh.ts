// Địa hình của sa đồ chiến dịch: sông uốn khúc, dãy núi vẽ kiểu bản đồ cổ, tán
// rừng, biển có dải nước nông, đường đất.
//
// Dữ liệu vào không đổi: `dia_hinh[]` của hồ sơ trận (kiểu + các điểm trên
// khung 1000×600). Mô-đun này chỉ đổi CÁCH VẼ. Sông và đường vẫn đi qua đúng
// các điểm đã khai, đỉnh núi đã khai vẫn đứng đúng chỗ — quân và nhãn trong hồ
// sơ đặt theo các điểm đó.
//
// Mọi sai khác «tự nhiên» (độ uốn, cỡ núi, chỗ mọc cây) sinh từ một bộ số giả
// ngẫu nhiên gieo bằng id trận: mở lại cùng một trận là ra cùng một hình, ảnh
// chụp đối chiếu giữa hai lượt mới có nghĩa.

export type Diem = [number, number];
export type DiaHinhKieu = "nui" | "song" | "bien" | "duong" | "rung" | "thanh";

/** Phông nền — LUÔN hiện ở mọi bước, không nằm trong `hien`. */
export interface DiaHinh {
  kieu: DiaHinhKieu;
  diem: Diem[];
  nhan?: string;
}

const RONG = 1000;
const CAO = 600;

/** Làm tròn 1 chữ số thập phân — giữ chuỗi SVG gọn, không đổi hình. */
export const r1 = (n: number): string => String(Math.round(n * 10) / 10);

/** Bỏ toạ độ hỏng: một điểm sai kiểu trong JSON không được làm gãy cả sa đồ. */
export function diemHopLe(ds: Diem[] | undefined): Diem[] {
  return (ds ?? []).filter(
    (p): p is Diem => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]),
  );
}

/** Catmull-Rom → Bézier bậc ba: đường mềm đi qua mọi điểm đã cho. */
export function netMem(pts: Diem[]): string {
  if (pts.length === 0) return "";
  let d = `M${r1(pts[0][0])},${r1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = i > 0 ? pts[i - 1] : pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = i + 2 < pts.length ? pts[i + 2] : p2;
    d += ` C${r1(p1[0] + (p2[0] - p0[0]) / 6)},${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)},${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])},${r1(p2[1])}`;
  }
  return d;
}

/** FNV-1a: chuỗi → số gieo. */
export function bamChuoi(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** mulberry32 — đủ đều cho việc rải cây, và lặp lại được. */
export function boSo(hat: number): () => number {
  let a = hat >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function diemCR(p0: Diem, p1: Diem, p2: Diem, p3: Diem, t: number): Diem {
  const t2 = t * t;
  const t3 = t2 * t;
  const f = (a: number, b: number, c: number, e: number): number =>
    0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t2 + (3 * b - a - 3 * c + e) * t3);
  return [f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])];
}

/**
 * Lấy mẫu dày đường cong qua `pts`. `lech(i, t, dai)` trả độ lệch vuông góc
 * với đường tại tham số `t` của đoạn thứ `i`; các điểm đã khai (t = 0 và 1)
 * không bao giờ bị lệch.
 */
export function layMau(
  pts: Diem[],
  buoc: number,
  lech?: (i: number, t: number, dai: number) => number,
): Diem[] {
  if (pts.length < 2) return pts.slice();
  const ra: Diem[] = [pts[0]];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const dai = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const n = Math.max(2, Math.round(dai / buoc));
    for (let k = 1; k <= n; k++) {
      const t = k / n;
      const a = diemCR(p0, p1, p2, p3, t);
      if (lech && k < n) {
        const truoc = diemCR(p0, p1, p2, p3, Math.max(0, t - 0.03));
        const sau = diemCR(p0, p1, p2, p3, Math.min(1, t + 0.03));
        const dx = sau[0] - truoc[0];
        const dy = sau[1] - truoc[1];
        const d = Math.hypot(dx, dy) || 1;
        const o = lech(i, t, dai);
        ra.push([a[0] - (dy / d) * o, a[1] + (dx / d) * o]);
      } else ra.push(a);
    }
  }
  return ra;
}

const sat = (p: Diem, le: number): boolean =>
  p[0] < le || p[0] > RONG - le || p[1] < le || p[1] > CAO - le;

function trongDaGiac(p: Diem, dg: Diem[]): boolean {
  let trong = false;
  for (let i = 0, j = dg.length - 1; i < dg.length; j = i++) {
    const a = dg[i];
    const b = dg[j];
    if (a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0])
      trong = !trong;
  }
  return trong;
}

// ── Sông ─────────────────────────────────────────────────────────────────

interface SongDaDung {
  d: string;
  mau: Diem[];
  /** Đoạn thu nhỏ dần ở đầu sông nằm giữa khung và không đổ vào đâu. */
  duoi: { d: string; cap: number }[];
}

function dungSong(pts: Diem[], rnd: () => number, khac: Diem[]): SongDaDung {
  const pha = pts.map(() => (rnd() < 0.5 ? 0 : Math.PI));
  const mau = layMau(pts, 22, (i, t, dai) => {
    const bien = Math.min(15, dai * 0.075);
    const soNhip = Math.max(1, Math.round(dai / 150));
    return Math.sin(Math.PI * t) * bien * Math.sin(2 * Math.PI * soNhip * t + pha[i]);
  });
  const duoi: SongDaDung["duoi"] = [];
  const xuLyDau = (dau: Diem, ke: Diem, chenDau: boolean): void => {
    const dx = dau[0] - ke[0];
    const dy = dau[1] - ke[1];
    const d = Math.hypot(dx, dy) || 1;
    const ux = dx / d;
    const uy = dy / d;
    if (sat(dau, 42)) {
      // Sát mép khung: kéo dài ra ngoài để đầu tròn của nét không lộ ra.
      const them: Diem = [dau[0] + ux * 70, dau[1] + uy * 70];
      if (chenDau) mau.unshift(them);
      else mau.push(them);
      return;
    }
    // Hợp lưu: đầu sông chạm một con sông hay vùng biển khác thì để nguyên.
    if (khac.some((q) => Math.hypot(q[0] - dau[0], q[1] - dau[1]) < 34)) return;
    // Thượng nguồn nằm giữa khung: hai đoạn nhỏ dần thay cho đầu tròn cụt.
    const lac = (rnd() - 0.5) * 0.5;
    const cx = Math.cos(lac);
    const sx = Math.sin(lac);
    const vx = ux * cx - uy * sx;
    const vy = ux * sx + uy * cx;
    const a: Diem = [dau[0] + vx * 30, dau[1] + vy * 30];
    const b: Diem = [a[0] + (vx * cx - vy * sx) * 28, a[1] + (vx * sx + vy * cx) * 28];
    duoi.push({ d: `M${r1(dau[0])},${r1(dau[1])} L${r1(a[0])},${r1(a[1])}`, cap: 1 });
    duoi.push({ d: `M${r1(a[0])},${r1(a[1])} L${r1(b[0])},${r1(b[1])}`, cap: 2 });
  };
  const dau = mau[0];
  const cuoi = mau[mau.length - 1];
  const keDau = mau[1];
  const keCuoi = mau[mau.length - 2];
  xuLyDau(cuoi, keCuoi, false);
  xuLyDau(dau, keDau, true);
  return { d: netMem(mau), mau, duoi };
}

// ── Núi ──────────────────────────────────────────────────────────────────

interface Vat {
  y: number;
  svg: string;
}

/** Một quả núi vẽ kiểu bản đồ cổ: sườn sáng phía tây, sườn tối phía đông. */
function quaNui(x: number, y: number, s: number, lat: boolean): string {
  const k = lat ? -1 : 1;
  return `<g transform="translate(${r1(x)},${r1(y)}) scale(${r1(s * k)},${r1(s)})">
    <path class="sd-nui-than" d="M-33,25 Q-20,3 -6,-21 Q-1,-29 5,-22 Q20,1 33,25 Z"/>
    <path class="sd-nui-toi" d="M-1,-26 Q4,-27 5,-22 Q20,1 33,25 L9,25 Q11,7 3,-8 Q-2,-17 -1,-26 Z"/>
    <path class="sd-nui-net" d="M-33,25 Q-20,3 -6,-21 Q-1,-29 5,-22 Q20,1 33,25"/>
    <path class="sd-nui-vach" d="M13,-3 l6,13 M19,8 l5,11 M-15,3 l-6,12 M-7,-8 l-5,11"/>
  </g>`;
}

function dungNui(pts: Diem[], rnd: () => number): { vat: Vat[]; song: string } {
  const vat: Vat[] = [];
  // Đỉnh đã khai: núi lớn, đứng đúng chỗ.
  for (const p of pts)
    vat.push({ y: p[1], svg: quaNui(p[0], p[1], 0.95 + rnd() * 0.3, rnd() < 0.35) });
  // Giữa hai đỉnh: núi con lấp khoảng trống cho dãy núi liền mạch.
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const dai = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.floor(dai / 52) - 1;
    for (let k = 1; k <= n; k++) {
      const t = k / (n + 1);
      const x = a[0] + (b[0] - a[0]) * t + (rnd() - 0.5) * 18;
      const y = a[1] + (b[1] - a[1]) * t + (rnd() - 0.5) * 16 + 5;
      vat.push({ y, svg: quaNui(x, y, 0.55 + rnd() * 0.22, rnd() < 0.5) });
    }
  }
  // Đồi thấp dưới chân mỗi đỉnh.
  for (const p of pts) {
    const ben = rnd() < 0.5 ? -1 : 1;
    const x = p[0] + ben * (24 + rnd() * 12);
    const y = p[1] + 14 + rnd() * 8;
    vat.push({ y, svg: quaNui(x, y, 0.42 + rnd() * 0.14, ben > 0) });
  }
  return { vat, song: netMem(pts) };
}

// ── Rừng ─────────────────────────────────────────────────────────────────

function cay(x: number, y: number, s: number): string {
  return `<g transform="translate(${r1(x)},${r1(y)}) scale(${r1(s)})">
    <path class="sd-cay-bong" d="M-1.4,3 h2.8 v7 h-2.8 Z"/>
    <path class="sd-cay-tan" d="M-10,2 a6,6 0 0 1 1,-9 a7.5,7.5 0 0 1 13,-2 a6,6 0 0 1 6,9 a5,5 0 0 1 -5,4 h-11 a5,5 0 0 1 -4,-2 Z"/>
    <path class="sd-cay-bong" d="M-4,4 h9 a5,5 0 0 0 5,-4 a6,6 0 0 0 0,-5 a9,9 0 0 1 -14,9 Z"/>
  </g>`;
}

function dungRung(pts: Diem[], rnd: () => number): Vat[] {
  const vat: Vat[] = [];
  const them = (x: number, y: number): void => {
    vat.push({ y, svg: cay(x, y, 0.82 + rnd() * 0.42) });
  };
  if (pts.length < 3) {
    for (const p of pts)
      for (let k = 0; k < 6; k++) them(p[0] + (rnd() - 0.5) * 60, p[1] + (rnd() - 0.5) * 44);
    return vat;
  }
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const y0 = Math.min(...ys);
  const y1 = Math.max(...ys);
  // Trần 70 cây một vạt rừng: vạt lớn thì thưa ra, không thêm phần tử DOM.
  const buoc = Math.max(27, Math.sqrt(((x1 - x0) * (y1 - y0)) / 70));
  let hang = 0;
  for (let gy = y0 + buoc / 2; gy < y1; gy += buoc * 0.82, hang++)
    for (let gx = x0 + (hang % 2 ? buoc * 0.75 : buoc * 0.25); gx < x1; gx += buoc) {
      const p: Diem = [gx + (rnd() - 0.5) * buoc * 0.6, gy + (rnd() - 0.5) * buoc * 0.5];
      if (trongDaGiac(p, pts)) them(p[0], p[1]);
    }
  // Đa giác quá mảnh, lưới không rơi điểm nào vào trong: mọc cây ở các đỉnh.
  if (vat.length === 0) for (const p of pts) them(p[0], p[1]);
  return vat;
}

// ── Biển ─────────────────────────────────────────────────────────────────

/** Các đoạn bờ biển thật — bỏ những cạnh của đa giác trùng với mép khung. */
function duongBo(pts: Diem[]): string {
  const canh = (a: Diem, b: Diem): boolean =>
    (a[0] <= 4 && b[0] <= 4) ||
    (a[0] >= RONG - 4 && b[0] >= RONG - 4) ||
    (a[1] <= 4 && b[1] <= 4) ||
    (a[1] >= CAO - 4 && b[1] >= CAO - 4);
  const n = pts.length;
  // Bắt đầu ngay sau một cạnh mép khung để mỗi đoạn bờ liền một mạch.
  let dau = 0;
  for (let i = 0; i < n; i++)
    if (canh(pts[i], pts[(i + 1) % n])) {
      dau = (i + 1) % n;
      break;
    }
  const doan: Diem[][] = [];
  let hienTai: Diem[] = [];
  for (let k = 0; k < n; k++) {
    const a = pts[(dau + k) % n];
    const b = pts[(dau + k + 1) % n];
    if (canh(a, b)) {
      if (hienTai.length > 1) doan.push(hienTai);
      hienTai = [];
    } else {
      if (hienTai.length === 0) hienTai.push(a);
      hienTai.push(b);
    }
  }
  if (hienTai.length > 1) doan.push(hienTai);
  return doan.map(netMem).join(" ");
}

/** Khối quân, thuyền… của trận — chỉ để đoán phía nào của đường bờ là biển. */
export interface DonViTrenSaDo {
  x: number;
  y: number;
  thuyen: boolean;
  /** Khối quân, thành, công sự: thứ chỉ đứng được trên đất liền. */
  bo: boolean;
}

/**
 * Biển khai bằng MỘT ĐƯỜNG (≤ 3 điểm) thay vì một đa giác kín.
 *
 * Đo 2026-12-25: 40 trong 67 vùng biển của 290 hồ sơ khai kiểu này — ba điểm
 * dọc mép đông, hoặc một đường ngang giữa khung. Nối ba điểm thành đa giác thì
 * ra một dải mảnh hình thấu kính, không ra biển. Ở đây đường đó được hiểu là
 * ĐƯỜNG BỜ, và phía biển chọn theo chính dữ liệu của trận:
 *   · thuyền ở cả hai phía đường bờ → trận thuỷ chiến ngoài khơi, cả khung là biển;
 *   · không thì phía có nhiều thuyền hơn và ít khối quân bộ hơn;
 *   · hai phía ngang nhau → phía gần mép khung hơn.
 */
export function bienTuDuong(pts: Diem[], donVi: DonViTrenSaDo[], le = 30): { d: string; bo: string } {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const ngang = Math.max(...xs) - Math.min(...xs) >= Math.max(...ys) - Math.min(...ys);
  const doc = (p: Diem): number => (ngang ? p[0] : p[1]); // toạ độ dọc theo đường bờ
  const cat = (p: Diem): number => (ngang ? p[1] : p[0]); // toạ độ cắt ngang đường bờ
  const mau = layMau(pts.slice().sort((a, b) => doc(a) - doc(b)), 24);
  const taiBo = (t: number): number => {
    let gan = mau[0];
    for (const q of mau) if (Math.abs(doc(q) - t) < Math.abs(doc(gan) - t)) gan = q;
    return cat(gan);
  };
  const thuyen = [0, 0];
  const diem = [0, 0];
  for (const u of donVi) {
    const p: Diem = [u.x, u.y];
    const phia = cat(p) < taiBo(doc(p)) ? 0 : 1;
    if (u.thuyen) {
      thuyen[phia]++;
      diem[phia]++;
    } else if (u.bo) diem[phia]--;
  }
  const L = -le;
  const R = RONG + le;
  const T = -le;
  const B = CAO + le;
  if (thuyen[0] > 0 && thuyen[1] > 0)
    return { d: `M${L},${T} L${R},${T} L${R},${B} L${L},${B} Z`, bo: "" };
  const tb = mau.reduce((s, q) => s + cat(q), 0) / mau.length;
  const phiaBien = diem[0] !== diem[1] ? (diem[0] > diem[1] ? 0 : 1) : tb < (ngang ? CAO : RONG) / 2 ? 0 : 1;
  const a = mau[0];
  const b = mau[mau.length - 1];
  const duong: Diem[] = ngang ? [[L, a[1]], ...mau, [R, b[1]]] : [[a[0], T], ...mau, [b[0], B]];
  const goc = ngang
    ? phiaBien === 0
      ? `L${R},${T} L${L},${T}`
      : `L${R},${B} L${L},${B}`
    : phiaBien === 0
      ? `L${L},${B} L${L},${T}`
      : `L${R},${B} L${R},${T}`;
  const bo = netMem(duong);
  return { d: `${bo} ${goc} Z`, bo };
}

export function dienTich(pts: Diem[]): number {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const q = pts[(i + 1) % pts.length];
    a += pts[i][0] * q[1] - q[0] * pts[i][1];
  }
  return Math.abs(a / 2);
}

// ── Ghép cả phông nền ────────────────────────────────────────────────────

/**
 * Dựng toàn bộ địa hình của một sa đồ.
 *
 * Vẽ theo TẦNG chứ không theo thứ tự khai trong hồ sơ: biển → vệt màu mềm →
 * bờ sông → lòng sông → đường → núi và cây (xếp từ bắc xuống nam) → nhãn. Bờ
 * của mọi con sông vẽ trước lòng của mọi con sông, nên chỗ hai sông gặp nhau
 * nước liền một dải, không còn nét bờ cắt ngang ngã ba.
 *
 * @param hat  chuỗi gieo số — id của trận.
 * @param nhan hàm vẽ nhãn của battle.ts (giữ nguyên thuật toán gỡ chồng nhãn).
 * @returns `nen` là phông địa hình; `nhan` là nhãn địa danh, trả RIÊNG để nơi gọi
 *          đặt lên trên khối quân — nhãn vẽ cùng tầng với địa hình thì bị
 *          thuyền và khối quân che mất chữ.
 */
/**
 * Các hàng sóng chạy ngang mặt biển, gộp trong MỘT path. Chuyển động của biển
 * là vạch đứt trôi dọc path này (stroke-dashoffset), giống gợn nước của sông.
 *
 * Bản đầu (2026-12-25) cho cả mảng hoạ tiết sóng trượt bằng transform: đo trên
 * Chrome không có GPU, sa đồ Bạch Đằng 1288 còn 27 khung hình trong 3 giây
 * (bản công khai trước đó: 132), bỏ riêng chuyển động ấy thì lên 182. Đừng đặt
 * animation lên phần tử tô bằng <pattern>.
 */
function gonBien(rnd: () => number): string {
  const hang: string[] = [];
  for (let y = 26; y < CAO; y += 38 + rnd() * 22) {
    const nua = 9 + rnd() * 5;
    const cao = 3 + rnd() * 2.5;
    let d = `M${r1(-rnd() * 40)},${r1(y)} q${r1(nua)},${r1(-cao)} ${r1(nua * 2)},0`;
    for (let x = 0; x < RONG + 40; x += nua * 2) d += ` t${r1(nua * 2)},0`;
    hang.push(d);
  }
  return hang.join(" ");
}

export function veDiaHinh(
  ds: DiaHinh[],
  hat: string,
  nhan: (x: number, y: number, chu: string) => string,
  donVi: DonViTrenSaDo[] = [],
): { nen: string; nhan: string } {
  const rnd = boSo(bamChuoi(hat));
  const hop = ds
    .map((dh) => ({ dh, pts: diemHopLe(dh.diem) }))
    // Sông cần 2 điểm: `dungSong` đọc điểm kề đầu mút, 1 điểm thì ném TypeError
    // và cả sa đồ không dựng được.
    .filter((h) => h.pts.length > (h.dh.kieu === "song" ? 1 : 0));

  const bien: string[] = [];
  const loang: string[] = [];
  const songMep: string[] = [];
  const songLong: string[] = [];
  const songMat: string[] = [];
  const duong: string[] = [];
  const tuong: string[] = [];
  const vat: Vat[] = [];
  const chu: string[] = [];

  // Điểm của sông và biển, để mỗi con sông biết đầu mình có chạm nước khác không.
  const nuoc = hop
    .filter((h) => h.dh.kieu === "song" || h.dh.kieu === "bien")
    .map((h) => layMau(h.dh.kieu === "bien" ? [...h.pts, h.pts[0]] : h.pts, 18));

  let soNuoc = 0;
  hop.forEach(({ dh, pts }, i) => {
    const giua = pts[Math.floor((pts.length - 1) / 2)];
    if (dh.nhan && dh.kieu === "thanh")
      // Nhãn đặt trên cạnh tường phía bắc, chừa phần trong thành cho khối quân.
      chu.push(nhan(pts.reduce((s, p) => s + p[0], 0) / pts.length, Math.min(...pts.map((p) => p[1])) - 14, dh.nhan));
    else if (dh.nhan) chu.push(nhan(giua[0], giua[1] - 22, dh.nhan));
    switch (dh.kieu) {
      case "bien": {
        soNuoc++;
        const { d, bo } =
          pts.length <= 3 ? bienTuDuong(pts, donVi) : { d: `${netMem(pts)} Z`, bo: duongBo(pts) };
        const id = `sd-c-bien-${i}`;
        const gon = gonBien(boSo(bamChuoi(`${hat}-bien-${i}`)));
        bien.push(`<g class="sd-dh sd-dh-bien">
          <clipPath id="${id}"><path d="${d}"/></clipPath>
          <path class="sd-bien-nuoc" d="${d}"/>
          <g clip-path="url(#${id})">
            <rect class="sd-bien-song" x="0" y="0" width="${RONG}" height="${CAO}"/>
            <path class="sd-bien-gon" d="${gon}"/>
            <path class="sd-bien-nong sd-bien-nong-3" d="${bo}"/>
            <path class="sd-bien-nong sd-bien-nong-2" d="${bo}"/>
            <path class="sd-bien-nong sd-bien-nong-1" d="${bo}"/>
          </g>
          <path class="sd-bien-bo" d="${bo}"/>
        </g>`);
        break;
      }
      case "song": {
        const khac = nuoc.filter((_, k) => k !== soNuoc).flat();
        soNuoc++;
        const s = dungSong(pts, rnd, khac);
        loang.push(`<path class="sd-song-bai" d="${s.d}"/>`);
        songMep.push(
          `<path class="sd-song-mep" d="${s.d}"/>${s.duoi.map((u) => `<path class="sd-song-mep sd-song-duoi-${u.cap}" d="${u.d}"/>`).join("")}`,
        );
        songLong.push(
          `<path class="sd-song-long" d="${s.d}"/>${s.duoi.map((u) => `<path class="sd-song-long sd-song-duoi-${u.cap}" d="${u.d}"/>`).join("")}`,
        );
        songMat.push(
          `<path class="sd-song-sang" d="${s.d}"/><path class="sd-song-dong" d="${s.d}"/>`,
        );
        break;
      }
      case "duong": {
        const pha = rnd() * 6;
        const d = netMem(layMau(pts, 30, (k, t) => Math.sin(Math.PI * t) * 3 * Math.sin(9 * t + pha + k)));
        duong.push(`<path class="sd-duong-vien" d="${d}"/><path class="sd-duong-net" d="${d}"/>`);
        break;
      }
      case "thanh": {
        const d = `M${pts.map((p) => `${r1(p[0])},${r1(p[1])}`).join(" L")} Z`;
        tuong.push(`<path class="sd-tuong-nen" d="${d}"/><path class="sd-tuong-net" d="${d}"/>`);
        break;
      }
      case "nui": {
        const n = dungNui(pts, rnd);
        loang.push(`<path class="sd-nui-loang" d="${n.song}"/>`);
        vat.push(...n.vat);
        break;
      }
      case "rung":
        // Vạt rừng khai bằng ba điểm gần thẳng hàng (8 hồ sơ) là một DẢI rừng,
        // không phải một tam giác: rải cây dọc dải đó.
        if (pts.length < 3 || dienTich(pts) < 9000) {
          loang.push(`<path class="sd-rung-dai" d="${netMem(pts)}"/>`);
          for (const p of layMau(pts, 30))
            for (let k = 0; k < 2; k++) {
              const x = p[0] + (rnd() - 0.5) * 30;
              const y = p[1] + (rnd() - 0.5) * 56;
              vat.push({ y, svg: cay(x, y, 0.82 + rnd() * 0.42) });
            }
        } else {
          loang.push(`<path class="sd-rung-vung" d="${netMem(pts)} Z"/>`);
          vat.push(...dungRung(pts, rnd));
        }
        break;
    }
  });

  vat.sort((a, b) => a.y - b.y);
  const nen = `<g class="sd-dia-hinh" aria-hidden="true">
    ${bien.join("")}
    <g class="sd-dh-loang" filter="url(#sd-f-mem)">${loang.join("")}</g>
    <g class="sd-dh sd-dh-song">${songMep.join("")}${songLong.join("")}${songMat.join("")}</g>
    <g class="sd-dh sd-dh-duong">${duong.join("")}</g>
    <g class="sd-dh sd-dh-thanh">${tuong.join("")}</g>
    <g class="sd-dh sd-dh-cao">${vat.map((v) => v.svg).join("")}</g>
  </g>`;
  return { nen, nhan: `<g class="sd-dh-nhan" aria-hidden="true">${chu.join("")}</g>` };
}

/**
 * Thân mũi tên tiến quân: hẹp ở gốc, nở dần về phía đầu mũi — nét vẽ của sơ đồ
 * tác chiến. Trả đường bao kín dọc cung bậc hai `tu → c → den`.
 */
export function thanMuiTen(tu: Diem, c: Diem, den: Diem): string {
  const dai = Math.hypot(den[0] - tu[0], den[1] - tu[1]) || 1;
  // Dừng trước đầu mũi (ký hiệu đầu mũi dài 20 đơn vị) để thân không thò ra.
  const tCuoi = Math.max(0.3, 1 - 20 / dai);
  const N = 14;
  const trai: string[] = [];
  const phai: string[] = [];
  for (let k = 0; k <= N; k++) {
    const t = (k / N) * tCuoi;
    const u = 1 - t;
    const x = u * u * tu[0] + 2 * u * t * c[0] + t * t * den[0];
    const y = u * u * tu[1] + 2 * u * t * c[1] + t * t * den[1];
    const dx = 2 * u * (c[0] - tu[0]) + 2 * t * (den[0] - c[0]);
    const dy = 2 * u * (c[1] - tu[1]) + 2 * t * (den[1] - c[1]);
    const d = Math.hypot(dx, dy) || 1;
    const nua = 1.4 + 5.2 * Math.pow(k / N, 1.25);
    trai.push(`${r1(x - (dy / d) * nua)},${r1(y + (dx / d) * nua)}`);
    phai.push(`${r1(x + (dy / d) * nua)},${r1(y - (dx / d) * nua)}`);
  }
  return `M${trai.join(" L")} L${phai.reverse().join(" L")} Z`;
}
