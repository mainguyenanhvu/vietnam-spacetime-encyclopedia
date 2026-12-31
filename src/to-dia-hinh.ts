// Tab «Tờ bản đồ địa hình» của Thư viện: tra xem tỉnh nào có tờ bản đồ địa hình thời
// 1886–1954 ở thư viện nào. Danh mục tra cứu, chỉ dẫn tới bản ghi, không có ảnh.
// Dữ liệu: public/data/media/to-dia-hinh.json (scripts/build_to_dia_hinh.mjs).
import { esc } from "./util/html";
import { fetchJson } from "./util/fetch";
import { normalizeVi } from "./search";
import { arr, num, rec, str, strs } from "./types/parse";

export const CHU_DE_TO_DIA_HINH = "to-dia-hinh";
export const TEN_TAB_TO_DIA_HINH = "Tờ bản đồ địa hình theo tỉnh";

interface To {
  ten: string;
  soHieu: string;
  bo: string;
  tyLe: string;
  nam: number | null;
  khung: number[];
  tinh: string[];
  url: string;
  khoaTim: string;
}

const urlThuVien = (u: string): string =>
  /^https:\/\/(?:www\.sudoc\.fr\/[0-9]+[0-9X]|catalogue\.bnf\.fr\/ark:\/12148\/[a-z0-9]+)$/.test(u) ? u : "";

const parseTo = (raw: unknown): To => {
  const r = rec(raw);
  const t = {
    ten: str(r.ten),
    soHieu: str(r.so_hieu),
    bo: str(r.bo),
    tyLe: str(r.ty_le),
    nam: num(r.nam),
    khung: arr(r.khung, (x) => num(x) ?? NaN),
    tinh: strs(r.tinh),
    url: urlThuVien(strs(r.nguon)[0] ?? ""),
  };
  return { ...t, khoaTim: normalizeVi([t.ten, t.soHieu, t.bo, t.nam ?? ""].join(" ")) };
};

let cache: To[] | null = null;
let tuKhoa = "";
let tinhChon = "";
let tyLeChon = "";

export const toDiaHinhKhungHtml = (): string => `
    <h3>${TEN_TAB_TO_DIA_HINH}</h3>
    <div id="tdh-than" aria-busy="true"><p class="lib-phu">Đang tải danh mục…</p></div>`;

const doPhut = (x: number): string => {
  const phut = Math.round(x * 60);
  return `${Math.floor(phut / 60)}°${String(phut % 60).padStart(2, "0")}′`;
};

function hangHtml(t: To): string {
  const [w, s, e, n] = t.khung;
  const phu = [`Tỉ lệ ${t.tyLe}`, t.soHieu && `tờ số ${t.soHieu}`, t.nam === null ? "" : `in năm ${t.nam}`].filter(Boolean).join(" · ");
  return `<li class="lib-tm-hang">
    <div class="lib-tm-chinh">
      <p class="lib-tm-ten">${esc(t.ten)}</p>
      <p class="lib-hang-phu">${esc(phu)}</p>
      <p class="lib-hang-phu">Khung tờ: ${doPhut(w)}–${doPhut(e)} kinh Đông, ${doPhut(s)}–${doPhut(n)} vĩ Bắc · Nay thuộc: ${esc(t.tinh.join(", "))}</p>
      <p class="lib-tm-lks"><a class="lib-tm-lk" href="${esc(t.url)}" target="_blank" rel="noopener noreferrer">Bản ghi ở thư viện</a></p>
    </div>
  </li>`;
}

function veKetQua(than: HTMLElement, tatCa: To[]): void {
  const tu = normalizeVi(tuKhoa).split(/\s+/).filter(Boolean);
  const ds = tatCa.filter(
    (t) => (!tinhChon || t.tinh.includes(tinhChon)) && (!tyLeChon || t.tyLe === tyLeChon) && tu.every((w) => t.khoaTim.includes(w)),
  );
  const dem = than.querySelector<HTMLElement>("#tdh-dem");
  const list = than.querySelector<HTMLElement>("#tdh-ds");
  if (dem) dem.textContent = `Đang hiện ${ds.length} trong ${tatCa.length} bản ghi.`;
  if (list) list.innerHTML = ds.length ? ds.map(hangHtml).join("") : `<li class="lib-phu">Không có tờ nào khớp điều kiện lọc.</li>`;
}

