// Kịch bản phim sa bàn: đổi hồ sơ trận (`public/data/battles/<id>.json`) thành
// một dãy cảnh có thời lượng, phụ đề, máy quay và đoàn quân.
//
// Mọi chữ hiện trong phim lấy nguyên văn từ hồ sơ. Loại hình (voi, ngựa, pháo,
// thuyền…) đọc từ chính nhãn của khối quân; không nêu thì vẽ bộ binh.
import { canKhung } from "../sado-khung";
import { bamChuoi, diemHopLe, type DiaHinh, type Diem } from "../sado-dia-hinh";
import { rec, str, num, arr, strs } from "../types/parse";
import type { LoaiHinh, MauPhe } from "./hinh-linh";
import type { MayQuay } from "./bo-ve";
import { laNuocThat, phepDoi, type DiaHinhThat } from "./dia-hinh-that";
import type { ThanhLuy, VatNen } from "./nen";
import { khoaTheoLop, khoaVe, veDuoc, type HinhTran } from "./hinh-dung";
import { CONG_TRINH } from "./hinh-cong-trinh";
import { laCongTrinh, lopCua } from "./mo-hinh-phim";

interface PhanTu {
  id: string;
  kieu: string;
  ben: "ta" | "dich" | "";
  x: number;
  y: number;
  nhan: string;
  quy_mo: string;
  tu?: Diem;
  den?: Diem;
  /** Vị trí thật ở ngoài khung hình; chữ chỉ hướng. */
  ngoai?: string;
}

export interface TranPhim {
  id: string;
  ten: string;
  nam: number;
  thoiGian: string;
  diaDiem: string;
  chiHuy: string;
  doiThu: string;
  tinh: string[];
  diaHinh: DiaHinh[];
  phanTu: PhanTu[];
  buoc: { so: number; tieuDe: string; moTa: string; thoiGian: string; diaDanh: string; hien: string[]; nguon: string[] }[];
  trich: { sach: string; doan: string; buoc: number; nguon: string }[];
  ketQua: string;
  ghiChu: string;
  nguon: string[];
  noiChien: boolean;
  nhap: boolean;
  /** Địa hình thật quanh trận; null thì mặt đất vẽ theo sa đồ. */
  that: DiaHinhThat | null;
  /** Khoá hình của các đội quân và công trình; null thì vẽ hình phẳng. */
  hinh: HinhTran | null;
}

const HUONG: Record<string, [number, number, string]> = {
  B: [0, -1, "phía bắc"],
  ĐB: [1, -0.8, "phía đông bắc"],
  Đ: [1, 0, "phía đông"],
  ĐN: [1, 0.8, "phía đông nam"],
  N: [0, 1, "phía nam"],
  TN: [-1, 0.8, "phía tây nam"],
  T: [-1, 0, "phía tây"],
  TB: [-1, -0.8, "phía tây bắc"],
};

/**
 * Dời mọi phần tử của sa đồ vẽ tay về địa hình thật. Sông, núi, rừng vẽ tay bỏ đi vì
 * nền đã có sông, núi thật; đường vẽ tay cũng bỏ; tường thành dời theo cùng phép đổi.
 */
function datTheoDiaHinh<T extends { phan_tu: PhanTu[]; dia_hinh: DiaHinh[] }>(tho: T, that: DiaHinhThat): T {
  const theoId = new Map(that.neo.map((n) => [n.id, [n.x, n.y] as Diem]));
  const bien = new Map(that.ngoai.map((n, i) => {
    const [ux, uy, chu] = HUONG[n.huong] ?? [0, 0, ""];
    // Nhiều nơi cùng hướng thì xếp dọc theo mép khung.
    const k = (that.ngoai.slice(0, i).filter((m) => m.huong === n.huong).length + 1) >> 1;
    const lech = that.ngoai.slice(0, i).filter((m) => m.huong === n.huong).length % 2 ? k * 130 : -k * 130;
    return [n.id, { x: 500 + ux * 440 + (ux ? 0 : lech), y: 300 + uy * 245 + (ux ? lech * 0.6 : 0), chu }] as const;
  }));
  const neo = tho.phan_tu.flatMap((p) => {
    const den = theoId.get(p.id);
    return den && p.kieu !== "mui-ten" ? [{ tu: [p.x, p.y] as Diem, den }] : [];
  });
  const mep = tho.phan_tu.flatMap((p) => {
    const b = bien.get(p.id);
    return b && p.kieu !== "mui-ten" ? [{ tu: [p.x, p.y] as Diem, den: [b.x, b.y] as Diem }] : [];
  });
  const doi = phepDoi(neo, mep);
  return {
    ...tho,
    phan_tu: tho.phan_tu.map((p) => {
      const [x, y] = doi([p.x, p.y]);
      const b = bien.get(p.id);
      return { ...p, x, y, ...(b?.chu ? { ngoai: b.chu } : {}), ...(p.tu ? { tu: doi(p.tu) } : {}), ...(p.den ? { den: doi(p.den) } : {}) };
    }),
    dia_hinh: tho.dia_hinh.filter((d) => d.kieu === "thanh").map((d) => ({ ...d, diem: d.diem.map(doi) })),
  };
}

