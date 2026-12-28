// Sổ đăng ký panel — MỘT danh sách thay cho 9 danh sách hard-code rải rác.
//
// Vấn đề đang giải:
//  1. Mỗi module tự giữ một mảng id panel để ẩn. 9 mảng, không mảng nào đủ 11
//     panel → mở «Dòng thời gian» rồi mở «Nam tiến» thì hai panel chồng nhau.
//  2. Nặng hơn: panel bị ẩn bằng `hidden = true` từ module KHÁC sẽ không chạy
//     hàm dọn của chính nó. journey.ts mount một WebGLRenderer cho mô hình 3D;
//     bị battle.ts ẩn hộ thì renderer không bao giờ được dispose. Đo thật: 20
//     lượt chuyển Hành trình↔Sa đồ tạo 22 context, Chrome mất 6 context và in
//     «Too many active WebGL contexts» 6 lần — canvas bản đồ có thể là nạn nhân.
//
// Vì sao dùng MutationObserver chứ không chỉ gọi callback trong showOnly():
// main.ts / battle.ts / olympia.ts / story.ts CHƯA di trú sang module này và
// vẫn ẩn panel trực tiếp. Không thể trông chờ chúng hợp tác. Quan sát thuộc
// tính `hidden` thì bắt được MỌI đường ẩn, kể cả code chưa di trú và cả
// `el.hidden = true` gõ tay trong DevTools. Khi các module kia di trú xong,
// cơ chế này vẫn đúng, không phải gỡ bỏ.

import { dongPopup } from "./popup";

/**
 * Danh sách CHÍNH THỨC mọi panel nổi. Kiểu union bên dưới khiến gõ sai id bị
 * `tsc` bắt ngay lúc biên dịch thay vì âm thầm không ẩn được panel nào.
 */
export const PANEL_IDS = [
  "province-panel",
  "library-panel",
  "game-panel",
  "quiz-panel",
  "story-panel",
  "namtien-panel",
  "olympia-panel",
  "battle-panel",
  "journey-panel",
  "quocgia-panel",
  "timeline-panel",
  "huongdan-panel",
] as const;

export type PanelId = (typeof PANEL_IDS)[number];

/** id → hàm dọn tài nguyên, chạy mỗi khi panel chuyển sang ẩn. */
const cleanups = new Map<PanelId, () => void>();
const observed = new Set<PanelId>();

const el = (id: PanelId): HTMLElement | null => document.getElementById(id);

// --- Ngữ nghĩa hộp thoại + tiêu điểm bàn phím -------------------------------
// 11 panel này trước nay chỉ là <aside hidden>. Trình đọc màn hình không có gì
// để báo rằng vừa có một lớp nội dung mở ra, và người dùng bàn phím phải Tab
// qua toàn bộ topbar mới tới được nội dung vừa mở.
//
// CỐ Ý KHÔNG bẫy tiêu điểm (focus trap) và aria-modal = false: các panel này
// KHÔNG modal — bản đồ phía sau vẫn kéo, vẫn bấm được, và mở panel tỉnh xong
// vẫn phải bấm tiếp sang tỉnh khác được. Nhốt tiêu điểm trong một hộp thoại
// không modal là bẫy người dùng bàn phím vào chỗ mà chuột thì đi ra được.

/** Phần tử đã đưa tiêu điểm tới panel — Esc sẽ trả tiêu điểm về đây. */
let tieuDiemTruoc: HTMLElement | null = null;

const trongPanel = (n: Element | null): boolean =>
  !!n && PANEL_IDS.some((p) => el(p)?.contains(n));

function moPanel(id: PanelId, node: HTMLElement): void {
  node.setAttribute("role", "dialog");
  node.setAttribute("aria-modal", "false");
  // data-nhan đứng TRƯỚC h2: bốn panel trong index.html nạp nội dung không đồng
  // bộ, lúc mở ra chúng còn rỗng nên đọc h2 chỉ ra chuỗi rỗng rồi rơi về id —
  // trình đọc màn hình đọc lên "library-panel".
  const ten = node.dataset.nhan || node.querySelector("h2, h3")?.textContent?.trim();
  node.setAttribute("aria-label", ten || id);
  node.tabIndex = -1;
  const dang = document.activeElement as HTMLElement | null;
  if (dang && dang !== document.body && !trongPanel(dang)) tieuDiemTruoc = dang;
  // preventScroll: bấm một tỉnh trên bản đồ không được kéo giật cả trang.
  node.focus({ preventScroll: true });
}

