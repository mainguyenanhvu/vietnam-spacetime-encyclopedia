// Chế độ «HÀNH TRÌNH LỊCH SỬ» — người dùng đi qua các mốc dựng nước và giữ
// nước trên một màn hình rộng: ảnh tư liệu của chặng, bản đồ lộ trình, lời dẫn
// và dải ảnh của toàn bộ lộ trình.
//
// Màn hình phải TRỌN VẸN khi trình duyệt không có WebGL: ảnh và bản đồ SVG là
// nội dung chính; mô hình 3D (figures3d.ts, nạp lười vì Three.js nặng) chỉ là
// ô phụ, và chỉ được dựng khi trang đã tạo được ngữ cảnh WebGL.
//
// Ảnh và toạ độ KHÔNG chép vào hanh-trinh.json: mỗi chặng trỏ «anh_tu» /
// «vi_tri_tu» ("<tệp>#<id>") tới mục dữ liệu đã có nguồn; ghi công, giấy phép
// và lon/lat đọc từ mục đó lúc chạy (scripts/validate_journey.mjs kiểm).
//
// Chỉ MỘT mô hình 3D sống tại một thời điểm — đổi chặng hoặc đóng panel đều
// dispose mô hình cũ để không rò ngữ cảnh WebGL (smoke S2 đo đúng điều này).

import { sourcesHtml, esc } from "./util/html";
import { registerPanel, showOnly, hidePanel } from "./panels";
import { giamChuyenDongNeuMayCham } from "./do-khung-hinh";
import { escVan } from "./popup-noi-dung";
import { napBanDoNho, chieuBanDoNho, type BanDoNho } from "./ban-do-nho";
import { ghiCongAnh } from "./ghi-cong-anh";

interface Scene {
  id: string;
  tieu_de: string;
  nam: string;
  loi_dan: string;
  boi_canh: string;
  figure_id: string;
  battle_id?: string;
  lien_quan_tinh: string[];
  trang_thai: string;
  nguon: string[];
  thoi_ky?: string;
  /** "<tệp dưới data/>#<id>" — mục dữ liệu mang ảnh của chặng. */
  anh_tu?: string;
  /** Ảnh Commons khai thẳng (chưa có mục nào trong kho mang ảnh này). */
  anh?: string;
  anh_nguon?: string;
  anh_giay_phep?: string;
  /** Thay chú thích ảnh của mục được trỏ. */
  anh_chu_thich?: string;
  /** "<tệp>#<id>" — mục mang toạ độ của chặng; thiếu thì dùng `anh_tu`. */
  vi_tri_tu?: string;
}

interface JourneyData {
  ghi_chu?: string;
  items: Scene[];
}

interface MucTuLieu {
  id: string;
  ten?: string;
  lon?: number;
  lat?: number;
  anh?: string;
  anh_nguon?: string;
  anh_giay_phep?: string;
  anh_chu_thich?: string;
}

interface AnhChang {
  url: string;
  nguon: string;
  giayPhep: string;
  chuThich: string;
}

interface ChangDaGiai {
  anh: AnhChang | null;
  /** Toạ độ trong khung bản đồ nhỏ; null khi mục được trỏ không có lon/lat. */
  diem: [number, number] | null;
}

// Handle tối thiểu khớp figures3d.mountFigure3D (tránh import tĩnh Three.js).
type Figure3DHandle = { dispose(): void };

const GOC_DU_LIEU = `${import.meta.env.BASE_URL}data/`;
const DATA_URL = `${GOC_DU_LIEU}journey/hanh-trinh.json`;
const CHUA_PHAN_KY = "Chưa phân kỳ";
const THAM_CHIEU = /^([a-z0-9][a-z0-9_/-]*\.json)#([a-z0-9][a-z0-9-]*)$/;

// Commons chỉ phục vụ vài mốc bề rộng thumbnail (330, 500, 960, 1280 chạy;
// 640, 800, 1024 trả lỗi — đã đo). Sân khấu xin 960, dải ảnh xin 330.
const RONG_SAN_KHAU = 960;
const RONG_DAI_ANH = 330;

const THOI_GIAN_CHANG = 10_000; // ms mỗi chặng khi tự phát
const NHIP_PHAT = 100;

let scenes: Scene[] | null = null;
let daGiai: ChangDaGiai[] = [];
let banDo: BanDoNho | null = null;
let current = 0;
/** Chặng đang vẽ trên màn hình; -1 khi khung chưa dựng. */
let dangVe = -1;
const anhHong = new Set<number>();

