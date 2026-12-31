// Trang mở đầu — màn hình đầu tiên của người mới tới.
//
// Trước đây màn hình đầu là bản đồ trống cùng hai hàng nút: không ảnh, không
// lời giới thiệu, chín tính năng nằm sau menu «Khám phá». Trang này bày ra ba
// thứ người mới cần thấy: trang này là gì, 13 thời kỳ để bước vào, và các lối
// vào nội dung — kèm ảnh tư liệu đã có sẵn trong dữ liệu.
//
// Là lớp phủ dựng bằng JS trên <body>, KHÔNG phải một trang riêng: bản đồ vẫn
// khởi tạo phía sau, đóng lớp phủ là dùng được ngay. Liên kết có `#…` (chia sẻ
// trạng thái bản đồ) thì không hiện lớp phủ — người nhận phải thấy đúng thứ
// người gửi muốn chỉ.

import "./trang-dau.css";
import { esc } from "./util/html";
import { fetchJson } from "./util/fetch";
import { rec, str, num } from "./types/parse";
import { hideAllPanels } from "./panels";
import { moManHinh } from "./man-hinh";
import { chimLac } from "./chim-lac";
import { dungXuaNay, svgMatTrong } from "./xua-nay";
import { dungNgayNay } from "./ngay-nay";
import { svgChanDung } from "./chan-dung";
import { htmlCanh } from "./truyen-canh";
import { svgNet, type TenNet } from "./bieu-tuong";
import { ghiCongAnh } from "./ghi-cong-anh";
import { taiKhoBanDo, type Tam } from "./kho-ban-do-xua";

const ID_LOP = "td-lop";
const ID_NUT = "trang-dau-btn";

export interface ThoiKyTrangDau {
  id: string;
  /** Tên ngắn của thời kỳ, ví dụ «Đại Việt». */
  ten: string;
  /** Nhãn đầy đủ của thời kỳ, ví dụ «Đại Việt · Lê sơ — cương vực ~1490 (Hồng Đức)». */
  nhan: string;
}

export interface CauHinhTrangDau {
  thoiKy: ThoiKyTrangDau[];
  datPeriod: (i: number) => void;
}

interface TheAnh {
  anh: string;
  anh_goc: string;
  chu_thich: string;
  anh_nguon: string;
  anh_giay_phep: string;
}

interface DuLieuTrangDau {
  so_lieu: Record<string, number>;
  thoi_ky: Record<string, TheAnh>;
  anh: Record<string, TheAnh>;
}

interface LoiVao {
  /** id của nút đã có trên thanh trên — bấm thẻ là bấm hộ nút đó. */
  nut: string;
  ten: string;
  mo_ta: string;
  bieu_tuong: TenNet;
}

/** Ba lối vào có ảnh. */
const LOI_VAO_CHINH: LoiVao[] = [
  {
    nut: "dtg-btn",
    ten: "Mốc lịch sử",
    mo_ta: "Đọc các mốc lịch sử theo thứ tự thời gian: triều đại, khởi nghĩa, trận đánh, tác phẩm. Mỗi mốc ghi nguồn.",
    bieu_tuong: "thoi-gian",
  },
  {
    nut: "battle-btn",
    ten: "Sa đồ chiến dịch",
    mo_ta: "Xem diễn biến từng trận đánh trên sa đồ: thế trận, hướng tiến quân, kết quả.",
    bieu_tuong: "kiem",
  },
  {
    nut: "library-btn",
    ten: "Thư viện",
    mo_ta: "Văn học, sử ký – địa chí, tư liệu chủ quyền qua bản đồ cổ, kho ảnh bản đồ xưa và thư mục bản đồ ở Thư viện Quốc gia Pháp.",
    bieu_tuong: "sach",
  },
];

