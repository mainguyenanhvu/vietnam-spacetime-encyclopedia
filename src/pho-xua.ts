// Màn «Phố xưa» (`#pho-xua/<thành phố>/<năm>/<địa điểm>`): bản đồ cũ của Sài Gòn, Hà Nội
// đặt chồng đúng chỗ lên đường phố ngày nay, kèm tiểu sử từng địa điểm.
//
// Vẽ bằng canvas 2D nên chạy trên máy không có WebGL. Dữ liệu do scripts/build_pho_xua.mjs
// dựng; toạ độ là mét quanh tâm thành phố (x sang đông, y xuống nam).
import "./pho-xua.css";
import { chieuBanDoNho, napBanDoNho } from "./ban-do-nho";
import { chepLienKet } from "./chep-lien-ket";
import { dangKyManHinh, ghiDiaChi, moManHinh } from "./man-hinh";
import { htmlNguon } from "./nhan-vat";
import { viTriHop, xepNhan, type KhungXep } from "./phim/nhan";
import { arr, num, oneOf, rec, str, strs } from "./types/parse";
import { fetchJson } from "./util/fetch";
import { esc } from "./util/html";

type Diem = [number, number];
interface To {
  id: string;
  ten: string;
  nam: number;
  namHien: string;
  tacGia: string;
  noi: string;
  trang: string;
  giayPhep: string;
  trongKho: boolean;
  vma: string;
  ghiChu: string;
  anh: string;
  anhLon: string;
  ma: number[][];
  vien: Diem[];
  met: number | null;
  cach: string;
  soDiem: number;
  qua: string;
  nguon: string[];
}
const QUAN_HE = {
  "da-mat": "Công trình cũ, nay không còn",
  "cung-cho-cong-trinh-moi": "Công trình mới trên chỗ cũ",
  "cung-cong-trinh": "Vẫn công trình ấy",
  "doi-cho": "Dời sang chỗ khác",
} as const;
interface Moc {
  nam: number;
  namHien: string;
  ten: string;
  moTa: string;
  quanHe: keyof typeof QUAN_HE;
  xapXi: boolean;
  nguon: string[];
}
interface DiaDiem {
  id: string;
  ten: string;
  tenXua: string[];
  x: number;
  y: number;
  lon: number;
  lat: number;
  tomTat: string;
  moc: Moc[];
  ghiChu: string;
  anh: { url: string; trang: string; nam: string; giayPhep: string; tacGia: string } | null;
}
interface ThanhPho {
  ten: string;
  tam: Diem;
  khung: number[];
  to: To[];
  diaDiem: DiaDiem[];
}
interface Nen {
  nuoc: Path2D;
  duong: Path2D[];
  ten: { chu: string; cap: number; x: number; y: number; goc: number }[];
}

const TP = [
  ["sai-gon", "Sài Gòn – Chợ Lớn"],
  ["ha-noi", "Hà Nội"],
] as const;
type MaTP = (typeof TP)[number][0];

const cap = (v: unknown): Diem => {
  const [a, b] = Array.isArray(v) ? v : [];
  return [num(a) ?? 0, num(b) ?? 0];
};
const docTo = (x: unknown): To => {
  const r = rec(x);
  const s = rec(r.sai_so);
  return {
    id: str(r.id), ten: str(r.ten), nam: num(r.nam) ?? 0, namHien: str(r.nam_hien_thi), tacGia: str(r.tac_gia), noi: str(r.noi_luu_giu),
    trang: str(r.trang_commons), giayPhep: str(r.giay_phep), trongKho: r.trong_kho === true, vma: str(r.vma), ghiChu: str(r.ghi_chu),
    anh: str(r.anh), anhLon: str(r.anh_lon), ma: arr(r.ma, (d) => arr(d, (v) => num(v) ?? 0)), vien: arr(r.vien, cap),
    met: num(s.met), cach: str(s.cach), soDiem: num(s.so) ?? 0, qua: str(s.qua), nguon: strs(r.nguon),
  };
};
const docMoc = (x: unknown): Moc => {
  const r = rec(x);
  return {
    nam: num(r.nam) ?? 0, namHien: str(r.nam_hien_thi), ten: str(r.ten), moTa: str(r.mo_ta), xapXi: r.nam_xap_xi === true, nguon: strs(r.nguon),
    quanHe: oneOf(r.quan_he, Object.keys(QUAN_HE) as (keyof typeof QUAN_HE)[], "cung-cong-trinh"),
  };
};
const docDiaDiem = (x: unknown): DiaDiem => {
  const r = rec(x);
  const a = rec(r.anh);
  return {
    id: str(r.id), ten: str(r.ten), tenXua: strs(r.ten_xua), x: num(r.x) ?? 0, y: num(r.y) ?? 0, lon: num(r.lon) ?? 0, lat: num(r.lat) ?? 0,
    tomTat: str(r.tom_tat), moc: arr(r.moc, docMoc), ghiChu: str(r.ghi_chu_dich),
    anh: str(a.url) ? { url: str(a.url), trang: str(a.trang), nam: str(a.nam) || String(num(a.nam) ?? ""), giayPhep: str(a.giay_phep), tacGia: str(a.tac_gia) } : null,
  };
};
const docTP = (x: unknown): ThanhPho => {
  const r = rec(x);
  return { ten: str(r.ten), tam: cap(r.tam), khung: arr(r.khung, (v) => num(v) ?? 0), to: arr(r.to, docTo), diaDiem: arr(r.dia_diem, docDiaDiem) };
};
const docNen = (x: unknown): Nen => {
  const r = rec(x);
  const noi = (p: Path2D, v: number[], tu: number): void => {
    for (let i = tu; i + 1 < v.length; i += 2) i === tu ? p.moveTo(v[i], v[i + 1]) : p.lineTo(v[i], v[i + 1]);
  };
  const nuoc = new Path2D();
  for (const v of arr(r.nuoc, (d) => arr(d, (z) => num(z) ?? 0))) {
    noi(nuoc, v, 0);
    nuoc.closePath();
  }
  const duong = [new Path2D(), new Path2D(), new Path2D()];
  for (const v of arr(r.duong, (d) => arr(d, (z) => num(z) ?? 0))) noi(duong[v[0]] ?? duong[2], v, 1);
  return { nuoc, duong, ten: arr(r.ten, (d) => { const [c, l, a, b, g] = Array.isArray(d) ? d : []; return { chu: str(c), cap: num(l) ?? 1, x: num(a) ?? 0, y: num(b) ?? 0, goc: num(g) ?? 0 }; }) };
};

