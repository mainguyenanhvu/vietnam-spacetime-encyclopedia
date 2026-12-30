// Biểu tượng vẽ dạng SVG nội tuyến cho phần KHUNG của trang: thanh trên, hàng
// chip, bảng lớp, trang mở đầu. Thay emoji vì emoji do hệ điều hành vẽ, mỗi máy
// một kiểu, và không đổi màu theo chế độ xem.
//
// Hai họ:
//  · `svgNet` — nét đơn, màu `currentColor`, cho nút hành động.
//  · `svgLop` — đúng hình của lớp phủ trên bản đồ (icon-ve-tay.ts) đặt trong
//    huy hiệu tròn nền sáng, để chip và bảng lớp dùng cùng ký hiệu với bản đồ.

import { ICON_VE_TAY } from "./icon-ve-tay";

/** Phần ruột của từng biểu tượng nét, khung 24×24, nét 1.8. */
const NET = {
  nha: '<path d="M4 11.5 12 4l8 7.5"/><path d="M6 10v10h12V10"/><path d="M10 20v-6h4v6"/>',
  "ban-do": '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  nui: '<path d="m3 19 6-11 4 6 3-4 5 9z"/>',
  sach:
    '<path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4z"/><path d="M20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>',
  "la-ban": '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  "thoi-gian":
    '<path d="M7 3v18"/><circle cx="7" cy="7" r="1.6"/><circle cx="7" cy="12" r="1.6"/><circle cx="7" cy="17" r="1.6"/><path d="M11.5 7H20M11.5 12H17M11.5 17H19"/>',
  kiem: '<path d="M5 5 16 16M19 5 8 16"/><path d="m14 18 4-4M6 14l4 4M17.5 17.5 20 20M6.5 17.5 4 20"/>',
  "duong-di":
    '<circle cx="6" cy="17" r="2"/><circle cx="18" cy="7" r="2"/><path d="M8 17h6.5a2.5 2.5 0 0 0 0-5h-5a2.5 2.5 0 0 1 0-5H16"/>',
  co: '<path d="M5 21V4"/><path d="M5 5h13l-2.5 4 2.5 4H5"/>',
  hoi: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5A2.5 2.5 0 1 1 12 12v1.5"/><path d="M12 17h.01"/>',
  dinh: '<path d="m3 20 7-12 4 6 2-3 5 9z"/><path d="M10 8V3h4l-1.5 1.5L14 6h-4"/>',
  "tro-choi":
    '<rect x="3" y="8" width="18" height="10" rx="4"/><path d="M8 11v4M6 13h4"/><path d="M15.5 12h.01M17.5 14.5h.01"/>',
  "tre-em":
    '<circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01"/><path d="M8.5 14a4 4 0 0 0 7 0"/>',
  "ve-nam": '<path d="M12 4v15"/><path d="m6 13 6 6 6-6"/>',
  "che-do": '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
  "tim-kiem": '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  ghim: '<path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>',
  anh: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4 4 3 3-2.5 4 3.5"/>',
  "bang-mau":
    '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-.5-1.5-.5-2.5S14.5 15 16 15h2a3 3 0 0 0 3-3 9 9 0 0 0-9-9z"/><path d="M7.5 12h.01M9.5 8h.01M14.5 8h.01"/>',
  "mui-ten": '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  khoi: '<path d="m12 3 8 4.500v9L12 21l-8-4.500v-9z"/><path d="m4 7.500 8 4.500 8-4.500M12 12v9"/>',
  nguoi: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.6-4.2 3.6-6.5 7.5-6.5s6.9 2.3 7.5 6.5"/>',
  "mu-hoc": '<path d="m2.5 9.5 9.500-4.500 9.500 4.500-9.500 4.500z"/><path d="M6.500 11.500V16c1.500 1.600 3.400 2.300 5.500 2.300s4-.7 5.500-2.300v-4.500"/><path d="M21.500 9.500V15"/>',
  truyen: '<rect x="3.500" y="4" width="17" height="16" rx="2"/><path d="M3.500 12.500h17M12 4v8.500"/><path d="m6 18 3-3 2.500 2.500L15 14l3.500 4"/>',
  pho: '<path d="M3 20V9l4-3 4 3v11"/><path d="M11 20V5h10v15"/><path d="M2 20h20"/><path d="M14.500 9h3M14.500 13h3M6 13h2"/>',
  phim: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 9.500h4M3 14.500h4M17 9.500h4M17 14.500h4"/><path d="m10.500 9.500 4 2.500-4 2.500z" fill="currentColor"/>',
  "canh-bao": '<path d="M12 4 2.500 20h19z"/><path d="M12 10v5M12 17.500v.01"/>',
  "the-gioi":
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
} as const;

