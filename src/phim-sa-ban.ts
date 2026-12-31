// Màn «Phim sa bàn»: kho phim của các trận có sa đồ và trình chiếu. Phim được dựng
// tại máy người xem từ hồ sơ trận (src/phim/), không phải tệp video tải về.
import "./phim-sa-ban.css";
import { napBanDoNho, chieuBanDoNho, type BanDoNho } from "./ban-do-nho";
import { svgNet } from "./bieu-tuong";
import { chepLienKet } from "./chep-lien-ket";
import { dangKyManHinh, dongManHinh, ghiDiaChi } from "./man-hinh";
import { escVan } from "./popup-noi-dung";
import { normalizeVi } from "./search";
import { esc } from "./util/html";
import { arr, num, rec, str } from "./types/parse";
import { TrongTran } from "./phim/am-thanh";
import { BoVeSaBan, type MayQuay } from "./phim/bo-ve";
import { MAU_PHE, boDiaChi, canhTai, doDon, dungPhim, ghiDiaHinh, mayLinh, mayTai, napPhong, veKhung, type TuyChonVe } from "./phim/canh";
import { docTran, type DoDai, type KichBan, type TranPhim } from "./phim/kich-ban";
import { moTaHinh, napHinhTran } from "./phim/hinh-dung";
import { veMauHinh } from "./phim/mo-hinh-phim";
import type { MauPhe } from "./phim/hinh-linh";
import type { Nen } from "./phim/nen";
import { napChiMucDiaHinh, napDiaHinhThat } from "./phim/dia-hinh-that";
import { giongViet } from "./doc-to";

interface MucPhim {
  id: string;
  ten: string;
  nam: number;
  namHien: string;
  diaDiem: string;
  viTri: [number, number] | null;
  tim: string;
}

interface LoatPhim {
  id: string;
  ten: string;
  phim: MucPhim[];
}

const GOC_DL = `${import.meta.env.BASE_URL}data/`;
const KY = [
  { id: "", ten: "Tất cả", tu: -9999, den: 9999 },
  { id: "1", ten: "Trước 1400", tu: -9999, den: 1399 },
  { id: "2", ten: "1400 – 1857", tu: 1400, den: 1857 },
  { id: "3", ten: "1858 – 1944", tu: 1858, den: 1944 },
  { id: "4", ten: "1945 – 1954", tu: 1945, den: 1954 },
  { id: "5", ten: "1955 – 1975", tu: 1955, den: 1975 },
  { id: "6", ten: "Sau 1975", tu: 1976, den: 9999 },
];

let muc: MucPhim[] | null = null;
let loat: LoatPhim[] = [];
let banDo: BanDoNho | null = null;
let goc: HTMLElement | null = null;
let phong: Phong | null = null;
let io: IntersectionObserver | null = null;
let loc = { ky: "", chu: "", loat: "" };
let cuon = 0;
let tuChuyen = true;

const napJson = async (duong: string): Promise<unknown> => {
  const r = await fetch(GOC_DL + duong);
  if (!r.ok) throw new Error(`${duong}: ${r.status}`);
  return r.json();
};

async function napMuc(): Promise<void> {
  const [ds, ix, bd, lo] = await Promise.all([
    napJson("overlays/chien-dich-tran-danh.json"),
    napJson("battles/_index.json"),
    napBanDoNho(),
    napJson("phim/loat.json").catch(() => ({})),
  ]);
  const co = new Set(arr(rec(ix).ids, (x) => str(x)));
  banDo = bd;
  muc = arr(rec(ds).items, (x): MucPhim => {
    const r = rec(x);
    const lon = num(r.lon);
    const lat = num(r.lat);
    const ten = str(r.ten);
    const diaDiem = str(r.dia_diem);
    const namHien = str(r.nam_hien_thi) || str(r.nam);
    return {
      id: str(r.id),
      ten,
      nam: num(r.nam) ?? 0,
      namHien,
      diaDiem,
      viTri: lon !== null && lat !== null ? chieuBanDoNho(lon, lat) : null,
      tim: normalizeVi(`${ten} ${namHien} ${diaDiem} ${str(r.chi_huy)}`),
    };
  })
    .filter((m) => co.has(m.id))
    .sort((a, b) => a.nam - b.nam || a.ten.localeCompare(b.ten, "vi"));
  const theoMa = new Map(muc.map((m) => [m.id, m]));
  loat = arr(rec(lo).items, (x): LoatPhim => {
    const r = rec(x);
    return { id: str(r.id), ten: str(r.ten), phim: arr(r.phim, (k) => theoMa.get(str(k))).filter((m): m is MucPhim => !!m) };
  });
}

/** Loạt đầu tiên chứa phim, hoặc loạt người xem vừa mở. */
const loatCua = (id: string): LoatPhim | undefined => {
  const co = loat.filter((l) => l.phim.some((m) => m.id === id));
  return co.find((l) => l.id === loc.loat) ?? co[0];
};

const napTran = async (id: string): Promise<TranPhim> => {
  const [raw, that, hinh] = await Promise.all([napJson(`battles/${encodeURIComponent(id)}.json`), napDiaHinhThat(id), napHinhTran(id)]);
  return docTran(raw, that, hinh);
};

// ── Kho phim ──

const anh = new Map<string, HTMLCanvasElement>();
let hangDoi: string[] = [];
let dangVe = false;
let boVeNho: BoVeSaBan | null = null;