const kho = new Map<string, { tp: ThanhPho; nen: Nen }>();
const anhDaNap = new Map<string, HTMLImageElement>();

const kep = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));

/** Câu ghi độ khớp của tờ với bản đồ ngày nay. */
function chuSaiSo(t: To): string {
  if (t.cach === "diem-khong-che" && t.met !== null) return `Tờ này đặt lên bản đồ ngày nay bằng ${t.soDiem} điểm khống chế; tại các điểm đó vị trí lệch trung bình ${t.met} m.`;
  if (t.cach === "khop-to" && t.met !== null) return `Tờ này đặt lên bản đồ ngày nay thông qua tờ năm ${t.qua}; hai tờ lệch nhau khoảng ${t.met} m.`;
  return "Chưa có số đo độ lệch của tờ này; đối chiếu bằng cách so các đường phố còn giữ đến nay.";
}

class PhoXua {
  private readonly c: HTMLCanvasElement;
  private readonly g: CanvasRenderingContext2D;
  private readonly o: HTMLElement;
  private readonly lopNen = document.createElement("canvas");
  private nenO = { cx: 0, cy: 0, k: 0 };
  private cx = 0;
  private cy = 0;
  /** Điểm ảnh CSS trên một mét. */
  private k = 0.1;
  private W = 1;
  private H = 1;
  private dpr = 1;
  private hen = 0;
  private henNen = 0;
  private henChay = 0;
  private lech: ([number, number] | null)[] = [];
  /** Với địa điểm không đủ chỗ cho chấm riêng: chỉ số của chấm đại diện. */
  private gop: number[] = [];
  private toDang: To | null = null;
  private dd: DiaDiem | null = null;
  private kieu: "mo" | "man" = "mo";
  private muc = { mo: 75, man: 50 };
  private toi: Diem | null = null;
  private readonly ngon = new Map<number, Diem>();
  private readonly quanSat: ResizeObserver;
  private song = true;

  constructor(private readonly goc: HTMLElement, readonly ma: MaTP, private readonly tp: ThanhPho, private readonly nen: Nen, nam: string, dd: string) {
    this.toDang = nam === "nay" ? null : (tp.to.find((t) => String(t.nam) === nam) ?? tp.to.find((t) => t.nam >= 1923) ?? tp.to[0]);
    this.dd = tp.diaDiem.find((d) => d.id === dd) ?? null;
    goc.innerHTML = this.html();
    this.o = goc.querySelector<HTMLElement>(".px-ban")!;
    this.c = this.o.querySelector("canvas")!;
    this.g = this.c.getContext("2d")!;
    this.ganSuKien();
    this.quanSat = new ResizeObserver(() => this.doiCo());
    this.quanSat.observe(this.o);
    this.doiCo();
    this.veDau();
    this.vePhu();
    this.napTo();
    void this.veDinhVi();
  }

  private html(): string {
    const { to, diaDiem } = this.tp;
    return `<div class="px">
      <header class="px-dau"><h2>Phố xưa</h2>
        <div class="px-tp" role="group" aria-label="Thành phố">${TP.map(([m, t]) => `<button type="button" class="nv-nut" data-tp="${m}" aria-pressed="${m === this.ma}">${t}</button>`).join("")}</div>
        <button type="button" class="nv-nut" data-lam="vi-tri">Vị trí của tôi</button>
        <button type="button" class="nv-nut" data-lam="chep">Chép liên kết</button>
        <p class="px-bao" role="status"></p></header>
      <div class="px-ban" tabindex="0" role="group" aria-label="Bản đồ ${esc(this.tp.ten)}. Phím mũi tên để dời, phím cộng và trừ để phóng.">
        <canvas aria-hidden="true"></canvas>
        <div class="px-moc">${diaDiem.map((d, i) => `<button type="button" class="px-cham" data-dd="${esc(d.id)}" aria-label="${esc(d.ten)}">${i + 1}</button><span class="px-nhan" data-nhan="${i}" aria-hidden="true">${esc(d.ten)}</span>`).join("")}<i class="px-toi" hidden></i></div>
        <div class="px-man" hidden><span></span></div>
        <div class="px-phong"><button type="button" class="nv-nut" data-lam="gan" aria-label="Phóng to">+</button><button type="button" class="nv-nut" data-lam="xa" aria-label="Thu nhỏ">−</button><button type="button" class="nv-nut" data-lam="toan">Toàn tờ</button></div>
        <figure class="px-dinh-vi"></figure>
        <p class="px-ghi">Đường phố ngày nay © OpenStreetMap</p>
      </div>
      <div class="px-dk">
        <div class="px-nam" role="group" aria-label="Năm của tờ bản đồ">${to.map((t) => `<button type="button" data-nam="${t.nam}">${esc(t.namHien)}</button>`).join("")}<button type="button" data-nam="nay">Nay</button></div>
        <div class="px-so"><button type="button" class="nv-nut" data-lam="chay" aria-pressed="false">Chạy qua các năm</button>
          <button type="button" class="nv-nut" data-kieu="mo">Mờ dần</button><button type="button" class="nv-nut" data-kieu="man">Màn kéo</button>
          <label><span data-ten-muc></span><input type="range" min="0" max="100" step="1"></label></div>
      </div>
      <aside class="px-phu" aria-label="Tờ bản đồ và địa điểm"></aside></div>`;
  }

