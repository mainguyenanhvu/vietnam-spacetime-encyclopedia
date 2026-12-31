// Hai màn đọc ngắn: «Cuộc đời Chủ tịch Hồ Chí Minh» (`#bac-ho`) và «Có gì mới» (`#co-gi-moi`).
import "./tieu-su.css";
import { docTo, ngungDoc } from "./doc-to";
import { dangKyManHinh, dongManHinh, ghiDiaChi, moManHinh } from "./man-hinh";
import { htmlNguon } from "./nhan-vat";
import { dongTrangDau } from "./trang-dau";
import { arr, rec, str, strs } from "./types/parse";
import { fetchJson } from "./util/fetch";
import { esc } from "./util/html";

const CHANG: [string, string, string][] = [
  ["thoi-nien-thieu", "Thời niên thiếu", "1890–1911"],
  ["o-nuoc-ngoai", "Ba mươi năm ở nước ngoài", "1911–1941"],
  ["gianh-doc-lap", "Giành độc lập", "1941–1945"],
  ["khang-chien", "Kháng chiến và dựng nước", "1945–1969"],
  ["ton-vinh", "Được thế giới tôn vinh", ""],
];

const docMoc = (raw: unknown) =>
  arr(rec(raw).items, (x) => {
    const o = rec(x);
    return { nam: str(o.nam_hien_thi), ten: str(o.ten), mo: str(o.mo_ta), noi: str(o.dia_diem), chang: str(o.chang), ghiChu: str(o.ghi_chu), nhap: str(o.trang_thai) === "draft", nguon: strs(o.nguon) };
  }).filter((m) => m.ten && m.nguon.length);

/** Mỗi mục mới dẫn thẳng tới màn của nó. */
const MOI: [string, [string, string, string, string][]][] = [
  ["2026-12-31", [
    ["vi-sao", "", "Vì sao?", "12 câu hỏi lịch sử, mỗi câu trả lời trong sáu hoặc bảy bước có bản đồ, nguồn và câu kiểm tra."],
    ["vi-sao", "nguon-khac", "Sử liệu ghi khác nhau", "57 mục có nguồn ghi khác nhau về ngày tháng, con số, tên gọi hoặc địa điểm; trang nêu từng cách ghi."],
    ["phim", "", "Loạt phim và bản một phút", "Phim sa bàn xếp thành 16 loạt theo cuộc chiến, tự mở phim kế tiếp; mỗi trận có thêm bản ngắn khoảng một phút."],
    ["trang-phuc", "", "Trang phục 54 dân tộc", "Hình vẽ trang phục nam và nữ theo tư liệu, mỗi dân tộc ghi nguồn; phần nguồn không nêu màu được vẽ bằng nét gạch."],
    ["ban-do", "", "Bản đồ", "Ranh giới biến đổi dần khi chuyển thời kỳ; thêm lớp Chợ truyền thống và 316 di tích."],
    ["ban-do-xua", "", "Bản đồ xưa", "Thêm 48 tờ, trong đó có bản đồ Đông Dương và bản đồ bờ biển."],
  ]],
  ["2026-12-30", [
    ["pho-xua", "", "Phố xưa", "16 tờ bản đồ Sài Gòn và Hà Nội từ năm 1799 đến năm 1947 đặt đúng chỗ lên đường phố ngày nay; 38 địa điểm có tiểu sử theo năm."],
    ["phim", "", "Phim và sa đồ trận", "Khí tài, công trình, trang phục trong phim dựng theo sử liệu, có danh sách nguồn; tên trên phim và sa đồ không còn đè nhau."],
    ["hoc", "", "Ôn tập theo khả năng nhớ", "Mỗi câu quay lại khi khả năng nhớ giảm còn khoảng 90%; có bảng khả năng nhớ theo từng thời kỳ."],
  ]],
  ["2026-12-28", [
    ["phim", "", "Phim sa bàn", "290 trận đánh dựng thành phim ba chiều có phụ đề và tiếng trống; tự di chuyển góc nhìn, tải video, xem khung dọc."],
    ["hoi", "", "Hỏi sử liệu", "Gõ câu hỏi về nhân vật, trận đánh, sự kiện; câu trả lời gồm trục thời gian và các thẻ mở được."],
    ["thi", "", "Thi thử", "Đề 10, 20 hoặc 40 câu theo thời kỳ, có đồng hồ đếm ngược và phần giải thích."],
    ["bao-tang", "", "Bảo tàng 3D", "Đi dạo qua sáu phòng trưng bày, lại gần hiện vật rồi mở mô hình để xoay."],
    ["ban-do-xua", "", "Bản đồ xưa", "Phóng to từng tờ, đặt hai tờ cạnh nhau, chép liên kết tới đúng vùng đang xem."],
    ["bac-ho", "", "Cuộc đời Chủ tịch Hồ Chí Minh", "Các mốc từ năm 1890 đến năm 1969, mỗi mốc ghi nguồn."],
    ["nhan-vat", "", "Thêm 44 người", "14 Mẹ Việt Nam Anh hùng và 30 Anh hùng Lực lượng vũ trang nhân dân."],
  ]],
  ["2026-12-25", [
    ["mo-hinh", "", "Mô hình 3D", "57 mô hình công trình, bảo vật, vũ khí, nhân vật, xem được khi trình duyệt không có WebGL."],
    ["hoc", "", "Học sử", "Lộ trình bài học ngắn theo 14 chương, có điểm và danh hiệu khoa bảng."],
    ["truyen", "", "Truyện tranh", "Truyện dân gian và truyền thuyết, mỗi đoạn một cảnh chuyển động."],
  ]],
];