/** Hình thẻ là một khung của chính phim đó, chọn ở cảnh có nhiều đoàn quân nhất. */
async function veHangDoi(): Promise<void> {
  if (dangVe) return;
  dangVe = true;
  try {
    for (let id = hangDoi.shift(); id !== undefined; id = hangDoi.shift()) {
      const o = goc?.querySelector<HTMLElement>(`[data-hinh="${id}"]`);
      if (!o || o.firstElementChild) continue;
      const tran = await napTran(id).catch(() => null);
      if (!tran || !o.isConnected) continue;
      const { kb, nen } = dungPhim(tran, "vua", 0.6);
      boVeNho ??= new BoVeSaBan();
      boVeNho.datCo(400, 225);
      const c = document.createElement("canvas");
      c.width = 400;
      c.height = 225;
      const g = c.getContext("2d");
      const canh = kb.canh.filter((x) => x.kieu === "buoc").sort((a, b) => b.doan.length - a.doan.length)[0];
      if (!g || !canh) continue;
      veKhung(g, boVeNho, kb, nen, canh.bat + canh.dai * 0.72, 400, 225, {
        muiTen: true, nhan: false, phuDe: false, the: false, mayRieng: null, banDo: null, viTri: null,
      });
      anh.set(id, c);
      if (o.isConnected) o.replaceChildren(c);
      await new Promise((xong) => setTimeout(xong, 30));
    }
  } finally {
    dangVe = false;
  }
}

const khoangNam = (l: LoatPhim): string => {
  const [a, b] = [l.phim[0]?.nam, l.phim[l.phim.length - 1]?.nam];
  return a === b ? `${a}` : `${a} – ${b}`;
};

const dsLoc = (): MucPhim[] => {
  const q = normalizeVi(loc.chu);
  const k = KY.find((x) => x.id === loc.ky) ?? KY[0];
  const l = loat.find((x) => x.id === loc.loat);
  return (l?.phim ?? muc ?? []).filter((m) => m.nam >= k.tu && m.nam <= k.den && (!q || m.tim.includes(q)));
};

function veKho(): void {
  if (!goc || !muc) return;
  phong?.dong();
  phong = null;
  goc.classList.remove("ph-dang-chieu");
  goc.innerHTML = `<div class="mh-trong"><header class="nv-dau"><div><h2>Phim sa bàn</h2>
      <p>${muc.length} trận đánh và chiến dịch dựng thành phim sa bàn ba chiều, có phụ đề, máy quay và tiếng trống trận.</p></div>
      <label class="nv-tim">${svgNet("tim-kiem", 20)}<input type="search" value="${esc(loc.chu)}" placeholder="Ví dụ: Bạch Đằng, 1954" aria-label="Tìm phim theo tên trận, năm hoặc địa danh"></label></header>
    <div class="nv-truc tr-loai" role="group" aria-label="Giai đoạn">${KY.map((k) => `<button type="button" class="nv-ky" data-ky="${k.id}" aria-pressed="${k.id === loc.ky}">${k.ten}</button>`).join("")}</div>
    <section class="ph-loat" aria-label="Xem theo loạt"><h3>Xem theo loạt</h3><div>${loat.map((l) => `<button type="button" class="ph-loat-the" data-loat="${esc(l.id)}" aria-pressed="${l.id === loc.loat}"><b>${escVan(l.ten)}</b><small>${l.phim.length} phần · ${escVan(khoangNam(l))}</small></button>`).join("")}</div></section>
    <p class="ph-dem" id="ph-dem" role="status"></p>
    <div class="ph-luoi" id="ph-ds"></div></div>`;
  veLuoi();
  goc.scrollTop = cuon;
}

function veLuoi(): void {
  const o = goc?.querySelector("#ph-ds");
  if (!o) return;
  io?.disconnect();
  hangDoi = [];
  const ds = dsLoc();
  const dem = goc?.querySelector("#ph-dem");
  const l = loat.find((x) => x.id === loc.loat);
  if (dem) dem.textContent = l ? `${l.ten}: ${ds.length} phần, xếp theo thời gian` : `${ds.length} phim`;
  o.innerHTML =
    ds.map((m) => `<button type="button" class="ph-the" data-phim="${esc(m.id)}"><span class="ph-hinh"><span data-hinh="${esc(m.id)}"></span><i aria-hidden="true"></i><em>${escVan(m.namHien)}</em></span>
      <span class="ph-chu">${l && !loc.chu ? `<small>Phần ${l.phim.indexOf(m) + 1}</small>` : ""}<b>${escVan(m.ten)}</b><small>${escVan(m.diaDiem)}</small></span></button>`).join("") ||
    `<p class="mh-tai">Không có phim khớp với từ đã gõ.</p>`;
  io = new IntersectionObserver((muc2) => {
    for (const x of muc2) {
      const h = x.target as HTMLElement;
      const id = h.dataset.hinh ?? "";
      if (!x.isIntersecting) hangDoi = hangDoi.filter((k) => k !== id);
      else if (!h.firstElementChild) hangDoi.push(id);
    }
    void veHangDoi();
  }, { root: goc, rootMargin: "160px" });
  for (const h of o.querySelectorAll<HTMLElement>("[data-hinh]")) {
    const san = anh.get(h.dataset.hinh ?? "");
    if (san) h.append(san);
    else io.observe(h);
  }
}

// ── Phòng chiếu ──

type CheDo = "phim" | "kham-pha" | "linh";
const TOC = [0.5, 1, 1.5, 2];
const BE_RONG = [480, 640, 800, 960, 1120, 1280];
const gioPhut = (s: number): string => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

const ICON = {
  chay: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M7 4.5v15l13-7.5z"/></svg>`,
  dung: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M6 4.5h4.2v15H6zM13.8 4.5H18v15h-4.2z"/></svg>`,
  truoc: `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M5 5h2.6v14H5zM20 5v14L9 12z"/></svg>`,
  sau: `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M16.4 5H19v14h-2.6zM4 5l11 7L4 19z"/></svg>`,
};

class Phong {
  private kb!: KichBan;
  private nen!: Nen;
  private bv = new BoVeSaBan();
  private trong = new TrongTran();
  private c!: HTMLCanvasElement;
  private g!: CanvasRenderingContext2D;
  private nho!: HTMLCanvasElement;
  private t = 0;
  private toc = 1;
  private chay = false;
  private che: CheDo = "phim";
  private may: MayQuay | null = null;
  /** Chỗ bản đồ nhỏ đè lên khung phim; phim ghi ra tệp không có bản đồ này. */
  private oNho: TuyChonVe["oNho"] = null;
  private doDai: DoDai = "vua";
  private doc = false;
  private bat = { muiTen: true, nhan: true, phuDe: true, am: false, doc: false };
  private raf = 0;
  private demNguoc = 0;
  private truoc = 0;
  private nac = 3;
  private do: number[] = [];
  private cu = -1;
  private daDoc = "";
  private song = true;
  private ghi: MediaRecorder | null = null;
  private ro: ResizeObserver | null = null;