  private bao(chu: string): void {
    const p = this.goc.querySelector(".px-bao");
    if (p) p.textContent = chu;
  }

  private diaChi(): string {
    return [this.ma, this.toDang ? this.toDang.nam : "nay", this.dd?.id].filter(Boolean).join("/");
  }

  // ── Khung nhìn ──

  private doiCo(): void {
    const [w, h] = [this.o.clientWidth, this.o.clientHeight];
    if (!w || !h) return;
    const dau = this.W === 1;
    this.W = w;
    this.H = h;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.c.width = Math.round(w * this.dpr);
    this.c.height = Math.round(h * this.dpr);
    if (dau) this.dd ? this.toiDiem(this.dd, 0.35) : this.vaoTrungTam();
    this.nenO.k = 0;
    this.xep();
    this.yeuCau();
  }

  private toanTo(): void {
    const v = this.toDang?.vien.map(([x, y]) => this.anhRaMet(this.toDang!, x, y));
    const [x0, y0, x1, y1] = v?.length ? [Math.min(...v.map((p) => p[0])), Math.min(...v.map((p) => p[1])), Math.max(...v.map((p) => p[0])), Math.max(...v.map((p) => p[1]))] : this.tp.khung;
    this.cx = (x0 + x1) / 2;
    this.cy = (y0 + y1) / 2;
    this.k = kep(Math.min(this.W / (x1 - x0), this.H / (y1 - y0)), 0.03, 3);
  }

  /** Khung nhìn lúc mở: vừa khu có nhiều địa điểm nhất, bỏ vài điểm nằm cách xa. */
  private vaoTrungTam(): void {
    const giua = (v: number[]): number => v.sort((a, b) => a - b)[v.length >> 1];
    const ds = this.tp.diaDiem;
    const [x, y] = [giua(ds.map((d) => d.x)), giua(ds.map((d) => d.y))];
    const gan = ds.filter((d) => Math.hypot(d.x - x, d.y - y) < 2600);
    const [xs, ys] = [gan.map((d) => d.x), gan.map((d) => d.y)];
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    this.cx = (x0 + x1) / 2;
    this.cy = (y0 + y1) / 2;
    this.k = kep(Math.min((this.W - 90) / (x1 - x0), (this.H - 110) / (y1 - y0)), 0.05, 1);
  }

  private toiDiem(d: { x: number; y: number }, k = 0): void {
    this.cx = d.x;
    this.cy = d.y;
    this.k = Math.max(this.k, k);
  }

  private anhRaMet(t: To, u: number, v: number): Diem {
    const [a, b] = t.ma;
    return [a[0] * u + a[1] * v + a[2], b[0] * u + b[1] * v + b[2]];
  }
  private raMan = (x: number, y: number): Diem => [(x - this.cx) * this.k + this.W / 2, (y - this.cy) * this.k + this.H / 2];

  private phong(h: number, px = this.W / 2, py = this.H / 2): void {
    const [mx, my] = [this.cx + (px - this.W / 2) / this.k, this.cy + (py - this.H / 2) / this.k];
    this.k = kep(this.k * h, 0.03, 3);
    this.cx = mx - (px - this.W / 2) / this.k;
    this.cy = my - (py - this.H / 2) / this.k;
    this.o.classList.add("px-dang-phong");
    this.doi();
  }

  /** Sau mỗi lần dời hoặc phóng: vẽ ngay bằng nền đã có, dựng lại nền khi người xem dừng tay. */
  private doi(): void {
    const [x0, y0, x1, y1] = this.tp.khung;
    this.cx = kep(this.cx, x0, x1);
    this.cy = kep(this.cy, y0, y1);
    this.yeuCau();
    window.clearTimeout(this.henNen);
    this.henNen = window.setTimeout(() => {
      this.nenO.k = 0;
      this.xep();
      this.napTo();
      this.yeuCau();
    }, 140);
  }

  private yeuCau(): void {
    if (this.hen) return;
    this.hen = requestAnimationFrame(() => {
      this.hen = 0;
      if (this.song) this.ve();
    });
  }

  // ── Vẽ ──

