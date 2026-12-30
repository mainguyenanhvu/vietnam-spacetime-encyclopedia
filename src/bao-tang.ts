// Màn «Bảo tàng 3D»: đi dạo trong dãy phòng trưng bày các mô hình của trang.
//
// Phòng vẽ bằng canvas 2D (chiếu đa giác, xếp xa trước gần sau), hiện vật là hình
// đã dựng sẵn từ mô hình 3D; lại gần và bấm thì mô hình thật mở ra để xoay. Cách
// này chạy như nhau khi có hoặc không có WebGL.
import "./bao-tang.css";
import { svgNet } from "./bieu-tuong";
import { dangKyManHinh, moManHinh } from "./man-hinh";
import { napBoDung, napDanhMuc3D, type MucMoHinh } from "./mo-hinh-kho";
import { esc } from "./util/html";

interface HienVat {
  m: MucMoHinh;
  x: number;
  z: number;
  anh: HTMLCanvasElement | null;
}
interface Phong {
  id: string;
  ten: string;
  tu: number;
  den: number;
}

const RONG = 5.2;
const CAO = 5;
const MAT = 1.65;
const CACH = 4.4;
const GAN = 0.25;

let goc: HTMLElement | null = null;
let hv: HienVat[] = [];
let phong: Phong[] = [];
let cuoi = 0;
let raf = 0;
let me = { x: 0, z: 1.5, yaw: 0 };
let dich: { x: number; z: number; yaw: number } | null = null;
let vung: { v: HienVat; x: number; y: number; w: number; h: number }[] = [];
const phim = new Set<string>();
let ban = false;

function xepPhong(nhom: { id: string; ten: string }[], muc: MucMoHinh[]): void {
  hv = [];
  phong = [];
  let z = 4;
  for (const n of nhom) {
    const ds = muc.filter((m) => m.nhom === n.id);
    if (!ds.length) continue;
    const tu = z;
    ds.forEach((m, i) => hv.push({ m, x: i % 2 ? 3.4 : -3.4, z: tu + 3.4 + Math.floor(i / 2) * CACH, anh: null }));
    z = tu + 3.4 + Math.ceil(ds.length / 2) * CACH;
    phong.push({ id: n.id, ten: n.ten, tu, den: z });
  }
  cuoi = z;
}

/** Dựng dần hình của các hiện vật gần người xem nhất. */
async function dungHinh(): Promise<void> {
  if (ban) return;
  ban = true;
  try {
    const { veAnhTinh } = await import("./khung-3d");
    while (goc) {
      const v = hv.filter((k) => !k.anh && k.z > me.z - 4 && k.z < me.z + 26).sort((a, b) => Math.abs(a.z - me.z) - Math.abs(b.z - me.z))[0];
      if (!v) break;
      const c = document.createElement("canvas");
      c.width = 360;
      c.height = 360;
      const def = await napBoDung(v.m);
      if (def) veAnhTinh(c, def);
      v.anh = c;
      ve();
      await new Promise((r) => setTimeout(r, 20));
    }
  } finally {
    ban = false;
  }
}

type D3 = [number, number, number];

