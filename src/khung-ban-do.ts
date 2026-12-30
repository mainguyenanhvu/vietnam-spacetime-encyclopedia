// Khung điều khiển của màn «Bản đồ»: nút chạy qua các thời kỳ, tên thời kỳ dưới thanh
// trượt và bảng «Toàn cảnh thời kỳ». Nội dung bảng là chương trình OpenUI Lang soạn sẵn từ
// kho của trang (scripts/build_thoi_ky.mjs); thư viện OpenUI chỉ tải khi bảng đang mở.
import "./khung-ban-do.css";
import { moDia } from "./hoi-su-lieu";
import type { BanVe } from "./openui/gan";
import { rec, str } from "./types/parse";
import { fetchJson } from "./util/fetch";
import { esc } from "./util/html";

export interface KyBanDo {
  id: string;
  ngan: string;
  nhan: string;
}

const NHIP = 3600;
const RONG_MO_SAN = 1200;
const KHOA = "bkvn-bang-thoi-ky";
const ICON = {
  chay: `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M7 4.5v15l13-7.5z"/></svg>`,
  dung: `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M6 4.5h4.2v15H6zM13.8 4.5H18v15h-4.2z"/></svg>`,
  truoc: `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M14.5 5.5 8 12l6.500 6.500"/></svg>`,
  sau: `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M9.500 5.500 16 12l-6.500 6.500"/></svg>`,
};

let ds: KyBanDo[] = [];
let ky = 0;
let dat: (i: number) => void = () => {};
let doiCo: () => void = () => {};
let hen = 0;
let bang: HTMLElement | null = null;
let ve: BanVe | null = null;
let luot = 0;
let choSoan: Promise<Record<string, unknown> | null> | null = null;

function chay(bat: boolean): void {
  window.clearInterval(hen);
  hen = 0;
  const b = document.getElementById("tk-chay");
  if (bat) {
    if (ky >= ds.length - 1) dat(0);
    hen = window.setInterval(() => {
      if (ky >= ds.length - 1) return chay(false);
      dat(ky + 1);
    }, NHIP);
  }
  if (b) {
    b.innerHTML = bat ? ICON.dung : ICON.chay;
    b.setAttribute("aria-label", bat ? "Dừng chạy qua các thời kỳ" : "Chạy qua các thời kỳ");
  }
}

async function veBang(): Promise<void> {
  const o = bang?.querySelector<HTMLElement>("#tk-noi-dung");
  if (!bang || bang.hidden || !o) return;
  const l = ++luot;
  const { id } = ds[ky];
  try {
    choSoan ??= fetchJson("data/_index/thoi-ky.json", (r) => rec(rec(r).ky));
    const [soan, { ganOpenUI }, { thuVien }] = await Promise.all([choSoan, import("./openui/gan"), import("./openui/thu-vien")]);
    if (!soan) choSoan = null;
    if (l !== luot) return;
    const ct = str(soan?.[id]);
    if (!ct) throw new Error(`thoi-ky.json không có «${id}»`);
    // Mỗi thời kỳ là một chương trình riêng: biến `$nhom` của thời kỳ trước không được giữ lại.
    ve?.go();
    ve = ganOpenUI(o, thuVien, moDia);
    ve.dat(ct);
    o.scrollTop = 0;
  } catch (e) {
    console.error("[khung-ban-do]", e);
    if (l === luot) o.innerHTML = `<p class="muted" role="alert">Chưa tải được kho dữ liệu. Kiểm tra kết nối rồi mở lại bảng.</p>`;
  }
}

function moBang(mo: boolean, luu: boolean): void {
  const nut = document.getElementById("tk-mo");
  if (!bang || !nut) return;
  bang.hidden = !mo;
  nut.hidden = mo;
  document.documentElement.classList.toggle("co-bang-ky", mo);
  if (luu) {
    try {
      localStorage.setItem(KHOA, mo ? "1" : "0");
    } catch {
      // Chế độ riêng tư chặn bộ nhớ: lần mở sau dùng mặc định.
    }
  }
  doiCo();
  if (mo) void veBang();
}