  private veNen(): void {
    const { W, H, dpr, k } = this;
    const le = 0.25;
    const n = this.lopNen;
    n.width = Math.round(W * (1 + le * 2) * dpr);
    n.height = Math.round(H * (1 + le * 2) * dpr);
    const g = n.getContext("2d")!;
    g.fillStyle = "#f4f0e6";
    g.fillRect(0, 0, n.width, n.height);
    g.setTransform(k * dpr, 0, 0, k * dpr, n.width / 2 - this.cx * k * dpr, n.height / 2 - this.cy * k * dpr);
    g.fillStyle = "#a9cbdc";
    // Mảnh bản đồ có phần gối lên nhau: quy tắc chẵn lẻ sẽ để trống phần gối đó.
    g.fill(this.nen.nuoc);
    g.lineJoin = "round";
    g.lineCap = "round";
    const net: [number, string, number][] = [[2, "#d3cab8", 0.9], [1, "#bfb29a", 1.6], [0, "#a8916a", 2.4]];
    for (const [i, mau, rong] of net) {
      if (i === 2 && k < 0.07) continue;
      g.strokeStyle = mau;
      g.lineWidth = Math.max(rong, rong * 5 * k) / k;
      g.stroke(this.nen.duong[i]);
    }
    if (k > 0.16) {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.font = "500 12px 'Be Vietnam Pro', sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.lineWidth = 3;
      g.strokeStyle = "#f4f0e6";
      g.fillStyle = "#54483a";
      const co: Diem[] = [];
      for (const t of this.nen.ten) {
        if (t.cap && k < 0.3) continue;
        const [x, y] = [(t.x - this.cx) * k + (W * (1 + le * 2)) / 2, (t.y - this.cy) * k + (H * (1 + le * 2)) / 2];
        if (x < 0 || y < 0 || x > n.width / dpr || y > n.height / dpr || co.some((p) => Math.hypot(p[0] - x, p[1] - y) < 110)) continue;
        co.push([x, y]);
        g.save();
        g.translate(x, y);
        g.rotate(t.goc);
        g.strokeText(t.chu, 0, 0);
        g.fillText(t.chu, 0, 0);
        g.restore();
      }
    }
    this.nenO = { cx: this.cx, cy: this.cy, k };
  }

  private ve(): void {
    const { g, W, H, dpr, k } = this;
    if (!this.nenO.k) this.veNen();
    const n = this.nenO;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = "#f4f0e6";
    g.fillRect(0, 0, W, H);
    const tl = k / n.k;
    const [w, h] = [(this.lopNen.width / dpr) * tl, (this.lopNen.height / dpr) * tl];
    const [ox, oy] = this.raMan(n.cx, n.cy);
    g.drawImage(this.lopNen, ox - w / 2, oy - h / 2, w, h);
    const t = this.toDang;
    const a = t && (anhDaNap.get(t.anhLon) ?? anhDaNap.get(t.anh));
    const man = this.kieu === "man" ? (W * this.muc.man) / 100 : W;
    if (t && a) {
      g.save();
      if (this.kieu === "man") {
        g.beginPath();
        g.rect(0, 0, man, H);
        g.clip();
      } else g.globalAlpha = this.muc.mo / 100;
      g.beginPath();
      for (const [x, y] of t.vien) g.lineTo(...this.raMan(...this.anhRaMet(t, x, y)));
      g.closePath();
      g.clip();
      const [p, q] = t.ma;
      const s = k / a.naturalWidth;
      const [x0, y0] = this.raMan(p[2], q[2]);
      g.transform(p[0] * s, q[0] * s, p[1] * s, q[1] * s, x0, y0);
      g.imageSmoothingQuality = "high";
      g.drawImage(a, 0, 0);
      g.restore();
    }
    const vach = this.o.querySelector<HTMLElement>(".px-man")!;
    vach.hidden = !t || this.kieu !== "man";
    vach.style.transform = `translateX(${man}px)`;
    this.datMoc();
    this.veThuoc();
  }

  private veThuoc(): void {
    const { g, H, k } = this;
    const m = [2000, 1000, 500, 200, 100, 50, 20].find((v) => v * k <= 120) ?? 20;
    const chu = m >= 1000 ? `${m / 1000} km` : `${m} m`;
    g.fillStyle = "rgba(255,253,247,.9)";
    g.fillRect(8, H - 34, m * k + 16, 26);
    g.strokeStyle = g.fillStyle = "#2b2320";
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(16, H - 18);
    g.lineTo(16, H - 13);
    g.lineTo(16 + m * k, H - 13);
    g.lineTo(16 + m * k, H - 18);
    g.stroke();
    g.font = "600 11px 'Be Vietnam Pro', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    g.fillText(chu, 16 + (m * k) / 2, H - 19);
  }

  // ── Địa điểm trên bản đồ ──

  private khungXep(): KhungXep {
    const o = this.o.getBoundingClientRect();
    const can = [...this.o.querySelectorAll<HTMLElement>(".px-phong,.px-dinh-vi,.px-ghi")].map((e) => {
      const r = e.getBoundingClientRect();
      return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
    });
    can.push({ x: 0, y: this.H - 40, w: 150, h: 40 });
    // Chấm có bán kính 13; hộp 16 cộng khoảng đệm 6 cho phép tên đứng sát mép chấm.
    const cham = this.tp.diaDiem.filter((_, i) => this.gop[i] === i).map((d) => this.raMan(d.x, d.y)).map(([x, y]) => ({ x: x - 8, y: y - 8, w: 16, h: 16 }));
    return { W: this.W, H: this.H, duoi: this.H - 4, can: [...can, ...cham], dem: 6 };
  }