  constructor(private o: HTMLElement, private m: MucPhim) {}

  async mo(): Promise<void> {
    const tran = await napTran(this.m.id);
    // Canvas không tự nạp phông: thiếu bước này chữ có dấu rơi về phông dự phòng.
    await napPhong();
    if (!this.song) return;
    ({ kb: this.kb, nen: this.nen } = dungPhim(tran, this.doDai, 1.6));
    this.khung(tran);
    const g = this.c.getContext("2d");
    if (!g) throw new Error("Trình duyệt không cấp canvas 2D");
    this.g = g;
    this.ro = new ResizeObserver(() => this.datCo());
    this.ro.observe(this.c.parentElement as HTMLElement);
    this.datCo();
    this.datChay(!matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  private khung(tran: TranPhim): void {
    const phe = tran.noiChien ? "vang" : "do";
    const nut = (lam: string, chu: string, bat: boolean): string => `<button type="button" class="ph-tat" data-lam="${lam}" aria-pressed="${bat}">${chu}</button>`;
    const nguon = [...new Set([...tran.nguon, ...tran.buoc.flatMap((b) => b.nguon), ...tran.trich.map((t) => t.nguon)].filter(Boolean))];
    this.o.innerHTML = `<div class="ph-phong">
      <div class="ph-tren"><button type="button" class="nv-nut" data-lam="ve">← Kho phim</button><h2>${escVan(tran.ten)}${tran.nhap ? ` <span class="draft-badge">Bản nháp — đang kiểm chứng nguồn</span>` : ""}</h2>
        <span><button type="button" class="nv-nut" data-lam="sa-do">${svgNet("kiem", 18)} Sa đồ và nguồn</button><button type="button" class="nv-nut" data-lam="chep">Chép liên kết</button></span></div>
      <div class="ph-san"><div class="ph-man"><canvas class="ph-c" tabindex="0" role="img" aria-label="Phim sa bàn ${esc(tran.ten)}. Lời dẫn đầy đủ nằm ở danh sách cảnh."></canvas>
          <canvas class="ph-nho" width="200" height="120" aria-hidden="true"></canvas></div>
        <div class="ph-dk"><input type="range" class="ph-tua" min="0" max="1000" value="0" aria-label="Vị trí trong phim">
          <div class="ph-hang"><button type="button" class="ph-tron" data-lam="truoc" aria-label="Cảnh trước">${ICON.truoc}</button>
            <button type="button" class="ph-tron ph-chinh" data-lam="chay"></button>
            <button type="button" class="ph-tron" data-lam="sau" aria-label="Cảnh sau">${ICON.sau}</button>
            <output class="ph-gio"></output>
            <button type="button" class="ph-tat" data-lam="toc" aria-label="Tốc độ phát">1×</button>
            <span class="ph-nhom" role="group" aria-label="Độ dài phim">${nut("dai:ngan", "Bản 1 phút", false)}${nut("dai:vua", "Bản thường", true)}${nut("dai:day-du", "Lời dẫn đầy đủ", false)}</span>
            <span class="ph-nhom" role="group" aria-label="Góc máy">${nut("che:phim", "Theo phim", true)}${nut("che:kham-pha", "Tự khám phá", false)}${nut("che:linh", "Theo đoàn quân", false)}</span>
            <span class="ph-nhom" role="group" aria-label="Lớp hiện trên phim">${nut("bat:muiTen", "Mũi tên", true)}${nut("bat:nhan", "Nhãn", true)}${nut("bat:phuDe", "Phụ đề", true)}${nut("bat:am", "Trống trận", false)}${nut("bat:doc", "Đọc lời dẫn", false)}${loatCua(this.m.id) ? nut("tu-chuyen", "Tự chuyển phần", tuChuyen) : ""}</span>
            <span class="ph-nhom">${nut("khung-doc", "Khung dọc", false)}<button type="button" class="ph-tat" data-lam="toan">Toàn màn hình</button><button type="button" class="ph-tat" data-lam="tai">Tải video</button></span></div>
          <p class="ph-bao" role="status"></p>${this.khoiLoat()}</div></div>
      <aside class="ph-ben"><p class="ph-chu-giai"><i style="background:${MAU_PHE.xanh.sang}"></i>${tran.noiChien ? "Bên thứ nhất" : "Quân ta"} <i style="background:${MAU_PHE[phe].sang}"></i>${tran.noiChien ? "Bên thứ hai" : "Đối phương"}</p>
        <h3>Các cảnh</h3><ol class="ph-canh"></ol>
        <details class="ph-nguon" open><summary>Nguồn của phim (${nguon.length})</summary><ul>${nguon.map((n) => {
          const u = n.match(/https?:\/\/[^\s)]+/)?.[0];
          return `<li>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${escVan(boDiaChi(n) || u)}</a>` : escVan(n)}</li>`;
        }).join("")}</ul></details>
        <details class="ph-nguon" data-khoi="hinh" hidden><summary>Hình dựng trong phim và căn cứ</summary><ul class="ph-dung"></ul></details>
        <details class="ph-nguon"><summary>Địa hình và phần minh hoạ</summary><p class="ph-ghi">${tran.that ? escVan(ghiDiaHinh(tran.that)) : `Nền dựng theo sa đồ. ${escVan(tran.ghiChu)}`} Ruộng, cây và số hình lính là minh hoạ, không theo tỉ lệ.</p>
        <p class="ph-ghi ph-nguon-nen"></p></details></aside></div>`;
    const lay = <T extends Element>(s: string): T => {
      const x = this.o.querySelector<T>(s);
      if (!x) throw new Error(`Thiếu ${s}`);
      return x;
    };
    if (tran.that)
      void napChiMucDiaHinh().then((ix) => {
        const o = this.o.querySelector(".ph-nguon-nen");
        if (o && ix?.nguon.length) o.textContent = `Nguồn của nền địa hình: ${ix.nguon.map(boDiaChi).join("; ")}.`;
      });
    void this.dsHinh();
    this.c = lay<HTMLCanvasElement>(".ph-c");
    this.nho = lay<HTMLCanvasElement>(".ph-nho");
    this.dsCanh();
    lay<HTMLInputElement>(".ph-tua").addEventListener("input", (e) => this.den((Number((e.target as HTMLInputElement).value) / 1000) * this.kb.dai));
    this.c.addEventListener("pointerdown", (e) => this.keo(e));
    this.c.addEventListener("wheel", (e) => {
      e.preventDefault();
      this.phongTo(e.deltaY > 0 ? 1.12 : 1 / 1.12);
    }, { passive: false });
    this.nho.addEventListener("click", (e) => {
      const r = this.nho.getBoundingClientRect();
      const m = { ...this.mayRieng(), x: ((e.clientX - r.left) / r.width) * 1000, y: ((e.clientY - r.top) / r.height) * 600 };
      this.datChe("kham-pha");
      this.may = m;
      this.ve();
    });
    this.o.querySelector<HTMLButtonElement>("[data-lam='bat:doc']")!.classList.add("can-giong");
    if (!("MediaRecorder" in window) || !this.c.captureStream) this.o.querySelector<HTMLButtonElement>("[data-lam=tai]")!.hidden = true;
    if (!document.fullscreenEnabled) this.o.querySelector<HTMLButtonElement>("[data-lam=toan]")!.hidden = true;
  }

  /** Vị trí của phim trong loạt và lối sang phần trước, phần sau. */
  private khoiLoat(): string {
    const l = loatCua(this.m.id);
    if (!l) return "";
    const i = l.phim.findIndex((m) => m.id === this.m.id);
    const nut = (m: MucPhim | undefined, chu: string): string => (m ? `<button type="button" class="nv-nut" data-phim="${esc(m.id)}"><small>${chu}</small>${escVan(m.ten)}</button>` : "");
    return `<nav class="ph-loat-dk" aria-label="Loạt phim"><p><b>${escVan(l.ten)}</b> Phần ${i + 1} trên ${l.phim.length}</p>
      <div>${nut(l.phim[i - 1], "Phần trước")}${nut(l.phim[i + 1], "Phần sau")}</div></nav>`;
  }

  /** Hết phim thì đếm ngược sang phần sau của loạt; bấm «Dừng lại» hoặc phát lại thì thôi. */
  private moiPhanSau(): void {
    const l = loatCua(this.m.id);
    const sau = l?.phim[l.phim.findIndex((m) => m.id === this.m.id) + 1];
    if (!sau || this.ghi || !tuChuyen) return;
    const o = this.o.querySelector(".ph-man");
    if (!o) return;
    this.boMoi();
    o.insertAdjacentHTML("beforeend", `<div class="ph-moi" role="status"><p>Phần sau: <b>${escVan(sau.ten)}</b></p><p>Tự chuyển sau <output>8</output> giây</p>
      <button type="button" class="nv-nut" data-phim="${esc(sau.id)}">Xem ngay</button><button type="button" class="nv-nut" data-lam="o-lai">Dừng lại</button></div>`);
    let con = 8;
    this.demNguoc = window.setInterval(() => {
      con--;
      const s = o.querySelector(".ph-moi output");
      if (s) s.textContent = String(con);
      if (con > 0) return;
      this.boMoi();
      void chieu(sau);
    }, 1000);
  }

  private boMoi(): void {
    window.clearInterval(this.demNguoc);
    this.o.querySelector(".ph-moi")?.remove();
  }

  /** Từng hình quân, khí tài, công trình của phim: dáng đã dựng, mô tả theo tư liệu, mức chắc chắn. */
  private async dsHinh(): Promise<void> {
    const h = this.kb.tran.hinh;
    const khoi = this.o.querySelector<HTMLDetailsElement>("[data-khoi=hinh]");
    if (!h || !khoi) return;
    const thay = new Map<string, { khoa: string; tp: string; phe: MauPhe }>();
    const doan = this.kb.canh.flatMap((c) => c.doan);
    for (const d of doan) {
      if (d.mh && !thay.has(d.mh.khoa)) thay.set(d.mh.khoa, { khoa: d.mh.khoa, tp: d.mh.tp, phe: d.phe });
    }
    // Voi, thuyền, ngựa mang lính của phe: nêu cả trang phục của lính đó.
    for (const d of doan) if (d.mh?.tp && !thay.has(d.mh.tp) && !["tang", "may-bay", "cao-xa", "phao"].includes(d.loai)) thay.set(d.mh.tp, { khoa: d.mh.tp, tp: "", phe: d.phe });
    for (const t of this.kb.thanh) if (t.hinh && !thay.has(t.hinh.khoa)) thay.set(t.hinh.khoa, { khoa: t.hinh.khoa, tp: "", phe: "xanh" });
    const MUC = { "co-nguon": "Có nguồn mô tả", "suy-tu-thoi-ky": "Suy từ thời kỳ", "chua-ro": "Chưa rõ, dựng theo loại gần nhất" };
    const ds = (await Promise.all([...thay.values()].map(async (k) => ({ ...k, m: await moTaHinh(h, k.khoa) })))).filter((k) => k.m);
    if (!this.song) return;
    const lk = (n: string): string => {
      const u = n.match(/https?:\/\/[^\s)]+/)?.[0];
      return u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${escVan(boDiaChi(n) || u)}</a>` : escVan(n);
    };
    const chiTiet = h.chi_tiet.map((c) => {
      const u = c.match(/https?:\/\/[^\s),]+/)?.[0];
      return `<li>${escVan(c.replace(/\s*—?\s*https?:\/\/[^\s),]+/g, ""))}${u ? ` <a href="${esc(u)}" target="_blank" rel="noopener noreferrer">Mở nguồn</a>` : ""}</li>`;
    });
    const o = khoi.querySelector(".ph-dung");
    if (!o) return;
    o.innerHTML = ds.map((k, i) => `<li><canvas width="176" height="176" data-hinh-so="${i}" role="img" aria-label="Hình dựng: ${esc(k.m?.ten ?? "")}"></canvas><div><b>${escVan(k.m?.ten ?? "")}</b><small class="ph-muc" data-muc="${k.m?.muc}">${MUC[k.m?.muc ?? "chua-ro"]}</small><p>${escVan(k.m?.ta ?? "")}</p>${k.m?.nguon.length ? `<details><summary>Nguồn (${k.m.nguon.length})</summary><ul>${k.m.nguon.map((n) => `<li>${lk(n.ten)}${n.trich ? `: «${escVan(n.trich)}»` : ""}</li>`).join("")}</ul></details>` : ""}</div></li>`).join("");
    if (chiTiet.length) o.insertAdjacentHTML("afterend", `<h4>Chi tiết của trận theo tư liệu</h4><ul>${chiTiet.join("")}</ul>`);
    o.insertAdjacentHTML("beforebegin", `<p class="ph-ghi">Hình trong phim là khối giản lược. Màu đế, màu cờ hiệu chỉ phe, không phải màu quân phục; tỉ lệ người, xe, thuyền phóng lớn so với bản đồ.</p>`);
    khoi.hidden = false;
    const ve = (goc: number): void => ds.forEach((k, i) => {
      const c = o.querySelector<HTMLCanvasElement>(`[data-hinh-so="${i}"]`);
      if (c) veMauHinh(c, k.khoa, k.tp, k.phe, this.kb.tran.id, goc);
    });
    khoi.addEventListener("toggle", () => khoi.open && ve(2.5));
    o.addEventListener("pointermove", (e) => {
      const c = (e.target as Element).closest<HTMLCanvasElement>("canvas[data-hinh-so]");
      const k = c && ds[Number(c.dataset.hinhSo)];
      if (c && k) veMauHinh(c, k.khoa, k.tp, k.phe, this.kb.tran.id, 2.5 + ((e as PointerEvent).offsetX / c.clientWidth - 0.5) * 6.28);
    });
  }

  private dsCanh(): void {
    const o = this.o.querySelector(".ph-canh");
    if (!o) return;
    const con = [...this.kb.tran.buoc];
    /** Bản ngắn bỏ bớt bước, nên lấy lời theo tên bước chứ không theo thứ tự cảnh. */
    const loiBuoc = (ten: string): string => con.splice(0, con.findIndex((b) => b.tieuDe === ten) + 1).pop()?.moTa ?? "";
    o.innerHTML = this.kb.canh.map((c, i) => {
      const ten = c.kieu === "mo" ? "Mở đầu" : c.kieu === "trich" ? "Sử liệu" : c.kieu === "ket" ? "Kết quả" : c.tieuDe;
      const loi = c.kieu === "buoc" ? loiBuoc(c.tieuDe) : c.kieu === "ket" ? this.kb.tran.ketQua : c.trich ? `«${c.trich.doan}» (${c.trich.sach})` : "";
      return `<li><button type="button" data-canh="${i}"><b>${escVan(ten)}</b><small>${gioPhut(c.bat)}</small></button>${loi ? `<details><summary>Lời dẫn</summary><p>${escVan(loi)}</p></details>` : ""}</li>`;
    }).join("");
    this.cu = -1;
  }

  private datCo(): void {
    if (this.ghi) return;
    const r = this.c.getBoundingClientRect();
    const tl = Math.min(devicePixelRatio || 1, 2);
    const w = Math.max(320, Math.min(this.doc ? 720 : 1600, Math.round(r.width * tl)));
    this.c.width = w;
    this.c.height = Math.round(this.doc ? (w * 16) / 9 : (w * 9) / 16);
    const n = this.nho.getBoundingClientRect();
    const k = w / (r.width || 1);
    this.oNho = n.width ? { x: (n.left - r.left) * k, y: (n.top - r.top) * k, w: n.width * k, h: n.height * k } : null;
    this.ve();
  }

  private mayRieng(): MayQuay {
    return this.may ?? mayTai(this.kb, canhTai(this.kb, this.t), this.t);
  }

  private mayDang(): MayQuay {
    return this.che === "linh" ? mayLinh(this.kb, canhTai(this.kb, this.t), this.t) : this.mayRieng();
  }

  private tuyChon(): TuyChonVe {
    const mayRieng = this.che === "kham-pha" ? this.mayRieng() : null;
    return { ...this.bat, the: true, mayRieng, linh: this.che === "linh", oNho: this.oNho, banDo, viTri: this.m.viTri };
  }

  ve(): void {
    if (!this.g) return;
    const W = this.c.width;
    const H = this.c.height;
    const w = Math.min(W, this.doc ? Math.round(BE_RONG[this.nac] * 0.62) : BE_RONG[this.nac]);
    this.bv.datCo(w, Math.round((w * H) / W));
    const a = performance.now();
    veKhung(this.g, this.bv, this.kb, this.nen, this.t, W, H, this.tuyChon());
    this.canhBeRong(performance.now() - a);
    this.veNho();
    this.capNhat();
  }

  /** Giữ mỗi khung trong khoảng 18–40 ms bằng cách đổi bề rộng ảnh dựng. */
  private canhBeRong(ms: number): void {
    if (!this.chay) return;
    this.do.push(ms);
    const giuaCua = (ds: number[]): number => [...ds].sort((a, b) => a - b)[ds.length >> 1];
    // Chậm gấp đôi mức cho phép thì hạ ngay sau ba khung: chờ đủ mười hai khung ở máy
    // yếu là nhiều giây hình đứng.
    if (this.do.length >= 3 && this.nac > 0 && giuaCua(this.do) > 80) {
      const cham = giuaCua(this.do);
      this.do = [];
      this.nac = Math.max(0, this.nac - (cham > 160 ? 2 : 1));
      return;
    }
    if (this.do.length < 12) return;
    const giua = giuaCua(this.do);
    this.do = [];
    if (giua > 40 && this.nac > 0) this.nac--;
    else if (giua < 18 && this.nac < BE_RONG.length - 1) this.nac++;
  }

  private veNho(): void {
    // Tấm mở đầu và tấm kết quả có bản đồ Việt Nam: hình thu nhỏ không được che hai quần đảo.
    const kieu = this.kb.canh[canhTai(this.kb, this.t)].kieu;
    this.nho.style.visibility = kieu === "mo" || kieu === "ket" ? "hidden" : "";
    const g = this.nho.getContext("2d");
    if (!g) return;
    const k = 200 / 1000;
    g.drawImage(this.nen.anhNho, 0, 0, 200, 120);
    const i = canhTai(this.kb, this.t);
    for (const d of this.kb.canh[i].doan) {
      g.fillStyle = MAU_PHE[d.phe].sang;
      g.strokeStyle = "#fff";
      g.beginPath();
      g.arc(d.den[0] * k, d.den[1] * k, 3.4, 0, 7);
      g.fill();
      g.stroke();
    }
    const m = this.mayDang();
    g.save();
    g.translate(m.x * k, m.y * k);
    g.rotate(m.xoay);
    g.strokeStyle = "#fff";
    g.lineWidth = 1.5;
    g.strokeRect((-m.rong * k) / 2, (-m.rong * k) / 3.4, m.rong * k, (m.rong * k) / 1.7);
    g.restore();
  }

  private capNhat(): void {
    const tua = this.o.querySelector<HTMLInputElement>(".ph-tua");
    if (tua) {
      tua.value = String(Math.round((this.t / this.kb.dai) * 1000));
      tua.setAttribute("aria-valuetext", `${gioPhut(this.t)} trên ${gioPhut(this.kb.dai)}`);
    }
    const gio = this.o.querySelector(".ph-gio");
    if (gio) gio.textContent = `${gioPhut(this.t)} / ${gioPhut(this.kb.dai)}`;
    const i = canhTai(this.kb, this.t);
    if (i === this.cu) return;
    this.cu = i;
    const ds = this.o.querySelector<HTMLElement>(".ph-canh");
    ds?.querySelectorAll<HTMLElement>("[data-canh]").forEach((b, k) => {
      if (k === i) {
        b.setAttribute("aria-current", "true");
        const li = b.parentElement as HTMLElement;
        ds.scrollTo({ top: li.offsetTop - ds.clientHeight / 3 });
      } else b.removeAttribute("aria-current");
    });
  }

  private datChay(v: boolean): void {
    if (v) this.boMoi();
    if (v && this.t >= this.kb.dai - 0.05) this.t = 0;
    this.chay = v;
    if (v && this.ghi?.state === "paused") this.ghi.resume();
    if (!v && this.ghi?.state === "recording") this.ghi.pause();
    const b = this.o.querySelector<HTMLElement>("[data-lam=chay]");
    if (b) {
      b.innerHTML = v ? ICON.dung : ICON.chay;
      b.setAttribute("aria-label", v ? "Tạm dừng" : "Phát phim");
    }
    cancelAnimationFrame(this.raf);
    if (!v) {
      this.trong.tat();
      if ("speechSynthesis" in window) speechSynthesis.cancel();
      this.daDoc = "";
      return this.ve();
    }
    if (this.bat.am) this.trong.bat();
    this.truoc = performance.now();
    this.raf = requestAnimationFrame((n) => this.nhip(n));
  }

  private nhip(n: number): void {
    if (!this.chay || !this.song) return;
    // Dấu thời gian của khung đầu có thể sớm hơn lúc bấm phát.
    const dt = Math.max(0, Math.min(0.12, (n - this.truoc) / 1000)) * this.toc;
    this.truoc = n;
    const c = this.kb.canh[canhTai(this.kb, this.t)];
    if (!this.choGiong(c, dt)) this.t += dt;
    if (this.bat.am) this.trong.chay(doDon(this.kb, this.t));
    if (this.t >= this.kb.dai) {
      this.t = this.kb.dai - 0.01;
      this.datChay(false);
      if (this.ghi) this.ghi.stop();
      else this.moiPhanSau();
      return;
    }
    this.ve();
    this.raf = requestAnimationFrame((k) => this.nhip(k));
  }

  /** Đọc phụ đề đang hiện; trả true khi phải giữ phim chờ giọng đọc xong câu. */
  private choGiong(c: KichBan["canh"][number], dt: number): boolean {
    const giong = this.bat.doc ? giongViet() : null;
    if (!giong) return false;
    const u = this.t - c.bat;
    const p = c.phuDe.find((x) => u >= x.tu && u < x.den);
    if (!p) return speechSynthesis.speaking;
    if (this.daDoc !== p.chu) {
      this.daDoc = p.chu;
      const l = new SpeechSynthesisUtterance(p.chu);
      l.voice = giong;
      l.lang = giong.lang;
      l.rate = this.toc;
      speechSynthesis.speak(l);
      return false;
    }
    return u + dt >= p.den && speechSynthesis.speaking;
  }

  den(t: number): void {
    this.t = Math.max(0, Math.min(this.kb.dai - 0.01, t));
    this.daDoc = "";
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    if (!this.chay) this.ve();
  }

  /** Thời điểm bắt đầu của cảnh thứ `i`. */
  moc(i: number): number {
    return this.kb.canh[i].bat;
  }

  private sangCanh(k: number): void {
    const i = Math.max(0, Math.min(this.kb.canh.length - 1, canhTai(this.kb, this.t) + k));
    this.den(this.kb.canh[i].bat + 0.01);
  }

  private datChe(v: CheDo): void {
    if (v === "kham-pha") this.may = { ...this.mayDang() };
    this.che = v;
    if (v !== "kham-pha") this.may = null;
    for (const b of this.o.querySelectorAll<HTMLElement>("[data-lam^='che:']")) b.setAttribute("aria-pressed", String(b.dataset.lam === `che:${v}`));
    this.bao(v === "kham-pha" ? "Kéo để xoay, giữ phím Shift và kéo để dời, lăn chuột để phóng. Bấm bản đồ nhỏ để bay tới chỗ khác." : "");
    if (!this.chay) this.ve();
  }

  private phongTo(k: number): void {
    if (this.che !== "kham-pha") this.datChe("kham-pha");
    if (this.may) this.may.rong = Math.max(60, Math.min(1300, this.may.rong * k));
    if (!this.chay) this.ve();
  }

  private keo(e: PointerEvent): void {
    const x0 = e.clientX;
    const y0 = e.clientY;
    const doi = e.shiftKey;
    let da = false;
    let m0: MayQuay | null = null;
    this.c.setPointerCapture(e.pointerId);
    const di = (k: PointerEvent): void => {
      const dx = k.clientX - x0;
      const dy = k.clientY - y0;
      if (!da && Math.hypot(dx, dy) < 6) return;
      if (!da) {
        da = true;
        if (this.che !== "kham-pha") this.datChe("kham-pha");
        m0 = { ...this.mayRieng() };
      }
      if (!m0) return;
      const r = this.c.getBoundingClientRect();
      if (doi) {
        const ti = m0.rong / r.width;
        const s = Math.sin(m0.xoay);
        const c = Math.cos(m0.xoay);
        this.may = { ...m0, x: m0.x - (dx * c - dy * 1.6 * s) * ti, y: m0.y - (dx * s + dy * 1.6 * c) * ti };
      } else this.may = { ...m0, xoay: m0.xoay - (dx / r.width) * 2.6, doc: Math.max(0.16, Math.min(1.3, m0.doc + (dy / r.height) * 1.1)) };
      this.may.x = Math.max(0, Math.min(1000, this.may.x));
      this.may.y = Math.max(0, Math.min(600, this.may.y));
      if (!this.chay) this.ve();
    };
    const het = (k: PointerEvent): void => {
      this.c.removeEventListener("pointermove", di);
      this.c.removeEventListener("pointerup", het);
      this.c.removeEventListener("pointercancel", het);
      // Trình duyệt huỷ con trỏ khi ngón tay cuộn trang; đó không phải cú chạm.
      if (!da && k.type === "pointerup") this.datChay(!this.chay);
    };
    this.c.addEventListener("pointermove", di);
    this.c.addEventListener("pointerup", het);
    this.c.addEventListener("pointercancel", het);
  }

  phim(e: KeyboardEvent): void {
    if ((e.target as HTMLElement).closest("button,input,summary") || e.ctrlKey || e.metaKey || e.altKey) return;
    const lam: Record<string, () => void> = {
      " ": () => this.datChay(!this.chay),
      ArrowLeft: () => this.sangCanh(-1),
      ArrowRight: () => this.sangCanh(1),
      "+": () => this.phongTo(1 / 1.2),
      "-": () => this.phongTo(1.2),
    };
    if (!lam[e.key]) return;
    e.preventDefault();
    lam[e.key]();
  }

  private bao(chu: string): void {
    const o = this.o.querySelector(".ph-bao");
    if (o) o.textContent = chu;
  }

  /** Ghi phim theo thời gian thực từ chính khung đang chiếu. */
  private taiVideo(): void {
    if (this.ghi) return this.ghi.stop();
    const kieu = ["video/mp4;codecs=avc1.42E01F,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"].find((k) => MediaRecorder.isTypeSupported(k));
    if (!kieu) return this.bao("Trình duyệt này không ghi được video.");
    this.datChay(false);
    this.oNho = null;
    this.c.width = this.doc ? 720 : 1280;
    this.c.height = this.doc ? 1280 : 720;
    if (this.bat.am) this.trong.bat();
    const luong = this.c.captureStream(30);
    const tieng = this.bat.am ? this.trong.luong() : null;
    if (tieng) luong.addTrack(tieng);
    const manh: Blob[] = [];
    const r = new MediaRecorder(luong, { mimeType: kieu, videoBitsPerSecond: 6e6 });
    this.ghi = r;
    const nut = this.o.querySelector<HTMLElement>("[data-lam=tai]");
    r.ondataavailable = (e) => manh.push(e.data);
    r.onstop = () => {
      this.ghi = null;
      for (const k of luong.getTracks()) k.stop();
      if (nut) nut.textContent = "Tải video";
      if (!this.song) return;
      this.datChay(false);
      this.datCo();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob(manh, { type: kieu.split(";")[0] }));
      a.download = `phim-sa-ban-${this.m.id}${this.doc ? "-doc" : ""}.${kieu.includes("mp4") ? "mp4" : "webm"}`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      this.bao("Đã ghi xong; tệp video nằm trong thư mục tải về.");
    };
    if (nut) nut.textContent = "Dừng ghi và tải";
    this.toc = 1;
    this.ghiToc();
    this.t = 0;
    r.start(1000);
    this.datChay(true);
    this.bao(`Đang ghi theo thời gian thực, khoảng ${gioPhut(this.kb.dai)}. Giữ thẻ này mở.`);
  }

  private ghiToc(): void {
    const b = this.o.querySelector("[data-lam=toc]");
    if (b) b.textContent = `${String(this.toc).replace(".", ",")}×`;
  }

  lam(v: string, b: HTMLElement): void {
    const [a, k] = v.split(":");
    if (a === "chay") this.datChay(!this.chay);
    else if (a === "truoc") this.sangCanh(-1);
    else if (a === "sau") this.sangCanh(1);
    else if (a === "che") this.datChe(k as CheDo);
    else if (a === "toc") {
      this.toc = TOC[(TOC.indexOf(this.toc) + 1) % TOC.length];
      this.ghiToc();
    } else if (a === "bat") {
      const x = k as keyof typeof this.bat;
      this.bat[x] = !this.bat[x];
      b.setAttribute("aria-pressed", String(this.bat[x]));
      if (x === "am") this.bat.am && this.chay ? this.trong.bat() : this.trong.tat();
      if (x === "doc" && !this.bat.doc) speechSynthesis.cancel();
      if (!this.chay) this.ve();
    } else if (a === "dai") {
      if (this.ghi || k === this.doDai) return;
      // Bản ngắn có ít cảnh hơn nên tìm lại cảnh cùng tên; không còn cảnh đó thì về đầu phim.
      const cu = this.kb.canh[canhTai(this.kb, this.t)];
      this.doDai = k as DoDai;
      for (const x of this.o.querySelectorAll<HTMLElement>("[data-lam^='dai:']")) x.setAttribute("aria-pressed", String(x === b));
      this.kb = dungPhim(this.kb.tran, this.doDai, 1.6, this.nen).kb;
      this.boMoi();
      this.dsCanh();
      this.den((this.kb.canh.find((c) => c.kieu === cu.kieu && c.tieuDe === cu.tieuDe)?.bat ?? 0) + 0.01);
    } else if (a === "o-lai") this.boMoi();
    else if (a === "tu-chuyen") {
      tuChuyen = !tuChuyen;
      b.setAttribute("aria-pressed", String(tuChuyen));
      if (!tuChuyen) this.boMoi();
    } else if (a === "khung-doc") {
      if (this.ghi) return;
      this.doc = !this.doc;
      b.setAttribute("aria-pressed", String(this.doc));
      this.o.querySelector(".ph-man")?.classList.toggle("ph-man-doc", this.doc);
      this.datCo();
    } else if (a === "toan") {
      if (document.fullscreenElement) void document.exitFullscreen();
      else void this.o.querySelector(".ph-san")?.requestFullscreen().catch(() => this.bao("Trình duyệt không cho mở toàn màn hình."));
    } else if (a === "tai") this.taiVideo();
    else if (a === "chep") void chepLienKet(b, `phim/${encodeURIComponent(this.m.id)}`);
  }

  dong(): void {
    this.song = false;
    this.chay = false;
    window.clearInterval(this.demNguoc);
    cancelAnimationFrame(this.raf);
    this.ro?.disconnect();
    this.ghi?.stop();
    this.trong.huy();
    if ("speechSynthesis" in window) speechSynthesis.cancel();
  }
}

