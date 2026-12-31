// Bản đồ thay thế khi trình duyệt không tạo được ngữ cảnh WebGL.
//
// MapLibre chỉ vẽ bằng WebGL. Chrome tắt tăng tốc đồ hoạ thì hàm dựng Map ném
// lỗi ở cấp module và, tới 2026-12-24, dừng cả main.ts: nhãn thời kỳ đứng ở
// «Đang tải dữ liệu…». Module này cấp một vật thế chỗ `map` và một bản đồ SVG.
// 🔴 Bất biến #1: nhãn Hoàng Sa và Trường Sa nằm ở nhóm vẽ sau cùng, mọi thời kỳ.

import type { Map as MlMap } from "maplibre-gl";
import "./ban-do-thay-the.css";

const NS = "http://www.w3.org/2000/svg";
const KINH_TAY = 101;
const VI_BAC = 23.5;
const DO_RONG = 17;
const DON_VI = 100;
const CO_VI = Math.cos((16 * Math.PI) / 180);
const RONG = DO_RONG * CO_VI * DON_VI;
const CAO = DO_RONG * DON_VI;
// Khung toàn cảnh ứng với zoom 5 của MapLibre; mã gọi `flyTo` truyền zoom theo thang đó.
const PHONG_TOAN_CANH = 5;
const PHONG_TOI_DA = 9;

const X = (lon: number): number => (lon - KINH_TAY) * CO_VI * DON_VI;
const Y = (lat: number): number => (VI_BAC - lat) * DON_VI;
const LON = (x: number): number => x / (CO_VI * DON_VI) + KINH_TAY;
const LAT = (y: number): number => VI_BAC - y / DON_VI;
const lam = (n: number): string => n.toFixed(1);

/** Nền độ cao và độ sâu; phạm vi khớp ANH trong scripts/build_nen_dia_hinh.mjs. */
const NEN = {
  "khu-vuc": { tay: 80, dong: 148, nam: -4, bac: 34 },
  "viet-nam": { tay: 101.5, dong: 110, nam: 8, bac: 23.7 },
};
/** Từ mức phóng này thì tải nền nét hơn và hiện tên tỉnh. */
const PHONG_NET = 5.9;