  /** Tên địa điểm nào còn chỗ thì hiện; số trên chấm ứng với danh sách bên cạnh. */
  private xep(): void {
    const nhan = [...this.o.querySelectorAll<HTMLElement>(".px-nhan")];
    this.gop = [];
    this.tp.diaDiem.forEach((d, i) => {
      const j = this.gop.findIndex((r, q) => r === q && Math.hypot(this.tp.diaDiem[q].x - d.x, this.tp.diaDiem[q].y - d.y) * this.k < 25);
      this.gop[i] = j < 0 ? i : j;
    });
    const k = this.khungXep();
    const trong = this.tp.diaDiem.map((d, i) => {
      if (this.gop[i] !== i || this.gop.filter((r) => r === i).length > 1) return false;
      const [x, y] = this.raMan(d.x, d.y);
      return x > 0 && x < this.W && y > 0 && y < this.H;
    });
    // Địa điểm đang mở được xếp trước để chắc chắn có tên.
    const thu = this.tp.diaDiem.map((_, i) => i).filter((i) => trong[i]).sort((a, b) => Number(this.tp.diaDiem[b] === this.dd) - Number(this.tp.diaDiem[a] === this.dd));
    const co = nhan.map((n) => [n.offsetWidth, n.offsetHeight]);
    const kq = xepNhan(k, thu.map((i) => ({ w: co[i][0], h: co[i][1], chan: Float32Array.from(this.raMan(this.tp.diaDiem[i].x, this.tp.diaDiem[i].y)), cao: 0 })));
    this.lech = nhan.map(() => null);
    thu.forEach((i, j) => {
      const l = kq[j];
      if (!l) return;
      const [x, y] = this.raMan(this.tp.diaDiem[i].x, this.tp.diaDiem[i].y);
      const [hx, hy] = viTriHop(k, x, y, co[i][0], co[i][1], l);
      // Tên đứng xa chấm của nó thì khó biết thuộc chấm nào: bỏ tên, giữ số.
      const cach = (px: number, py: number): number => Math.hypot(Math.max(hx - px, 0, px - hx - co[i][0]), Math.max(hy - py, 0, py - hy - co[i][1]));
      const xa = cach(x, y);
      const gan = this.tp.diaDiem.every((d, q) => q === i || this.gop[q] !== q || cach(...this.raMan(d.x, d.y)) > xa * 1.15);
      if (xa < 34 && gan) this.lech[i] = [hx - x, hy - y];
    });
    this.o.classList.remove("px-dang-phong");
  }

  private datMoc(): void {
    const nam = this.toDang?.nam ?? 9999;
    const cham = this.o.querySelectorAll<HTMLElement>(".px-cham");
    const nhan = this.o.querySelectorAll<HTMLElement>(".px-nhan");
    this.tp.diaDiem.forEach((d, i) => {
      const [x, y] = this.raMan(d.x, d.y);
      const trong = x > -20 && x < this.W + 20 && y > -20 && y < this.H + 20;
      const nhom = this.gop.filter((r) => r === i).length;
      cham[i].hidden = !trong || !nhom;
      const chu = nhom > 1 ? `+${nhom}` : String(i + 1);
      if (cham[i].textContent !== chu) {
        cham[i].textContent = chu;
        cham[i].setAttribute("aria-label", nhom > 1 ? `${nhom} địa điểm gần nhau, bấm để phóng vào` : d.ten);
        cham[i].classList.toggle("px-nhom", nhom > 1);
      }
      cham[i].style.transform = `translate(${x}px,${y}px)`;
      cham[i].classList.toggle("px-chua", !d.moc.some((m) => m.nam <= nam));
      cham[i].setAttribute("aria-pressed", String(this.tp.diaDiem.some((q, j) => q === this.dd && this.gop[j] === i)));
      const l = this.lech[i];
      nhan[i].style.visibility = l && trong ? "" : "hidden";
      if (l) nhan[i].style.transform = `translate(${x + l[0]}px,${y + l[1]}px)`;
      nhan[i].classList.toggle("px-chon", d === this.dd);
    });
    const t = this.o.querySelector<HTMLElement>(".px-toi")!;
    t.hidden = !this.toi;
    if (this.toi) t.style.transform = `translate(${this.raMan(...this.toi).map((v) => `${v}px`).join(",")})`;
  }

  // ── Tờ bản đồ ──

  private napTo(): void {
    const t = this.toDang;
    if (!t) return;
    const nap = (u: string, chinh: boolean): void => {
      if (!u || anhDaNap.has(u)) return;
      const a = new Image();
      a.referrerPolicy = "no-referrer";
      a.decoding = "async";
      if (chinh) this.bao(`Đang tải tờ năm ${t.namHien}…`);
      a.onload = () => {
        anhDaNap.set(u, a);
        if (!this.song) return;
        if (chinh && this.toDang === t) this.bao("");
        this.yeuCau();
      };
      a.onerror = () => {
        if (chinh && this.song && this.toDang === t) this.bao(`Chưa tải được ảnh tờ năm ${t.namHien} từ Wikimedia Commons. Kiểm tra kết nối rồi chọn lại năm.`);
      };
      a.src = u;
    };
    nap(t.anh, true);
    // Bản 1920 điểm ảnh hết nét khi một điểm ảnh của tờ rộng hơn một điểm ảnh màn hình.
    if (Math.hypot(t.ma[0][0], t.ma[1][0]) * this.k * this.dpr > 2200) nap(t.anhLon, false);
  }