// Chỉ giữ một mô hình 3D sống. mountGen tăng mỗi lần dispose để huỷ các lần
// mount đang chờ import (nạp lười có thể resolve sau khi đã đổi/đóng chặng).
let activeFigure: Figure3DHandle | null = null;
let mountGen = 0;
let moHinhHong = false;
let moHinhLon = false;

let henPhat: number | null = null;
let daPhat = 0;

const giamChuyenDong = (): boolean =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function content(): HTMLElement | null {
  return document.getElementById("journey-content");
}

// main.ts gắn `khong-webgl` lên <html> khi MapLibre không tạo được ngữ cảnh
// WebGL. Đọc lớp đó thay vì thử tạo canvas riêng: không tốn thêm ngữ cảnh nào.
// `chuyen-dong-nhe` (src/do-khung-hinh.ts): WebGL chạy bằng phần mềm, vòng vẽ
// của mô hình 3D giữ màn này ở 30 khung hình mỗi giây (đo 2026-12-25).
function coWebGL(): boolean {
  const lop = document.documentElement.classList;
  return !moHinhHong && !lop.contains("khong-webgl") && !lop.contains("chuyen-dong-nhe");
}

function disposeFigure(): void {
  mountGen++; // vô hiệu hoá mọi lần mount đang chờ import
  if (activeFigure) {
    activeFigure.dispose();
    activeFigure = null;
  }
}

function boOMoHinh(): void {
  document.getElementById("jn-3d")?.remove();
}

// Nạp lười figures3d rồi mount vào #journey-stage. Chống race: nếu chặng đã đổi
// (mountGen thay đổi) trong lúc import thì huỷ ngay để không rò ngữ cảnh.
// Dựng hỏng thì bỏ cả ô, không in câu báo lỗi: màn hình vẫn đủ ảnh và bản đồ.
async function mountFigure(figureId: string): Promise<void> {
  const gen = mountGen;
  const stage = document.getElementById("journey-stage");
  if (!stage) return;
  try {
    const { mountFigure3D } = await import("./figures3d");
    if (gen !== mountGen || !stage.isConnected) return;
    const handle = mountFigure3D(stage, figureId);
    if (gen !== mountGen) {
      handle.dispose();
      return;
    }
    activeFigure = handle;
  } catch {
    if (gen !== mountGen) return;
    moHinhHong = true;
    boOMoHinh();
  }
}

// ── Tham chiếu tới mục dữ liệu ───────────────────────────────────────────

function tachThamChieu(ref: string | undefined): { tep: string; id: string } | null {
  const m = THAM_CHIEU.exec(ref ?? "");
  return m ? { tep: m[1], id: m[2] } : null;
}

/** Nạp mọi tệp được trỏ; tệp hỏng thì chặng dùng nó chỉ mất ảnh hoặc chấm. */
async function napTuLieu(ds: Scene[]): Promise<Map<string, Map<string, MucTuLieu>>> {
  const tep = new Set<string>();
  for (const s of ds)
    for (const ref of [s.anh_tu, s.vi_tri_tu]) {
      const t = tachThamChieu(ref);
      if (t) tep.add(t.tep);
    }
  const kho = new Map<string, Map<string, MucTuLieu>>();
  await Promise.all(
    [...tep].map(async (ten) => {
      try {
        const res = await fetch(GOC_DU_LIEU + ten);
        if (!res.ok) return;
        const d = (await res.json()) as { items?: MucTuLieu[] };
        kho.set(ten, new Map((d.items ?? []).map((x) => [x.id, x])));
      } catch {
        /* thiếu tệp: xem chú thích hàm */
      }
    }),
  );
  return kho;
}

function giaiChang(s: Scene, kho: Map<string, Map<string, MucTuLieu>>): ChangDaGiai {
  const tim = (ref: string | undefined): MucTuLieu | undefined => {
    const t = tachThamChieu(ref);
    return t ? kho.get(t.tep)?.get(t.id) : undefined;
  };
  let anh: AnhChang | null = null;
  if (s.anh && s.anh_nguon && s.anh_giay_phep) {
    anh = {
      url: s.anh,
      nguon: s.anh_nguon,
      giayPhep: s.anh_giay_phep,
      chuThich: s.anh_chu_thich ?? s.tieu_de,
    };
  } else {
    const m = tim(s.anh_tu);
    // Thiếu ghi công hoặc giấy phép thì không hiện ảnh: giấy phép CC buộc nêu cả hai.
    if (m?.anh && m.anh_nguon && m.anh_giay_phep)
      anh = {
        url: m.anh,
        nguon: m.anh_nguon,
        giayPhep: m.anh_giay_phep,
        chuThich: s.anh_chu_thich ?? m.anh_chu_thich ?? m.ten ?? s.tieu_de,
      };
  }
  const v = tim(s.vi_tri_tu ?? s.anh_tu);
  const diem =
    v && typeof v.lon === "number" && typeof v.lat === "number"
      ? chieuBanDoNho(v.lon, v.lat)
      : null;
  return { anh, diem };
}

