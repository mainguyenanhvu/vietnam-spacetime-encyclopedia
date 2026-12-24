// Thư mục bản đồ Việt Nam ở Thư viện Quốc gia Pháp (BnF) — một tab của Thư viện.
//
// Đây là DANH MỤC TRA CỨU, không phải tác phẩm: mỗi dòng là một bản ghi thư mục
// chép nguyên văn từ Catalogue général của BnF, kèm đường dẫn tới bản ghi gốc và
// tới bản số hoá trên Gallica nếu có. Trang này không hiển thị ảnh bản đồ nào.
//
// File dữ liệu ~240 KB nên chỉ tải khi người đọc mở tab, không tải cùng Thư viện.
import { esc } from "./util/html";
import { fetchJson } from "./util/fetch";
import { str, num, strs, rec, arr } from "./types/parse";

export const CHU_DE_THU_MUC = "thu-muc-ban-do-bnf";
export const TEN_TAB_THU_MUC = "Thư mục bản đồ ở Thư viện Quốc gia Pháp";

interface BanGhi {
  id: string;
  haiDo: boolean;
  ten: string;
  tenPhu: string;
  trachNhiem: string;
  tacGia: string[];
  nam: number | null;
  namGhi: string;
  tiLe: string;
  xuatBan: string;
  vatLy: string;
  kyHieu: string[];
  diaDanh: string[];
  banSoHoa: string[];
  banGhiGoc: string;
  /** Chuỗi gộp đã hạ chữ thường, bỏ dấu — chỉ để lọc. */
  khoaTim: string;
}

interface ThuMuc {
  items: BanGhi[];
  ngayThu: string;
  hoan: number;
  ghiChuHaiDo: string;
}

const boDau = (s: string): string =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();

// Chỉ nhận đúng hai tên miền của thư viện: dữ liệu hỏng không thể biến một
// dòng thư mục thành đường dẫn tới nơi khác.
const urlBnf = (u: string): string =>
  /^https:\/\/(?:catalogue|gallica)\.bnf\.fr\/ark:\/12148\/[a-z0-9]+$/.test(u) ? u : "";

const parseBanGhi = (raw: unknown): BanGhi => {
  const r = rec(raw);
  const b = {
    id: str(r.id),
    haiDo: str(r.loai) === "hai-do",
    ten: str(r.ten),
    tenPhu: str(r.ten_phu),
    trachNhiem: str(r.trach_nhiem),
    tacGia: strs(r.tac_gia),
    nam: num(r.nam),
    namGhi: str(r.nam_ghi),
    tiLe: str(r.ti_le),
    xuatBan: str(r.xuat_ban),
    vatLy: str(r.vat_ly),
    kyHieu: strs(r.ky_hieu),
    diaDanh: strs(r.dia_danh),
    banSoHoa: strs(r.ban_so_hoa).map(urlBnf).filter(Boolean),
    banGhiGoc: urlBnf(strs(r.nguon)[0] ?? ""),
  };
  return {
    ...b,
    khoaTim: boDau([b.ten, b.tenPhu, b.trachNhiem, ...b.tacGia, b.xuatBan, ...b.kyHieu, ...b.diaDanh, b.namGhi].join(" ")),
  };
};

const parseThuMuc = (raw: unknown): ThuMuc => {
  const r = rec(raw);
  return {
    items: arr(r.items, parseBanGhi).filter((b) => b.id && b.ten && b.banGhiGoc),
    ngayThu: str(r.ngay_thu),
    hoan: num(rec(r.thong_ke).hoan_cho_soat) ?? 0,
    ghiChuHaiDo: str(r.ghi_chu_hai_do),
  };
};

let cache: ThuMuc | null | undefined;
let tuKhoa = "";
let diaDanhChon = "";
let chiSoHoa = false;
let loaiChon = "";

const ngayVn = (iso: string): string => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
};

/** Khung tĩnh của tab; `noiThuMuc` đổ dữ liệu vào sau khi tải xong. */
export function thuMucKhungHtml(): string {
  return `
    <h3>Thư mục bản đồ Việt Nam ở Thư viện Quốc gia Pháp</h3>
    <div id="tm-than" aria-busy="true"><p class="lib-phu">Đang tải thư mục…</p></div>`;
}