function ve(): void {
  const c = goc?.querySelector<HTMLCanvasElement>(".bt-c");
  const g = c?.getContext("2d");
  if (!c || !g) return;
  const W = c.width;
  const H = c.height;
  const f = Math.min(W, H * 1.5) * 0.72;
  const [s, k] = [Math.sin(me.yaw), Math.cos(me.yaw)];
  const may = (p: D3): D3 => {
    const dx = p[0] - me.x;
    const dz = p[2] - me.z;
    return [dx * k - dz * s, p[1] - MAT, dx * s + dz * k];
  };
  const chieu = (p: D3): [number, number] => [W / 2 + (p[0] * f) / p[2], H * 0.5 - (p[1] * f) / p[2]];
  /** Đa giác thế giới, cắt ở mặt phẳng sát mắt rồi tô. */
  const da = (ds: D3[], mau: string | CanvasGradient): void => {
    const t = ds.map(may);
    const ra: D3[] = [];
    t.forEach((a, i) => {
      const b = t[(i + 1) % t.length];
      if (a[2] >= GAN) ra.push(a);
      if (a[2] >= GAN !== b[2] >= GAN) {
        const q = (GAN - a[2]) / (b[2] - a[2]);
        ra.push([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, GAN]);
      }
    });
    if (ra.length < 3) return;
    g.fillStyle = mau;
    g.beginPath();
    ra.forEach((p, i) => {
      const [x, y] = chieu(p);
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    });
    g.closePath();
    g.fill();
  };
  const toi = (z: number, r: number, gg: number, b: number): string => {
    const d = Math.min(1, Math.abs(z - me.z) / 46);
    return `rgb(${[r, gg, b].map((v) => Math.round(v + (38 - v) * d * 0.8)).join(",")})`;
  };
  g.fillStyle = "#2a1f16";
  g.fillRect(0, 0, W, H);

  const xa = 44;
  const lat: { z: number; ve: () => void }[] = [];
  const z0 = Math.max(0, Math.floor((me.z - 30) / 2) * 2);
  const z1 = Math.min(cuoi + 2, me.z + xa);
  for (let z = z0; z < z1; z += 2) {
    const giua = z + 1;
    lat.push({ z: Math.abs(giua - me.z) + 0.8, ve: () => {
      const e = z + 2.02;
      da([[-RONG, CAO, z], [RONG, CAO, z], [RONG, CAO, e], [-RONG, CAO, e]], toi(giua, 92, 66, 44));
      for (let x = -RONG; x < RONG - 0.01; x += RONG / 3) da([[x, 0, z], [x + RONG / 3, 0, z], [x + RONG / 3, 0, e], [x, 0, e]], (Math.round((x + RONG) / (RONG / 3)) + z / 2) % 2 ? toi(giua, 150, 92, 62) : toi(giua, 136, 80, 54));
      for (const x of [-RONG, RONG]) {
        da([[x, 0, z], [x, CAO, z], [x, CAO, e], [x, 0, e]], toi(giua, 232, 216, 182));
        da([[x, 0, z], [x, 0.9, z], [x, 0.9, e], [x, 0, e]], toi(giua, 122, 34, 26));
        da([[x, 4.35, z], [x, 4.6, z], [x, 4.6, e], [x, 4.35, e]], toi(giua, 176, 132, 62));
      }
      if (z % 4 === 0) da([[-RONG, 4.55, z], [RONG, 4.55, z], [RONG, CAO, z], [-RONG, CAO, z]], toi(z, 74, 40, 26));
    } });
  }
  for (const p of [...phong, { id: "", ten: "Lối ra", tu: cuoi, den: cuoi }]) {
    if (p.tu < z0 - 2 || p.tu > z1) continue;
    lat.push({ z: Math.abs(p.tu - me.z), ve: () => {
      const m = toi(p.tu, 126, 34, 26);
      const het = !p.id;
      for (const d of [-1, 1]) da([[d * RONG, 0, p.tu], [d * (het ? 0 : 2.1), 0, p.tu], [d * (het ? 0 : 2.1), CAO, p.tu], [d * RONG, CAO, p.tu]], m);
      da([[-2.1, 3.1, p.tu], [2.1, 3.1, p.tu], [2.1, CAO, p.tu], [-2.1, CAO, p.tu]], m);
      const [a, b] = [may([0, 3.95, p.tu]), may([0, 3.35, p.tu])];
      if (a[2] < 1.2) return;
      const [x, y] = chieu(a);
      const co = (f / a[2]) * 0.5;
      if (co < 5) return;
      g.fillStyle = "#f0d391";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = `700 ${co}px "Playfair Display Variable","Times New Roman",serif`;
      g.fillText(p.ten, x, y, (f / a[2]) * 3.9);
      if (!het) {
        const [x2, y2] = chieu(b);
        g.font = `600 ${co * 0.45}px "Be Vietnam Pro",sans-serif`;
        g.fillText(`${hv.filter((h) => h.m.nhom === p.id).length} hiện vật`, x2, y2);
      }
    } });
  }
  vung = [];
  for (const v of hv) {
    const d = may([v.x, 0, v.z]);
    if (d[2] < 0.5 || d[2] > xa) continue;
    lat.push({ z: Math.hypot(v.x - me.x, v.z - me.z) - 0.6, ve: () => {
      const r = 0.62;
      const m = toi(v.z, 198, 176, 134);
      for (const dz of [r, -r]) da([[v.x - r, 0, v.z + dz], [v.x + r, 0, v.z + dz], [v.x + r, 0.85, v.z + dz], [v.x - r, 0.85, v.z + dz]], dz < 0 ? m : toi(v.z, 150, 128, 92));
      const canh = v.x > me.x ? -r : r;
      da([[v.x + canh, 0, v.z - r], [v.x + canh, 0, v.z + r], [v.x + canh, 0.85, v.z + r], [v.x + canh, 0.85, v.z - r]], toi(v.z, 170, 148, 108));
      da([[v.x - r, 0.85, v.z - r], [v.x + r, 0.85, v.z - r], [v.x + r, 0.85, v.z + r], [v.x - r, 0.85, v.z + r]], toi(v.z, 226, 208, 168));
      const [x, y] = chieu(may([v.x, 0.85, v.z]));
      const co = (f / d[2]) * 1.75;
      const sang = g.createRadialGradient(x, y - co * 0.5, co * 0.05, x, y - co * 0.5, co * 0.75);
      sang.addColorStop(0, "rgba(255,240,205,.55)");
      sang.addColorStop(1, "rgba(255,240,205,0)");
      g.fillStyle = sang;
      g.fillRect(x - co, y - co * 1.3, co * 2, co * 1.4);
      if (v.anh) g.drawImage(v.anh, x - co / 2, y - co * 0.96, co, co);
      const chu = (f / d[2]) * 0.15;
      if (chu > 7) {
        const [tx, ty] = chieu(may([v.x, 0.45, v.z - r]));
        g.fillStyle = "#3c2412";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = `700 ${chu}px "Be Vietnam Pro",sans-serif`;
        g.fillText(v.m.ten.split(/ — |\(/)[0], tx, ty, (f / d[2]) * 1.15);
      }
      vung.push({ v, x: x - co / 2, y: y - co, w: co, h: co * 1.5 });
    } });
  }
  lat.sort((a, b) => b.z - a.z).forEach((l) => l.ve());
  const o = goc?.querySelector("#bt-o");
  const p = phong.find((q) => me.z >= q.tu - 1 && me.z < q.den) ?? phong[0];
  if (o && p && o.textContent !== p.ten) {
    o.textContent = p.ten;
    for (const b of goc?.querySelectorAll<HTMLElement>("[data-phong]") ?? []) b.setAttribute("aria-pressed", String(b.dataset.phong === p.id));
  }
}

let truoc = 0;
function nhip(n: number): void {
  raf = 0;
  if (!goc) return;
  const dt = Math.min(0.08, Math.max(0, (n - truoc) / 1000));
  truoc = n;
  if (phim.size) dich = null;
  const co = (a: string): boolean => phim.has(a);
  const tien = (co("len") ? 1 : 0) - (co("xuong") ? 1 : 0);
  me.yaw += ((co("phai") ? 1 : 0) - (co("trai") ? 1 : 0)) * dt * 1.7;
  if (tien) {
    me.x += Math.sin(me.yaw) * tien * dt * 4.2;
    me.z += Math.cos(me.yaw) * tien * dt * 4.2;
  }
  if (dich) {
    const q = Math.min(1, dt * 3.4);
    me.x += (dich.x - me.x) * q;
    me.z += (dich.z - me.z) * q;
    me.yaw += (dich.yaw - me.yaw) * q;
    if (Math.hypot(dich.x - me.x, dich.z - me.z) < 0.03 && Math.abs(dich.yaw - me.yaw) < 0.01) dich = null;
  }
  // Vách cửa phòng chừa lối đi giữa; bệ hiện vật không bước xuyên qua được.
  const quaCua = [...phong.map((p) => p.tu)].some((z) => Math.abs(me.z - z) < 0.5);
  const bien = quaCua ? 1.6 : 2.4;
  me.x = Math.max(-bien, Math.min(bien, me.x));
  me.z = Math.max(0.6, Math.min(cuoi - 1, me.z));
  ve();
  void dungHinh();
  if (phim.size || dich) hen();
}
const hen = (): void => {
  if (raf) return;
  truoc = performance.now();
  raf = requestAnimationFrame(nhip);
};

function toi(v: HienVat): void {
  dich = { x: v.x > 0 ? 0.6 : -0.6, z: v.z - 2.1, yaw: Math.atan2(v.x - (v.x > 0 ? 0.6 : -0.6), 2.1) };
  hen();
  const o = goc?.querySelector<HTMLElement>("#bt-the");
  if (!o) return;
  o.hidden = false;
  o.innerHTML = `<h3>${esc(v.m.ten)}</h3>${v.m.nam ? `<p class="bt-nam">${esc(v.m.nam)}</p>` : ""}<p>${esc(v.m.moTa.length > 260 ? `${v.m.moTa.slice(0, 260).replace(/\s+\S*$/, "")}…` : v.m.moTa)}</p>
    <div><button type="button" class="nv-nut nv-nut-chinh" data-xem="${esc(v.m.id)}">Xoay mô hình, xem nguồn</button><button type="button" class="nv-nut" data-ke="${hv.indexOf(v) + 1}" ${hv.indexOf(v) + 1 < hv.length ? "" : "disabled"}>Hiện vật kế tiếp</button></div>`;
}

const PHIM: Record<string, string> = { ArrowUp: "len", w: "len", ArrowDown: "xuong", s: "xuong", ArrowLeft: "trai", a: "trai", ArrowRight: "phai", d: "phai" };

function noi(g: HTMLElement): void {
  g.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLElement>("button");
    if (!b) return;
    const { phong: p, xem, ke, man } = b.dataset;
    if (man) return moManHinh(man);
    if (xem) return moManHinh("mo-hinh", xem);
    if (ke) return toi(hv[Number(ke)]);
    const q = phong.find((x) => x.id === p);
    if (q) {
      dich = { x: 0, z: q.tu + 0.8, yaw: 0 };
      hen();
    }
  });
  const nha = (): void => phim.clear();
  g.addEventListener("keydown", (e) => {
    const h = PHIM[e.key];
    if (!h || (e.target as Element).closest("input")) return;
    e.preventDefault();
    phim.add(h);
    hen();
  });
  g.addEventListener("keyup", (e) => void phim.delete(PHIM[e.key]));
  g.addEventListener("focusout", nha);
  g.addEventListener("pointerdown", (e) => {
    const h = (e.target as Element).closest<HTMLElement>("[data-di]")?.dataset.di;
    if (h) {
      phim.add(h);
      hen();
      window.addEventListener("pointerup", nha, { once: true });
      return;
    }
    const c = (e.target as Element).closest<HTMLCanvasElement>(".bt-c");
    if (!c) return;
    const [x0, yaw0] = [e.clientX, me.yaw];
    let da = false;
    c.setPointerCapture(e.pointerId);
    const di = (k: PointerEvent): void => {
      if (Math.abs(k.clientX - x0) > 5) da = true;
      if (!da) return;
      dich = null;
      me.yaw = yaw0 - ((k.clientX - x0) / c.clientWidth) * 1.9;
      ve();
    };
    c.addEventListener("pointermove", di);
    c.addEventListener("pointerup", (k) => {
      c.removeEventListener("pointermove", di);
      if (da) return;
      const r = c.getBoundingClientRect();
      const [x, y] = [((k.clientX - r.left) / r.width) * c.width, ((k.clientY - r.top) / r.height) * c.height];
      const t = [...vung].reverse().find((q) => x > q.x && x < q.x + q.w && y > q.y && y < q.y + q.h);
      if (t) toi(t.v);
      else {
        dich = { x: 0, z: Math.min(cuoi - 1, me.z + 3 * Math.cos(me.yaw)), yaw: 0 };
        hen();
      }
    }, { once: true });
  });
}