// Trường tác giả lấy từ Commons có khi là «Unknown authorUnknown author» hoặc
// «không rõ». Hiện cùng một cách ghi tiếng Việt; dữ liệu gốc không bị sửa.
function chuanTacGia(anhNguon: string): string {
  return anhNguon.replace(/—\s*(?:(?:Unknown author)+|Unknown|không rõ)\s*·/i, "— Tác giả chưa rõ ·");
}

/** Đổi bề rộng của một URL thumbnail Commons; URL tệp gốc giữ nguyên. */
function doiBeRong(url: string, rong: number): string {
  return url.includes("/thumb/") ? url.replace(/\/\d+px-([^/]+)$/, `/${rong}px-$1`) : url;
}

// ── Phân kỳ ──────────────────────────────────────────────────────────────

interface EraGroup {
  label: string;
  items: { scene: Scene; idx: number }[];
}

/** Nhóm chặng theo thoi_ky, giữ thứ tự xuất hiện đầu tiên của mỗi nhãn. */
function groupEras(all: Scene[]): EraGroup[] {
  const order: string[] = [];
  const map = new Map<string, EraGroup>();
  all.forEach((scene, idx) => {
    const label = scene.thoi_ky?.trim() || CHUA_PHAN_KY;
    if (!map.has(label)) {
      order.push(label);
      map.set(label, { label, items: [] });
    }
    map.get(label)!.items.push({ scene, idx });
  });
  return order.map((label) => map.get(label)!);
}

const theClass = (eraIdx: number): string => (eraIdx < 0 ? "" : `the-${(eraIdx % 6) + 1}`);

const namHienThi = (nam: string): string => (/^\d/.test(nam) ? `Năm ${nam}` : nam);

// ── Bản đồ lộ trình ──────────────────────────────────────────────────────

function banDoSvg(mm: BanDoNho, soChang: number): string {
  const tinh = mm.tinh
    .map((t) => `<path class="jn-bd-tinh" data-slug="${esc(t.slug)}" d="${t.d}"/>`)
    .join("");
  // 🔴 Bất biến #1: mọi đảo, quần đảo chủ quyền đều được vẽ; hai quần đảo
  // Hoàng Sa, Trường Sa mang nhãn đủ tên. Chấm khuếch đại vì hình học thật ở
  // cỡ này nhỏ hơn 1px.
  const dao = mm.dao
    .map((dv) => {
      const nhan = dv.ten.startsWith("Quần đảo")
        ? `<text class="jn-bd-nhan-dao" x="${Math.min(dv.x + 16, mm.w - 92)}" y="${dv.y + 26}" text-anchor="middle">${esc(dv.ten)}<tspan x="${Math.min(dv.x + 16, mm.w - 92)}" dy="20">(Việt Nam)</tspan></text>`
        : "";
      return `<path class="jn-bd-dao" d="${dv.d}"/><circle class="jn-bd-dao-cham" cx="${dv.x}" cy="${dv.y}" r="3.5"/>${nhan}`;
    })
    .join("");
  const cham = daGiai
    .map((g, i) =>
      g.diem ? `<circle class="jn-bd-cham" data-idx="${i}" cx="${g.diem[0]}" cy="${g.diem[1]}" r="7"/>` : "",
    )
    .join("");
  return `<svg class="jn-bd-svg" viewBox="0 0 ${mm.w} ${mm.h}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Lộ trình ${soChang} chặng trên bản đồ Việt Nam, có quần đảo Hoàng Sa và quần đảo Trường Sa">
    ${tinh}${dao}
    <polyline class="jn-bd-da-qua" id="jn-bd-da-qua" points=""/>
    <line class="jn-bd-doan" id="jn-bd-doan" pathLength="1" hidden/>
    ${cham}
    <g class="jn-bd-hien" id="jn-bd-hien" hidden><circle class="jn-bd-quang" r="26"/><circle class="jn-bd-tam" r="11"/></g>
  </svg>`;
}

