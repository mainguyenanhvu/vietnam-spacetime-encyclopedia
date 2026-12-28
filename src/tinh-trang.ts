// Màn «Tình trạng dữ liệu» (`#du-lieu`): bao nhiêu mục có nguồn, bao nhiêu mục
// đang ở bản nháp, tệp nào là dẫn xuất. Số liệu do scripts/build_tinh_trang.mjs đếm.
import "./tinh-trang.css";
import { esc } from "./util/html";
import { fetchJson } from "./util/fetch";
import { str, num, rec, arr } from "./types/parse";
import { dangKyManHinh, ghiDiaChi } from "./man-hinh";

const TRUONG = ["tep", "muc", "nguon_muc", "nguon_tep", "giai_thich", "nhap"] as const;
type Dem = Record<(typeof TRUONG)[number], number>;

const docDem = (raw: unknown): Dem => {
  const r = rec(raw);
  return Object.fromEntries(TRUONG.map((k) => [k, num(r[k]) ?? 0])) as Dem;
};

const parse = (raw: unknown) => {
  const r = rec(raw);
  const bd = rec(r.ban_do);
  return {
    tong: docDem(r.tong),
    mien: arr(r.mien, (x) => ({ ten: str(rec(x).ten), ...docDem(x) })),
    danXuat: arr(r.tep_dan_xuat, (x) => ({ tep: str(rec(x).tep), chu: str(rec(x).giai_thich) })),
    hienAnh: num(bd.hien_anh) ?? 0,
    choDoc: num(bd.cho_doc) ?? 0,
  };
};

const so = (n: number): string => n.toLocaleString("vi-VN");
const phan = (a: number, b: number): string => (b ? `${((a / b) * 100).toLocaleString("vi-VN", { maximumFractionDigits: 1 })}%` : "0%");

export function initTinhTrang(): void {
  dangKyManHinh({
    id: "du-lieu",
    nhan: "Tình trạng dữ liệu",
    async dung(g) {
      ghiDiaChi("");
      g.innerHTML = `<p class="mh-tai">Đang tải số liệu…</p>`;
      const d = await fetchJson("data/_index/tinh-trang.json", parse);
      if (!g.isConnected) return;
      if (!d) {
        g.innerHTML = `<p class="mh-tai" role="alert">Chưa tải được số liệu. Kiểm tra kết nối rồi mở lại.</p>`;
        return;
      }
      const t = d.tong;
      const o = (n: string, chu: string): string => `<div><dt>${n}</dt><dd>${chu}</dd></div>`;
      g.innerHTML = `<div class="mh-trong tt-trang"><h2>Tình trạng dữ liệu</h2>
        <p>Trang có ${so(t.muc)} mục trong ${so(t.tep)} tệp. Bảng dưới đây cho biết mức dẫn nguồn và mức kiểm chứng của từng phần.</p>
        <dl class="tt-o">${o(phan(t.nguon_muc, t.muc), `${so(t.nguon_muc)} mục ghi nguồn riêng`)}${o(so(t.nguon_tep), "mục dùng nguồn chung của tệp")}${o(so(t.giai_thich), "mục thuộc tệp dẫn xuất hoặc phim nhúng")}${o(so(t.nhap), "mục ở bản nháp, chờ đối chiếu lần hai")}${o(so(d.choDoc), "tờ bản đồ xưa chờ đọc mặt giấy, chưa hiện ảnh")}</dl>
        <div class="tbd-cuon"><table class="tbd-bang"><thead><tr><th scope="col">Phần</th><th scope="col">Số mục</th><th scope="col">Nguồn riêng từng mục</th><th scope="col">Bản nháp</th></tr></thead><tbody>${d.mien
          .map(
            (m) =>
              `<tr><th scope="row">${esc(m.ten)}</th><td>${so(m.muc)}</td><td><span class="tt-thanh" aria-hidden="true"><i style="width:${m.muc ? (m.nguon_muc / m.muc) * 100 : 0}%"></i></span> ${so(m.nguon_muc)} (${phan(m.nguon_muc, m.muc)})</td><td>${so(m.nhap)}</td></tr>`,
          )
          .join("")}</tbody></table></div>
        <h3>Tệp không ghi nguồn ở từng mục</h3>
        <ul class="tt-ds">${d.danXuat.map((x) => `<li><code>${esc(x.tep)}</code><span>${esc(x.chu)}</span></li>`).join("")}</ul>
        <h3>Cách đọc</h3>
        <p>Mục bản nháp đã có nguồn và đang hiện trên trang; nội dung chờ một lượt đối chiếu độc lập. Khi hai nguồn chính thống ghi khác nhau, trang nêu cả hai. Báo sai sót tại <a href="https://github.com/mainguyenanhvu/vietnam-spacetime-encyclopedia/issues" target="_blank" rel="noopener noreferrer">trang mã nguồn</a>.</p></div>`;
    },
  });
}