export function docTran(raw: unknown, that: DiaHinhThat | null = null, hinh: HinhTran | null = null): TranPhim {
  const r = rec(raw);
  const diem = (v: unknown): Diem | undefined =>
    Array.isArray(v) && v.length > 1 && Number.isFinite(v[0]) && Number.isFinite(v[1]) ? [Number(v[0]), Number(v[1])] : undefined;
  const tho = {
    phan_tu: arr(r.phan_tu, (x) => {
      const p = rec(x);
      const ben = str(p.ben);
      return {
        id: str(p.id),
        kieu: str(p.kieu),
        ben: ben === "ta" || ben === "dich" ? ben : ("" as const),
        x: num(p.x) ?? 0,
        y: num(p.y) ?? 0,
        nhan: str(p.nhan).trim(),
        quy_mo: str(p.quy_mo).trim(),
        ...(diem(p.tu) ? { tu: diem(p.tu) } : {}),
        ...(diem(p.den) ? { den: diem(p.den) } : {}),
      };
    }) as PhanTu[],
    dia_hinh: arr(r.dia_hinh, (x) => {
      const d = rec(x);
      return { kieu: str(d.kieu) as DiaHinh["kieu"], diem: diemHopLe(d.diem as Diem[]), nhan: str(d.nhan) };
    }),
  };
  const tran = that ? datTheoDiaHinh(tho, that) : canKhung(tho);
  return {
    id: str(r.id),
    ten: str(r.ten),
    nam: num(r.nam) ?? 0,
    thoiGian: str(r.thoi_gian) || `Năm ${str(r.nam)}`,
    diaDiem: str(r.dia_diem),
    chiHuy: str(r.chi_huy),
    doiThu: str(r.doi_thu),
    tinh: strs(r.lien_quan_tinh),
    diaHinh: tran.dia_hinh ?? [],
    phanTu: tran.phan_tu ?? [],
    buoc: arr(r.buoc, (x) => {
      const b = rec(x);
      return { so: num(b.id) ?? 0, tieuDe: str(b.tieu_de), moTa: str(b.mo_ta), thoiGian: str(b.thoi_gian), diaDanh: str(b.dia_danh), hien: strs(b.hien), nguon: strs(b.nguon) };
    }),
    trich: arr(r.trich_van_tich, (x) => {
      const t = rec(x);
      return { sach: str(t.sach), doan: str(t.doan), buoc: num(t.buoc) ?? 0, nguon: str(t.nguon_trich) };
    }),
    ketQua: str(r.ket_qua),
    ghiChu: str(r.sa_do_ghi_chu),
    nguon: strs(r.nguon),
    noiChien: str(r.loai_xung_dot) === "noi-chien",
    nhap: str(r.trang_thai) === "draft",
    that,
    hinh,
  };
}

export interface Doan {
  id: string;
  loai: LoaiHinh;
  phe: MauPhe;
  so: number;
  /** Đứng yên tại `den`; có `tu` thì hành quân theo đường cong tu → giua → den. */
  den: Diem;
  tu?: Diem;
  giua?: Diem;
  rut: boolean;
  /** Đã có mặt từ cảnh trước: không hiện dần, không hành quân lại. */
  cu: boolean;
  /** Điểm giao chiến khi hai phe chạm nhau trong cảnh này. */
  danh?: Diem;
  hat: number;
  /** Khoá hình 3D và trang phục của phe điều khiển. */
  mh?: { khoa: string; tp: string };
  /** Đi trước đầu đội hình bấy nhiêu đơn vị. */
  truoc?: number;
}

export interface NhanPhim {
  chu: string;
  x: number;
  y: number;
  z: number;
  phe: MauPhe | "";
}

export interface PhuDe {
  chu: string;
  tu: number;
  den: number;
}