function capNhatBanDo(truoc: number): void {
  const host = document.getElementById("jn-ban-do");
  if (!host || !scenes) return;
  const scene = scenes[current];
  const lienQuan = new Set(scene.lien_quan_tinh ?? []);
  host.querySelectorAll<SVGPathElement>(".jn-bd-tinh").forEach((p) => {
    p.classList.toggle("jn-bd-tinh-nay", lienQuan.has(p.dataset["slug"] ?? ""));
  });
  host.querySelectorAll<SVGCircleElement>(".jn-bd-cham").forEach((c) => {
    const i = Number(c.dataset["idx"]);
    c.classList.toggle("jn-bd-qua", i < current);
    c.classList.toggle("jn-bd-nay", i === current);
  });

  const diemDaQua = daGiai
    .slice(0, current)
    .map((g) => g.diem)
    .filter((d): d is [number, number] => d !== null);
  document.getElementById("jn-bd-da-qua")?.setAttribute("points", diemDaQua.map((d) => d.join(",")).join(" "));

  const nay = daGiai[current]?.diem ?? null;
  const doan = document.getElementById("jn-bd-doan");
  const cuoi = diemDaQua[diemDaQua.length - 1];
  if (doan) {
    if (nay && cuoi) {
      doan.setAttribute("x1", String(cuoi[0]));
      doan.setAttribute("y1", String(cuoi[1]));
      doan.setAttribute("x2", String(nay[0]));
      doan.setAttribute("y2", String(nay[1]));
      doan.removeAttribute("hidden");
      doan.classList.remove("jn-bd-doan-ve");
      if (current === truoc + 1) {
        void doan.getBoundingClientRect(); // ép khởi động lại animation vẽ đoạn
        doan.classList.add("jn-bd-doan-ve");
      }
    } else doan.setAttribute("hidden", "");
  }
  const hien = document.getElementById("jn-bd-hien");
  if (hien) {
    if (nay) {
      hien.style.transform = `translate(${nay[0]}px, ${nay[1]}px)`;
      hien.removeAttribute("hidden");
    } else hien.setAttribute("hidden", "");
  }
}

// ── Sân khấu ảnh ─────────────────────────────────────────────────────────

/** Ô mô hình 3D nằm trên khung ảnh; chặng không có ảnh thì sang cột bản đồ. */
function choOMoHinh(): HTMLElement | null {
  const than = content()?.querySelector(".jn-than");
  return than?.classList.contains("jn-khong-anh")
    ? (than.querySelector<HTMLElement>(".jn-cot-ban-do") ?? null)
    : document.getElementById("jn-khung-anh");
}

function datKhongAnh(khong: boolean): void {
  content()?.querySelector(".jn-than")?.classList.toggle("jn-khong-anh", khong);
  // Sân khấu ẩn khi không có ảnh; chuyển ô mô hình theo để ngữ cảnh WebGL
  // đang sống không nằm trong vùng không ai nhìn thấy.
  const o = document.getElementById("jn-3d");
  const cho = choOMoHinh();
  if (o && cho && o.parentElement !== cho) cho.appendChild(o);
}