function parseBangAnh(raw: unknown): Record<string, TheAnh> {
  const ra: Record<string, TheAnh> = {};
  for (const [k, v] of Object.entries(rec(raw))) {
    const r = rec(v);
    const anh = str(r.anh);
    // Chỉ nhận ảnh trên host mà CSP của trang cho phép.
    if (!anh.startsWith("https://upload.wikimedia.org/")) continue;
    ra[k] = {
      anh,
      anh_goc: str(r.anh_goc),
      chu_thich: str(r.chu_thich),
      anh_nguon: str(r.anh_nguon),
      anh_giay_phep: str(r.anh_giay_phep),
    };
  }
  return ra;
}

function parseDuLieu(raw: unknown): DuLieuTrangDau {
  const r = rec(raw);
  const so_lieu: Record<string, number> = {};
  for (const [k, v] of Object.entries(rec(r.so_lieu))) so_lieu[k] = num(v) ?? 0;
  return { so_lieu, thoi_ky: parseBangAnh(r.thoi_ky), anh: parseBangAnh(r.anh) };
}

const LOI_VAO_KHAC: LoiVao[] = [
  { nut: "journey-btn", ten: "Hành trình lịch sử", mo_ta: "Đi qua các mốc dựng nước và giữ nước; mỗi chặng có ảnh tư liệu, bản đồ lộ trình và lời dẫn.", bieu_tuong: "duong-di" },
  { nut: "namtien-btn", ten: "Nam tiến", mo_ta: "Lãnh thổ mở dần về phương Nam qua các thế kỷ.", bieu_tuong: "ve-nam" },
  { nut: "quocgia-btn", ten: "Việt Nam trong tôi", mo_ta: "Danh nhân và phim tài liệu theo từng tỉnh; nhạc về đất nước, quê hương.", bieu_tuong: "co" },
  { nut: "threed-btn", ten: "Bản đồ 3D", mo_ta: "Địa hình nổi khối, nghiêng và xoay được.", bieu_tuong: "nui" },
  { nut: "story-btn", ten: "Thiếu nhi", mo_ta: "Hành trình Con Rồng Cháu Tiên: mỗi chương một thử thách nhỏ qua các tỉnh.", bieu_tuong: "tre-em" },
  { nut: "quiz-btn", ten: "Ôn tập", mo_ta: "Câu hỏi sinh từ dữ liệu bản đồ, lặp lại ngắt quãng để nhớ lâu.", bieu_tuong: "hoi" },
  { nut: "olympia-btn", ten: "Leo núi", mo_ta: "Trò chơi kiến thức bốn vòng: khởi động, vượt chướng ngại vật, tăng tốc, về đích.", bieu_tuong: "dinh" },
  { nut: "game-btn", ten: "Đoán Tỉnh Xưa", mo_ta: "Mỗi ngày đoán một tỉnh qua hình dạng của tỉnh trên bản đồ.", bieu_tuong: "tro-choi" },
];

let CFG: CauHinhTrangDau | null = null;
let duLieu: DuLieuTrangDau | null = null;
let khoBdx: readonly Tam[] = [];
let bdxChon = 0;
// 77 ảnh 960 px trong một dải cuộn là quá nặng cho màn hình đầu; dải lấy 18 tờ
// trải đều theo năm, phần còn lại ở tab Thư viện.
const SO_TO_TREN_DAI = 18;
let tieuDiemTruoc: HTMLElement | null = null;
let quanSatNut: MutationObserver | null = null;
let phimLop: ((e: KeyboardEvent) => void) | null = null;

const so = (n: number): string => n.toLocaleString("vi-VN");

const ghiCong = (t: TheAnh): string => ghiCongAnh(t.anh_nguon, t.anh_giay_phep);

function htmlAnh(t: TheAnh | undefined, lop: string, uuTien = false): string {
  if (!t) return "";
  // `data-goc`: thu nhỏ hỏng (ảnh gốc hẹp hơn bề rộng xin) thì đổi sang ảnh gốc.
  return `<img class="${lop}" src="${esc(t.anh)}" data-goc="${esc(t.anh_goc)}" alt="${esc(t.chu_thich)}"
    loading="${uuTien ? "eager" : "lazy"}" decoding="async" referrerpolicy="no-referrer" />`;
}