interface KhungNhin {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DiemThayThe {
  lon: number;
  lat: number;
}

export interface DiemTrung {
  lopId: string;
  muc: DiemThayThe;
}

export interface ThoiKyThayThe {
  tep: string;
  khoaTen: string;
  /** null: hình ranh giới chỉ để định vị, không bấm được. */
  bam: ((f: GeoJSON.Feature, lngLat: [number, number]) => void) | null;
  chuThich: string;
  /** Tên nước của thời kỳ chưa có ranh giới số hoá. */
  tenNuoc: { ten: string; lon: number; lat: number } | null;
  them: { tep: string; ids: string[] } | null;
  /** Đơn vị hành chính xưa tô lên đất các tỉnh ngày nay; khi có thì `bam` nhận vùng này. */
  vung: { ds: GeoJSON.Feature[]; vien: number[][][]; nhan: Array<{ ten: string; lon: number; lat: number }> } | null;
}

interface LopDiem {
  muc: DiemThayThe[];
  hien: boolean;
  nhom: SVGGElement;
}

interface TrangThai {
  hop: HTMLElement;
  svg: SVGSVGElement;
  gNen: SVGGElement;
  gKy: SVGGElement;
  gTen: SVGGElement;
  gPhu: SVGGElement;
  gDiem: SVGGElement;
  gNhan: SVGGElement;
  ghim: SVGPathElement;
  chuThich: HTMLElement;
  bamDiem: (ds: DiemTrung[], lngLat: [number, number]) => void;
}

let tt: TrangThai | null = null;
let khung: KhungNhin = { x: 0, y: 0, w: RONG, h: CAO };
let luotVe = 0;
let tinhDangVe: GeoJSON.Feature[] = [];
let bamTinh: ThoiKyThayThe["bam"] = null;
let mauTheoTen = new Map<string, string>();
const lopDiem = new Map<string, LopDiem>();
const khoGeo = new Map<string, Promise<GeoJSON.FeatureCollection | null>>();

let popup: { el: HTMLElement; lon: number; lat: number; khiDong: Array<() => void> } | null = null;

export const banDoThayTheDangDung = (): boolean => tt !== null;
export const goThayThe = (): HTMLElement | null => tt?.hop ?? null;
/** Màu của từng đơn vị ở hình đang vẽ, theo tên hoặc mã đơn vị. */
export const mauDangVe = (): Map<string, string> => mauTheoTen;
export function chieuThayThe(lon: number, lat: number): [number, number] {
  const dv = donViMoiPx();
  return [(X(lon) - khung.x) / dv, (Y(lat) - khung.y) / dv];
}

const el = <K extends keyof SVGElementTagNameMap>(ten: K, lop = ""): SVGElementTagNameMap[K] => {
  const e = document.createElementNS(NS, ten);
  if (lop) e.setAttribute("class", lop);
  return e;
};

function anhNen(ten: keyof typeof NEN): SVGImageElement {
  const v = NEN[ten];
  const a = el("image");
  a.setAttribute("href", `${import.meta.env.BASE_URL}images/nen-dia-hinh/${ten}.webp`);
  a.setAttribute("x", lam(X(v.tay)));
  a.setAttribute("y", lam(Y(v.bac)));
  a.setAttribute("width", lam(X(v.dong) - X(v.tay)));
  a.setAttribute("height", lam(Y(v.nam) - Y(v.bac)));
  a.setAttribute("preserveAspectRatio", "none");
  return a;
}

const donViMoiPx = (): number => (tt ? khung.w / Math.max(tt.svg.clientWidth, 1) : 1);

/**
 * Khung chứa trọn lãnh thổ trong phần bản đồ KHÔNG bị che: dải chip nằm đè lên
 * mép trên của #map, bảng lớp chiếm cột trái. Đo 2026-12-24 ở 1536×730: không
 * chừa lề thì Hà Giang – Cao Bằng nằm khuất sau dải chip.
 */
function phanBiChe(boChon: string, canh: "bottom" | "right"): number {
  const khuat = tt?.svg.getBoundingClientRect();
  const r = document.querySelector(boChon)?.getBoundingClientRect();
  if (!r || !khuat || r.width === 0) return 0;
  return Math.max(canh === "bottom" ? r.bottom - khuat.top : r.right - khuat.left, 0);
}

function khungToanCanh(): KhungNhin {
  const rong = Math.max(tt?.svg.clientWidth ?? 1, 1);
  const cao = Math.max(tt?.svg.clientHeight ?? 1, 1);
  const leTren = Math.min(phanBiChe("#chip-bar", "bottom"), cao / 3) + 14;
  const leTrai = rong >= 900 ? Math.min(phanBiChe("#layer-control", "right"), rong / 3) + 14 : 14;
  // Màn hình hẹp: cụm nút thu phóng ở góc phải-dưới che chữ cuối của nhãn «Quần
  // đảo Trường Sa (Việt Nam)», đo 2026-12-25 ở bề ngang 390px. Chừa lề phải bằng
  // bề rộng cụm nút để nhãn chủ quyền nằm trọn ngoài nó.
  const cumNut = tt?.hop.querySelector<HTMLElement>(".bdtt-nut");
  // Màn hình rộng: bảng thời kỳ mở sẵn bên phải, chừa lề để Trường Sa không khuất sau nó.
  const bangPhai = rong >= 900 ? document.querySelector<HTMLElement>("#tk-bang:not([hidden])")?.offsetWidth ?? 0 : 0;
  const lePhai = rong < 900 && cumNut ? cumNut.offsetWidth + 24 : bangPhai ? bangPhai + 28 : 14;
  const dvPx = Math.max(RONG / Math.max(rong - leTrai - lePhai, 50), CAO / Math.max(cao - leTren - 14, 50));
  const w = rong * dvPx;
  const h = cao * dvPx;
  const x = -leTrai * dvPx - ((rong - leTrai - lePhai) * dvPx - RONG) / 2;
  const y = -leTren * dvPx - ((cao - leTren - 14) * dvPx - CAO) / 2;
  return { x, y, w, h };
}

function datKhung(k: KhungNhin): void {
  if (!tt) return;
  const toan = khungToanCanh();
  const w = Math.min(Math.max(k.w, toan.w / 2 ** (PHONG_TOI_DA - PHONG_TOAN_CANH)), toan.w);
  const h = (w * toan.h) / toan.w;
  // Tâm khung không ra khỏi phạm vi dữ liệu, nếu không kéo một lần là mất bản đồ.
  // Ở mức toàn cảnh thì giữ nguyên khung đã chừa lề.
  const laToan = w >= toan.w;
  const cx = laToan ? toan.x + toan.w / 2 : Math.min(Math.max(k.x + k.w / 2, 0), RONG);
  const cy = laToan ? toan.y + toan.h / 2 : Math.min(Math.max(k.y + k.h / 2, 0), CAO);
  khung = { x: cx - w / 2, y: cy - h / 2, w, h };
  tt.svg.setAttribute("viewBox", `${lam(khung.x)} ${lam(khung.y)} ${lam(khung.w)} ${lam(khung.h)}`);
  tt.hop.style.setProperty("--bdtt-le-tren", `${phanBiChe("#chip-bar", "bottom") + 12}px`);
  const dv = donViMoiPx();
  const net = mucPhongHienTai() >= PHONG_NET;
  tt.hop.classList.toggle("bdtt-gan", net);
  if (net && tt.gNen.childElementCount < 2) tt.gNen.appendChild(anhNen("viet-nam"));
  for (const t of tt.svg.querySelectorAll<SVGTextElement>(".bdtt-nhan text, .bdtt-ten text, .bdtt-phu text")) {
    t.setAttribute("font-size", lam(Number(t.dataset.co ?? 12.5) * dv));
    t.setAttribute("stroke-width", lam(3.2 * dv));
  }
  anNhanDe(dv);
  datViTriPopup();
}

/** Hạng mục của một cụm thường ở sát nhau: nhãn nào đè lên nhãn đã đặt thì ẩn tới khi phóng gần. */
function anNhanDe(dv: number): void {
  const daDat: Array<{ x: number; y: number; w: number; h: number }> = [];
  if (!tt) return;
  // Nhãn hai quần đảo đứng đầu danh sách nên không bao giờ bị ẩn.
  const chuQuyen = tt.gNhan.querySelectorAll<SVGTextElement>(".bdtt-chu-quyen");
  const khac = tt.svg.querySelectorAll<SVGTextElement>(".bdtt-phu text, .bdtt-co-vung .bdtt-ten text, .bdtt-nhan .bdtt-ten-nuoc");
  for (const t of [...chuQuyen, ...khac]) {
    const co = Number(t.dataset.co ?? 12.5);
    const o = { x: Number(t.getAttribute("x")) / dv, y: Number(t.getAttribute("y")) / dv, w: Math.max(...[...t.children].map((s) => s.textContent?.length ?? 0)) * co * 0.55, h: co * 1.2 * t.childElementCount };
    const de = daDat.some((d) => Math.abs(d.x - o.x) < (d.w + o.w) / 2 && Math.abs(d.y - o.y) < (d.h + o.h) / 2);
    t.style.display = de ? "none" : "";
    if (!de) daDat.push(o);
  }
}

/** Lề của toàn cảnh đo theo dải chip và bảng lớp, hai thứ dựng sau bản đồ. */
export function canLaiToanCanh(): void {
  datKhung(khungToanCanh());
}

function phong(heSo: number, tamX = khung.x + khung.w / 2, tamY = khung.y + khung.h / 2): void {
  const w = khung.w * heSo;
  const h = khung.h * heSo;
  datKhung({
    x: tamX - ((tamX - khung.x) / khung.w) * w,
    y: tamY - ((tamY - khung.y) / khung.h) * h,
    w,
    h,
  });
}

const mucPhongHienTai = (): number => PHONG_TOAN_CANH + Math.log2(khungToanCanh().w / khung.w);

function bayToi(lon: number, lat: number, mucPhong?: number): void {
  const toan = khungToanCanh();
  const muc = Math.min(Math.max(mucPhong ?? mucPhongHienTai(), PHONG_TOAN_CANH), PHONG_TOI_DA - 1);
  const w = toan.w / 2 ** (muc - PHONG_TOAN_CANH);
  const h = (w * toan.h) / toan.w;
  datKhung({ x: X(lon) - w / 2, y: Y(lat) - h / 2, w, h });
}

function vuaKhung(tay: number, nam: number, dong: number, bac: number): void {
  const toan = khungToanCanh();
  const w = Math.max((X(dong) - X(tay)) * 1.5, ((Y(nam) - Y(bac)) * 1.5 * toan.w) / toan.h);
  const h = (w * toan.h) / toan.w;
  datKhung({ x: (X(tay) + X(dong)) / 2 - w / 2, y: (Y(nam) + Y(bac)) / 2 - h / 2, w, h });
}

interface CoTam {
  center?: unknown;
  zoom?: unknown;
}

function tamCua(o: unknown): [number, number] | null {
  const c = (o as CoTam | undefined)?.center;
  if (Array.isArray(c) && typeof c[0] === "number" && typeof c[1] === "number") return [c[0], c[1]];
  const r = c as { lng?: unknown; lat?: unknown } | undefined;
  return r && typeof r.lng === "number" && typeof r.lat === "number" ? [r.lng, r.lat] : null;
}

function denTam(o: unknown): void {
  const tam = tamCua(o);
  const z = (o as CoTam | undefined)?.zoom;
  if (tam) bayToi(tam[0], tam[1], typeof z === "number" ? z : undefined);
}

/**
 * Vật nhận mọi lời gọi của `maplibregl.Map` mà không vẽ gì. Handler `load` vẫn
 * được gọi: phần dựng giao diện của main.ts nằm trong handler đó.
 */
export function taoBanDoGia(): MlMap {
  const canvas = document.createElement("canvas");
  const nghe = (kieu: unknown, a: unknown, b: unknown): unknown => {
    const ham = typeof a === "function" ? a : b;
    if (kieu === "load" && typeof ham === "function") setTimeout(ham as () => void, 0);
    return gia;
  };
  const rieng: Record<string, (...a: unknown[]) => unknown> = {
    on: nghe,
    once: nghe,
    getLayer: () => undefined,
    getSource: () => undefined,
    getLayoutProperty: () => undefined,
    getPaintProperty: () => undefined,
    getStyle: () => ({ version: 8, sources: {}, layers: [] }),
    getZoom: mucPhongHienTai,
    getCenter: () => ({ lng: LON(khung.x + khung.w / 2), lat: LAT(khung.y + khung.h / 2) }),
    getCanvas: () => canvas,
    getContainer: () => tt?.hop ?? document.body,
    queryRenderedFeatures: () => [],
    querySourceFeatures: () => [],
    hasImage: () => true,
    loaded: () => true,
    isStyleLoaded: () => true,
    areTilesLoaded: () => true,
    flyTo: (o) => (denTam(o), gia),
    easeTo: (o) => (denTam(o), gia),
    jumpTo: (o) => (denTam(o), gia),
    fitBounds: (b) => {
      if (Array.isArray(b)) {
        const [[tay, nam], [dong, bac]] = b as [[number, number], [number, number]];
        vuaKhung(tay, nam, dong, bac);
        return gia;
      }
      const r = b as { getWest?: () => number; getSouth?: () => number; getEast?: () => number; getNorth?: () => number };
      if (r.getWest && r.getSouth && r.getEast && r.getNorth)
        vuaKhung(r.getWest(), r.getSouth(), r.getEast(), r.getNorth());
      return gia;
    },
  };
  const gia = new Proxy(
    {},
    {
      // `then` phải vắng mặt: có nó thì `await map` coi vật này là thenable và treo.
      get: (_, ten) => (typeof ten !== "string" || ten === "then" ? undefined : (rieng[ten] ?? (() => gia))),
    },
  ) as MlMap;
  return gia;
}

const NHAN_CHU_QUYEN: Array<{ dong: [string, string]; lon: number; lat: number }> = [
  { dong: ["Quần đảo Hoàng Sa", "(Việt Nam)"], lon: 112.0, lat: 16.4 },
  { dong: ["Quần đảo Trường Sa", "(Việt Nam)"], lon: 113.8, lat: 9.6 },
];

function nhanChu(dong: string[], lon: number, lat: number, lop: string, co = 12.5): SVGTextElement {
  const t = el("text", lop);
  t.dataset.co = String(co);
  t.setAttribute("x", lam(X(lon)));
  t.setAttribute("y", lam(Y(lat)));
  dong.forEach((d, i) => {
    const s = el("tspan");
    s.setAttribute("x", lam(X(lon)));
    if (i) s.setAttribute("dy", "1.2em");
    s.textContent = d;
    t.appendChild(s);
  });
  return t;
}

/** Gỡ nhãn riêng của thời kỳ trước, đặt lại hai nhãn bắt buộc. */
function datNhanChuQuyen(): void {
  if (!tt) return;
  tt.gNhan.replaceChildren();
  for (const n of NHAN_CHU_QUYEN) tt.gNhan.appendChild(nhanChu(n.dong, n.lon, n.lat, "bdtt-chu-quyen"));
}

export function khoiDongBanDoThayThe(
  hop: HTMLElement,
  bamDiem: (ds: DiemTrung[], lngLat: [number, number]) => void,
): void {
  if (tt) return;
  hop.innerHTML = `<div class="bdtt">
    <div class="bdtt-bao" role="status">
      <details>
        <summary><strong>Bản đồ giản lược</strong>: WebGL đang tắt</summary>
        <p>Nền đường phố, chế độ 3D và ảnh bản đồ cổ phủ lên bản đồ không hiển thị; nền độ cao, độ sâu
          (Terrain Tiles: SRTM, GMTED, ETOPO1) thay cho nền đường phố. Ranh giới các thời kỳ,
          lớp phủ điểm, thư viện và các mục khác dùng bình thường.</p>
        <p>Cách bật lại WebGL:</p>
        <ol>
          <li>Chrome, Edge: mở Cài đặt → Hệ thống → bật «Sử dụng chế độ tăng tốc đồ hoạ khi có thể».</li>
          <li>Khởi động lại trình duyệt rồi tải lại trang này.</li>
          <li>Mục đó đã bật mà bản đồ vẫn giản lược: mở địa chỉ <code>chrome://gpu</code> để đọc lý do WebGL bị tắt.</li>
        </ol>
      </details>
      <button type="button" class="bdtt-an" aria-label="Ẩn thông báo">×</button>
    </div>
    <p class="bdtt-chu-thich" hidden></p>
    <div class="bdtt-nut" role="group" aria-label="Thu phóng bản đồ">
      <button type="button" data-phong="0.625" aria-label="Phóng to" title="Phóng to">+</button>
      <button type="button" data-phong="1.6" aria-label="Thu nhỏ" title="Thu nhỏ">−</button>
      <button type="button" data-phong="0" aria-label="Xem cả nước" title="Xem cả nước">⌂</button>
    </div>
  </div>`;
  const goc = hop.querySelector<HTMLElement>(".bdtt");
  const chuThich = goc?.querySelector<HTMLElement>(".bdtt-chu-thich");
  if (!goc || !chuThich) return;
  const svg = el("svg", "bdtt-svg");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Bản đồ giản lược lãnh thổ Việt Nam, có quần đảo Hoàng Sa và quần đảo Trường Sa");
  svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
  const gNen = el("g", "bdtt-nen");
  gNen.appendChild(anhNen("khu-vuc"));
  const gKy = el("g", "bdtt-ky");
  const gTen = el("g", "bdtt-ten");
  const gPhu = el("g", "bdtt-phu");
  const gDiem = el("g", "bdtt-diem");
  const ghim = el("path", "bdtt-ghim");
  const gNhan = el("g", "bdtt-nhan");
  svg.append(gNen, gKy, gTen, gPhu, gDiem, ghim, gNhan);
  goc.prepend(svg);
  tt = { hop: goc, svg, gNen, gKy, gTen, gPhu, gDiem, gNhan, ghim, chuThich, bamDiem };
  datNhanChuQuyen();
  datKhung(khungToanCanh());
  noiThaoTac(goc, svg);
}

function noiThaoTac(goc: HTMLElement, svg: SVGSVGElement): void {
  const toDonVi = (e: { clientX: number; clientY: number }): [number, number] => {
    const r = svg.getBoundingClientRect();
    return [
      khung.x + ((e.clientX - r.left) / Math.max(r.width, 1)) * khung.w,
      khung.y + ((e.clientY - r.top) / Math.max(r.height, 1)) * khung.h,
    ];
  };

  let keo: { x: number; y: number; kx: number; ky: number; daDoi: boolean } | null = null;
  let vuaKeo = false;
  svg.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    keo = { x: e.clientX, y: e.clientY, kx: khung.x, ky: khung.y, daDoi: false };
  });
  svg.addEventListener("pointermove", (e) => {
    if (!keo) return;
    const dx = e.clientX - keo.x;
    const dy = e.clientY - keo.y;
    if (!keo.daDoi && Math.hypot(dx, dy) < 5) return;
    if (!keo.daDoi) svg.setPointerCapture(e.pointerId);
    keo.daDoi = true;
    const dv = donViMoiPx();
    datKhung({ ...khung, x: keo.kx - dx * dv, y: keo.ky - dy * dv });
  });
  const tha = (): void => {
    vuaKeo = keo?.daDoi ?? false;
    keo = null;
    // Cú `click` theo sau một lượt kéo không được tính là bấm vào tỉnh.
    if (vuaKeo) setTimeout(() => (vuaKeo = false), 0);
  };
  svg.addEventListener("pointerup", tha);
  svg.addEventListener("pointercancel", tha);

  svg.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const [ux, uy] = toDonVi(e);
      phong(e.deltaY > 0 ? 1.25 : 0.8, ux, uy);
    },
    { passive: false },
  );

  svg.addEventListener("click", (e) => {
    if (vuaKeo || !tt) return;
    const [ux, uy] = toDonVi(e);
    const banKinh = 9 * donViMoiPx();
    const trung: DiemTrung[] = [];
    for (const [lopId, lop] of [...lopDiem].reverse()) {
      if (!lop.hien) continue;
      for (const muc of lop.muc)
        if (Math.hypot(X(muc.lon) - ux, Y(muc.lat) - uy) <= banKinh) trung.push({ lopId, muc });
    }
    if (trung.length) {
      tt.bamDiem(trung, [trung[0].muc.lon, trung[0].muc.lat]);
      return;
    }
    const i = (e.target as Element).closest<SVGElement>("[data-tinh]")?.dataset.tinh;
    const f = i === undefined ? undefined : tinhDangVe[Number(i)];
    if (f && bamTinh) bamTinh(f, [LON(ux), LAT(uy)]);
    else dongPopupThayThe();
  });

  goc.addEventListener("click", (e) => {
    const t = e.target as HTMLElement;
    if (t.closest(".bdtt-an")) goc.querySelector(".bdtt-bao")?.remove();
    const nut = t.closest<HTMLElement>("[data-phong]");
    if (!nut) return;
    const heSo = Number(nut.dataset.phong);
    if (heSo) phong(heSo);
    else datKhung(khungToanCanh());
  });

  // Lần đo đầu là 0×0 nếu khung chưa vào bố cục, nên toàn cảnh tính lại ở đây.
  let rongCu = svg.clientWidth;
  new ResizeObserver(() => {
    const laToanCanh = rongCu === 0 || khung.w >= khungToanCanh().w * 0.98;
    rongCu = svg.clientWidth;
    datKhung(laToanCanh ? khungToanCanh() : khung);
  }).observe(svg);
}

