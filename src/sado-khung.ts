// Đưa mọi phần tử của một trận vào khung 1000×600.
//
// Đo 2026-12-26 trên 290 hồ sơ: 65 trận có khối quân hoặc nhãn sát mép hay nằm
// hẳn ngoài khung (người soạn dùng khung cao 900). Khi vẽ, mỗi trục được co
// tuyến tính vừa đủ để khối quân về vùng an toàn; địa hình co theo cùng phép
// biến đổi, nên quan hệ trước–sau, trên–dưới giữa quân và địa hình giữ nguyên.
import type { Diem, DiaHinh } from "./sado-dia-hinh";

/** Vùng an toàn của tâm khối: chừa chỗ cho nửa khối quân và nhãn bên dưới. */
const AN_TOAN: [[number, number], [number, number]] = [
  [55, 945],
  [45, 515],
];
const KHUNG = [1000, 600];

interface PhanTuKhung {
  kieu: string;
  x?: number;
  y?: number;
  tu?: Diem;
  den?: Diem;
}

/** Phép co của một trục; null khi không có gì ra ngoài vùng an toàn. */
function phepCo(khoi: number[], khac: number[], truc: 0 | 1): ((v: number) => number) | null {
  if (!khoi.length) return null;
  const [duoi, tren] = AN_TOAN[truc];
  const dai = KHUNG[truc];
  const a = Math.min(...khoi);
  const b = Math.max(...khoi);
  // Mũi tên được chạm mép (quân tiến vào từ ngoài khung), chỉ không được vượt mép.
  if (a >= duoi && b <= tren && khac.every((v) => v >= 0 && v <= dai)) return null;
  const a2 = Math.min(Math.max(a, duoi), tren);
  const b2 = Math.max(Math.min(b, tren), a2);
  const ngoaiDuoi = Math.min(0, a - 1, ...khac);
  const ngoaiTren = Math.max(dai, b + 1, ...khac);
  return (v) => {
    if (v < a) return ((v - ngoaiDuoi) / (a - ngoaiDuoi)) * a2;
    if (v > b) return b2 + ((v - b) / (ngoaiTren - b)) * (dai - b2);
    return b === a ? a2 : a2 + ((v - a) / (b - a)) * (b2 - a2);
  };
}

export function canKhung<T extends { phan_tu?: PhanTuKhung[]; dia_hinh?: DiaHinh[] }>(tran: T): T {
  const pt = tran.phan_tu ?? [];
  const soHoc = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
  const co = ([0, 1] as const).map((k) =>
    phepCo(
      pt.filter((p) => p.kieu !== "mui-ten").map((p) => (k ? p.y : p.x)).filter(soHoc),
      [
        ...pt.filter((p) => p.kieu === "mui-ten").flatMap((p) => [p.tu?.[k], p.den?.[k]]),
        ...(tran.dia_hinh ?? []).flatMap((d) => (d.diem ?? []).map((q) => q?.[k])),
      ].filter(soHoc),
      k,
    ),
  );
  if (!co[0] && !co[1]) return tran;
  const f = (k: 0 | 1, v: number): number => co[k]?.(v) ?? v;
  const d = (q: Diem): Diem => [f(0, q[0]), f(1, q[1])];
  return {
    ...tran,
    phan_tu: pt.map((p) => ({
      ...p,
      ...(soHoc(p.x) ? { x: f(0, p.x) } : {}),
      ...(soHoc(p.y) ? { y: f(1, p.y) } : {}),
      ...(p.tu ? { tu: d(p.tu) } : {}),
      ...(p.den ? { den: d(p.den) } : {}),
    })),
    dia_hinh: (tran.dia_hinh ?? []).map((h) => ({ ...h, diem: (h.diem ?? []).map(d) })),
  };
}