function capNhatAnh(): void {
  const khung = document.getElementById("jn-khung-anh");
  const chu = document.getElementById("jn-anh-chu");
  if (!khung || !chu) return;
  const idx = current;
  khung.querySelectorAll<HTMLElement>(".jn-lop").forEach((l) => {
    l.classList.add("jn-lop-ra");
    window.setTimeout(() => l.remove(), 700); // > --dur-cham; hẹn giờ vì transitionend không bắn khi giảm chuyển động
  });
  const a = anhHong.has(idx) ? null : (daGiai[idx]?.anh ?? null);
  if (!a) {
    // Không có ảnh đã kiểm nguồn: bản đồ lộ trình phóng lớn thay sân khấu.
    datKhongAnh(true);
    chu.innerHTML = "";
    return;
  }
  datKhongAnh(false);
  chu.innerHTML = `<span class="jn-anh-ten">${escVan(a.chuThich)}</span><span class="jn-ghi-cong">Ảnh: ${ghiCongAnh(chuanTacGia(a.nguon), a.giayPhep)}</span>`;

  const lop = document.createElement("div");
  lop.className = "jn-lop";
  const nen = document.createElement("div");
  nen.className = "jn-lop-nen";
  const img = document.createElement("img");
  img.className = `jn-anh jn-kb-${(idx % 4) + 1}`;
  img.alt = a.chuThich;
  img.decoding = "async";
  const lon = doiBeRong(a.url, RONG_SAN_KHAU);
  let daThuGoc = lon === a.url;
  img.addEventListener("load", () => {
    // Ảnh ngang đủ lớn thì phủ kín khung; chân dung, tranh nhỏ thì đặt giữa
    // trên nền mờ của chính nó, không phóng quá cỡ gốc.
    const tl = img.naturalWidth / img.naturalHeight;
    const khung = lop.clientWidth / Math.max(lop.clientHeight, 1);
    // Phủ kín mà mất hơn 1/7 ảnh thì chữ in sẵn ở mép ảnh bị cắt.
    const phu = img.naturalWidth >= 600 && tl >= 1.2 && Math.min(tl, khung) / Math.max(tl, khung) > 6 / 7;
    lop.classList.add(phu ? "jn-lop-phu" : "jn-lop-vua");
    nen.style.backgroundImage = `url(${JSON.stringify(img.currentSrc || img.src)})`;
    lop.classList.add("jn-lop-hien");
  });
  img.addEventListener("error", () => {
    if (!daThuGoc) {
      daThuGoc = true;
      img.src = a.url;
      return;
    }
    anhHong.add(idx);
    lop.remove();
    if (idx === current) {
      datKhongAnh(true);
      chu.innerHTML = "";
    }
  });
  img.src = lon;
  lop.append(nen, img);
  khung.appendChild(lop);

  // Tải trước ảnh chặng kế để lần chuyển cảnh sau không chờ mạng.
  const ke = daGiai[idx + 1]?.anh;
  if (ke && !anhHong.has(idx + 1)) new Image().src = doiBeRong(ke.url, RONG_SAN_KHAU);
}

function capNhatMoHinh(scene: Scene): void {
  const cho = choOMoHinh();
  if (!cho) return;
  if (!coWebGL()) {
    boOMoHinh();
    return;
  }
  let o = document.getElementById("jn-3d");
  if (!o) {
    o = document.createElement("div");
    o.id = "jn-3d";
    o.className = "jn-3d";
    o.innerHTML = `<div class="journey-stage" id="journey-stage"></div><button type="button" class="jn-3d-nut" id="jn-3d-nut"></button>`;
    cho.appendChild(o);
    o.querySelector<HTMLButtonElement>("#jn-3d-nut")?.addEventListener("click", () => {
      moHinhLon = !moHinhLon;
      datCoMoHinh();
    });
  }
  datCoMoHinh();
  void mountFigure(scene.figure_id);
}

function datCoMoHinh(): void {
  const o = document.getElementById("jn-3d");
  const nut = document.getElementById("jn-3d-nut");
  if (!o || !nut) return;
  o.classList.toggle("jn-3d-lon", moHinhLon);
  const nhan = moHinhLon ? "Thu nhỏ mô hình 3D" : "Phóng to mô hình 3D";
  nut.textContent = moHinhLon ? "⤡" : "⤢";
  nut.setAttribute("aria-label", nhan);
  nut.title = nhan;
  nut.setAttribute("aria-pressed", String(moHinhLon));
}

// ── Tự phát ──────────────────────────────────────────────────────────────

function veTienDo(): void {
  const o = content()?.querySelectorAll<HTMLElement>(".jn-td-day");
  if (!o) return;
  const dangPhat = henPhat !== null;
  o.forEach((el, i) => {
    const pct = i < current ? 100 : i > current ? 0 : dangPhat ? (daPhat / THOI_GIAN_CHANG) * 100 : 100;
    el.style.width = `${Math.min(100, pct).toFixed(1)}%`;
  });
}

function veNutPhat(): void {
  const nut = document.getElementById("jn-phat");
  if (!nut) return;
  const dangPhat = henPhat !== null;
  nut.setAttribute("aria-pressed", String(dangPhat));
  nut.innerHTML = dangPhat
    ? `<span aria-hidden="true">⏸</span> Tạm dừng`
    : `<span aria-hidden="true">▶</span> Tự phát`;
  nut.title = dangPhat ? "Dừng tự chuyển chặng" : "Tự chuyển sang chặng kế sau mỗi 10 giây";
}

function dungPhat(): void {
  if (henPhat !== null) {
    window.clearInterval(henPhat);
    henPhat = null;
  }
  daPhat = 0;
  veNutPhat();
  veTienDo();
}

