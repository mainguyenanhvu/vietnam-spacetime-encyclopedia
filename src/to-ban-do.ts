// Màn «Bản đồ xưa»: mỗi tờ một địa chỉ riêng (`#ban-do-xua/<id>`), lọc theo
// phạm vi và thập niên, xếp theo năm, tên hoặc nơi lưu giữ, xem dạng ảnh hoặc bảng.
//
// Gộp hai kho lúc hiển thị, không gộp dữ liệu: `kho-ban-do-xua.json` (ảnh quét
// trên Commons) và `ban-do-co.json` (tư liệu chủ quyền, có cổng kiểm riêng).
import { dungXuaNay } from "./xua-nay";
import { ganSoi, type KhungSoi } from "./soi-ban-do";
import "./to-ban-do.css";
import { esc, anhCommonsNho } from "./util/html";
import { fetchJson } from "./util/fetch";
import { str, num, strs, itemsOf, rec } from "./types/parse";
import { escVan } from "./popup-noi-dung";
import { normalizeVi } from "./search";
import { svgNet } from "./bieu-tuong";
import { chepLienKet } from "./chep-lien-ket";
import { dangKyManHinh, ghiDiaChi } from "./man-hinh";
import { NHAN_PHAM_VI, taiKhoBanDo, type Tam } from "./kho-ban-do-xua";

const CHU_QUYEN = "chu-quyen";

interface To {
  id: string;
  ten: string;
  nam: number;
  namHienThi: string;
  tacGia: string;
  noi: string;
  phamVi: string;
  nhanPhamVi: string;
  anh: string;
  ghiCong: string;
  moTa: string;
  yNghia: string;
  nguon: string[];
  tim: string;
}

const HOST_ANH = ["https://upload.wikimedia.org/", "https://gallica.bnf.fr/"];

const tuKho = (t: Tam): To => ({
  id: t.id,
  ten: t.ten,
  nam: t.nam,
  namHienThi: t.namHienThi,
  tacGia: t.tacGia,
  noi: t.noiLuuGiu,
  phamVi: t.phamVi,
  nhanPhamVi: NHAN_PHAM_VI[t.phamVi],
  anh: t.anh,
  ghiCong: `Wikimedia Commons, giấy phép: ${t.giayPhep}`,
  moTa: t.chuThich,
  yNghia: "",
  nguon: [`Wikimedia Commons — ${t.trang}`],
  tim: t.khoaTim,
});

const tuChuQuyen = (raw: unknown): To => {
  const r = rec(raw);
  const goc = str(r.anh);
  const t = {
    id: str(r.id),
    ten: str(r.ten),
    nam: num(r.nam) ?? 0,
    namHienThi: str(r.nam_hien_thi) || str(r.nam),
    tacGia: str(r.tac_gia),
    noi: str(r.noi_luu_giu),
    phamVi: CHU_QUYEN,
    nhanPhamVi: "Tư liệu chủ quyền",
    anh: HOST_ANH.some((h) => goc.startsWith(h)) ? anhCommonsNho(goc, 960) : "",
    ghiCong: [str(r.anh_nguon).replace(/\s*·?\s*https:\/\/\S+/, ""), str(r.anh_giay_phep)].filter(Boolean).join(", giấy phép: "),
    moTa: str(r.mo_ta),
    yNghia: str(r.y_nghia_chu_quyen),
    nguon: strs(r.nguon),
  };
  return { ...t, tim: normalizeVi([t.ten, t.tacGia, t.noi, t.namHienThi].join(" ")) };
};

let ds: To[] = [];
let goc: HTMLElement | null = null;
let dang: To | null = null;
let cuon = 0;
const loc = { chu: "", phamVi: "", thapNien: 0, xep: "nam", bang: false };

const thapNien = (t: To): number => Math.floor(t.nam / 10) * 10;

const dsLoc = (boThapNien = false): To[] => {
  const tu = normalizeVi(loc.chu).split(/\s+/).filter(Boolean);
  const theo = (a: string, b: string): number => a.localeCompare(b, "vi");
  return ds
    .filter(
      (t) =>
        (!loc.phamVi || t.phamVi === loc.phamVi) &&
        (boThapNien || !loc.thapNien || thapNien(t) === loc.thapNien) &&
        tu.every((w) => t.tim.includes(w)),
    )
    .sort((a, b) =>
      loc.xep === "ten" ? theo(a.ten, b.ten) : loc.xep === "noi" ? theo(a.noi, b.noi) || a.nam - b.nam : a.nam - b.nam || theo(a.ten, b.ten),
    );
};