  private chonNam(nam: string, giuChay = false): void {
    if (!giuChay) this.dungChay();
    this.toDang = this.tp.to.find((t) => String(t.nam) === nam) ?? null;
    ghiDiaChi(this.diaChi());
    this.bao("");
    this.napTo();
    this.veDau();
    this.vePhu();
    this.yeuCau();
  }

  private dungChay(): void {
    window.clearInterval(this.henChay);
    this.henChay = 0;
    const b = this.goc.querySelector("[data-lam=chay]");
    b?.setAttribute("aria-pressed", "false");
    if (b) b.textContent = "Chạy qua các năm";
  }

  private chay(): void {
    if (this.henChay) return this.dungChay();
    const ds = [...this.tp.to.map((t) => String(t.nam)), "nay"];
    let i = this.toDang ? ds.indexOf(String(this.toDang.nam)) : -1;
    const b = this.goc.querySelector("[data-lam=chay]")!;
    b.setAttribute("aria-pressed", "true");
    b.textContent = "Dừng";
    const buoc = (): void => {
      const t = this.tp.to[(i + 1) % ds.length];
      // Chờ ảnh tờ kế tiếp: đổi năm trước khi có ảnh thì chỉ thấy đường phố ngày nay.
      if (t && !anhDaNap.has(t.anh)) {
        const cu = this.toDang;
        this.toDang = t;
        this.napTo();
        this.toDang = cu;
        return;
      }
      i = (i + 1) % ds.length;
      this.chonNam(ds[i], true);
    };
    this.henChay = window.setInterval(buoc, 2200);
    buoc();
  }

  // ── Phần chữ ──

  private veDau(): void {
    const nam = String(this.toDang?.nam ?? "nay");
    for (const b of this.goc.querySelectorAll<HTMLElement>("[data-nam]")) b.setAttribute("aria-pressed", String(b.dataset.nam === nam));
    for (const b of this.goc.querySelectorAll<HTMLElement>("[data-kieu]")) b.setAttribute("aria-pressed", String(b.dataset.kieu === this.kieu));
    this.goc.querySelector("[data-ten-muc]")!.textContent = this.kieu === "mo" ? "Độ rõ của tờ cũ" : "Vị trí màn";
    const r = this.goc.querySelector<HTMLInputElement>(".px-so input")!;
    r.value = String(this.muc[this.kieu]);
    r.disabled = !this.toDang;
  }

  private htmlTo(): string {
    const t = this.toDang;
    if (!t) return `<section><h3>Đường phố ngày nay</h3><p>Chọn một năm dưới bản đồ để đặt tờ cũ lên trên.</p></section>`;
    return `<section class="px-to"><h3>Tờ năm ${esc(t.namHien)}</h3><p lang="fr">${esc(t.ten)}</p>
      <dl>${t.tacGia && t.tacGia !== "Không rõ" ? `<div><dt>Tác giả</dt><dd>${esc(t.tacGia)}</dd></div>` : ""}<div><dt>Nơi lưu giữ</dt><dd>${esc(t.noi)}</dd></div></dl>
      <p>${esc(chuSaiSo(t))}</p>${t.ghiChu ? `<p>${esc(t.ghiChu)}</p>` : ""}
      ${t.trongKho ? `<p><button type="button" class="nv-nut" data-to="${esc(t.id)}">Mở riêng tờ này</button></p>` : ""}
      <details><summary>Nguồn</summary><ul class="nv-nguon">${t.nguon.map(htmlNguon).join("")}${t.trang ? htmlNguon(`Ảnh quét trên Wikimedia Commons (${t.giayPhep}) — ${t.trang}`) : ""}${t.vma ? htmlNguon(`Vietnam Map Archive, điểm khống chế, CC BY 4.0 — https://maparchive.vn/maps/${t.vma}`) : ""}</ul></details></section>`;
  }

  private htmlDiaDiem(d: DiaDiem): string {
    const nam = this.toDang?.nam ?? 9999;
    return `<section class="px-ts"><button type="button" class="nv-nut" data-lam="ve">← Tất cả địa điểm</button>
      <h3>${esc(d.ten)}</h3>${d.tenXua.length ? `<p class="px-ten-xua">Tên khác: ${esc(d.tenXua.join("; "))}</p>` : ""}
      <p>${esc(d.tomTat)}</p>
      ${d.anh ? `<figure><img src="${esc(d.anh.url)}" alt="${esc(d.ten)}${d.anh.nam ? `, ${esc(d.anh.nam)}` : ""}" loading="lazy" referrerpolicy="no-referrer"><figcaption>${d.anh.nam ? `Ảnh ${esc(d.anh.nam)}. ` : ""}<a href="${esc(d.anh.trang)}" target="_blank" rel="noopener noreferrer">${esc([d.anh.tacGia, d.anh.giayPhep].filter(Boolean).join(", ") || "Wikimedia Commons")}</a></figcaption></figure>` : ""}
      <ol>${d.moc.map((m) => `<li${m.nam > nam ? ` class="px-sau"` : ""}><time>${m.xapXi && !/khoảng|nay|thế kỷ|trước|sau/i.test(m.namHien) ? "Khoảng " : ""}${esc(m.namHien)}</time><b>${esc(m.ten)}</b><small>${QUAN_HE[m.quanHe]}</small><p>${esc(m.moTa)}</p>
        <details><summary>Nguồn</summary><ul class="nv-nguon">${m.nguon.map(htmlNguon).join("")}</ul></details></li>`).join("")}</ol>
      ${d.ghiChu ? `<p class="px-luu-y"><b>Lưu ý:</b> ${esc(d.ghiChu)}</p>` : ""}</section>`;
  }