export type TenNet = keyof typeof NET;

export function svgNet(ten: TenNet, co = 18): string {
  return (
    `<svg class="bt-net" viewBox="0 0 24 24" width="${co}" height="${co}" fill="none" stroke="currentColor" ` +
    `stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${NET[ten]}</svg>`
  );
}

/**
 * Huy hiệu mang hình của một lớp phủ. Trả chuỗi rỗng khi lớp chưa có hình vẽ —
 * nơi gọi giữ nguyên nhãn chữ, không chèn ô trống.
 */
export function svgLop(lopId: string, co = 20): string {
  const ve = ICON_VE_TAY[lopId];
  if (!ve) return "";
  const hinh = ve.hinh
    .map((h) => {
      const mau = h.mau ?? ve.mau;
      return h.net
        ? `<path d="${h.d}" fill="none" stroke="${mau}" stroke-width="${h.net}" stroke-linecap="round" stroke-linejoin="round"/>`
        : `<path d="${h.d}" fill="${mau}"${h.lo ? ' fill-rule="evenodd"' : ""}/>`;
    })
    .join("");
  return `<span class="bt-lop" aria-hidden="true"><svg viewBox="0 0 24 24" width="${co}" height="${co}" focusable="false">${hinh}</svg></span>`;
}

/** Emoji, cờ, dấu biến thể và khoảng trắng đứng đầu nhãn. */
const EMOJI_DAU = /^(?:[\p{Extended_Pictographic}\p{Regional_Indicator}\u{FE0F}\u{200D}\u{1F3FB}-\u{1F3FF}]|\s)+/u;

export function boEmojiDau(nhan: string): string {
  return nhan.replace(EMOJI_DAU, "");
}

/** Biểu tượng của từng nút trên thanh trên, theo `id` của nút. */
export const BIEU_TUONG_NUT: Record<string, TenNet> = {
  "trang-dau-btn": "nha",
  "che-do-btn": "che-do",
  "huongdan-btn": "la-ban",
  "threed-btn": "nui",
  "library-btn": "sach",
  "story-btn": "tre-em",
  "game-btn": "tro-choi",
  "quiz-btn": "hoi",
  "olympia-btn": "dinh",
  "battle-btn": "kiem",
  "journey-btn": "duong-di",
  "quocgia-btn": "co",
  "dtg-btn": "thoi-gian",
  "namtien-btn": "ve-nam",
};

/**
 * Đặt biểu tượng nét vào đầu một nút và gỡ emoji đứng đầu nhãn của nó.
 * Gọi lại được: nút đã có biểu tượng thì bỏ qua.
 */
export function ganBieuTuongNut(nut: HTMLElement): void {
  const ten = BIEU_TUONG_NUT[nut.id];
  if (!ten || nut.querySelector(":scope > .bt-net")) return;
  for (const n of [...nut.childNodes]) {
    if (n.nodeType === Node.TEXT_NODE) n.textContent = boEmojiDau(n.textContent ?? "");
    // huong-dan.ts bọc emoji trong <span aria-hidden>: gỡ cả thẻ.
    else if (n instanceof HTMLElement && n.getAttribute("aria-hidden") === "true" && !boEmojiDau(n.textContent ?? ""))
      n.remove();
  }
  nut.insertAdjacentHTML("afterbegin", svgNet(ten, 16));
}
