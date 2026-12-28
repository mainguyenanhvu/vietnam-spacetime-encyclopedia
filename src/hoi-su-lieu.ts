// Màn «Hỏi sử liệu»: gõ câu hỏi, trang tìm trong kho và dựng câu trả lời từ các
// thành phần OpenUI (src/openui/). Thư viện OpenUI chỉ tải khi mở màn này.
import "./hoi-su-lieu.css";
import { svgNet } from "./bieu-tuong";
import { dangKyManHinh, dongManHinh, ghiDiaChi } from "./man-hinh";
import { napKhoTim } from "./kho-tim";
import { hieuCauHoi, soanChuongTrinh, timTraLoi, type MucTim } from "./soan-tra-loi";
import { esc } from "./util/html";
import type { BanVe } from "./openui/gan";

const GOI_Y = ["Các trận đánh từ 1946 đến 1954", "Nhân vật nhà Trần", "Bạch Đằng", "Sự kiện năm 1945", "Nguyễn Trãi", "Mô hình 3D thời Lý"];

let kho: MucTim[] | null = null;
let goc: HTMLElement | null = null;
let ve: BanVe | null = null;

/** `#thoi-gian` không phải màn của khung chung: mở qua nút sẵn có của ray. */
export function moDia(dia: string): void {
  if (dia !== "#thoi-gian") {
    location.hash = dia;
    return;
  }
  dongManHinh();
  document.getElementById("dtg-btn")?.click();
}

let luotHoi = 0;

async function hoi(q: string): Promise<void> {
  const luot = ++luotHoi;
  const o = goc?.querySelector<HTMLElement>("#hsl-kq");
  const ma = goc?.querySelector("#hsl-ma");
  if (!goc || !o || !ma) return;
  const cau = q.trim();
  ghiDiaChi(cau);
  goc.classList.toggle("hsl-co", !!cau);
  if (!cau) {
    ve?.go();
    ve = null;
    return;
  }
  if (!ve) o.innerHTML = `<p class="mh-tai">Đang tìm trong kho…</p>`;
  try {
    kho ??= await napKhoTim();
    const [{ ganOpenUI }, { thuVien }] = await Promise.all([import("./openui/gan"), import("./openui/thu-vien")]);
    if (!o.isConnected || luot !== luotHoi) return;
    const ct = soanChuongTrinh(cau, timTraLoi(kho, hieuCauHoi(cau)));
    ve?.go();
    ve = ganOpenUI(o, thuVien, moDia);
    ve.dat(ct);
    ma.textContent = ct;
  } catch (e) {
    console.error("[hoi-su-lieu]", e);
    ve = null;
    if (o.isConnected) o.innerHTML = `<p class="mh-tai" role="alert">Chưa tải được kho dữ liệu. Kiểm tra kết nối rồi hỏi lại.</p>`;
  }
}

export function initHoiSuLieu(): void {
  dangKyManHinh({
    id: "hoi",
    nhan: "Hỏi sử liệu",
    async dung(g, con) {
      if (goc !== g) {
        goc = g;
        g.innerHTML = `<div class="mh-trong hsl"><header class="hsl-dau"><h2>Hỏi sử liệu</h2>
            <p>Gõ một câu hỏi về nhân vật, trận đánh, sự kiện hoặc mô hình. Câu trả lời lấy nguyên văn từ kho của trang, không do trí tuệ nhân tạo viết.</p>
            <form class="hsl-hoi">${svgNet("tim-kiem", 22)}<input type="search" name="q" autocomplete="off" aria-label="Câu hỏi" placeholder="Ví dụ: Các trận đánh từ 1946 đến 1954"><button type="submit" class="nv-nut nv-nut-chinh">Hỏi</button></form>
            <div class="hsl-goi">${GOI_Y.map((x) => `<button type="button" class="nv-ky" data-hoi="${esc(x)}">${esc(x)}</button>`).join("")}</div></header>
          <section id="hsl-kq" aria-live="polite"></section>
          <details class="hsl-ma"><summary>Chương trình OpenUI Lang của câu trả lời</summary><pre id="hsl-ma" tabindex="0"></pre></details></div>`;
        g.addEventListener("submit", (e) => {
          e.preventDefault();
          void hoi(g.querySelector<HTMLInputElement>(".hsl-hoi input")?.value ?? "");
        });
        g.addEventListener("click", (e) => {
          const t = e.target as Element;
          const q = t.closest<HTMLElement>("[data-hoi]")?.dataset.hoi;
          const dia = t.closest<HTMLElement>("[data-dia]")?.dataset.dia;
          if (dia) return moDia(dia);
          if (!q) return;
          const o = g.querySelector<HTMLInputElement>(".hsl-hoi input");
          if (o) o.value = q;
          void hoi(q);
        });
      }
      const o = g.querySelector<HTMLInputElement>(".hsl-hoi input");
      if (o) {
        o.value = con;
        if (!con) o.focus({ preventScroll: true });
      }
      await hoi(con);
    },
    dong() {
      ve?.go();
      ve = null;
      goc = null;
    },
  });
}