export function initTieuSu(): void {
  dangKyManHinh({
    id: "bac-ho",
    nhan: "Cuộc đời Chủ tịch Hồ Chí Minh",
    async dung(g) {
      ghiDiaChi("");
      g.innerHTML = `<p class="mh-tai">Đang tải các mốc…</p>`;
      const ds = await fetchJson("data/timeline/tieu-su-ho-chi-minh.json", docMoc);
      if (!g.isConnected) return;
      if (!ds) {
        g.innerHTML = `<p class="mh-tai" role="alert">Chưa tải được các mốc. Kiểm tra kết nối rồi mở lại.</p>`;
        return;
      }
      const doc = (i: number): string => `<button type="button" class="nv-nut can-giong" data-doc="${i}" aria-pressed="false">Đọc to</button>`;
      g.innerHTML = `<div class="mh-trong ts"><header class="ts-dau"><p>1890 – 1969</p><h2>Cuộc đời Chủ tịch Hồ Chí Minh</h2>${ds.some((m) => m.nhap) ? `<p class="draft-badge">Bản nháp — đang kiểm chứng nguồn</p>` : ""}</header>
        ${CHANG.map(([ma, ten, nam]) => `<section><h3>${ten} <small>${nam}</small></h3><ol class="ts-ds">${ds
          .map((m, i) => (m.chang === ma ? `<li><time>${esc(m.nam)}</time><div><h4>${esc(m.ten)}</h4><p>${esc(m.mo)}</p>${m.noi ? `<p class="ts-noi">${esc(m.noi)}</p>` : ""}${m.ghiChu ? `<p class="ts-noi"><b>Lưu ý:</b> ${esc(m.ghiChu)}</p>` : ""}<details><summary>Nguồn</summary><ul class="nv-nguon">${m.nguon.map(htmlNguon).join("")}</ul></details>${doc(i)}</div></li>` : ""))
          .join("")}</ol></section>`).join("")}</div>`;
      g.onclick = (e) => {
        const b = (e.target as Element).closest<HTMLElement>("[data-doc]");
        const m = b && ds[Number(b.dataset.doc)];
        if (b && m) docTo(b, `${m.nam}. ${m.ten}. ${m.mo}`);
      };
    },
    dong: ngungDoc,
  });
  dangKyManHinh({
    id: "co-gi-moi",
    nhan: "Có gì mới",
    async dung(g) {
      ghiDiaChi("");
      g.innerHTML = `<div class="mh-trong ts"><header class="ts-dau"><h2>Có gì mới</h2></header>${MOI.map(
        ([ngay, ds]) => `<section><h3>${ngay.split("-").reverse().join("/")}</h3><ul class="ts-moi">${ds.map(([man, con, ten, mo]) => `<li><button type="button" data-man="${man}" data-con="${con}"><b>${ten}</b><span>${mo}</span></button></li>`).join("")}</ul></section>`,
      ).join("")}</div>`;
      g.onclick = (e) => {
        const b = (e.target as Element).closest<HTMLElement>("[data-man]");
        if (b?.dataset.man === "ban-do") dongManHinh(), dongTrangDau();
        else if (b) moManHinh(b.dataset.man ?? "", b.dataset.con);
      };
    },
  });
}