function htmlThoiKy(): string {
  if (!CFG) return "";
  return CFG.thoiKy
    .map((p, i) => {
      const t = duLieu?.thoi_ky[p.id];
      const phu = p.nhan.startsWith(p.ten) ? p.nhan.slice(p.ten.length).replace(/^\s*[·—-]\s*/, "") : p.nhan;
      return `<li class="td-ky">
        <button type="button" class="td-ky-nut" data-ky="${i}">
          <span class="td-ky-anh">${htmlAnh(t, "td-anh")}</span>
          <span class="td-ky-so" aria-hidden="true">${i + 1}</span>
          <span class="td-ky-ten">${esc(p.ten)}</span>
          <span class="td-ky-phu">${esc(phu)}</span>
        </button>
        ${t ? `<p class="td-cong">Ảnh: ${esc(t.chu_thich)} — ${ghiCong(t)}</p>` : ""}
      </li>`;
    })
    .join("");
}

/** Các màn chính, đặt ngay dưới phần giới thiệu. */
function htmlManChinh(): string {
  const cd = (ma: string, vai: string, thoiKy: string, nu = false): string => `<span>${svgChanDung({ ma, vai, thoiKy, nu })}</span>`;
  const the = (man: string, con: string, lop: string, hinh: string, ten: string, mo: string): string =>
    `<li><button type="button" class="td-man ${lop}" data-man="${man}" data-con="${con}"><span class="td-man-hinh">${hinh}</span><b>${ten}</b><span>${mo}</span></button></li>`;
  return `<button type="button" class="td-phim" data-man="phim" data-con="tot-dong-chuc-dong-1426">
      <img src="${import.meta.env.BASE_URL}anh/phim-sa-ban.webp" alt="" width="1280" height="560" decoding="async">
      <span><em>${svgNet("phim", 18)} Phim sa bàn</em><b>Tốt Động – Chúc Động, 1426</b><i>${duLieu ? so(duLieu.so_lieu.so_sa_do) : ""} trận đánh dựng thành phim ba chiều: đoàn quân hành tiến, phụ đề và tiếng trống trận.</i></span></button>
  <ul class="td-luoi-man">
    ${the("nhan-vat", "", "td-man-nv", cd("ng", "tuong", "tran-ho") + cd("tr", "nu-tuong", "bac-thuoc", true) + cd("vu", "vua", "ly") + cd("ah", "anh-hung-llvt", "khang-chien"), "Nhân vật lịch sử", `${duLieu?.so_lieu.so_nhan_vat ? `${so(duLieu.so_lieu.so_nhan_vat)} vua, tướng, học giả, anh hùng, Mẹ Việt Nam Anh hùng` : "Vua, tướng, học giả, anh hùng, Mẹ Việt Nam Anh hùng"}, xếp theo thời kỳ.`)}
    ${the("hoc", "", "td-man-hoc", chimLac("vui"), "Học sử", "Bài ngắn khoảng ba phút: chọn đáp án, xếp mốc, ghép cặp, chỉ vị trí trên bản đồ. Có điểm và danh hiệu khoa bảng.")}
    ${the("truyen", "", "td-man-tr", htmlCanh("Đàn chim bay tới đảo, An Tiêm trồng dưa hấu, thuyền ghé đổi gạo", "dưa hấu", 2), "Truyện tranh", "Mai An Tiêm, Thánh Gióng, Tấm Cám, Thạch Sanh và nhiều truyện khác, mỗi đoạn một cảnh chuyển động.")}
    ${the("mo-hinh", "", "td-man-3d", `<img src="${import.meta.env.BASE_URL}anh/mo-hinh-3d.webp" alt="" width="640" height="360" loading="lazy" decoding="async">`, "Mô hình 3D", "Khuê Văn Các, Ngọ Môn, trống đồng, cọc Bạch Đằng, Thánh Gióng: xoay, phóng to và đọc lời giới thiệu.")}
    ${the("pho-xua", "", "td-man-3d", `<img src="${import.meta.env.BASE_URL}anh/pho-xua.webp" alt="" width="640" height="360" loading="lazy" decoding="async">`, "Phố xưa", "Bản đồ Sài Gòn và Hà Nội từ năm 1799 đến năm 1947 đặt lên đường phố ngày nay, kèm tiểu sử 38 địa điểm.")}
  </ul>`;
}

