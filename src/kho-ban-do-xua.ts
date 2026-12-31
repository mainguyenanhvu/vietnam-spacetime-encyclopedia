// Kho ảnh bản đồ xưa — một tab của Thư viện.
//
// Mỗi thẻ là một bản quét bản đồ lưu trên Wikimedia Commons. Commons chỉ được
// dùng làm kho ảnh: tên, năm, giấy phép, xuất xứ chép từ siêu dữ liệu của tệp.
// Bộ này KHÔNG phải chứng cứ chủ quyền — bộ đó ở ban-do-co.json, cổng riêng.
import { esc } from "./util/html";
import { fetchJson } from "./util/fetch";
import { str, num, oneOf, rec, arr } from "./types/parse";
import { normalizeVi } from "./search";

export const CHU_DE_KHO_BAN_DO = "kho-ban-do-xua";
export const TEN_TAB_KHO_BAN_DO = "Kho ảnh bản đồ xưa";

const PHAM_VI = ["toan-quoc", "bac-ky", "trung-ky", "nam-ky", "do-thi", "ven-bien", "dong-duong"] as const;
type PhamVi = (typeof PHAM_VI)[number];

export const NHAN_PHAM_VI: Record<PhamVi, string> = {
  "toan-quoc": "Toàn quốc",
  "bac-ky": "Bắc Kỳ",
  "trung-ky": "Trung Kỳ",
  "nam-ky": "Nam Kỳ",
  "do-thi": "Đô thị",
  "ven-bien": "Ven biển",
  "dong-duong": "Đông Dương",
};

export interface Tam {
  id: string;
  ten: string;
  nam: number;
  namHienThi: string;
  tacGia: string;
  noiLuuGiu: string;
  phamVi: PhamVi;
  anh: string;
  trang: string;
  giayPhep: string;
  /** Lời giải thích đường vẽ hoặc tên gọi trên tờ bản đồ. */
  chuThich: string;
  /** Chuỗi gộp đã bỏ dấu — chỉ để lọc. */
  khoaTim: string;
}

interface Kho {
  ghiChu: string;
  items: Tam[];
}

// Dữ liệu hỏng không được biến thẻ thành ảnh hay đường dẫn tới máy chủ khác.
const batDau = (u: string, goc: string): string => (u.startsWith(goc) ? u : "");

const parseTam = (raw: unknown): Tam => {
  const r = rec(raw);
  const t = {
    id: str(r.id),
    ten: str(r.ten),
    nam: num(r.nam) ?? 0,
    namHienThi: str(r.nam_hien_thi),
    tacGia: str(r.tac_gia),
    noiLuuGiu: str(r.noi_luu_giu),
    phamVi: oneOf(r.pham_vi, PHAM_VI, "toan-quoc"),
    anh: batDau(str(r.anh), "https://upload.wikimedia.org/"),
    trang: batDau(str(r.trang_commons), "https://commons.wikimedia.org/wiki/File:"),
    giayPhep: str(r.anh_giay_phep),
    chuThich: str(r.chu_thich),
  };
  return { ...t, khoaTim: normalizeVi([t.ten, t.tacGia, t.noiLuuGiu, t.namHienThi].join(" ")) };
};

const parseKho = (raw: unknown): Kho => {
  const r = rec(raw);
  return {
    ghiChu: str(r.ghi_chu),
    items: arr(r.items, parseTam)
      .filter((t) => t.id && t.ten && t.anh && t.trang)
      .sort((a, b) => a.nam - b.nam || a.ten.localeCompare(b.ten, "vi")),
  };
};

let cache: Kho | null = null;
let tuKhoa = "";
let phamViChon: PhamVi | "" = "";

/** Các tờ đã qua đúng bộ lọc của tab này, xếp theo năm; rỗng khi tải hỏng. */
export async function taiKhoBanDo(): Promise<readonly Tam[]> {
  cache ??= await fetchJson("data/media/kho-ban-do-xua.json", parseKho);
  return cache?.items ?? [];
}

/** Khung tĩnh của tab; `noiKhoBanDo` đổ dữ liệu vào sau khi tải xong. */
export function khoBanDoKhungHtml(): string {
  return `
    <h3>${TEN_TAB_KHO_BAN_DO}</h3>
    <div id="kbd-than" aria-busy="true"><p class="lib-phu">Đang tải kho ảnh…</p></div>`;
}

