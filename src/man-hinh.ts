// Khung chung của các màn hình lớn: «Nhân vật», «Học sử», «Truyện tranh»,
// «Mô hình 3D», «Phim sa bàn», «Bản đồ xưa», «Tình trạng dữ liệu».
//
// Mỗi màn là một lớp phủ nằm cạnh ray điều hướng (ray-dieu-huong.ts), có địa chỉ
// riêng trên thanh địa chỉ (`#nhan-vat/<id>`, `#hoc`, `#truyen/<id>`) để gửi cho
// người khác. Cùng lúc chỉ một màn mở.
import "./man-hinh.css";
import { hideAllPanels } from "./panels";

export interface ManHinh {
  id: string;
  nhan: string;
  /** Dựng nội dung vào `goc`. `con` là phần sau dấu `/` trên địa chỉ. */
  dung: (goc: HTMLElement, con: string) => void | Promise<void>;
  /** Phím Escape: trả true nếu màn tự xử lý (đóng hồ sơ con), false thì đóng màn. */
  thoat?: () => boolean;
  dong?: () => void;
}

const so = new Map<string, ManHinh>();
let dang: ManHinh | null = null;
let tieuDiem: HTMLElement | null = null;
let hashTruoc = "";

const lop = (): HTMLElement | null => document.getElementById("mh-lop");

export function dangKyManHinh(m: ManHinh): void {
  so.set(m.id, m);
}

export const manDangMo = (): string => dang?.id ?? "";

/** Ghi địa chỉ mà không thêm bước vào lịch sử trình duyệt. */
export function ghiDiaChi(con: string): void {
  if (!dang) return;
  history.replaceState(null, "", `#${dang.id}${con ? `/${encodeURIComponent(con)}` : ""}`);
}

export function dongManHinh(): void {
  if (!dang) return;
  const m = dang;
  dang = null;
  m.dong?.();
  lop()?.remove();
  document.documentElement.classList.remove("mh-khoa");
  history.replaceState(null, "", hashTruoc || "#ban-do");
  tieuDiem?.focus({ preventScroll: true });
  tieuDiem = null;
}

export function moManHinh(id: string, con = ""): void {
  const m = so.get(id);
  if (!m) return;
  if (!dang) {
    tieuDiem = document.activeElement as HTMLElement | null;
    const h = location.hash;
    // Panel sa đồ bị đóng ngay dưới đây: trả về địa chỉ của nó là chỉ vào panel đã ẩn.
    hashTruoc = h.startsWith("#sa-do/") || so.has(h.slice(1).split("/")[0]) ? "#ban-do" : h;
  } else if (dang !== m) {
    dang.dong?.();
    lop()?.remove();
  }
  // Mở bằng địa chỉ khi trang mở đầu hoặc dòng thời gian còn che: đóng chúng trước.
  document.querySelector<HTMLElement>("#td-lop [data-lam=dong]")?.click();
  document.querySelector<HTMLElement>(".dtg-lop .dtg-dong")?.click();
  hideAllPanels();
  dang = m;
  let goc = lop();
  if (!goc) {
    goc = document.createElement("section");
    goc.id = "mh-lop";
    goc.tabIndex = -1;
    goc.setAttribute("role", "dialog");
    goc.setAttribute("aria-label", m.nhan);
    goc.className = `mh mh-${m.id}`;
    document.body.appendChild(goc);
    document.documentElement.classList.add("mh-khoa");
  }
  ghiDiaChi(con);
  goc.focus({ preventScroll: true });
  void m.dung(goc, con);
}

/** Tách `#nhan-vat/abc` thành ["nhan-vat", "abc"]; không phải màn đã đăng ký thì null. */
function docDiaChi(): [string, string] | null {
  const [id, ...con] = location.hash.replace(/^#/, "").split("/");
  if (!so.has(id)) return null;
  try {
    return [id, decodeURIComponent(con.join("/"))];
  } catch {
    return [id, ""];
  }
}

/** Vòng Tab đi qua màn đang mở và ray điều hướng, không xuống bản đồ bị che. */
function giuTieuDiem(e: KeyboardEvent): void {
  const vung = [document.querySelector<HTMLElement>("nav.ray"), lop()].filter((x): x is HTMLElement => x !== null);
  const ds = vung.flatMap((v) => [...v.querySelectorAll<HTMLElement>("a[href],button,input,select,[tabindex='0']")])
    .filter((x) => !(x as HTMLButtonElement).disabled && x.getClientRects().length > 0);
  if (!ds.length) return;
  const i = ds.indexOf(document.activeElement as HTMLElement);
  const trongLop = lop()?.contains(document.activeElement) ?? false;
  if (i < 0 && trongLop) return;
  const sau = e.shiftKey ? i - 1 : i + 1;
  if (i >= 0 && sau >= 0 && sau < ds.length) return;
  e.preventDefault();
  ds[(sau + ds.length) % ds.length].focus();
}

export function initManHinh(): void {
  document.addEventListener("keydown", (e) => {
    if (dang && e.key === "Tab") return giuTieuDiem(e);
    // Phím tắt «/» của ô tìm trên bản đồ: ô đó đang bị màn này che.
    if (dang && e.key === "/" && !/^(?:INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement).tagName)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      return lop()?.querySelector<HTMLElement>("input[type=search]")?.focus();
    }
    if (e.key !== "Escape" || !dang) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!dang.thoat?.()) dongManHinh();
  }, true);
  window.addEventListener("hashchange", () => {
    const d = docDiaChi();
    if (d) moManHinh(...d);
    else if (dang && location.hash === "#ban-do") dongManHinh();
  });
  const d = docDiaChi();
  if (d) moManHinh(...d);
}