/** Ẩn tên thời kỳ nào chạm tên đã giữ; thời kỳ đang xem được giữ trước. */
function xepTen(): void {
  const ten = [...document.querySelectorAll<HTMLElement>("#ky-nhan span")];
  const giu: DOMRect[] = [];
  for (const t of ten.sort((a, b) => Number(b.classList.contains("dang")) - Number(a.classList.contains("dang")))) {
    const h = t.getBoundingClientRect();
    const cham = giu.some((g) => h.left < g.right && g.left < h.right);
    t.style.visibility = cham ? "hidden" : "";
    if (!cham && h.width) giu.push(h);
  }
}

export function doiThoiKy(i: number): void {
  if (i === ky && bang) return;
  ky = i;
  for (const b of document.querySelectorAll<HTMLElement>("#ky-nhan [data-ky-so]")) b.classList.toggle("dang", Number(b.dataset.kySo) === i);
  xepTen();
  void veBang();
}

export function initKhungBanDo(o: { ky: KyBanDo[]; hienTai: number; dat: (i: number) => void; doiCo: () => void }): void {
  const thanh = document.getElementById("timeline-bar");
  const wrap = document.getElementById("timeline-wrap");
  const app = document.getElementById("app");
  if (!thanh || !wrap || !app || bang) return;
  ds = o.ky;
  ky = o.hienTai;
  dat = o.dat;
  doiCo = o.doiCo;

  const nut = document.createElement("div");
  nut.id = "tk-nut";
  nut.setAttribute("role", "group");
  nut.setAttribute("aria-label", "Chuyển thời kỳ");
  nut.innerHTML = `<button type="button" data-ky-di="-1" aria-label="Thời kỳ trước">${ICON.truoc}</button><button type="button" id="tk-chay" aria-label="Chạy qua các thời kỳ">${ICON.chay}</button><button type="button" data-ky-di="1" aria-label="Thời kỳ sau">${ICON.sau}</button>`;
  thanh.prepend(nut);
  nut.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLElement>("button");
    if (!b) return;
    if (b.id === "tk-chay") return chay(!hen);
    chay(false);
    dat(Math.max(0, Math.min(ds.length - 1, ky + Number(b.dataset.kyDi))));
  });
  document.getElementById("timeline")?.addEventListener("input", () => chay(false));

  // Thanh trượt đã đọc được bằng trình đọc màn hình và bàn phím; hàng tên chỉ cho chuột và mắt.
  const hang = document.createElement("div");
  hang.id = "ky-nhan";
  hang.setAttribute("aria-hidden", "true");
  hang.innerHTML = ds.map((k, i) => `<span data-ky-so="${i}" class="${i === ky ? "dang" : ""}" style="--x:${i / (ds.length - 1)}" title="${esc(k.nhan)}">${esc(k.ngan)}</span>`).join("");
  hang.addEventListener("click", (e) => {
    const i = (e.target as Element).closest<HTMLElement>("[data-ky-so]")?.dataset.kySo;
    if (i === undefined) return;
    chay(false);
    dat(Number(i));
  });
  wrap.append(hang);
  new ResizeObserver(xepTen).observe(hang);
  void document.fonts.ready.then(xepTen);

  bang = document.createElement("section");
  bang.id = "tk-bang";
  bang.hidden = true;
  bang.setAttribute("aria-label", "Toàn cảnh thời kỳ");
  bang.innerHTML = `<header><b>Toàn cảnh thời kỳ</b><button type="button" id="tk-dong" aria-label="Thu gọn bảng thời kỳ">×</button></header><div id="tk-noi-dung" tabindex="0"><p class="muted">Đang tải…</p></div>`;
  const mo = document.createElement("button");
  mo.type = "button";
  mo.id = "tk-mo";
  mo.textContent = "Toàn cảnh thời kỳ";
  app.append(bang, mo);
  bang.addEventListener("click", (e) => {
    const t = e.target as Element;
    if (t.closest("#tk-dong")) {
      moBang(false, true);
      mo.focus();
      return;
    }
    const dia = t.closest<HTMLElement>("[data-dia]")?.dataset.dia;
    if (dia) moDia(dia);
  });
  mo.addEventListener("click", () => {
    moBang(true, true);
    document.getElementById("tk-dong")?.focus();
  });
  let luu: string | null = null;
  try {
    luu = localStorage.getItem(KHOA);
  } catch {
    // Như trên.
  }
  moBang(window.innerWidth >= RONG_MO_SAN && luu !== "0", false);
}