function theHtml(t: Tam): string {
  return `<li class="lib-kbd-the">
    <img class="lib-kbd-anh" src="${esc(t.anh)}" alt="${esc(t.ten)}" width="320" height="240" loading="lazy" decoding="async" />
    <p class="lib-tm-ten">${esc(t.ten)}</p>
    <p class="lib-phu">${esc([t.namHienThi, t.tacGia].filter(Boolean).join(" · "))}</p>
    ${t.chuThich ? `<p class="lib-phu">${esc(t.chuThich)}</p>` : ""}
    <p class="lib-phu">Lưu giữ: ${esc(t.noiLuuGiu)} · Giấy phép ảnh: ${esc(t.giayPhep)}</p>
    <a class="lib-tm-lk" href="${esc(t.trang)}" target="_blank" rel="noopener">Xem bản gốc trên Wikimedia Commons</a>
  </li>`;
}

function veKetQua(than: HTMLElement, kho: Kho): void {
  const tu = normalizeVi(tuKhoa).split(/\s+/).filter(Boolean);
  const ds = kho.items.filter((t) => (!phamViChon || t.phamVi === phamViChon) && tu.every((w) => t.khoaTim.includes(w)));
  const dem = than.querySelector<HTMLElement>("#kbd-dem");
  const luoi = than.querySelector<HTMLElement>("#kbd-luoi");
  if (dem) dem.textContent = `Đang hiện ${ds.length} trong ${kho.items.length} bản đồ.`;
  if (luoi)
    luoi.innerHTML = ds.length ? ds.map(theHtml).join("") : `<li class="lib-phu">Không có bản đồ nào khớp điều kiện lọc.</li>`;
  than.querySelectorAll<HTMLButtonElement>("[data-pham-vi]").forEach((nut) => {
    const chon = nut.dataset.phamVi === phamViChon;
    nut.classList.toggle("lib-tab-chon", chon);
    nut.setAttribute("aria-pressed", String(chon));
  });
}

/** Tải dữ liệu (một lần), dựng bộ lọc và lưới ảnh vào khung của `khoBanDoKhungHtml`. */
export async function noiKhoBanDo(goc: HTMLElement): Promise<void> {
  cache ??= await fetchJson("data/media/kho-ban-do-xua.json", parseKho);
  const than = goc.querySelector<HTMLElement>("#kbd-than");
  if (!than) return; // người đọc đã chuyển tab trong lúc tải
  than.removeAttribute("aria-busy");
  const kho = cache;
  if (!kho || !kho.items.length) {
    than.innerHTML = `<p class="lib-canh-bao">Chưa tải được kho ảnh — vui lòng thử lại sau.</p>`;
    return;
  }
  const coMat = PHAM_VI.filter((p) => kho.items.some((t) => t.phamVi === p));
  const nut = [["", "Tất cả"], ...coMat.map((p) => [p, NHAN_PHAM_VI[p]])]
    .map(([v, nhan]) => `<button type="button" class="lib-tab" data-pham-vi="${v}">${nhan}</button>`)
    .join("");
  than.innerHTML = `
    <p class="lib-chu-de-mo-ta">${esc(kho.ghiChu)}</p>
    <div class="lib-tm-loc">
      <label class="lib-tm-o">Tìm theo tên, tác giả, năm, nơi lưu giữ
        <input id="kbd-tim" type="search" value="${esc(tuKhoa)}" autocomplete="off" />
      </label>
    </div>
    <div class="lib-kbd-pham-vi" role="group" aria-label="Phạm vi bản đồ">${nut}</div>
    <p id="kbd-dem" class="lib-phu" aria-live="polite"></p>
    <ul id="kbd-luoi" class="lib-kbd-luoi"></ul>`;
  veKetQua(than, kho);
  than.querySelector<HTMLInputElement>("#kbd-tim")?.addEventListener("input", (e) => {
    tuKhoa = (e.target as HTMLInputElement).value;
    veKetQua(than, kho);
  });
  than.querySelectorAll<HTMLButtonElement>("[data-pham-vi]").forEach((b) =>
    b.addEventListener("click", () => {
      phamViChon = oneOf<PhamVi | "">(b.dataset.phamVi, PHAM_VI, "");
      veKetQua(than, kho);
    }),
  );
}