/** Thẻ lối vào chỉ hiện khi nút thật của nó đã có trên trang. */
const coNut = (l: LoiVao): boolean => document.getElementById(l.nut) !== null;

function htmlLoiVao(): string {
  const chinh = LOI_VAO_CHINH.filter(coNut)
    .map((l) => {
      const t = duLieu?.anh[l.nut];
      return `<li class="td-loi td-loi-chinh">
        <button type="button" class="td-loi-nut" data-nut="${l.nut}">
          <span class="td-loi-anh">${htmlAnh(t, "td-anh")}</span>
          <span class="td-loi-ten">${svgNet(l.bieu_tuong, 20)} ${esc(l.ten)}</span>
          <span class="td-loi-mo-ta">${esc(l.mo_ta)}</span>
        </button>
        ${t ? `<p class="td-cong">Ảnh: ${esc(t.chu_thich)} — ${ghiCong(t)}</p>` : ""}
      </li>`;
    })
    .join("");
  const khac = LOI_VAO_KHAC.filter(coNut)
    .map(
      (l) => `<li class="td-loi">
        <button type="button" class="td-loi-nut" data-nut="${l.nut}">
          <span class="td-loi-ten">${svgNet(l.bieu_tuong, 20)} ${esc(l.ten)}</span>
          <span class="td-loi-mo-ta">${esc(l.mo_ta)}</span>
        </button>
      </li>`,
    )
    .join("");
  return `<ul class="td-luoi-chinh">${chinh}</ul><ul class="td-luoi-khac">${khac}</ul>`;
}

const toTrenDai = (): Tam[] => {
  const n = Math.min(SO_TO_TREN_DAI, khoBdx.length);
  return Array.from({ length: n }, (_, i) => khoBdx[Math.round((i * (khoBdx.length - 1)) / Math.max(n - 1, 1))]);
};

// Commons có sẵn cỡ 330 px (đo 2026-12-24 bằng Chrome: 120, 250, 330, 500, 960 đều tải được).
const anhNho = (u: string): string => u.replace("/960px-", "/330px-");

function htmlBanDoXua(): string {
  const ds = toTrenDai();
  const t = ds[bdxChon];
  if (!t) return "";
  const dong = (nhan: string, v: string): string => (v ? `<div><dt>${nhan}</dt><dd>${esc(v)}</dd></div>` : "");
  return `<h3 id="td-h-bdx" class="td-h">Bản đồ xưa theo năm</h3>
    <p class="td-dan">${so(khoBdx.length)} bản quét bản đồ lập từ năm ${khoBdx[0].nam} đến năm
      ${khoBdx[khoBdx.length - 1].nam}, lưu trên Wikimedia Commons. Chọn một tờ ở dải bên dưới để xem lớn.</p>
    <div class="td-bdx-khung">
      <figure class="td-bdx-lon"><img class="td-anh" src="${esc(t.anh)}" alt="${esc(t.ten)}"
        decoding="async" referrerpolicy="no-referrer" /></figure>
      <div class="td-bdx-chu">
        <p class="td-bdx-nam">${esc(t.namHienThi || String(t.nam))}</p>
        <h4 class="td-bdx-ten">${esc(t.ten)}</h4>
        <dl class="td-bdx-ho-so">
          ${dong("Tác giả", t.tacGia)}${dong("Nơi lưu giữ", t.noiLuuGiu)}${dong("Giấy phép ảnh", t.giayPhep)}
        </dl>
        <div class="td-hang-nut">
          <button type="button" class="td-nut-chinh" data-bdx-mo>${svgNet("anh", 18)} Mở trang của tờ này</button>
          <a class="td-nut-phu" href="${esc(t.trang)}" target="_blank" rel="noopener">Bản gốc trên Wikimedia Commons</a>
        </div>
      </div>
    </div>
    <ol class="td-bdx-dai" aria-label="Các tờ bản đồ, xếp theo năm">${ds
      .map(
        (x, i) => `<li><button type="button" class="td-bdx-nut" data-bdx="${i}" aria-pressed="${i === bdxChon}">
          <img class="td-anh" src="${esc(anhNho(x.anh))}" data-goc="${esc(x.anh)}" alt="" loading="lazy"
            decoding="async" referrerpolicy="no-referrer" />
          <span class="td-bdx-nhan">${x.nam}</span>
          <span class="td-bdx-ten-nho">${esc(x.ten)}</span>
        </button></li>`,
      )
      .join("")}</ol>`;
}