function htmlTruc(): string {
  const dem = new Map<number, number>();
  for (const t of dsLoc(true)) dem.set(thapNien(t), (dem.get(thapNien(t)) ?? 0) + 1);
  // Thập niên đang chọn giữ chỗ cả khi bộ lọc khác làm nó về 0, để bỏ chọn được.
  if (loc.thapNien && !dem.has(loc.thapNien)) dem.set(loc.thapNien, 0);
  const dinh = Math.max(1, ...dem.values());
  return [...dem.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(
      ([n, k]) =>
        `<button type="button" class="tbd-tn" data-tn="${n}" aria-pressed="${n === loc.thapNien}" aria-label="Thập niên ${n}: ${k} tờ"><span class="tbd-cot" style="--cao:${Math.round((k / dinh) * 100)}%"></span><b>${n}</b><small>${k}</small></button>`,
    )
    .join("");
}

const htmlAnh = (t: To, lop: string): string =>
  t.anh
    ? `<img class="${lop}" src="${esc(t.anh)}" alt="${esc(t.ten)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`
    : `<span class="${lop} tbd-khong-anh">${svgNet("ban-do", 32)}<span>Chưa có ảnh quét</span></span>`;

function veDs(): void {
  const o = goc?.querySelector("#tbd-ds");
  if (!goc || !o) return;
  const kq = dsLoc();
  const dem = goc.querySelector("#tbd-dem");
  if (dem) dem.textContent = `Hiện ${kq.length} trong ${ds.length} tờ.`;
  const truc = goc.querySelector("#tbd-truc");
  if (truc) truc.innerHTML = htmlTruc();
  if (!kq.length) o.innerHTML = `<p class="mh-tai">Không có tờ bản đồ nào khớp điều kiện lọc.</p>`;
  else if (loc.bang)
    o.innerHTML = `<div class="tbd-cuon"><table class="tbd-bang"><thead><tr><th scope="col">Năm</th><th scope="col">Tên tờ</th><th scope="col">Tác giả</th><th scope="col">Phạm vi</th><th scope="col">Nơi lưu giữ</th></tr></thead><tbody>${kq
      .map(
        (t) =>
          `<tr><td>${escVan(t.namHienThi)}</td><td><button type="button" class="tbd-lk" data-mo="${esc(t.id)}">${escVan(t.ten)}</button></td><td>${escVan(t.tacGia)}</td><td>${t.nhanPhamVi}</td><td>${escVan(t.noi)}</td></tr>`,
      )
      .join("")}</tbody></table></div>`;
  else
    o.innerHTML = `<div class="tbd-luoi">${kq
      .map(
        (t) =>
          `<button type="button" class="tbd-the" data-mo="${esc(t.id)}">${htmlAnh(t, "tbd-anh")}<span class="tbd-chu"><b>${escVan(t.ten)}</b><small>${escVan(t.namHienThi)} · ${t.nhanPhamVi}</small></span></button>`,
      )
      .join("")}</div>`;
}

function veKho(): void {
  if (!goc) return;
  dang = null;
  const nhom = [...new Map(ds.map((t) => [t.phamVi, t.nhanPhamVi])).entries()];
  goc.innerHTML = `<div class="mh-trong"><header class="nv-dau"><div><h2>Bản đồ xưa</h2>
      <p>${ds.length} tờ, từ năm ${ds[0].nam} đến năm ${ds[ds.length - 1].nam}. Địa danh và đường ranh trên mỗi tờ là của người lập bản đồ đương thời. Quần đảo Hoàng Sa và quần đảo Trường Sa thuộc chủ quyền Việt Nam.</p></div>
      <label class="nv-tim">${svgNet("tim-kiem", 20)}<input type="search" id="tbd-o" value="${esc(loc.chu)}" placeholder="Ví dụ: Sài Gòn, Dayot, 1885" aria-label="Tìm tờ bản đồ theo tên, tác giả, năm, nơi lưu giữ"></label></header>
    <div class="nv-truc" role="group" aria-label="Phạm vi bản đồ">${[["", "Tất cả"], ...nhom]
      .map(([v, n]) => `<button type="button" class="nv-ky" data-pv="${v}" aria-pressed="${v === loc.phamVi}">${n} <small>${v ? ds.filter((t) => t.phamVi === v).length : ds.length}</small></button>`)
      .join("")}</div>
    <div class="tbd-truc" id="tbd-truc" role="group" aria-label="Lọc theo thập niên"></div>
    <div class="nv-hang"><span id="tbd-dem" role="status"></span>
      <label>Xếp theo <select id="tbd-xep">${[["nam", "Năm"], ["ten", "Tên tờ"], ["noi", "Nơi lưu giữ"]]
        .map(([v, n]) => `<option value="${v}"${v === loc.xep ? " selected" : ""}>${n}</option>`)
        .join("")}</select></label>
      <button type="button" class="nv-nut" data-lam="bang" aria-pressed="${loc.bang}">Xem dạng bảng</button></div>
    <div id="tbd-ds"></div></div>`;
  veDs();
  goc.scrollTop = cuon;
}

const htmlNguon = (n: string): string => {
  const u = n.match(/https?:\/\/[^\s)]+/)?.[0];
  if (!u) return `<li>${escVan(n)}</li>`;
  const ten = n.replace(u, "").replace(/\(\s*\)/, "").replace(/\s*[—·]\s*$/, "").trim();
  return `<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(ten || u)}</a></li>`;
};