export function initBaoTang(): void {
  let ro: ResizeObserver | null = null;
  dangKyManHinh({
    id: "bao-tang",
    nhan: "Bảo tàng 3D",
    async dung(g) {
      const moi = goc !== g;
      goc = g;
      if (moi) noi(g);
      g.innerHTML = `<p class="mh-tai">Đang mở bảo tàng…</p>`;
      const d = await napDanhMuc3D();
      await document.fonts.load("700 20px 'Playfair Display Variable'", "Tiếng Việt ố ễ").catch(() => []);
      if (!g.isConnected) return;
      if (!d) {
        g.innerHTML = `<p class="mh-tai" role="alert">Chưa tải được danh mục hiện vật. Kiểm tra kết nối rồi mở lại.</p>`;
        return;
      }
      xepPhong(d.nhom, d.muc);
      me = { x: 0, z: phong[0]?.tu + 0.6 || 1, yaw: 0 };
      g.innerHTML = `<div class="bt"><canvas class="bt-c" tabindex="0" role="application" aria-label="Phòng trưng bày. Phím mũi tên lên, xuống để đi; trái, phải để quay. Bấm hiện vật để lại gần."></canvas>
        <header class="bt-dau"><h2>Bảo tàng 3D</h2><p id="bt-o" role="status"></p></header>
        <nav class="bt-phong" aria-label="Phòng trưng bày">${phong.map((p) => `<button type="button" class="nv-ky" data-phong="${p.id}" aria-pressed="false">${esc(p.ten)}</button>`).join("")}<button type="button" class="nv-ky" data-man="mo-hinh">${svgNet("khoi", 16)} Xem dạng danh sách</button></nav>
        <div class="bt-di" aria-label="Di chuyển">${[["trai", "↺", "Quay trái"], ["len", "▲", "Đi tới"], ["xuong", "▼", "Lùi lại"], ["phai", "↻", "Quay phải"]].map(([h, k, n]) => `<button type="button" data-di="${h}" aria-label="${n}">${k}</button>`).join("")}</div>
        <aside id="bt-the" aria-live="polite" hidden></aside></div>`;
      const c = g.querySelector<HTMLCanvasElement>(".bt-c");
      if (!c) return;
      ro?.disconnect();
      ro = new ResizeObserver(() => {
        const t = Math.min(devicePixelRatio || 1, 1.5);
        c.width = Math.max(320, Math.round(c.clientWidth * t));
        c.height = Math.max(240, Math.round(c.clientHeight * t));
        ve();
      });
      ro.observe(c);
      c.focus({ preventScroll: true });
      hen();
    },
    dong() {
      ro?.disconnect();
      cancelAnimationFrame(raf);
      raf = 0;
      phim.clear();
      dich = null;
      goc = null;
    },
  });
}