/** Bấm hộ một nút sắp xuất hiện: tab Thư viện dựng sau khi tải dữ liệu, ô tìm dựng sau khi bản đồ nạp. */
function choRoiLam(boChon: string, lam: (n: HTMLElement) => void): void {
  let lan = 0;
  const hen = window.setInterval(() => {
    const n = document.querySelector<HTMLElement>(boChon);
    if (n) lam(n);
    if (n || ++lan > 60) window.clearInterval(hen);
  }, 100);
}

function htmlSoLieu(): string {
  const s = duLieu?.so_lieu;
  if (!s || !CFG) return "";
  const o = (n: number, nhan: string) => `<div><dt>${so(n)}</dt><dd>${nhan}</dd></div>`;
  return `<dl class="td-so-lieu">
    ${o(s.so_muc, "mục dữ liệu")}
    ${o(s.so_nhan_vat ?? 0, "nhân vật lịch sử")}
    ${o(s.so_moc, "mốc lịch sử")}
    ${o(s.so_sa_do, "sa đồ trận đánh")}
    ${o((s.so_ban_do_co_anh ?? 0) + (s.so_kho_ban_do ?? 0), "bản đồ xưa có ảnh")}
  </dl>
  <p class="td-dan"><button type="button" class="td-nut-phu" data-man="du-lieu">${svgNet("hoi", 18)} Tình trạng dữ liệu và nguồn</button></p>`;
}