  private vePhu(): void {
    const p = this.goc.querySelector<HTMLElement>(".px-phu")!;
    p.innerHTML = this.dd
      ? this.htmlDiaDiem(this.dd) + this.htmlTo()
      : `${this.htmlTo()}<section><h3>${this.tp.diaDiem.length} địa điểm</h3><ol class="px-ds">${this.tp.diaDiem.map((d) => `<li><button type="button" data-dd="${esc(d.id)}"><b>${esc(d.ten)}</b><span>${esc(d.tomTat)}</span></button></li>`).join("")}</ol></section>`;
  }

  private moDiaDiem(d: DiaDiem | null): void {
    this.dungChay();
    this.dd = d;
    ghiDiaChi(this.diaChi());
    if (d) {
      const [x, y] = this.raMan(d.x, d.y);
      if (x < 60 || y < 60 || x > this.W - 60 || y > this.H - 60 || this.k < 0.12) this.toiDiem(d, 0.2);
    }
    this.vePhu();
    const p = this.goc.querySelector<HTMLElement>(".px-phu")!;
    p.scrollTop = 0;
    if (d && getComputedStyle(p).overflowY !== "auto") p.scrollIntoView({ block: "start" });
    this.doi();
  }

  private async veDinhVi(): Promise<void> {
    const b = await napBanDoNho();
    const f = this.goc.querySelector(".px-dinh-vi");
    if (!this.song || !b || !f) return;
    const [x, y] = chieuBanDoNho(...this.tp.tam);
    // Hai quần đảo luôn có mặt trên bản đồ định vị (bất biến chủ quyền).
    f.innerHTML = `<svg viewBox="0 0 ${b.w} ${b.h}" role="img" aria-label="Vị trí ${esc(this.tp.ten)} trên bản đồ Việt Nam, có quần đảo Hoàng Sa và quần đảo Trường Sa"><g class="px-dat">${b.tinh.map((t) => `<path d="${esc(t.d)}"/>`).join("")}</g>${b.dao
      .map((d) => `<path class="px-dao" d="${esc(d.d)}"/>${d.ten.startsWith("Quần đảo") ? `<circle class="px-dao" cx="${d.x}" cy="${d.y}" r="6"/><text text-anchor="end" x="${d.x - 14}" y="${d.y - 6}">Quần đảo<tspan x="${d.x - 14}" dy="32">${esc(d.ten.replace("Quần đảo ", ""))}</tspan></text>` : ""}`)
      .join("")}<circle class="px-day" cx="${x}" cy="${y}" r="13"/></svg>`;
    this.xep();
    this.yeuCau();
  }

  // ── Tương tác ──