function hangHtml(b: BanGhi, i: number): string {
  const nam = b.namGhi || (b.nam === null ? "" : String(b.nam));
  const phu = [b.haiDo ? "Nhan đề nêu biển, đảo · chỉ ghi thư mục" : "", nam, b.tiLe, b.tacGia.join("; "), b.xuatBan].filter(Boolean).map(esc).join(" · ");
  const soHoa = b.banSoHoa
    .map(
      (u, k) =>
        `<a class="lib-tm-lk lib-tm-lk-chinh" href="${esc(u)}" target="_blank" rel="noopener noreferrer">Xem bản số hoá${
          b.banSoHoa.length > 1 ? ` ${k + 1}` : ""
        }</a>`,
    )
    .join("");
  return `<li class="lib-tm-hang">
    <span class="lib-hang-so">${i + 1}</span>
    <div class="lib-tm-chinh">
      <p class="lib-tm-ten">${esc(b.ten)}${b.tenPhu ? ` — ${esc(b.tenPhu)}` : ""}</p>
      ${phu ? `<p class="lib-hang-phu">${phu}</p>` : ""}
      ${b.trachNhiem ? `<p class="lib-hang-phu">${esc(b.trachNhiem)}</p>` : ""}
      <p class="lib-hang-phu">${[
        b.diaDanh.length ? `Địa danh: ${esc(b.diaDanh.join(", "))}` : "",
        b.kyHieu.length ? `Ký hiệu kho: ${esc(b.kyHieu.join("; "))}` : "",
        b.vatLy ? `Mô tả vật lý: ${esc(b.vatLy)}` : "",
      ]
        .filter(Boolean)
        .join(" · ")}</p>
      <p class="lib-tm-lks">${soHoa}<a class="lib-tm-lk" href="${esc(b.banGhiGoc)}" target="_blank" rel="noopener noreferrer">Bản ghi ở thư viện</a></p>
    </div>
  </li>`;
}

function loc(tm: ThuMuc): BanGhi[] {
  const tu = boDau(tuKhoa.trim()).split(/\s+/).filter(Boolean);
  return tm.items.filter(
    (b) =>
      (!chiSoHoa || b.banSoHoa.length > 0) &&
      (!loaiChon || b.haiDo === (loaiChon === "hai-do")) &&
      (!diaDanhChon || b.diaDanh.includes(diaDanhChon)) &&
      tu.every((t) => b.khoaTim.includes(t)),
  );
}

function veKetQua(goc: HTMLElement, tm: ThuMuc): void {
  const ds = loc(tm);
  const dem = goc.querySelector<HTMLElement>("#tm-dem");
  const list = goc.querySelector<HTMLElement>("#tm-ds");
  if (dem) dem.textContent = `Đang hiện ${ds.length} trong ${tm.items.length} bản ghi.`;
  if (list)
    list.innerHTML = ds.length
      ? ds.map(hangHtml).join("")
      : `<li class="lib-phu">Không có bản ghi nào khớp điều kiện lọc.</li>`;
}