function lopHtml(): string {
  const dau = duLieu?.anh["dau-trang"];
  return `<div class="td-hop" role="dialog" aria-modal="true" aria-labelledby="td-tieu-de">
    <button type="button" class="td-dong" data-lam="dong" aria-label="Đóng trang mở đầu, vào bản đồ">×</button>
    <header class="td-dau">${svgMatTrong()}
      <div class="td-dau-chu">
        <p class="td-nhan-nho">Bách khoa mở · mã nguồn mở</p>
        <h2 id="td-tieu-de" class="td-tieu-de">Bách khoa Việt Nam <span>Không gian &amp; Thời gian</span></h2>
        <p class="td-gioi-thieu">Lịch sử lãnh thổ Việt Nam trên một bản đồ tương tác. Chọn một thời kỳ để xem
          cương vực và địa giới hành chính của thời kỳ đó, từ Văn Lang – Âu Lạc đến 34 tỉnh, thành phố năm 2025;
          bấm vào một tỉnh để đọc trang bách khoa của tỉnh.</p>
        <form class="td-tim" role="search">
          <label for="td-tim-o">Tìm địa danh, nhân vật, di tích, trận đánh</label>
          <div class="td-tim-hang">
            <input id="td-tim-o" type="search" autocomplete="off" placeholder="Ví dụ: Cổ Loa, Nguyễn Trãi, Bạch Đằng" />
            <button type="submit" class="td-nut-chinh">Tìm</button>
          </div>
        </form>
        <div class="td-hang-nut">
          <button type="button" class="td-nut-chinh" data-lam="dong">${svgNet("ban-do", 18)} Vào bản đồ</button>
          ${
            document.getElementById("dtg-btn")
              ? `<button type="button" class="td-nut-phu" data-nut="dtg-btn">${svgNet("thoi-gian", 18)} Đọc các mốc lịch sử</button>`
              : ""
          }
        </div>
        ${htmlSoLieu()}
      </div>
      ${
        dau
          ? `<figure class="td-dau-anh">${htmlAnh(dau, "td-anh", true)}
              <figcaption class="td-cong">${esc(dau.chu_thich)} — ${ghiCong(dau)}</figcaption>
            </figure>`
          : ""
      }
    </header>

    <nav class="td-muc-luc" aria-label="Các phần của trang mở đầu">
      <button type="button" data-toi="td-h-ky">Mười ba thời kỳ</button>
      ${khoBdx.length ? `<button type="button" data-toi="td-h-bdx">Bản đồ xưa theo năm</button>` : ""}
      <button type="button" data-toi="td-h-loi">Các lối vào nội dung</button>
      <button type="button" class="td-muc-luc-vao" data-lam="dong">${svgNet("ban-do", 16)} Vào bản đồ</button>
    </nav>

    <section class="td-phan" aria-labelledby="td-h-man">
      <h3 id="td-h-man" class="td-h">Bắt đầu từ đây</h3>${htmlManChinh()}
      <p class="td-hang-nut">${[["hoi", "Hỏi sử liệu", "tim-kiem"], ["vi-sao", "Vì sao? 12 câu hỏi lịch sử", "hoi"], ["thi", "Thi thử", "mu-hoc"], ["bao-tang", "Bảo tàng 3D", "khoi"], ["trang-phuc", "Trang phục 54 dân tộc", "nguoi"], ["bac-ho", "Cuộc đời Chủ tịch Hồ Chí Minh", "nguoi"], ["co-gi-moi", "Có gì mới", "thoi-gian"]].map(([m, t, h]) => `<button type="button" class="td-nut-phu" data-man="${m}">${svgNet(h as TenNet, 18)} ${t}</button>`).join("")}</p><div id="td-ngay"></div></section>

    <section class="td-phan" id="td-xn" aria-labelledby="td-h-xn"></section>

    <section class="td-phan" aria-labelledby="td-h-ky">
      <h3 id="td-h-ky" class="td-h">Mười ba thời kỳ trên bản đồ</h3>
      <p class="td-dan">Bấm một thời kỳ để mở bản đồ ở thời kỳ đó.</p>
      <ol class="td-luoi-ky">${htmlThoiKy()}</ol>
    </section>

    <section class="td-phan" id="td-bdx" aria-labelledby="td-h-bdx"${khoBdx.length ? "" : " hidden"}>${htmlBanDoXua()}</section>

    <section class="td-phan" aria-labelledby="td-h-loi">
      <h3 id="td-h-loi" class="td-h">Các lối vào nội dung</h3>
      <div class="td-loi-vung">${htmlLoiVao()}</div>
    </section>

    <footer class="td-chan">
      <p>Quần đảo Hoàng Sa và quần đảo Trường Sa là lãnh thổ Việt Nam và được thể hiện trên bản đồ ở mọi thời kỳ.</p>
      <p>Nguồn của nội dung ghi trong hồ sơ của mục. Ảnh lấy từ kho Wikimedia Commons, ghi giấy phép ở từng ảnh, kèm tác giả khi tệp ảnh có nêu.</p>
    </footer>
  </div>`;
}

export function dongTrangDau(): void {
  const lop = document.getElementById(ID_LOP);
  if (!lop) return;
  quanSatNut?.disconnect();
  quanSatNut = null;
  if (phimLop) document.removeEventListener("keydown", phimLop, true);
  phimLop = null;
  lop.remove();
  document.documentElement.classList.remove("td-khoa-cuon");
  tieuDiemTruoc?.focus({ preventScroll: true });
  if (!tieuDiemTruoc || document.activeElement !== tieuDiemTruoc)
    document.getElementById("map")?.focus({ preventScroll: true });
  tieuDiemTruoc = null;
}