async function chieu(m: MucPhim): Promise<void> {
  if (!goc) return;
  if (!phong) cuon = goc.scrollTop;
  phong?.dong();
  io?.disconnect();
  hangDoi = [];
  ghiDiaChi(m.id);
  goc.classList.add("ph-dang-chieu");
  goc.innerHTML = `<p class="mh-tai">Đang dựng sa bàn…</p>`;
  goc.scrollTop = 0;
  const p = new Phong(goc, m);
  phong = p;
  try {
    await p.mo();
  } catch (e) {
    console.error("[phim-sa-ban]", e);
    if (phong !== p || !goc) return;
    p.dong();
    goc.innerHTML = `<p class="mh-tai" role="alert">Chưa dựng được phim này. Kiểm tra kết nối rồi mở lại.<br><button type="button" class="nv-nut" data-lam="ve">← Kho phim</button></p>`;
  }
}

function bam(e: Event): void {
  const b = (e.target as Element).closest<HTMLElement>("button");
  if (!b) return;
  const { phim, ky, lam, canh } = b.dataset;
  if (b.dataset.loat) {
    loc.loat = loc.loat === b.dataset.loat ? "" : b.dataset.loat;
    loc.ky = "";
    for (const x of goc?.querySelectorAll<HTMLElement>("[data-loat],[data-ky]") ?? [])
      x.setAttribute("aria-pressed", String(x.dataset.loat ? x.dataset.loat === loc.loat : !x.dataset.ky));
    return veLuoi();
  }
  const m = muc?.find((x) => x.id === phim);
  if (m) return void chieu(m);
  if (ky !== undefined) {
    loc.ky = ky;
    for (const x of goc?.querySelectorAll<HTMLElement>("[data-ky],[data-loat]") ?? []) x.setAttribute("aria-pressed", String(x === b));
    loc.loat = "";
    return veLuoi();
  }
  if (canh !== undefined) return phong?.den(phong.moc(Number(canh)) + 0.01);
  if (lam === "ve") {
    veKho();
    ghiDiaChi("");
  } else if (lam === "sa-do") {
    const id = decodeURIComponent(location.hash.split("/")[1] ?? "");
    dongManHinh();
    window.dispatchEvent(new CustomEvent("sado:mo-tran", { detail: { id } }));
  } else if (lam) phong?.lam(lam, b);
}