function taiGeo(tep: string): Promise<GeoJSON.FeatureCollection | null> {
  let p = khoGeo.get(tep);
  if (!p) {
    p = fetch(tep)
      .then((r) => (r.ok ? (r.json() as Promise<GeoJSON.FeatureCollection>) : null))
      .catch(() => null);
    khoGeo.set(tep, p);
  }
  return p;
}

function cacVong(g: GeoJSON.Geometry): GeoJSON.Position[][] {
  if (g.type === "Polygon") return g.coordinates;
  if (g.type === "MultiPolygon") return g.coordinates.flat();
  return [];
}

/**
 * Vòng nhỏ hơn `nguongCham` đơn vị thành một chấm cỡ cố định trên màn hình.
 * Bãi đá của Trường Sa nhỏ hơn một điểm ảnh ở tầm cả nước; vẽ theo đường nét
 * thì quần đảo không còn nhìn thấy.
 */
function duongNet(g: GeoJSON.Geometry, nguongCham: number): { net: string; cham: string } {
  let net = "";
  let cham = "";
  for (const v of cacVong(g)) {
    let x0 = Infinity;
    let x1 = -Infinity;
    let y0 = Infinity;
    let y1 = -Infinity;
    for (const [lon, lat] of v) {
      const x = X(lon);
      const y = Y(lat);
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    if (Math.max(x1 - x0, y1 - y0) < nguongCham) cham += `M${lam((x0 + x1) / 2)} ${lam((y0 + y1) / 2)}h0`;
    else net += `M${v.map(([lon, lat]) => `${lam(X(lon))} ${lam(Y(lat))}`).join("L")}Z`;
  }
  return { net, cham };
}

const MAU_KY: Record<string, string> = { "Bắc Kỳ": "#2563eb", "Trung Kỳ": "#ca8a04", "Nam Kỳ": "#059669" };

const MAU_TINH = ["#e2a03f", "#7fae63", "#d97f56", "#56a39b", "#c9b04a", "#c7818f"];

/** Tỉnh giáp nhau (chung đỉnh ranh giới) không trùng màu. */
function chiaMau(ds: GeoJSON.Feature[]): string[] {
  const chu = new Map<string, Set<number>>();
  ds.forEach((f, i) => {
    for (const v of cacVong(f.geometry))
      for (const [lon, lat] of v) {
        const k = `${lon.toFixed(2)},${lat.toFixed(2)}`;
        const s = chu.get(k);
        if (s) s.add(i);
        else chu.set(k, new Set([i]));
      }
  });
  const ke = ds.map(() => new Set<number>());
  for (const s of chu.values()) if (s.size > 1) for (const a of s) for (const b of s) if (a !== b) ke[a].add(b);
  const ra: number[] = [];
  ds.forEach((_, i) => {
    const da = new Set([...ke[i]].map((k) => ra[k]));
    const chon = MAU_TINH.map((_m, m) => (m + i) % MAU_TINH.length).find((m) => !da.has(m));
    ra[i] = chon ?? i % MAU_TINH.length;
  });
  return ra.map((m) => MAU_TINH[m]);
}

/** Các mảnh tỉnh của cùng một đơn vị xưa chung một màu, đơn vị kề nhau khác màu. */
function chiaMauVung(ds: GeoJSON.Feature[]): string[] {
  const ma = ds.map((f) => String(f.properties?.don_vi_id));
  const gop = [...new Set(ma)];
  const mau = chiaMau(
    gop.map((m) => ({
      type: "Feature" as const,
      properties: {},
      geometry: { type: "MultiPolygon" as const, coordinates: ds.flatMap((f, i) => (ma[i] === m ? [cacVong(f.geometry)] : [])) },
    })),
  );
  return ma.map((m) => mau[gop.indexOf(m)]);
}

/** Tên tỉnh đặt ở giữa vòng ranh giới lớn nhất. */
function tenTinh(f: GeoJSON.Feature, tk: ThoiKyThayThe): SVGTextElement | null {
  const p = (f.properties ?? {}) as Record<string, unknown>;
  const ten = p[tk.khoaTen];
  if (typeof ten !== "string" || p.loai === "quan-dao" || p.loai === "dao") return null;
  let lon = 0;
  let lat = 0;
  let lon2 = 0;
  for (const v of cacVong(f.geometry)) {
    let s = 0;
    let x = 0;
    let y = 0;
    for (let i = 1; i < v.length; i++) {
      const c = v[i - 1][0] * v[i][1] - v[i][0] * v[i - 1][1];
      s += c;
      x += (v[i - 1][0] + v[i][0]) * c;
      y += (v[i - 1][1] + v[i][1]) * c;
    }
    if (Math.abs(s) > lon2) [lon2, lon, lat] = [Math.abs(s), x / (3 * s), y / (3 * s)];
  }
  return lon2 ? nhanChu([ten.replace(/^(?:Tỉnh|Thành phố)\s+/i, "")], lon, lat, "", 11) : null;
}

function veTinh(f: GeoJSON.Feature, i: number, tk: ThoiKyThayThe, mau: string): SVGGElement {
  const p = (f.properties ?? {}) as Record<string, unknown>;
  const loai = typeof p.loai === "string" ? p.loai : "";
  const laDao = loai === "quan-dao" || loai === "dao";
  const nhom = el("g", `bdtt-tinh${laDao ? " bdtt-dao" : ""}${tk.bam ? "" : " bdtt-dinh-vi"}${tk.vung && tk.bam ? " bdtt-vung" : ""}`);
  if (tk.bam) nhom.dataset.tinh = String(i);
  const tieuDe = el("title");
  tieuDe.textContent = String((laDao ? p.ten : (p.don_vi_ten ?? p[tk.khoaTen])) ?? p.ten ?? "");
  nhom.appendChild(tieuDe);
  const { net, cham } = duongNet(f.geometry, laDao ? 1.2 : 0);
  if (net) {
    const d = el("path", "bdtt-net");
    d.setAttribute("d", net);
    const mauKy = typeof p.ky === "string" ? MAU_KY[p.ky] : undefined;
    if (!laDao && tk.bam) d.style.fill = mauKy ?? mau;
    nhom.appendChild(d);
  }
  if (cham) {
    const d = el("path", "bdtt-cham");
    d.setAttribute("d", cham);
    nhom.appendChild(d);
  }
  return nhom;
}

function veThem(f: GeoJSON.Feature): void {
  if (!tt) return;
  const p = (f.properties ?? {}) as Record<string, unknown>;
  const ten = typeof p.ten === "string" ? p.ten : "";
  const g = f.geometry;
  if (g.type === "Point") {
    const [lon, lat] = g.coordinates;
    const d = el("path", "bdtt-them-diem");
    d.setAttribute("d", `M${lam(X(lon))} ${lam(Y(lat))}h0`);
    tt.gKy.appendChild(d);
    if (ten) tt.gNhan.prepend(nhanChu([ten], lon, lat - 0.45, "bdtt-them-chu", 12));
    return;
  }
  const { net } = duongNet(g, 0);
  if (!net) return;
  const d = el("path", "bdtt-them-vung");
  d.setAttribute("d", net);
  tt.gKy.appendChild(d);
  const v = cacVong(g)[0]?.[0];
  if (ten && v) tt.gNhan.prepend(nhanChu([ten], v[0], v[1] - 0.3, "bdtt-them-chu", 12));
}

export async function veThoiKy(tk: ThoiKyThayThe): Promise<void> {
  if (!tt) return;
  const luot = ++luotVe;
  const [geo, them] = await Promise.all([taiGeo(tk.tep), tk.them ? taiGeo(tk.them.tep) : null]);
  // Người dùng đã đổi sang thời kỳ khác trong lúc chờ tệp: lượt này bỏ.
  if (!tt || luot !== luotVe) return;
  tt.chuThich.textContent = geo ? tk.chuThich : "Không tải được tệp ranh giới của thời kỳ này.";
  tt.chuThich.hidden = tt.chuThich.textContent === "";
  const nen = geo?.features ?? [];
  const ds = tk.vung?.ds ?? nen;
  tinhDangVe = ds;
  bamTinh = tk.bam;
  const mau = tk.vung ? chiaMauVung(ds) : tk.bam ? chiaMau(ds) : [];
  mauTheoTen = new Map(
    tk.bam ? ds.map((f, i) => [String(f.properties?.[tk.vung ? "don_vi_id" : tk.khoaTen]), MAU_KY[String(f.properties?.ky)] ?? mau[i]]) : [],
  );
  tt.gKy.replaceChildren(
    ...(tk.vung ? nen.map((f, i) => veTinh(f, i, { ...tk, bam: null }, "")) : []),
    ...(tk.vung || nen.length ? ds.map((f, i) => veTinh(f, i, tk, mau[i])) : []),
  );
  if (tk.vung) {
    const vien = el("path", "bdtt-vung-vien");
    vien.setAttribute("d", tk.vung.vien.map((v) => `M${v.map(([lon, lat]) => `${lam(X(lon))} ${lam(Y(lat))}`).join("L")}`).join(""));
    tt.gKy.appendChild(vien);
  }
  tt.gTen.replaceChildren(
    ...(tk.vung
      ? tk.vung.nhan.map((n) => nhanChu([n.ten], n.lon, n.lat, "", 11))
      : tk.bam
        ? ds.flatMap((f) => tenTinh(f, tk) ?? [])
        : []),
  );
  tt.svg.classList.toggle("bdtt-co-vung", tk.vung !== null);
  datNhanChuQuyen();
  if (tk.tenNuoc) tt.gNhan.prepend(nhanChu([tk.tenNuoc.ten], tk.tenNuoc.lon, tk.tenNuoc.lat, "bdtt-ten-nuoc", 24));
  for (const f of them?.features ?? []) {
    const id = (f.properties as Record<string, unknown> | null)?.id;
    if (typeof id === "string" && tk.them?.ids.includes(id)) veThem(f);
  }
  datKhung(khung);
}

function nhomPhu(ten: string): SVGGElement | null {
  if (!tt) return null;
  tt.gPhu.querySelector(`[data-phu="${ten}"]`)?.remove();
  const g = el("g", `bdtt-phu-${ten}`);
  g.dataset.phu = ten;
  tt.gPhu.appendChild(g);
  return g;
}

/** Vẽ một lớp vùng tạm (Nam tiến, đối chiếu) lên trên thời kỳ đang xem; mảng rỗng là gỡ. */
export function vePhuVung(ten: string, ds: Array<{ hinh: GeoJSON.Geometry; mau?: string; lop?: string }>): void {
  const g = nhomPhu(ten);
  for (const v of ds) {
    const { net } = duongNet(v.hinh, 0);
    if (!net) continue;
    const d = el("path", v.lop);
    d.setAttribute("d", net);
    if (v.mau) d.style.fill = v.mau;
    g?.appendChild(d);
  }
}

/** Ảnh bản đồ cổ đặt theo bốn góc đã căn, dưới tên tỉnh và nhãn chủ quyền; `null` là gỡ. */
export function vePhuAnh(ten: string, anh: { url: string; goc: number[][]; mo: number } | null): void {
  if (!tt) return;
  tt.svg.querySelector(`[data-phu-anh="${ten}"]`)?.remove();
  if (!anh) return;
  const lon = anh.goc.map((g) => g[0]);
  const lat = anh.goc.map((g) => g[1]);
  const [x, y] = [X(Math.min(...lon)), Y(Math.max(...lat))];
  const o = el("image", "bdtt-phu-anh");
  o.dataset.phuAnh = ten;
  for (const [k, v] of Object.entries({
    href: anh.url,
    x: lam(x),
    y: lam(y),
    width: lam(X(Math.max(...lon)) - x),
    height: lam(Y(Math.min(...lat)) - y),
    preserveAspectRatio: "none",
    opacity: String(anh.mo),
  }))
    o.setAttribute(k, v);
  tt.gTen.before(o);
}

/** Điểm có tên của một cụm di tích; mảng rỗng là gỡ. */
export function vePhuDiem(ten: string, ds: Array<{ ten: string; lon: number; lat: number }>): void {
  const g = nhomPhu(ten);
  if (!g) return;
  for (const p of ds) {
    const d = el("path", "bdtt-phu-cham");
    d.setAttribute("d", `M${lam(X(p.lon))} ${lam(Y(p.lat))}h0`);
    g.append(d, nhanChu([p.ten], p.lon, p.lat, "", 11));
  }
  datKhung(khung);
}

export { taiGeo as taiGeoThayThe };

export function datDiem(lopId: string, muc: DiemThayThe[], mau: string): void {
  if (!tt || lopDiem.has(lopId)) return;
  const d = muc.map((m) => `M${lam(X(m.lon))} ${lam(Y(m.lat))}h0`).join("");
  const nhom = el("g");
  const vien = el("path", "bdtt-diem-vien");
  vien.setAttribute("d", d);
  const net = el("path", "bdtt-diem-net");
  net.setAttribute("d", d);
  net.style.stroke = mau;
  nhom.append(vien, net);
  tt.gDiem.appendChild(nhom);
  lopDiem.set(lopId, { muc, hien: true, nhom });
}

export function hienDiem(lopId: string, hien: boolean): void {
  const lop = lopDiem.get(lopId);
  if (!lop) return;
  lop.hien = hien;
  lop.nhom.style.display = hien ? "" : "none";
}

function datViTriPopup(): void {
  if (!tt || !popup) return;
  const dv = donViMoiPx();
  const px = (X(popup.lon) - khung.x) / dv;
  const py = (Y(popup.lat) - khung.y) / dv;
  const rong = tt.hop.clientWidth;
  const cao = tt.hop.clientHeight;
  const pw = popup.el.offsetWidth;
  const ph = popup.el.offsetHeight;
  const trai = px + 16 + pw <= rong - 8 ? px + 16 : px - 16 - pw;
  popup.el.style.left = `${Math.min(Math.max(trai, 8), Math.max(rong - pw - 8, 8))}px`;
  popup.el.style.top = `${Math.min(Math.max(py - ph / 2, 8), Math.max(cao - ph - 8, 8))}px`;
}

export function dongPopupThayThe(): void {
  const p = popup;
  if (!p) return;
  popup = null;
  p.el.remove();
  tt?.ghim.removeAttribute("d");
  for (const ham of p.khiDong) ham();
}

export interface PopupThayThe {
  remove: () => void;
  on: (kieu: string, ham: () => void) => void;
}

export function moPopupThayThe(lngLat: [number, number], html: string, rongToiDa: string): PopupThayThe {
  dongPopupThayThe();
  const khiDong: Array<() => void> = [];
  const tra: PopupThayThe = {
    remove: dongPopupThayThe,
    on: (kieu, ham) => {
      if (kieu === "close") khiDong.push(ham);
    },
  };
  if (!tt) return tra;
  const [lon, lat] = lngLat;
  const hop = document.createElement("div");
  // Cùng tên lớp với popup của MapLibre: kiểu chữ dùng chung, và sổ tay hướng
  // dẫn nhận biết popup đã mở qua `.maplibregl-popup`.
  hop.className = "maplibregl-popup bdtt-popup";
  hop.style.maxWidth = rongToiDa;
  hop.innerHTML = `<div class="maplibregl-popup-content">
    <button type="button" class="maplibregl-popup-close-button" aria-label="Đóng">×</button>${html}</div>`;
  hop.querySelector(".maplibregl-popup-close-button")?.addEventListener("click", dongPopupThayThe);
  tt.hop.appendChild(hop);
  tt.ghim.setAttribute("d", `M${lam(X(lon))} ${lam(Y(lat))}h0`);
  popup = { el: hop, lon, lat, khiDong };
  const ngoaiKhung =
    X(lon) < khung.x || X(lon) > khung.x + khung.w || Y(lat) < khung.y || Y(lat) > khung.y + khung.h;
  if (ngoaiKhung) bayToi(lon, lat);
  else datViTriPopup();
  return tra;
}