async function moTrangDau(): Promise<void> {
  if (document.getElementById(ID_LOP)) return;
  tieuDiemTruoc = document.activeElement as HTMLElement | null;
  hideAllPanels();

  // Dựng khung ngay, ảnh và số liệu điền sau: lượt fetch không được phép để
  // người mới nhìn bản đồ trống rồi mới bị lớp phủ đè lên.
  const lop = document.createElement("div");
  lop.id = ID_LOP;
  lop.className = "td-lop";
  lop.innerHTML = lopHtml();
  document.body.appendChild(lop);
  document.documentElement.classList.add("td-khoa-cuon");
  noiSuKien(lop);
  const xuaNay = (): void => {
    const o = lop.querySelector<HTMLElement>("#td-xn");
    if (o) void dungXuaNay(o);
    const n = lop.querySelector<HTMLElement>("#td-ngay");
    if (n) void dungNgayNay(n);
  };
  xuaNay();
  lop.querySelector<HTMLElement>(".td-hang-nut .td-nut-chinh")?.focus({ preventScroll: true });

  // «Nam tiến» thêm nút sau khi bản đồ nạp xong, tức sau lượt dựng đầu của
  // trang này. Nút mới xuất hiện thì dựng lại riêng vùng lối vào.
  const nav = document.getElementById("topbar-nav");
  if (nav) {
    let soNut = nav.querySelectorAll("button").length;
    quanSatNut = new MutationObserver(() => {
      const moi = nav.querySelectorAll("button").length;
      if (moi === soNut) return;
      soNut = moi;
      const vung = lop.querySelector<HTMLElement>(".td-loi-vung");
      if (!vung) return;
      const dangO = vung.contains(document.activeElement)
        ? (document.activeElement as HTMLElement).closest<HTMLElement>("[data-nut]")?.dataset.nut
        : undefined;
      vung.innerHTML = htmlLoiVao();
      if (dangO) vung.querySelector<HTMLElement>(`[data-nut="${dangO}"]`)?.focus({ preventScroll: true });
    });
    quanSatNut.observe(nav, { childList: true, subtree: true });
  }

  if (!duLieu || !khoBdx.length) {
    const [dl, kho] = await Promise.all([
      duLieu ?? fetchJson("data/_index/trang-dau.json", parseDuLieu),
      khoBdx.length ? khoBdx : taiKhoBanDo(),
    ]);
    duLieu = dl;
    khoBdx = kho;
    // Không nạp được thì trang vẫn dùng được bằng chữ; người dùng cũng có thể
    // đã đóng lớp phủ trong lúc chờ.
    if ((!duLieu && !khoBdx.length) || !lop.isConnected) return;
    const dangTieuDiem = lop.contains(document.activeElement);
    const dangGo = lop.querySelector<HTMLInputElement>("#td-tim-o")?.value ?? "";
    lop.innerHTML = lopHtml();
    xuaNay();
    const oTim = lop.querySelector<HTMLInputElement>("#td-tim-o");
    if (oTim && dangGo) {
      oTim.value = dangGo;
      oTim.focus({ preventScroll: true });
    } else if (dangTieuDiem) lop.querySelector<HTMLElement>(".td-hang-nut .td-nut-chinh")?.focus({ preventScroll: true });
  }
}