/** Tải dữ liệu (một lần), dựng bộ lọc và danh sách vào khung của `thuMucKhungHtml`. */
export async function noiThuMuc(goc: HTMLElement): Promise<void> {
  if (cache === undefined) cache = await fetchJson("data/media/thu-muc-ban-do-bnf.json", parseThuMuc);
  const than = goc.querySelector<HTMLElement>("#tm-than");
  if (!than) return; // người đọc đã chuyển tab trong lúc tải
  than.removeAttribute("aria-busy");
  const tm = cache;
  if (!tm || !tm.items.length) {
    than.innerHTML = `<p class="lib-canh-bao">Chưa tải được thư mục — vui lòng thử lại sau.</p>`;
    return;
  }
  const demDiaDanh = new Map<string, number>();
  for (const b of tm.items) for (const d of b.diaDanh) demDiaDanh.set(d, (demDiaDanh.get(d) ?? 0) + 1);
  const luaChon = [...demDiaDanh.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "vi"))
    .map(([d, n]) => `<option value="${esc(d)}"${d === diaDanhChon ? " selected" : ""}>${esc(d)} (${n})</option>`)
    .join("");
  const coSoHoa = tm.items.filter((b) => b.banSoHoa.length).length;
  const soHaiDo = tm.items.filter((b) => b.haiDo).length;
  than.innerHTML = `
    <p class="lib-chu-de-mo-ta">${tm.items.length} bản ghi tài liệu bản đồ về Việt Nam xuất bản đến hết năm 1954,
      chép nguyên văn từ danh mục của Thư viện Quốc gia Pháp (Bibliothèque nationale de France).
      ${coSoHoa} bản ghi có bản số hoá, mở xem trên trang Gallica của thư viện.
      ${soHaiDo} bản ghi là hải đồ hoặc có nhan đề nêu biển, đảo, bờ biển; các bản ghi này chỉ ghi thông tin thư mục, không dẫn tới bản số hoá.
      Nhan đề giữ nguyên tiếng Pháp, tiếng Anh hoặc tiếng Latinh như thư viện ghi.</p>
    ${soHaiDo && tm.ghiChuHaiDo ? `<p class="lib-chu-de-mo-ta">${esc(tm.ghiChuHaiDo)}</p>` : ""}
    <div class="lib-tm-loc">
      <label class="lib-tm-o">Tìm trong nhan đề, tác giả, ký hiệu kho
        <input id="tm-tim" type="search" value="${esc(tuKhoa)}" autocomplete="off" />
      </label>
      <label class="lib-tm-o">Địa danh
        <select id="tm-dia-danh"><option value="">Tất cả</option>${luaChon}</select>
      </label>
      <label class="lib-tm-o">Loại tài liệu
        <select id="tm-loai">${[
          ["", "Tất cả"],
          ["ban-do", "Nhan đề không nêu biển, đảo"],
          ["hai-do", "Hải đồ, nhan đề nêu biển, đảo"],
        ]
          .map(([v, t]) => `<option value="${v}"${v === loaiChon ? " selected" : ""}>${t}</option>`)
          .join("")}</select>
      </label>
      <label class="lib-tm-chon"><input id="tm-so-hoa" type="checkbox"${chiSoHoa ? " checked" : ""} />
        Chỉ bản ghi có bản số hoá</label>
    </div>
    <p id="tm-dem" class="lib-phu" aria-live="polite"></p>
    <ol id="tm-ds" class="lib-ds"></ol>
    <p class="lib-phu">Nguồn: Bibliothèque nationale de France, Catalogue général — siêu dữ liệu theo
      Licence Ouverte / Open Licence; ngày lấy dữ liệu ${esc(ngayVn(tm.ngayThu))}.
      Dự án chưa đối chiếu mặt giấy từng tấm.${
        tm.hoan
          ? ` Còn ${tm.hoan} bản ghi chưa đưa vào thư mục này (hải đồ cần đọc mặt giấy, bản đồ biên giới, bản đồ sau năm 1954, bản ghi thiếu năm…), chờ soát từng tấm.`
          : ""
      }</p>`;
  veKetQua(goc, tm);
  than.querySelector<HTMLInputElement>("#tm-tim")?.addEventListener("input", (e) => {
    tuKhoa = (e.target as HTMLInputElement).value;
    veKetQua(goc, tm);
  });
  than.querySelector<HTMLSelectElement>("#tm-dia-danh")?.addEventListener("change", (e) => {
    diaDanhChon = (e.target as HTMLSelectElement).value;
    veKetQua(goc, tm);
  });
  than.querySelector<HTMLSelectElement>("#tm-loai")?.addEventListener("change", (e) => {
    loaiChon = (e.target as HTMLSelectElement).value;
    veKetQua(goc, tm);
  });
  than.querySelector<HTMLInputElement>("#tm-so-hoa")?.addEventListener("change", (e) => {
    chiSoHoa = (e.target as HTMLInputElement).checked;
    veKetQua(goc, tm);
  });
}
