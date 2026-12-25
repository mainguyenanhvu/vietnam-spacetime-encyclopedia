// Chế độ «DÒNG THỜI GIAN 4000 NĂM» — Việt Nam từ ~2879 TCN đến nay dạng
// timeline dọc, lọc theo loại sự kiện. Module tự chứa: initTimeline() tự tạo
// nút mở + panel bằng JS (không sửa index.html).

interface TLEvent {
  nam: number;
  nam_hien_thi: string;
  tieu_de: string;
  mo_ta: string;
  loai: string;
  nguon: string[];
}
interface TLData { ghi_chu?: string; items: TLEvent[] }

import { esc, sourcesHtml } from "./util/html";
import { registerPanel, showOnly, hidePanel } from "./panels";

const DATA_URL = `${import.meta.env.BASE_URL}data/timeline/dong-thoi-gian.json`;

const LOAI_TEN: Record<string, string> = {
  "dung-nuoc": "Dựng nước",
  "giu-nuoc": "Giữ nước",
  "trieu-dai": "Triều đại",
  "van-hoa": "Văn hóa",
  "ngoai-giao": "Ngoại giao",
  "hien-dai": "Hiện đại",
};

let events: TLEvent[] | null = null;
let filter = "all";

function render(): void {
  const body = document.getElementById("timeline-body");
  if (!body || !events) return;
  const list = filter === "all" ? events : events.filter((e) => e.loai === filter);
  const rows = list
    .map(
      (e) => `<li class="tl-item tl-${esc(e.loai)}">
        <div class="tl-year">${esc(e.nam_hien_thi)}</div>
        <div class="tl-card">
          <span class="tl-badge tl-badge-${esc(e.loai)}">${esc(LOAI_TEN[e.loai] ?? e.loai)}</span>
          <h4>${esc(e.tieu_de)}</h4>
          <p>${esc(e.mo_ta)}</p>
          ${sourcesHtml(e.nguon, "tl-sources")}
        </div>
      </li>`,
    )
    .join("");
  body.innerHTML = `<ol class="tl-list">${rows}</ol>`;
}

function renderFilters(host: HTMLElement): void {
  const loais = ["all", ...Object.keys(LOAI_TEN)];
  host.innerHTML = loais
    .map(
      (l) => `<button type="button" class="tl-filter${l === filter ? " active" : ""}" data-loai="${l}">${l === "all" ? "Tất cả" : esc(LOAI_TEN[l])}</button>`,
    )
    .join("");
  host.querySelectorAll<HTMLButtonElement>(".tl-filter").forEach((b) =>
    b.addEventListener("click", () => {
      filter = b.dataset.loai ?? "all";
      host.querySelectorAll<HTMLButtonElement>(".tl-filter").forEach((x) => x.classList.toggle("active", x === b));
      render();
    }),
  );
}

function closePanel(): void {
  hidePanel("timeline-panel");
}

export function initTimeline(): void {
  if (document.getElementById("timeline-panel")) return;
  // Lối vào là NHÃN THỜI KỲ trên thanh dòng thời gian, không phải một nút riêng
  // trong menu «Khám phá». Nút cũ mang đúng cái tên của thanh dưới đáy nên trang
  // có hai thứ khác nhau cùng gọi là «Dòng thời gian». Giờ chỉ còn một: kéo
  // thanh để đổi thời kỳ, bấm nhãn để xem niên biểu chi tiết của 4000 năm.
  const btn = document.getElementById("period-label");
  if (!btn) return;

  const panel = document.createElement("aside");
  panel.id = "timeline-panel";
  panel.hidden = true;
  panel.innerHTML = `
    <button id="timeline-close" aria-label="Đóng">×</button>
    <h2 class="tl-title">🕰️ Dòng thời gian 4000 năm</h2>
    <p class="tl-note">Từ khoảng năm 2879 TCN đến nay. Quần đảo Hoàng Sa và quần đảo Trường Sa thuộc chủ quyền Việt Nam. Nội dung là bản nháp, chưa qua thẩm định.</p>
    <div class="tl-filters" id="timeline-filters"></div>
    <div id="timeline-body"><p class="muted">Đang tải…</p></div>`;
  const app = document.getElementById("app") ?? document.body;
  app.appendChild(panel);
  registerPanel("timeline-panel");

  btn.addEventListener("click", () => {
    showOnly("timeline-panel");
    if (events) { render(); return; }
    void fetch(DATA_URL)
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() as Promise<TLData>; })
      .then((d) => {
        events = (d.items ?? []).slice().sort((a, b) => a.nam - b.nam);
        const filters = document.getElementById("timeline-filters");
        if (filters) renderFilters(filters);
        render();
      })
      .catch(() => {
        const body = document.getElementById("timeline-body");
        if (body) body.innerHTML = `<p class="muted">⚠️ Chưa tải được dòng thời gian.</p>`;
      });
  });
  document.getElementById("timeline-close")?.addEventListener("click", closePanel);
}