function batPhat(): void {
  if (!scenes || henPhat !== null) return;
  const veDau = current >= scenes.length - 1; // đang ở chặng cuối thì phát lại từ đầu
  if (veDau) current = 0;
  daPhat = 0;
  henPhat = window.setInterval(() => {
    if (!scenes || document.hidden) return;
    daPhat += NHIP_PHAT;
    if (daPhat >= THOI_GIAN_CHANG) {
      if (current >= scenes.length - 1) {
        dungPhat();
        return;
      }
      current++;
      daPhat = 0;
      capNhat();
      return;
    }
    veTienDo();
  }, NHIP_PHAT);
  if (veDau) capNhat();
  else {
    veNutPhat();
    veTienDo();
  }
}

// ── Dựng khung và cập nhật theo chặng ────────────────────────────────────

/** Người dùng tự chọn chặng: dừng tự phát rồi chuyển. */
function denChang(idx: number): void {
  if (!scenes || idx < 0 || idx >= scenes.length || idx === current) return;
  dungPhat();
  current = idx;
  capNhat();
}

function dungKhung(c: HTMLElement): void {
  if (!scenes) return;
  const total = scenes.length;
  const eras = groupEras(scenes);
  const phim = eras
    .map((era, eraIdx) => {
      const o = era.items
        .map(({ scene, idx }) => {
          const a = daGiai[idx]?.anh;
          const anh = a
            ? `<img src="${esc(doiBeRong(a.url, RONG_DAI_ANH))}" data-goc="${esc(a.url)}" alt="" loading="lazy" decoding="async">`
            : "";
          const nhan = `Chặng ${idx + 1}: ${scene.tieu_de} (${namHienThi(scene.nam)})`;
          return `<li><button type="button" class="jn-o" data-idx="${idx}" aria-label="${esc(nhan)}" title="${esc(nhan)}">${anh}<span class="jn-o-so" aria-hidden="true">${idx + 1}</span></button></li>`;
        })
        .join("");
      return `<li class="jn-phim-ky ${theClass(eraIdx)}" style="--jn-so:${era.items.length}">
        <span class="jn-phim-ky-ten">${escVan(era.label)}</span>
        <ol class="jn-phim-o-day">${o}</ol>
      </li>`;
    })
    .join("");
  const tienDo = scenes.map(() => `<span class="jn-td-o"><span class="jn-td-day"></span></span>`).join("");

  c.innerHTML = `
    <header class="jn-dau">
      <div class="jn-dau-trai">
        <span class="jn-ky" id="jn-ky"></span>
        <span class="jn-dem" id="jn-dem" aria-live="polite"></span>
      </div>
      <div class="jn-dieu-khien">
        <button type="button" class="jn-nut jn-phat" id="jn-phat" aria-pressed="false"></button>
        <button type="button" class="jn-nut jn-nav-prev" aria-label="Chặng trước" title="Chặng trước (phím ←)">◀</button>
        <button type="button" class="jn-nut jn-nav-next" aria-label="Chặng sau" title="Chặng sau (phím →)">▶</button>
      </div>
    </header>
    <div class="jn-tien-do" aria-hidden="true">${tienDo}</div>
    <div class="jn-than">
      <figure class="jn-san-khau">
        <div class="jn-khung-anh" id="jn-khung-anh"></div>
        <figcaption class="jn-anh-chu" id="jn-anh-chu"></figcaption>
      </figure>
      <div class="jn-cot-ban-do">
        <div class="jn-ban-do" id="jn-ban-do">${banDo ? banDoSvg(banDo, total) : ""}</div>
        <p class="jn-ban-do-chu">Lộ trình ${total} chặng trên bản đồ Việt Nam hôm nay</p>
      </div>
      <article class="jn-loi" id="jn-loi"></article>
    </div>
    <nav class="jn-phim" aria-label="Toàn bộ lộ trình">
      <ol class="jn-phim-day" id="jn-phim-day">${phim}</ol>
    </nav>`;
  if (!banDo) c.querySelector(".jn-cot-ban-do")?.setAttribute("hidden", "");

  c.querySelector(".jn-nav-prev")?.addEventListener("click", () => denChang(current - 1));
  c.querySelector(".jn-nav-next")?.addEventListener("click", () => denChang(current + 1));
  c.querySelector("#jn-phat")?.addEventListener("click", () => {
    if (henPhat !== null) dungPhat();
    else batPhat();
  });
  c.querySelectorAll<HTMLButtonElement>(".jn-o").forEach((nut) => {
    nut.addEventListener("click", () => denChang(Number(nut.dataset["idx"])));
    const img = nut.querySelector("img");
    img?.addEventListener("error", () => {
      const goc = img.dataset["goc"];
      if (goc && img.src !== goc) img.src = goc;
      else img.remove();
    });
  });
  // Uỷ quyền: nút sa đồ nằm trong cột lời dẫn, cột này dựng lại mỗi chặng.
  c.querySelector("#jn-loi")?.addEventListener("click", (e) => {
    if (!(e.target as HTMLElement).closest(".jn-cta-battle")) return;
    const id = scenes?.[current]?.battle_id;
    closePanel(); // rời hành trình → dispose mô hình 3D, dừng tự phát
    window.dispatchEvent(new CustomEvent("sado:mo-tran", { detail: { id } }));
  });
  dangVe = -1;
}