function noiSuKien(lop: HTMLElement): void {
  lop.addEventListener("click", (e) => {
    const t = e.target as HTMLElement;
    if (t.closest("[data-lam=dong]")) {
      dongTrangDau();
      return;
    }
    const toi = t.closest<HTMLElement>("[data-toi]");
    if (toi) {
      document.getElementById(toi.dataset.toi ?? "")?.scrollIntoView({ block: "start" });
      return;
    }
    const to = t.closest<HTMLElement>("[data-bdx]");
    if (to) {
      bdxChon = Number(to.dataset.bdx) || 0;
      const vung = lop.querySelector<HTMLElement>("#td-bdx");
      const dai = vung?.querySelector<HTMLElement>(".td-bdx-dai");
      const cuon = dai?.scrollLeft ?? 0;
      if (vung) vung.innerHTML = htmlBanDoXua();
      const daiMoi = vung?.querySelector<HTMLElement>(".td-bdx-dai");
      if (daiMoi) daiMoi.scrollLeft = cuon;
      vung?.querySelector<HTMLElement>(`[data-bdx="${bdxChon}"]`)?.focus({ preventScroll: true });
      return;
    }
    if (t.closest("[data-bdx-mo]")) {
      const tam = toTrenDai()[bdxChon];
      dongTrangDau();
      moManHinh("ban-do-xua", tam?.id ?? "");
      return;
    }
    const ky = t.closest<HTMLElement>("[data-ky]");
    if (ky) {
      const i = Number(ky.dataset.ky);
      dongTrangDau();
      if (Number.isFinite(i)) CFG?.datPeriod(i);
      return;
    }
    const man = t.closest<HTMLElement>("[data-man]");
    if (man) {
      dongTrangDau();
      moManHinh(man.dataset.man ?? "", man.dataset.con ?? "");
      return;
    }
    const nut = t.closest<HTMLElement>("[data-nut]");
    if (nut) {
      const dich = document.getElementById(nut.dataset.nut ?? "");
      dongTrangDau();
      dich?.click();
    }
  });

  lop.addEventListener("submit", (e) => {
    e.preventDefault();
    const tu = lop.querySelector<HTMLInputElement>("#td-tim-o")?.value.trim() ?? "";
    if (!tu) return;
    dongTrangDau();
    choRoiLam("#vn-search input", (n) => {
      (n as HTMLInputElement).value = tu;
      n.focus();
      n.dispatchEvent(new Event("input", { bubbles: true }));
    });
  });

  // Ảnh thu nhỏ hỏng → thử ảnh gốc một lần; vẫn hỏng thì ẩn ô ảnh.
  lop.addEventListener(
    "error",
    (e) => {
      const img = e.target as HTMLElement;
      if (!(img instanceof HTMLImageElement)) return;
      const goc = img.dataset.goc;
      if (goc && img.src !== goc) {
        delete img.dataset.goc;
        img.src = goc;
      } else img.hidden = true;
    },
    true,
  );

  phimLop = (e: KeyboardEvent): void => {
    if (e.key === "Escape") {
      // Không chặn thì cú Escape đi tiếp xuống listener ở document của main.ts.
      e.stopPropagation();
      e.preventDefault();
      dongTrangDau();
      return;
    }
    if (e.key !== "Tab") return;
    const ds = [...lop.querySelectorAll<HTMLElement>("button, a[href], input")].filter((n) => !n.hidden);
    if (!ds.length) return;
    const dau = ds[0];
    const cuoi = ds[ds.length - 1];
    const dang = document.activeElement as HTMLElement | null;
    if (e.shiftKey && (dang === dau || !lop.contains(dang))) {
      e.preventDefault();
      cuoi.focus();
    } else if (!e.shiftKey && (dang === cuoi || !lop.contains(dang))) {
      e.preventDefault();
      dau.focus();
    }
  };
  // Nghe ở document, pha capture: bấm vào một đoạn chữ thì tiêu điểm về <body>,
  // listener gắn trên lớp phủ không còn nhận Escape và Tab.
  document.addEventListener("keydown", phimLop, true);
}

/**
 * Thêm nút «Trang đầu» vào thanh trên và mở trang mở đầu ở lượt vào không có
 * `#…` trên địa chỉ. Gọi SAU khi các module khác đã thêm nút của mình: thẻ lối
 * vào chỉ hiện cho nút đã tồn tại.
 */
export function initTrangDau(cfg: CauHinhTrangDau): void {
  CFG = cfg;
  if (document.getElementById(ID_NUT)) return;
  const nav = document.getElementById("topbar-nav");
  if (nav) {
    const btn = document.createElement("button");
    btn.id = ID_NUT;
    btn.type = "button";
    btn.textContent = "Trang đầu";
    btn.title = "Mở trang mở đầu: giới thiệu, 13 thời kỳ và các lối vào nội dung";
    nav.insertBefore(btn, nav.firstChild);
    btn.addEventListener("click", () => void moTrangDau());
  }
  if (!location.hash.replace(/^#/, "")) void moTrangDau();
}