let canh: To | null = null;
let soi: KhungSoi[] = [];

const oSoi = (t: To, i: number): string =>
  t.anh ? `<div class="tbd-o" data-soi="${i}" tabindex="0" role="group" aria-label="${esc(t.ten)}. Phím cộng, trừ để phóng; phím mũi tên để dời.">${htmlAnh(t, "tbd-lon")}${canh ? `<span>${escVan(t.namHienThi || String(t.nam))}</span>` : ""}</div>` : htmlAnh(t, "tbd-lon");

function ganSoiAnh(vung: string): void {
  soi = [...(goc?.querySelectorAll<HTMLElement>("[data-soi]") ?? [])].flatMap((o) => {
    const a = o.querySelector("img");
    return a ? [ganSoi(o, a)] : [];
  });
  const a = goc?.querySelector<HTMLImageElement>("[data-soi] img");
  if (!vung || !soi[0] || !a) return;
  const dat = (): void => soi[0].dat(vung);
  if (a.complete && a.naturalWidth) dat();
  else a.addEventListener("load", dat, { once: true });
}

function moTo(t: To, vung = ""): void {
  if (!goc) return;
  if (dang !== t) canh = null;
  if (!dang) cuon = goc.scrollTop;
  dang = t;
  ghiDiaChi(t.id);
  const dong = (n: string, v: string): string => (v ? `<div><dt>${n}</dt><dd>${escVan(v)}</dd></div>` : "");
  goc.innerHTML = `<article class="mh-trong tbd-xem">
    <div class="tbd-tren"><button type="button" class="nv-nut" data-lam="ve">← Tất cả bản đồ</button>
      <span><button type="button" class="nv-nut" data-lam="truoc">‹ Trước</button><button type="button" class="nv-nut" data-lam="sau">Sau ›</button></span></div>
    <figure class="tbd-to"><div class="tbd-soi${canh ? " tbd-hai" : ""}">${oSoi(t, 0)}${canh ? oSoi(canh, 1) : ""}</div>
      ${t.anh ? `<div class="tbd-dk"><button type="button" class="nv-nut" data-lam="gan" aria-label="Phóng to">+</button><button type="button" class="nv-nut" data-lam="xa" aria-label="Thu nhỏ">−</button><button type="button" class="nv-nut" data-lam="toan">Toàn tờ</button>
        <button type="button" class="nv-nut" data-lam="chep-vung">Chép liên kết vùng đang xem</button>
        <label>Đặt cạnh tờ khác <select id="tbd-canh"><option value="">Không</option>${ds.filter((x) => x.anh && x !== t).map((x) => `<option value="${esc(x.id)}"${x === canh ? " selected" : ""}>${esc(`${x.namHienThi || x.nam} · ${x.ten.slice(0, 60)}`)}</option>`).join("")}</select></label></div>` : ""}${t.anh ? `<figcaption>Ảnh: ${escVan(t.ghiCong)}</figcaption>` : ""}</figure>
    <div class="tbd-loi"><h2>${escVan(t.ten)}</h2>
      <dl>${dong("Năm", t.namHienThi)}${dong("Tác giả", t.tacGia)}${dong("Phạm vi", t.nhanPhamVi)}${dong("Nơi lưu giữ", t.noi)}</dl>
      ${t.moTa ? `<p class="nv-van">${escVan(t.moTa)}</p>` : ""}
      ${t.yNghia ? `<h3>Ý nghĩa đối với chủ quyền</h3><p class="nv-van">${escVan(t.yNghia)}</p>` : ""}
      <div class="nv-hs-nut"><button type="button" class="nv-nut nv-nut-chinh" data-lam="chep">Chép liên kết tờ này</button></div>
      ${t.nguon.length ? `<h3>Nguồn</h3><ul class="nv-nguon">${t.nguon.map(htmlNguon).join("")}</ul>` : ""}</div></article><section id="tbd-xn" class="mh-trong"></section>`;
  goc.scrollTop = 0;
  ganSoiAnh(vung);
  const xn = goc.querySelector<HTMLElement>("#tbd-xn");
  if (xn) void dungXuaNay(xn, t.id);
  goc.focus({ preventScroll: true });
}