function capNhatLoi(scene: Scene): void {
  const loi = document.getElementById("jn-loi");
  if (!loi) return;
  const nhap = scene.trang_thai === "draft" ? ` <span class="draft-badge">Bản nháp</span>` : "";
  // Ba khối: đầu đề đứng yên, phần chữ tự cuộn, nút sa đồ luôn trong tầm mắt.
  loi.innerHTML = `
    <header class="jn-loi-dau">
      <p class="jn-nam">${escVan(namHienThi(scene.nam))}</p>
      <h2 class="jn-tieu-de">${escVan(scene.tieu_de)}${nhap}</h2>
    </header>
    <div class="jn-loi-than" id="jn-loi-than" tabindex="0" role="group" aria-label="Lời dẫn và bối cảnh của chặng">
      <blockquote class="jn-narration">${escVan(scene.loi_dan)}</blockquote>
      <section class="jn-boi-canh">
        <h3>Bối cảnh</h3>
        <p>${escVan(scene.boi_canh)}</p>
      </section>
      ${sourcesHtml(scene.nguon)}
    </div>
    ${scene.battle_id ? `<p class="jn-loi-chan"><button type="button" class="jn-cta-battle">Xem sa đồ trận đánh này</button></p>` : ""}`;
  const than = loi.querySelector<HTMLElement>("#jn-loi-than");
  if (than) {
    // Mép dưới mờ dần khi còn chữ bên dưới — dấu hiệu cuộn không phụ thuộc
    // vào việc hệ điều hành có vẽ thanh cuộn hay không.
    const danhDau = () =>
      than.classList.toggle("jn-loi-con", than.scrollHeight - than.scrollTop - than.clientHeight > 6);
    than.addEventListener("scroll", danhDau, { passive: true });
    than.querySelector("details")?.addEventListener("toggle", danhDau);
    requestAnimationFrame(danhDau);
  }
  loi.classList.remove("jn-loi-vao");
  void loi.offsetWidth; // ép khởi động lại animation hiện chữ
  loi.classList.add("jn-loi-vao");
}

function capNhatPhim(): void {
  const day = document.getElementById("jn-phim-day");
  if (!day) return;
  let nay: HTMLElement | null = null;
  day.querySelectorAll<HTMLButtonElement>(".jn-o").forEach((nut) => {
    const i = Number(nut.dataset["idx"]);
    nut.classList.toggle("jn-o-qua", i < current);
    if (i === current) {
      nut.setAttribute("aria-current", "step");
      nay = nut;
    } else nut.removeAttribute("aria-current");
  });
  const o = nay as HTMLElement | null;
  if (!o || day.scrollWidth <= day.clientWidth) return;
  // Tự tính vị trí cuộn: scrollIntoView kéo luôn cả panel và trang.
  const trai =
    o.getBoundingClientRect().left - day.getBoundingClientRect().left + day.scrollLeft - (day.clientWidth - o.offsetWidth) / 2;
  day.scrollTo({ left: Math.max(0, trai), behavior: giamChuyenDong() ? "auto" : "smooth" });
}

/** Vẽ `scenes[current]` lên khung đã dựng (dựng khung nếu chưa có). */
function capNhat(): void {
  const c = content();
  if (!c || !scenes || !scenes.length) return;
  disposeFigure(); // dọn mô hình chặng cũ ngay lập tức
  if (!c.querySelector(".jn-than")) dungKhung(c);
  const truoc = dangVe;
  dangVe = current;

  const scene = scenes[current];
  const total = scenes.length;
  const eras = groupEras(scenes);
  const tenKy = scene.thoi_ky?.trim() || CHUA_PHAN_KY;
  const ky = document.getElementById("jn-ky");
  if (ky) {
    ky.className = `jn-ky ${theClass(eras.findIndex((e) => e.label === tenKy))}`;
    ky.textContent = tenKy;
  }
  const dem = document.getElementById("jn-dem");
  if (dem) dem.textContent = `Chặng ${current + 1}/${total}`;
  const lui = c.querySelector<HTMLButtonElement>(".jn-nav-prev");
  const toi = c.querySelector<HTMLButtonElement>(".jn-nav-next");
  if (lui) lui.disabled = current === 0;
  if (toi) toi.disabled = current === total - 1;

  capNhatAnh();
  capNhatBanDo(truoc);
  capNhatLoi(scene);
  capNhatPhim();
  veNutPhat();
  veTienDo();
  capNhatMoHinh(scene);
}