/** Cập nhật nhãn hộp thoại khi nội dung panel đổi mà panel không đóng lại. */
export function datNhanPanel(id: PanelId, nhan: string): void {
  el(id)?.setAttribute("aria-label", nhan);
}

/**
 * Khai báo một panel và (tuỳ chọn) hàm dọn tài nguyên của nó.
 *
 * `onHide` chạy mỗi lần panel chuyển từ hiện sang ẩn — bất kể ai ẩn nó. Hàm
 * này PHẢI idempotent vì có thể bị gọi thêm một lần từ chính nút đóng.
 *
 * @param id     id panel, phải nằm trong {@link PANEL_IDS}.
 * @param onHide Dọn tài nguyên (dispose WebGL, clearInterval, gỡ class…).
 */
const CO_PANEL = ["vua", "rong", "toan"] as const;
const TEN_CO = { vua: "Vừa", rong: "Rộng", toan: "Toàn màn hình" };
/** Panel đọc chữ: đổi được bề rộng. Các panel trò chơi và sa đồ tự lo khung của mình. */
const PANEL_DOC: PanelId[] = ["province-panel", "library-panel", "quocgia-panel"];

/** Nút đổi cỡ đứng ngoài panel vì nhiều module ghi đè toàn bộ innerHTML của panel. */
function capNhatNutCo(): void {
  const id = PANEL_DOC.find((p) => el(p)?.hidden === false);
  let nut = document.getElementById("co-panel");
  if (!id) return nut?.remove();
  if (!nut) {
    nut = document.createElement("div");
    nut.id = "co-panel";
    nut.setAttribute("role", "group");
    nut.setAttribute("aria-label", "Bề rộng bảng nội dung");
    nut.innerHTML = CO_PANEL.map((c) => `<button type="button" data-co-panel="${c}">${TEN_CO[c]}</button>`).join("");
    nut.addEventListener("click", (e) => {
      const c = (e.target as HTMLElement).dataset.coPanel;
      if (!c) return;
      document.documentElement.dataset.coPanel = c;
      capNhatNutCo();
    });
    document.body.append(nut);
  }
  const dang = document.documentElement.dataset.coPanel ?? "vua";
  for (const b of nut.querySelectorAll<HTMLElement>("button")) b.setAttribute("aria-pressed", String(b.dataset.coPanel === dang));
}

export function registerPanel(id: PanelId, onHide?: () => void): void {
  if (onHide) cleanups.set(id, onHide);
  if (observed.has(id)) return;
  const node = el(id);
  if (!node) return;
  observed.add(id);
  new MutationObserver(() => {
    if (node.hidden) cleanups.get(id)?.();
    else moPanel(id, node);
    capNhatNutCo();
  }).observe(node, { attributes: true, attributeFilter: ["hidden"] });
}

/** Ẩn một panel (kéo theo `onHide` của nó qua observer). */
export function hidePanel(id: PanelId): void {
  const node = el(id);
  if (node && !node.hidden) node.hidden = true;
}

/**
 * Ẩn TẤT CẢ panel rồi hiện đúng một panel.
 *
 * Đóng luôn popup bản đồ: `closeOnClick` của MapLibre chỉ bắt cú bấm rơi vào
 * canvas, nên mở panel bằng nút topbar sẽ để popup cũ nằm lại đè lên bản đồ.
 */
export function showOnly(id: PanelId): void {
  dongPopup();
  for (const other of PANEL_IDS) if (other !== id) hidePanel(other);
  const node = el(id);
  if (node) node.hidden = false;
}

/**
 * Ẩn tất cả panel — dùng khi mở một màn không có panel riêng, và là đích của
 * phím Esc (main.ts). Trả tiêu điểm về chỗ đã mở panel: đây là đường đóng CHỦ Ý
 * duy nhất, nên cũng là đường duy nhất biết chắc không có panel nào mở lên
 * thay thế — trả tiêu điểm ở các đường khác sẽ giật tiêu điểm khỏi panel vừa mở.
 */
export function hideAllPanels(): void {
  dongPopup();
  for (const id of PANEL_IDS) hidePanel(id);
  tieuDiemTruoc?.focus({ preventScroll: true });
  tieuDiemTruoc = null;
}