export interface CanhPhim {
  kieu: "mo" | "buoc" | "trich" | "ket";
  bat: number;
  dai: number;
  ten: string;
  tieuDe: string;
  phu: string;
  phuDe: PhuDe[];
  doan: Doan[];
  nhan: NhanPhim[];
  co: { x: number; y: number; phe: MauPhe; cu: boolean; khoa?: string }[];
  may: [MayQuay, MayQuay];
  sung: boolean;
  trich?: { sach: string; doan: string; nguon: string };
  /** Nguồn của riêng cảnh này; để trống khi hồ sơ chỉ nêu nguồn chung. */
  nguon: string[];
}

export interface KichBan {
  tran: TranPhim;
  canh: CanhPhim[];
  dai: number;
  thanh: ThanhLuy[];
  lang: Diem[];
  /** Cọc, nhà cửa đặt theo nhãn công trình. */
  trangTri: VatNen[];
  donVi: { x: number; y: number; thuyen: boolean; bo: boolean }[];
}

const KY_TU_GIAY = 15.5;

/** Cắt lời dẫn thành phụ đề tối đa hai dòng, ngắt ở dấu câu khi có thể. */
export function catPhuDe(chu: string, toiDa = 92): string[] {
  const ra: string[] = [];
  for (const cau of chu.replace(/\s+/g, " ").trim().split(/(?<=[.!?…;])\s+(?=[\p{Lu}«“"\d])/u)) {
    let con = cau;
    while (con.length > toiDa) {
      const khuc = con.slice(0, toiDa + 1);
      const dau = Math.max(khuc.lastIndexOf(", "), khuc.lastIndexOf("; "), khuc.lastIndexOf(": "), khuc.lastIndexOf(" — "));
      const k = dau > toiDa * 0.45 ? dau + 1 : khuc.lastIndexOf(" ");
      const n = k > 0 ? k : toiDa;
      ra.push(con.slice(0, n).trim());
      con = con.slice(n).trim();
    }
    if (con) ra.push(con);
  }
  return ra;
}

/** Câu đầu của lời dẫn, thêm câu thứ hai khi câu đầu quá ngắn. */
function tomLuoc(chu: string): string {
  const cau = chu.split(/(?<=[.!?])\s+(?=[\p{Lu}«“"\d])/u);
  let ra = cau[0] ?? "";
  if (ra.length < 110 && cau[1]) ra += ` ${cau[1]}`;
  return ra;
}

function loaiCua(p: PhanTu, nam: number): LoaiHinh {
  const s = `${p.nhan} ${p.quy_mo}`.toLowerCase();
  if (p.kieu === "thuyen") {
    if (nam >= 1930) return /xuồng|ghe|thuyền|bè|đò|ca nô/.test(s) ? "xuong" : "tau";
    return nam >= 1840 && /tàu|hạm/.test(s) && !/thuyền|ghe/.test(s) ? "tau" : "thuyen";
  }
  if (nam >= 1914 && /máy bay|b-?52|trực thăng|phi đội|không quân|mig/.test(s) && !/bắn rơi|phòng không/.test(s)) return "may-bay";
  if (nam >= 1914 && /tên lửa|cao xạ|phòng không|ra đa/.test(s)) return "cao-xa";
  if (nam >= 1914 && /xe tăng|thiết giáp|tăng t|t-?54/.test(s)) return "tang";
  if (/pháo|đại bác|thần công/.test(s)) return "phao";
  if (nam < 1886 && /\bvoi\b/.test(s)) return "voi";
  if (/kỵ binh|kị binh|ngựa/.test(s)) return "ky";
  return nam >= 1859 ? "sung" : "giao";
}

const BIEN_CHE: [RegExp, number][] = [
  [/quân đoàn/, 30000],
  [/đại đoàn|sư đoàn/, 10000],
  [/lữ đoàn|trung đoàn|liên đoàn|binh đoàn/, 2500],
  [/tiểu đoàn/, 500],
  [/đại đội/, 120],
  [/trung đội/, 30],
  [/tiểu đội|(?<!\p{L})tổ(?!\p{L})/u, 9],
];
const SO_DEM: Record<string, number> = { hai: 2, ba: 3, bốn: 4, năm: 5, sáu: 6, bảy: 7, tám: 8, chín: 9, mười: 10 };

/** Quân số nêu trong hồ sơ; không nêu số thì suy từ phiên hiệu đơn vị; không có cả hai thì 0. */
function quanSo(s: string): number {
  const m = /(\d[\d.]*(?:,\d+)?)\s*(vạn|nghìn|ngàn)?\s*(quân|người|lính|binh|tên|chiến sĩ|nghĩa|bộ đội|cán bộ|dân quân|du kích|đội viên)/.exec(s) ?? /(\d[\d.]*(?:,\d+)?)\s*(vạn)/.exec(s);
  if (m) return Number(m[1].replace(/\./g, "").replace(",", ".")) * (m[2] === "vạn" ? 1e4 : m[2] ? 1e3 : 1);
  return BIEN_CHE.find(([r]) => r.test(s))?.[1] ?? 0;
}

/** Số hình trên màn hình: tăng theo bậc của quân số, không theo tỉ lệ; dưới 100 người thì vẽ đủ. */
function soHinh(p: PhanTu, loai: LoaiHinh): number {
  const s = `${p.quy_mo} ${p.nhan}`.toLowerCase();
  const khi = /(\d+|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười)\s*(?:chiếc|tàu|thuyền|xuồng|máy bay|xe tăng|voi|thớt|khẩu)/.exec(s);
  if (khi && !["giao", "sung", "ky"].includes(loai)) return Math.min(24, Math.max(1, SO_DEM[khi[1]] ?? Number(khi[1])));
  const n = quanSo(s);
  const bo = n >= 100 ? Math.min(480, Math.round(135 * (Math.log10(n) - 0.9))) : n || 240;
  if (n && n < 100 && (loai === "giao" || loai === "sung")) return n;
  const he: Partial<Record<LoaiHinh, number>> = { voi: 0.035, ky: 0.3, phao: 0.03, "cao-xa": 0.018, tang: 0.035, "may-bay": 0.018, thuyen: 0.04, tau: 0.016 };
  return Math.max(3, Math.round(bo * (he[loai] ?? 1)));
}

/** Lớp hình và khoá hình của một phần tử; khoá nêu trong tệp hình đứng trước suy đoán theo nhãn. */
export function hinhCuaPt(tran: TranPhim, p: PhanTu): { loai: LoaiHinh; mh?: Doan["mh"] } {
  const loai = loaiCua(p, tran.nam);
  const hinh = tran.hinh;
  if (!hinh) return { loai };
  const tp = p.ben === "ta" ? hinh.ta : hinh.dich;
  const rieng = hinh.pt[p.id]?.khoa;
  const khoa = khoaVe(rieng && veDuoc(rieng) ? rieng : khoaTheoLop(loai, `${p.nhan} ${p.quy_mo}`.toLowerCase(), tran.nam, p.ben === "ta", tp), tran.nam);
  return veDuoc(khoa) ? { loai: lopCua(khoa) ?? loai, mh: { khoa, tp } } : { loai };
}

/** «ngan»: một câu mở nêu kết quả, ba cảnh chính, một đoạn sử liệu, xem trọn trong khoảng một phút. */
export type DoDai = "ngan" | "vua" | "day-du";
const CANH_NGAN = 3;

const cauDau = (chu: string): string => chu.split(/(?<=[.!?])\s+(?=[\p{Lu}«“"\d])/u)[0] ?? "";

/** Bước cuối luôn giữ; các bước còn lại chọn theo số mũi tiến quân rồi theo thứ tự. */
function buocChinh(tran: TranPhim): Set<number> {
  const mui = new Set(tran.phanTu.filter((p) => p.kieu === "mui-ten").map((p) => p.id));
  const diem = tran.buoc.map((b, i) => ({ i, d: b.hien.filter((id) => mui.has(id)).length }));
  const cuoi = tran.buoc.length - 1;
  const chon = diem.filter((x) => x.i !== cuoi).sort((a, b) => b.d - a.d || a.i - b.i).slice(0, CANH_NGAN - 1);
  return new Set([...chon.map((x) => x.i), cuoi]);
}

export function dungKichBan(tran: TranPhim, doDai: DoDai): KichBan {
  const ngan = doDai === "ngan";
  const phe = (b: string): MauPhe => (b === "ta" ? "xanh" : tran.noiChien ? "vang" : "do");
  const hinh = tran.hinh;
  // Công trình trên bờ tránh sông trước, để nhãn và quân của nó theo chỗ mới.
  const tinh = hinh ? datCongTrinh(tran, hinh) : null;
  const theoId = new Map(tran.phanTu.map((p) => [p.id, p]));
  const quanCuaPt = (p: PhanTu): ReturnType<typeof hinhCuaPt> => hinhCuaPt(tran, p);
  const soCua = (p: PhanTu, loai: LoaiHinh): number => (loai !== "giao" && loai !== "sung" && hinh?.pt[p.id]?.so) || soHinh(p, loai);
  /** Đội đi kèm một phần tử, ví dụ ván phủ rơm trước đội voi. */
  const kemTheo = (p: PhanTu, d: Doan): Doan[] => {
    const k = hinh?.pt[p.id]?.kem;
    if (!k || !d.mh) return [];
    return [{ ...d, id: `${p.id}-kem`, loai: lopCua(k[0]) ?? d.loai, so: k[1], mh: { khoa: k[0], tp: d.mh.tp }, truoc: 26 }];
  };
  const coTa = hinh && ["co-do-sao-vang", "co-giai-phong"].includes(hinh.co) ? hinh.co : undefined;
  const canh: CanhPhim[] = [];
  const trich = chonTrich(tran);
  let gio = 0;
  const them = (c: Omit<CanhPhim, "bat" | "ten" | "sung" | "nguon"> & { nguon?: string[] }): void => {
    canh.push({ nguon: [], ...c, bat: gio, ten: tran.ten, sung: tran.nam >= 1400 });
    gio += c.dai;
  };
  const phuDeCua = (chu: string, tre: number): [PhuDe[], number] => {
    let t = tre;
    const ds = catPhuDe(chu).map((s) => {
      const d = Math.max(2.1, s.length / KY_TU_GIAY);
      const p = { chu: s, tu: t, den: t + d };
      t += d;
      return p;
    });
    return [ds, t];
  };

  const toan = khungNhin(tran.phanTu.flatMap((p) => (p.kieu === "mui-ten" ? [p.tu, p.den] : [[p.x, p.y] as Diem])).filter((d): d is Diem => !!d));
  const rong: MayQuay = { x: toan.x, y: toan.y, rong: Math.max(560, toan.rong), xoay: 0, doc: 0.62 };
  // Câu kết quả dài quá thì để dành cho tấm cuối, không cắt giữa câu.
  const cauMo = ngan ? cauDau(tran.ketQua) : "";
  const [moDau, hetMo] = cauMo && cauMo.length <= 200 ? phuDeCua(cauMo, 0.6) : [[], 0];
  them({ kieu: "mo", dai: Math.max(5.5, hetMo + 0.8), tieuDe: tran.ten, phu: tran.thoiGian, phuDe: moDau, doan: [], nhan: [], co: [], may: [rong, rong] });

  /** Lời sử liệu hiện trên chính cảnh vừa kể, máy quay lùi chậm. */
  const themTrich = (t: TranPhim["trich"][number]): void => {
    const m = canh[canh.length - 1].may[1];
    them({ kieu: "trich", dai: Math.max(5.5, t.doan.length / KY_TU_GIAY + 2.2), tieuDe: "", phu: "", phuDe: [], doan: [], nhan: [], co: [], may: [m, { ...m, rong: m.rong * 1.22, xoay: m.xoay + 0.1 }], trich: t });
  };

  let truoc = new Set<string>();
  let dichTruoc: Doan[] = [];
  const giu = ngan ? buocChinh(tran) : null;
  const trichNgan = ngan ? [...trich.keys()].filter((i) => giu?.has(i)).sort((a, b) => (trich.get(a)?.doan.length ?? 0) - (trich.get(b)?.doan.length ?? 0))[0] : undefined;
  tran.buoc.forEach((b, i) => {
    if (giu && !giu.has(i)) return;
    const hien = b.hien.map((id) => theoId.get(id)).filter((p): p is PhanTu => !!p);
    const [phuDe, het] = phuDeCua(doDai === "day-du" ? b.moTa : ngan ? cauDau(b.moTa) : tomLuoc(b.moTa), i ? 0.8 : 1.2);
    const doan: Doan[] = [];
    const nhan: NhanPhim[] = [];
    const co: CanhPhim["co"] = [];
    const khung: Diem[] = [];
    for (const p of hien) {
      const cu = truoc.has(p.id);
      const hat = bamChuoi(p.id);
      const ten = [p.nhan, p.quy_mo].filter(Boolean)[0] ?? "";
      const chu = ten && p.ngoai ? `${ten} (ngoài khung, ${p.ngoai})` : ten;
      if (p.kieu === "mui-ten") {
        if (!p.tu || !p.den) continue;
        const dx = p.den[0] - p.tu[0];
        const dy = p.den[1] - p.tu[1];
        const lech = (hat % 2 ? 1 : -1) * 0.11;
        const giua: Diem = [(p.tu[0] + p.den[0]) / 2 - dy * lech, (p.tu[1] + p.den[1]) / 2 + dx * lech];
        // Đoàn hành quân mang loại hình của khối cùng phe đứng gần đuôi mũi tên nhất.
        const goc = hien
          .concat(tran.phanTu)
          .filter((q) => q.ben === p.ben && (q.kieu === "quan" || q.kieu === "thuyen"))
          .map((q) => ({ q, d: Math.hypot(q.x - (p.tu?.[0] ?? 0), q.y - (p.tu?.[1] ?? 0)) }))
          .sort((a, c) => a.d - c.d)[0];
        const rieng = quanCuaPt(p);
        const gan = goc && goc.d < 200 && (rieng.loai === "giao" || rieng.loai === "sung") && !hinh?.pt[p.id] ? quanCuaPt(goc.q) : rieng;
        const loai = gan.loai;
        const d: Doan = {
          id: p.id,
          loai,
          phe: phe(p.ben),
          mh: gan.mh,
          so: Math.max(3, Math.round(soCua(goc && goc.d < 200 ? goc.q : p, loai) * 0.8)),
          tu: p.tu,
          giua,
          den: p.den,
          rut: /rút|tháo|chạy|tan vỡ|vỡ trận|lui/i.test(p.nhan),
          cu,
          hat,
        };
        doan.push(d, ...kemTheo(p, d));
        khung.push(p.tu, p.den);
        if (chu) nhan.push({ chu, x: p.den[0], y: p.den[1], z: 20, phe: phe(p.ben) });
      } else {
        khung.push([p.x, p.y]);
        const khoaRieng = hinh?.pt[p.id]?.khoa ?? "";
        // Công sự, địa danh mà tệp hình cho biết thực ra là quân, tàu, máy bay.
        const laQuan = p.kieu === "quan" || p.kieu === "thuyen" || (p.kieu !== "co" && veDuoc(khoaRieng));
        if (laQuan && khoaRieng !== "khong-ve") {
          const { loai, mh } = quanCuaPt(p);
          const d: Doan = { id: p.id, loai, phe: phe(p.ben), so: soCua(p, loai), den: [p.x, p.y], rut: false, cu, hat, mh };
          doan.push(d, ...kemTheo(p, d));
          // Khối nêu cả quân lẫn voi, pháo, xe tăng: thêm bộ binh đứng sau hàng khí tài.
          if (/quân|lính|bộ binh/i.test(p.quy_mo) && ["voi", "phao", "tang", "ky"].includes(loai)) {
            const bo = tran.nam >= 1859 ? "sung" : "giao";
            doan.push({ id: `${p.id}-bo`, loai: bo, phe: phe(p.ben), so: soHinh(p, bo), den: [p.x, p.y + 24], rut: false, cu, hat: hat ^ 5, ...(hinh ? { mh: { khoa: p.ben === "ta" ? hinh.ta : hinh.dich, tp: "" } } : {}) });
          }
        } else if (p.kieu === "co") co.push({ x: p.x, y: p.y, phe: phe(p.ben), cu, ...(p.ben === "ta" && coTa ? { khoa: coTa } : {}) });
        if (chu) nhan.push({ chu, x: p.x, y: p.y, z: p.kieu === "co" ? 42 : p.kieu === "thanh" ? 26 : 18, phe: p.ben ? phe(p.ben) : "" });
      }
    }
    // Hồ sơ ẩn khối địch ở những bước chỉ nói về hướng đánh của ta. Trong phim, địch
    // vẫn ở chỗ của cảnh trước, nếu không mũi tiến công đánh vào đất trống.
    if (doan.some((d) => d.tu && d.phe === "xanh") && !doan.some((d) => d.phe !== "xanh"))
      doan.push(...dichTruoc.filter((d) => !d.rut).map((d) => ({ ...d, cu: true, danh: undefined })));
    dichTruoc = doan.filter((d) => d.phe !== "xanh");
    // Hai phe kết thúc cảnh gần nhau thì giao chiến ở điểm giữa.
    for (const a of doan)
      for (const c of doan) {
        if (a.phe !== "xanh" || c.phe === "xanh" || a.rut || c.rut || (!a.tu && !c.tu)) continue;
        if (Math.hypot(a.den[0] - c.den[0], a.den[1] - c.den[1]) > 165) continue;
        a.danh = c.danh = [(a.den[0] + c.den[0]) / 2, (a.den[1] + c.den[1]) / 2];
      }
    const k = khungNhin(khung);
    const chieu = i % 2 ? -1 : 1;
    const danh = doan.find((d) => d.danh)?.danh;
    const A: MayQuay = { x: k.x, y: k.y, rong: k.rong * 1.05, xoay: 0.16 * chieu, doc: 0.72 };
    const B: MayQuay = danh
      ? { x: danh[0] * 0.65 + k.x * 0.35, y: danh[1] * 0.65 + k.y * 0.35, rong: Math.max(190, k.rong * 0.56), xoay: -0.14 * chieu, doc: 0.5 }
      : { x: k.x, y: k.y, rong: Math.max(210, k.rong * 0.78), xoay: -0.12 * chieu, doc: 0.6 };
    them({ kieu: "buoc", dai: Math.max(6, het + 1), tieuDe: b.tieuDe, phu: [b.thoiGian, b.diaDanh].filter(Boolean).join(" · "), phuDe, doan, nhan, co, may: [A, B], nguon: b.nguon });
    truoc = new Set(b.hien);
    const t = trich.get(i);
    if (t && (!ngan || i === trichNgan)) themTrich(t);
  });

  const cuoi = canh[canh.length - 1].may[1];
  them({ kieu: "ket", dai: Math.max(6, tran.ketQua.length / KY_TU_GIAY + 2.5), tieuDe: "Kết quả", phu: "", phuDe: [], doan: [], nhan: [], co: [], may: [cuoi, cuoi] });

  const co = (k: string): PhanTu[] => tran.phanTu.filter((p) => p.kieu === k);
  const congTrinh = [...co("thanh"), ...co("cong-su")].map((p) => {
    const k = hinh?.pt[p.id]?.khoa;
    return { p, hinh: k === "coc-go" || k === "bai-chong" ? ("coc" as const) : tinh ? ("" as const) : hinhCongTrinh(p) };
  });
  return {
    tran,
    canh,
    dai: gio,
    thanh: tinh ?? congTrinh.filter((c) => c.hinh === "thanh" || c.hinh === "cong-su").map((c) => ({ x: c.p.x, y: c.p.y, loai: c.hinh as "thanh" | "cong-su" })),
    trangTri: congTrinh.flatMap((c) => (c.hinh === "coc" || c.hinh === "nha" ? rai(c.p, c.hinh) : [])),
    lang: co("dia-danh").filter((p) => /(?<!\p{L})(làng|thôn|xã|xóm|ấp|bản)(?!\p{L})/iu.test(p.nhan) && !(hinh && laCongTrinh(hinh.pt[p.id]?.khoa ?? ""))).map((p): Diem => [p.x, p.y]),
    donVi: tran.phanTu
      .filter((p) => p.kieu !== "mui-ten")
      .map((p) => ({ x: p.x, y: p.y, thuyen: p.kieu === "thuyen", bo: p.kieu === "quan" || p.kieu === "thanh" || p.kieu === "cong-su" })),
  };
}

/** Chỗ gần nhất trong 60 đơn vị mà nền công trình bán kính `r` không chạm nước; không có thì giữ chỗ ít nước nhất. */
function tranhNuoc(d: DiaHinhThat, x: number, y: number, r: number): Diem {
  let tot: Diem = [x, y];
  let it = Infinity;
  for (let xa = 0; xa <= 60; xa += 6)
    for (let a = 0; a < (xa ? 16 : 1); a++) {
      const [u, v] = [x + Math.cos((a * Math.PI) / 8) * xa, y + Math.sin((a * Math.PI) / 8) * xa];
      let nuoc = 0;
      for (let k = 0; k < 24; k++) if (laNuocThat(d, u + Math.cos(k * 0.785) * r * (((k >> 3) + 1) / 3), v + Math.sin(k * 0.785) * r * (((k >> 3) + 1) / 3))) nuoc++;
      if (nuoc < it) {
        it = nuoc;
        tot = [u, v];
        if (!nuoc) return tot;
      }
    }
  return tot;
}

/** Công trình có hình 3D; đặt gần nhau thì thu nhỏ để không chồng lên nhau. */
function datCongTrinh(tran: TranPhim, hinh: HinhTran): ThanhLuy[] {
  const ds = tran.phanTu.flatMap((p) => {
    let khoa = hinh.pt[p.id]?.khoa ?? "";
    if (p.kieu === "mui-ten" || p.kieu === "thuyen" || !laCongTrinh(khoa)) return [];
    // Quả đồi đã có trong địa hình thật: chỉ dựng công sự trên đồi.
    if (khoa === "nui-cu-diem" && tran.that) khoa = "cu-diem";
    return [{ p, khoa, r: CONG_TRINH[khoa].r || 24 }];
  });
  const co = ds.map(({ p, r }, i) => Math.max(0.36, Math.min(0.82, ds.reduce((s, q, j) => (j === i ? s : Math.min(s, Math.hypot(q.p.x - p.x, q.p.y - p.y) / (q.r + r))), 1) * 0.96)));
  return ds.map(({ p, khoa, r }, i) => {
    const that = tran.that;
    if (that && CONG_TRINH[khoa].r) [p.x, p.y] = tranhNuoc(that, p.x, p.y, r * co[i] * 0.85);
    return { x: p.x, y: p.y, loai: p.kieu === "thanh" ? "thanh" : "cong-su", hinh: { khoa, k: co[i], xoay: hinh.pt[p.id]?.xoay ?? 0 } };
  });
}

const TRICH_TOI_DA = 4;

/** Mỗi bước nhiều nhất một đoạn sử liệu, cả phim nhiều nhất bốn; đoạn không gắn bước thì đứng sau bước cuối. */
function chonTrich(tran: TranPhim): Map<number, TranPhim["trich"][number]> {
  const ra = new Map<number, TranPhim["trich"][number]>();
  const ds = tran.trich.filter((t) => t.doan.length >= 24 && t.doan.length <= 300).sort((a, b) => a.doan.length - b.doan.length);
  for (const t of ds) {
    const k = tran.buoc.findIndex((b, i) => (b.so || i + 1) === t.buoc);
    const i = k < 0 ? tran.buoc.length - 1 : k;
    if (ra.size < TRICH_TOI_DA && i >= 0 && !ra.has(i)) ra.set(i, t);
  }
  return ra;
}

/**
 * Kiểu «thành», «công sự» trong hồ sơ còn dùng cho đồi, đảo, cầu, cuộc họp. Chỉ
 * dựng tường luỹ khi nhãn nói tới nơi đóng quân có công sự.
 */
function hinhCongTrinh(p: PhanTu): "thanh" | "cong-su" | "coc" | "nha" | "" {
  const s = p.nhan.toLowerCase();
  if (/cọc|chông/.test(s)) return "coc";
  if (/bãi đá|đảo |^đảo|hội nghị|họp|điện của|điện «|cầu |ngày \d+\/\d+$/.test(s)) return "";
  if (/thị xã|toà |tòa |khách sạn|^phủ |phủ |cảng|công sở|sở |trường |bệnh viện|xã |thôn |ấp |quận lỵ|huyện lỵ/.test(s) && !/đồn|thành /.test(s)) return "nha";
  if (p.kieu === "thanh") return /^núi|^động/.test(s) ? "" : "thanh";
  return /đồn|bốt|bót|cứ điểm|căn cứ|lu[ỹy]|lũy|lô cốt|doanh|trại|công sự|chốt|phòng tuyến|phòng thủ|chi khu|chiến khu|hầm|trận địa|sở chỉ huy|eliane|dominique|gabriel|béatrice/.test(s) ? "cong-su" : "";
}

function rai(p: PhanTu, loai: "coc" | "nha"): VatNen[] {
  const hat = bamChuoi(p.id);
  const so = loai === "coc" ? 64 : 9;
  return Array.from({ length: so }, (_, i) => {
    const a = ((hat % 97) + i * 61.8) % 100;
    const b = ((hat % 89) + i * 38.2 + i * i * 0.7) % 100;
    return { x: p.x + (a - 50) * (loai === "coc" ? 1.1 : 0.62), y: p.y + (b - 50) * (loai === "coc" ? 0.5 : 0.42), loai, co: 0.85 + ((i * 7) % 10) / 33 };
  });
}

function khungNhin(ds: Diem[]): { x: number; y: number; rong: number } {
  if (!ds.length) return { x: 500, y: 300, rong: 700 };
  const xs = ds.map((d) => d[0]);
  const ys = ds.map((d) => d[1]);
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const y0 = Math.min(...ys);
  const y1 = Math.max(...ys);
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, rong: Math.min(980, Math.max(270, x1 - x0 + 150, (y1 - y0) * 1.7 + 150)) };
}