  private viTriToi(): void {
    if (!navigator.geolocation) return this.bao("Trình duyệt không cho biết vị trí.");
    this.bao("Đang lấy vị trí…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (!this.song) return;
        const R = 6378137;
        const my = (v: number): number => Math.log(Math.tan(Math.PI / 4 + (v * Math.PI) / 360)) * R;
        const [lon0, lat0] = this.tp.tam;
        const c = Math.cos((lat0 * Math.PI) / 180);
        const x = (((coords.longitude - lon0) * Math.PI) / 180) * R * c;
        const y = (my(lat0) - my(coords.latitude)) * c;
        const [x0, y0, x1, y1] = this.tp.khung;
        if (x < x0 || x > x1 || y < y0 || y > y1) return this.bao(`Vị trí hiện tại nằm ngoài phạm vi bản đồ ${this.tp.ten}.`);
        this.toi = [x, y];
        this.toiDiem({ x, y }, 0.35);
        this.bao("Vị trí chỉ dùng trong trình duyệt này, không gửi đi đâu.");
        this.doi();
      },
      () => this.song && this.bao("Chưa lấy được vị trí. Kiểm tra quyền truy cập vị trí của trang."),
      { enableHighAccuracy: true, timeout: 15000 },
    );
  }

  private bam(e: Event): void {
    const b = (e.target as Element).closest<HTMLElement>("button");
    if (!b) return;
    const { tp, nam, kieu, dd, lam, to } = b.dataset;
    if (tp) return moManHinh("pho-xua", tp);
    if (to) return moManHinh("ban-do-xua", to);
    if (nam) return this.chonNam(nam);
    if (kieu === "mo" || kieu === "man") {
      this.kieu = kieu;
      this.veDau();
      return this.yeuCau();
    }
    if (dd && b.classList.contains("px-nhom")) {
      const d = this.tp.diaDiem.find((x) => x.id === dd);
      if (d) this.toiDiem(d);
      return this.phong(2.2);
    }
    if (dd) {
      this.moDiaDiem(this.tp.diaDiem.find((d) => d.id === dd) ?? null);
      return this.goc.querySelector<HTMLElement>(".px-ts [data-lam=ve]")?.focus({ preventScroll: true });
    }
    if (lam === "ve") {
      const cu = this.dd?.id;
      this.moDiaDiem(null);
      this.goc.querySelector<HTMLElement>(`.px-ds [data-dd="${cu}"]`)?.focus();
    } else if (lam === "gan" || lam === "xa") this.phong(lam === "gan" ? 1.5 : 1 / 1.5);
    else if (lam === "toan") {
      this.toanTo();
      this.doi();
    } else if (lam === "chay") this.chay();
    else if (lam === "vi-tri") this.viTriToi();
    else if (lam === "chep") void chepLienKet(b, `pho-xua/${this.diaChi()}`);
  }

  private ganSuKien(): void {
    const { o } = this;
    this.goc.onclick = (e) => this.bam(e);
    this.goc.querySelector<HTMLInputElement>(".px-so input")!.oninput = (e) => {
      this.muc[this.kieu] = Number((e.target as HTMLInputElement).value);
      this.yeuCau();
    };
    o.addEventListener("wheel", (e) => {
      e.preventDefault();
      const r = o.getBoundingClientRect();
      this.phong(Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0016)), e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });
    let man = false;
    o.addEventListener("pointerdown", (e) => {
      const el = e.target as Element;
      if (el.closest("button")) return;
      man = el.closest(".px-man") !== null;
      this.ngon.set(e.pointerId, [e.clientX, e.clientY]);
      o.setPointerCapture(e.pointerId);
    });
    o.addEventListener("pointermove", (e) => {
      const cu = this.ngon.get(e.pointerId);
      if (!cu) return;
      const r = o.getBoundingClientRect();
      if (man) {
        this.muc.man = Math.round(kep(((e.clientX - r.left) / this.W) * 100, 0, 100));
        this.veDau();
        return this.yeuCau();
      }
      const kia = [...this.ngon].find(([id]) => id !== e.pointerId)?.[1];
      this.ngon.set(e.pointerId, [e.clientX, e.clientY]);
      // Hai ngón: mỗi ngón góp nửa quãng dời, tỉ lệ khoảng cách hai ngón là độ phóng.
      this.cx -= (e.clientX - cu[0]) / this.k / (kia ? 2 : 1);
      this.cy -= (e.clientY - cu[1]) / this.k / (kia ? 2 : 1);
      if (!kia) return this.doi();
      const [d0, d1] = [Math.hypot(cu[0] - kia[0], cu[1] - kia[1]), Math.hypot(e.clientX - kia[0], e.clientY - kia[1])];
      this.phong(d0 > 10 ? d1 / d0 : 1, (e.clientX + kia[0]) / 2 - r.left, (e.clientY + kia[1]) / 2 - r.top);
    });
    const tha = (e: PointerEvent): void => {
      this.ngon.delete(e.pointerId);
      man = false;
    };
    o.addEventListener("pointerup", tha);
    o.addEventListener("pointercancel", tha);
    o.addEventListener("keydown", (e) => {
      if (e.target !== o) return;
      const buoc = 80 / this.k;
      const d: Record<string, Diem> = { ArrowLeft: [-buoc, 0], ArrowRight: [buoc, 0], ArrowUp: [0, -buoc], ArrowDown: [0, buoc] };
      if (d[e.key]) {
        this.cx += d[e.key][0];
        this.cy += d[e.key][1];
        this.doi();
      } else if (e.key === "+" || e.key === "=") this.phong(1.4);
      else if (e.key === "-") this.phong(1 / 1.4);
      else return;
      e.preventDefault();
    });
  }

  thoat(): boolean {
    if (!this.dd) return false;
    this.moDiaDiem(null);
    return true;
  }

  huy(): void {
    this.song = false;
    this.dungChay();
    cancelAnimationFrame(this.hen);
    window.clearTimeout(this.henNen);
    this.quanSat.disconnect();
  }
}

/** Địa điểm của mọi thành phố, cho ô tìm kiếm chung. */
export async function napDiaDiemPhoXua(): Promise<{ id: string; ten: string; thanhPho: string }[]> {
  const ds = await Promise.all(TP.map(async ([ma, thanhPho]) => {
    const d = await fetchJson(`data/pho-xua/${ma}.json`, docTP);
    return (d?.diaDiem ?? []).map((x) => ({ id: `${ma}/nay/${x.id}`, ten: x.ten, thanhPho }));
  }));
  return ds.flat();
}

let dang: PhoXua | null = null;

export function initPhoXua(): void {
  dangKyManHinh({
    id: "pho-xua",
    nhan: "Phố xưa",
    async dung(g, con) {
      const [tp, nam = "", dd = ""] = con.split("/");
      const ma = oneOf(tp, TP.map((t) => t[0]), "sai-gon");
      dang?.huy();
      dang = null;
      let d = kho.get(ma);
      if (!d) {
        g.innerHTML = `<p class="mh-tai">Đang tải bản đồ thành phố…</p>`;
        const [a, b] = await Promise.all([fetchJson(`data/pho-xua/${ma}.json`, docTP), fetchJson(`data/pho-xua/nen-${ma}.json`, docNen)]);
        if (!g.isConnected || !g.classList.contains("mh-pho-xua")) return;
        if (!a?.to.length || !b) {
          g.innerHTML = `<p class="mh-tai" role="alert">Chưa tải được bản đồ thành phố. Kiểm tra kết nối rồi mở lại.</p>`;
          return;
        }
        d = { tp: a, nen: b };
        kho.set(ma, d);
      }
      dang = new PhoXua(g, ma, d.tp, d.nen, nam, dd);
    },
    thoat: () => dang?.thoat() ?? false,
    dong() {
      dang?.huy();
      dang = null;
    },
  });
}