export function initPhimSaBan(): void {
  dangKyManHinh({
    id: "phim",
    nhan: "Phim sa bàn",
    async dung(g, con) {
      if (goc !== g) {
        goc = g;
        g.addEventListener("click", bam);
        g.addEventListener("keydown", (e) => phong?.phim(e));
        g.addEventListener("input", (e) => {
          const o = e.target as HTMLInputElement;
          if (o.type !== "search") return;
          loc.chu = o.value;
          veLuoi();
        });
      }
      if (!muc) {
        g.innerHTML = `<p class="mh-tai">Đang tải danh sách phim…</p>`;
        await napMuc().catch(() => undefined);
        if (!g.isConnected) return;
      }
      if (!muc) {
        g.innerHTML = `<p class="mh-tai" role="alert">Chưa tải được danh sách phim. Kiểm tra kết nối rồi mở lại.</p>`;
        return;
      }
      const m = muc.find((x) => x.id === con);
      if (m) await chieu(m);
      else veKho();
    },
    thoat() {
      if (!phong) return false;
      veKho();
      ghiDiaChi("");
      return true;
    },
    dong() {
      phong?.dong();
      phong = null;
      io?.disconnect();
      io = null;
      hangDoi = [];
      goc = null;
      loc = { ky: "", chu: "", loat: "" };
      cuon = 0;
    },
  });
}