// Chỉ cần ẩn panel: `registerPanel` đã gắn observer nên việc dọn chạy dù panel
// bị ẩn từ đây hay từ module khác.
function closePanel(): void {
  hidePanel("journey-panel");
}

function buildDom(): { btn: HTMLButtonElement } {
  const btn = document.createElement("button");
  btn.id = "journey-btn";
  btn.type = "button";
  btn.textContent = "Hành trình lịch sử";
  btn.title = "Đi qua các mốc dựng nước và giữ nước bằng ảnh tư liệu, bản đồ và lời dẫn";
  const nav = document.getElementById("topbar-nav");
  if (nav) nav.appendChild(btn);
  else document.body.appendChild(btn);

  const panel = document.createElement("aside");
  panel.id = "journey-panel";
  panel.className = "jn-rong";
  panel.dataset["nhan"] = "Hành trình lịch sử";
  panel.hidden = true;
  panel.innerHTML = `<button id="journey-close" aria-label="Đóng">×</button><div id="journey-content"></div>`;
  const app = document.getElementById("app") ?? document.body;
  app.appendChild(panel);
  return { btn };
}

async function napHanhTrinh(): Promise<void> {
  const res = await fetch(DATA_URL);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const d = (await res.json()) as JourneyData;
  const ds = d.items ?? [];
  const [kho, mm] = await Promise.all([napTuLieu(ds), napBanDoNho()]);
  banDo = mm;
  daGiai = ds.map((s) => giaiChang(s, kho));
  scenes = ds;
  current = 0;
}

export function initJourney(): void {
  if (document.getElementById("journey-panel")) return; // tránh khởi tạo hai lần
  const { btn } = buildDom();

  // Dọn mô hình 3D và dừng tự phát mỗi khi panel bị ẩn — BẤT KỂ module nào ẩn
  // nó. Bỏ sót thì chuyển sang Sa đồ hay Dòng thời gian là để lại một ngữ cảnh
  // WebGL sống và một bộ hẹn giờ đổi chặng chạy ngầm.
  registerPanel("journey-panel", () => {
    disposeFigure();
    dungPhat();
  });
  window.addEventListener("chuyen-dong-nhe", () => {
    disposeFigure();
    boOMoHinh();
  });

  let dangNap = false;
  btn.addEventListener("click", () => {
    showOnly("journey-panel");
    if (scenes) {
      capNhat();
      giamChuyenDongNeuMayCham();
      return;
    }
    const c = content();
    if (c) c.innerHTML = `<p class="jn-cho">Đang mở hành trình…</p>`;
    if (dangNap) return;
    dangNap = true;
    void napHanhTrinh()
      .then(() => {
        // Panel có thể đã bị đóng trong lúc chờ mạng: khi đó chưa dựng gì cả,
        // lần mở sau sẽ dựng.
        if (!document.getElementById("journey-panel")?.hidden) {
          capNhat();
          giamChuyenDongNeuMayCham();
        }
      })
      .catch(() => {
        const cc = content();
        if (cc)
          cc.innerHTML = `<p class="jn-cho">Chưa tải được hành trình. Vui lòng kiểm tra kết nối mạng rồi mở lại mục này.</p>`;
      })
      .finally(() => {
        dangNap = false;
      });
  });

  document.getElementById("journey-close")?.addEventListener("click", closePanel);

  // ←/→ đổi chặng khi tiêu điểm nằm trong panel hành trình. Panel đã
  // tabIndex=-1 + focus() khi mở (panels.ts moPanel), nên activeElement là
  // chính #journey-panel ngay khi vừa mở — panel.contains(panel) = true.
  document.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const panel = document.getElementById("journey-panel");
    if (!panel || panel.hidden) return;
    const active = document.activeElement as HTMLElement | null;
    if (!active || !panel.contains(active)) return;
    if (active.tagName === "INPUT" || active.tagName === "TEXTAREA") return;
    if (!scenes || !scenes.length) return;
    e.preventDefault(); // mũi tên không được cuộn ngang dải ảnh
    denChang(current + (e.key === "ArrowLeft" ? -1 : 1));
  });
}