function bam(e: Event): void {
  const b = (e.target as Element).closest<HTMLElement>("button");
  if (!b) return;
  const { mo, pv, tn, lam } = b.dataset;
  const t = ds.find((x) => x.id === mo);
  if (t) return moTo(t);
  if (pv !== undefined) {
    loc.phamVi = pv;
    for (const x of goc?.querySelectorAll<HTMLElement>("[data-pv]") ?? []) x.setAttribute("aria-pressed", String(x === b));
    return veDs();
  }
  if (tn) {
    loc.thapNien = loc.thapNien === Number(tn) ? 0 : Number(tn);
    veDs();
    return goc?.querySelector<HTMLElement>(`[data-tn="${tn}"]`)?.focus({ preventScroll: true });
  }
  if (lam === "bang") {
    loc.bang = !loc.bang;
    b.setAttribute("aria-pressed", String(loc.bang));
    return veDs();
  }
  if (!dang) return;
  if (lam === "chep") return void chepLienKet(b, `ban-do-xua/${encodeURIComponent(dang.id)}`);
  if (lam === "chep-vung") return void chepLienKet(b, `ban-do-xua/${encodeURIComponent(`${dang.id}@${soi[0]?.vung() ?? ""}`)}`);
  if (lam === "gan" || lam === "xa") return soi.forEach((s) => s.phong(lam === "gan" ? 1.4 : 1 / 1.4));
  if (lam === "toan") return soi.forEach((s) => s.toanCanh());
  if (lam === "ve") {
    veKho();
    ghiDiaChi("");
  } else if (lam === "truoc" || lam === "sau") {
    const kq = dsLoc().includes(dang) ? dsLoc() : ds;
    moTo(kq[(kq.indexOf(dang) + (lam === "sau" ? 1 : -1) + kq.length) % kq.length]);
    goc?.querySelector<HTMLElement>(`[data-lam=${lam}]`)?.focus({ preventScroll: true });
  }
}

export function initToBanDo(): void {
  dangKyManHinh({
    id: "ban-do-xua",
    nhan: "Bản đồ xưa",
    async dung(g, con) {
      const moi = goc !== g;
      goc = g;
      if (moi) {
        g.addEventListener("click", bam);
        g.addEventListener("input", (e) => {
          const o = e.target as HTMLInputElement;
          if (o.id !== "tbd-o") return;
          loc.chu = o.value;
          veDs();
        });
        g.addEventListener("change", (e) => {
          const o = e.target as HTMLSelectElement;
          if (o.id === "tbd-canh" && dang) {
            canh = ds.find((x) => x.id === o.value) ?? null;
            moTo(dang);
            return g.querySelector<HTMLElement>("#tbd-canh")?.focus({ preventScroll: true });
          }
          if (o.id !== "tbd-xep") return;
          loc.xep = o.value;
          veDs();
        });
      }
      if (!ds.length) {
        g.innerHTML = `<p class="mh-tai">Đang tải kho bản đồ…</p>`;
        const [kho, cq] = await Promise.all([taiKhoBanDo(), fetchJson("data/media/ban-do-co.json", itemsOf(tuChuQuyen))]);
        // Thiếu một trong hai kho thì không giữ danh sách: lượt mở sau tải lại.
        const gop = [...kho.map(tuKho), ...(cq?.items ?? [])].filter((t) => t.id && t.ten && t.nam).sort((a, b) => a.nam - b.nam);
        if (kho.length && cq) ds = gop;
        if (!g.isConnected) return;
      }
      if (!ds.length) {
        g.innerHTML = `<p class="mh-tai" role="alert">Chưa tải được kho bản đồ. Kiểm tra kết nối rồi mở lại.</p>`;
        return;
      }
      const [ma, vung] = con.split("@");
      const t = ds.find((x) => x.id === ma);
      if (t) moTo(t, vung);
      else {
        ghiDiaChi("");
        veKho();
      }
    },
    thoat() {
      if (!dang) return false;
      veKho();
      ghiDiaChi("");
      return true;
    },
    dong() {
      goc = null;
      dang = null;
      cuon = 0;
    },
  });
}