const dem = (ds: string[]): Array<[string, number]> => {
  const m = new Map<string, number>();
  for (const x of ds) m.set(x, (m.get(x) ?? 0) + 1);
  return [...m];
};
const luaChon = (ds: Array<[string, number]>, chon: string): string =>
  `<option value="">Tất cả</option>${ds.map(([v, n]) => `<option value="${esc(v)}"${v === chon ? " selected" : ""}>${esc(v)} (${n})</option>`).join("")}`;

export async function noiToDiaHinh(goc: HTMLElement): Promise<void> {
  cache ??= await fetchJson("data/media/to-dia-hinh.json", (raw) => arr(rec(raw).items, parseTo).filter((t) => t.ten && t.url && t.khung.length === 4));
  const than = goc.querySelector<HTMLElement>("#tdh-than");
  if (!than) return;
  than.removeAttribute("aria-busy");
  const ds = cache;
  if (!ds?.length) {
    than.innerHTML = `<p class="lib-canh-bao">Chưa tải được danh mục. Kiểm tra kết nối rồi mở lại tab này.</p>`;
    return;
  }
  than.innerHTML = `
    <p class="lib-chu-de-mo-ta">Danh mục các tờ bản đồ địa hình của Sở Địa dư Đông Dương và các lần in lại tới năm 1954 có khung chạm đất Việt Nam.
      Một tờ in nhiều lần có nhiều dòng. Tên tờ chép nguyên văn bản ghi thư viện; tỉnh ngày nay tính từ khung toạ độ do thư viện ghi.
      Dự án chưa xem mặt giấy các tờ này nên chỉ dẫn tới bản ghi.</p>
    <div class="lib-tm-loc">
      <label class="lib-tm-o">Tìm theo tên tờ, số tờ, năm
        <input id="tdh-tim" type="search" value="${esc(tuKhoa)}" autocomplete="off" />
      </label>
      <label class="lib-tm-o">Tỉnh, thành phố hiện nay
        <select id="tdh-tinh">${luaChon(dem(ds.flatMap((t) => t.tinh)).sort((a, b) => a[0].localeCompare(b[0], "vi")), tinhChon)}</select>
      </label>
      <label class="lib-tm-o">Tỉ lệ
        <select id="tdh-ty-le">${luaChon(dem(ds.map((t) => t.tyLe)), tyLeChon)}</select>
      </label>
    </div>
    <p id="tdh-dem" class="lib-phu" aria-live="polite"></p>
    <ol id="tdh-ds" class="lib-ds"></ol>
    <p class="lib-phu">Nguồn: Sudoc, Abes và Bibliothèque nationale de France; siêu dữ liệu theo Licence Ouverte / Open Licence; ngày lấy dữ liệu 31/12/2026.
      Quần đảo Hoàng Sa và quần đảo Trường Sa thuộc chủ quyền Việt Nam; bộ bản đồ này không có tờ riêng cho hai quần đảo trong các bản ghi đã lấy.</p>`;
  veKetQua(than, ds);
  than.querySelector<HTMLInputElement>("#tdh-tim")?.addEventListener("input", (e) => {
    tuKhoa = (e.target as HTMLInputElement).value;
    veKetQua(than, ds);
  });
  than.querySelector<HTMLSelectElement>("#tdh-tinh")?.addEventListener("change", (e) => {
    tinhChon = (e.target as HTMLSelectElement).value;
    veKetQua(than, ds);
  });
  than.querySelector<HTMLSelectElement>("#tdh-ty-le")?.addEventListener("change", (e) => {
    tyLeChon = (e.target as HTMLSelectElement).value;
    veKetQua(than, ds);
  });
}
