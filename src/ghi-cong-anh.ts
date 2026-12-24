// Dòng ghi công của một ảnh Wikimedia Commons, dựng từ hai trường dữ liệu
// `anh_nguon` («Wikimedia Commons — <tác giả> · <đường dẫn trang ảnh>») và
// `anh_giay_phep`. Giấy phép CC BY / CC BY-SA đòi nêu tác giả, giấy phép và
// đường dẫn về trang ảnh; cả ba có mặt ở đây.

import { esc } from "./util/html";

/** Trả HTML đã escape: «<tác giả> · <giấy phép> · Wikimedia Commons (liên kết)». */
export function ghiCongAnh(anhNguon: string, anhGiayPhep: string): string {
  const url = anhNguon.match(/https:\/\/commons\.wikimedia\.org\/\S+/)?.[0] ?? "";
  const tacGia = anhNguon
    .replace(/^Wikimedia Commons\s*—\s*/, "")
    .replace(/\s*·?\s*https:\/\/\S+.*$/, "")
    .trim();
  // Tên tác giả trên Commons có khi là cả một câu cấp phép dài. CC BY buộc nêu
  // tác giả cạnh ảnh, nên câu dài thì giữ phần trước dấu ngắt đầu tiên.
  const sach = tacGia.replace(/[\u200b\u200e\u200f]/g, "").trim();
  const dau = sach.length <= 60 ? sach : sach.split(/[,;]| — /)[0].trim();
  const gon = dau.length <= 60 ? dau : `${dau.slice(0, 57)}…`;
  const ten = gon ? `${esc(gon)} · ` : "";
  const giayPhep = esc(anhGiayPhep.replace(/\s*\(.*$/, ""));
  const lk = url
    ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>`
    : "Wikimedia Commons";
  return `${ten}${giayPhep} · ${lk}`;
}
