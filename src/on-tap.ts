// Trí nhớ của người học cho «Câu đố» và «Học sử»: lịch ôn FSRS-6, thứ tự phiên ôn và
// phần «Khả năng nhớ». Tiến trình nằm trong localStorage của máy, không gửi đi đâu.
//
// Lịch ôn: Ye và cộng sự 2022, doi:10.1145/3534678.3539081. Trộn thời kỳ: Rohrer và
// Taylor 2007, doi:10.1007/s11251-007-9015-8. Cổng: scripts/validate_on_tap.mjs.
import { State, createEmptyCard, fsrs, generatorParameters, Rating, type Card } from "ts-fsrs";
import { num, rec, str } from "./types/parse";
import { ngayCua, todayStr } from "./util/date";
import { esc } from "./util/html";

const NGAY = 86_400_000;
const lich = fsrs(generatorParameters({ enable_short_term: false, enable_fuzz: false }));
// Đường quên FSRS-6: R = (1 + HE × t ÷ S) ^ MU, với MU lấy từ trọng số thứ 20 và R(S) = 0,9.
const MU = -lich.parameters.w[20];
const HE = 0.9 ** (1 / MU) - 1;

/** Trạng thái nhớ của một câu. */
export interface Nho {
  /** Độ bền: số ngày để khả năng nhớ giảm còn 90%. */
  s: number;
  /** Độ khó, 1–10. */
  d: number;
  /** Ngày ôn gần nhất và ngày đến hạn, `YYYY-MM-DD` theo giờ địa phương. */
  luc: string;
  due: string;
  lan: number;
  quen: number;
}

const moc = (ngay: string): Date => {
  const [y, m, d] = ngay.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
};
const cach = (tu: string, den: string): number => Math.round((moc(den).getTime() - moc(tu).getTime()) / NGAY);
const cong = (ngay: string, so: number): string => {
  const d = moc(ngay);
  d.setDate(d.getDate() + so);
  return ngayCua(d);
};

/**
 * Đọc một bản ghi đã lưu. Bản ghi SM-2 của trước 2026-12-30 (`ef`, `reps`, `interval`, `due`)
 * được đổi sang độ bền và độ khó, giữ nguyên ngày đến hạn và số lần ôn.
 */
export function docNho(x: unknown): Nho | null {
  const o = rec(x);
  const due = str(o.due);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(due)) return null;
  const s = num(o.s);
  if (s !== null && s > 0) return { s, d: num(o.d) ?? 5, luc: str(o.luc) || due, due, lan: num(o.lan) ?? 1, quen: num(o.quen) ?? 0 };
  const khoang = Math.max(1, num(o.interval) ?? 1);
  // Hệ số dễ của SM-2 chạy từ 1,3 (khó) tới 2,8; mức khởi đầu 2,5 ứng với độ khó 5.
  const d = Math.min(10, Math.max(1, 5 + ((2.5 - (num(o.ef) ?? 2.5)) * 5) / 1.2));
  return { s: khoang, d, luc: cong(due, -khoang), due, lan: num(o.reps) ?? 0, quen: 0 };
}

export function docKhoNho(x: unknown): Record<string, Nho> {
  const ra: Record<string, Nho> = {};
  for (const [k, v] of Object.entries(rec(x))) {
    const n = docNho(v);
    if (n) ra[k] = n;
  }
  return ra;
}

/** Lịch mới sau một câu trả lời. */
export function lichOnMoi(cu: Nho | undefined, dung: boolean, nay = todayStr()): Nho {
  const luc = moc(nay);
  const the: Card = cu
    ? { ...createEmptyCard(moc(cu.luc)), stability: cu.s, difficulty: cu.d, due: moc(cu.due), last_review: moc(cu.luc), reps: cu.lan, lapses: cu.quen, state: State.Review, scheduled_days: Math.max(0, cach(cu.luc, cu.due)) }
    : createEmptyCard(luc);
  const { card } = lich.next(the, luc, dung ? Rating.Good : Rating.Again);
  return { s: card.stability, d: card.difficulty, luc: nay, due: ngayCua(card.due), lan: card.reps, quen: card.lapses };
}

const nhoSau = (s: number, ngay: number): number => (1 + (HE * ngay) / s) ** MU;
/** Xác suất còn nhớ vào ngày `nay`. */
export const khaNangNho = (n: Nho, nay = todayStr()): number => nhoSau(n.s, Math.max(0, cach(n.luc, nay)));

export interface MucOn<T> {
  the: T;
  /** Thời kỳ của câu. */
  nhom: string;
  nho?: Nho;
}

/** Hai câu liền nhau thuộc hai thời kỳ khác nhau khi còn chọn được, thứ tự còn lại giữ nguyên. */
function xenKe<T>(ds: MucOn<T>[], truoc = ""): MucOn<T>[] {
  const con = [...ds];
  const ra: MucOn<T>[] = [];
  while (con.length) {
    const nhom = ra.length ? ra[ra.length - 1].nhom : truoc;
    ra.push(...con.splice(Math.max(0, con.findIndex((m) => m.nhom !== nhom)), 1));
  }
  return ra;
}

/**
 * Thứ tự phiên ôn: câu đến hạn trước, câu dễ quên nhất lên đầu, xen kẽ thời kỳ; còn chỗ thì
 * thêm câu chưa học theo thứ tự đưa vào.
 */
export function phienOn<T>(ds: MucOn<T>[], so: number, nay = todayStr()): MucOn<T>[] {
  const den = ds
    .filter((m) => m.nho && m.nho.due <= nay)
    .sort((a, b) => khaNangNho(a.nho!, nay) - khaNangNho(b.nho!, nay))
    .slice(0, so);
  const on = xenKe(den);
  return [...on, ...xenKe(ds.filter((m) => !m.nho).slice(0, so - on.length), on[on.length - 1]?.nhom)];
}

/** Số câu xen giữa lần trả lời sai và lần hỏi lại. */
export const CACH_HOI_LAI = 3;
/** Xếp câu vừa trả lời sai vào lại phần còn lại của phiên. */
export const hoiLai = <T>(conLai: readonly T[], cau: T): T[] => [...conLai.slice(0, CACH_HOI_LAI), cau, ...conLai.slice(CACH_HOI_LAI)];

// ── Đường học ──

const KHOA_NHAT_KY = "on_tap_lan_dau";
/** Lần trả lời đầu tiên của từng câu: [mã, thời kỳ, đúng]. */
type LanDau = [string, string, 0 | 1];
function docNhatKy(): LanDau[] {
  try {
    const ds: unknown = JSON.parse(localStorage.getItem(KHOA_NHAT_KY) ?? "[]");
    return Array.isArray(ds) ? ds.filter(Array.isArray).map((x): LanDau => [str(x[0]), str(x[1]), x[2] === 1 ? 1 : 0]) : [];
  } catch {
    return [];
  }
}
export function ghiLanDau(ma: string, nhom: string, dung: boolean): void {
  const ds = docNhatKy();
  if (ds.some((x) => x[0] === ma)) return;
  try {
    localStorage.setItem(KHOA_NHAT_KY, JSON.stringify([...ds, [ma, nhom, dung ? 1 : 0]]));
  } catch {
    // Bộ nhớ bị chặn: vẫn học được, chỉ thiếu đường học.
  }
}
const KHOI = 10;
/** Tỉ lệ đúng của từng khối 10 câu gặp lần đầu. */
export function duongHoc(dung: readonly (0 | 1)[]): number[] {
  return Array.from({ length: Math.floor(dung.length / KHOI) }, (_, i) => dung.slice(i * KHOI, (i + 1) * KHOI).reduce<number>((a, b) => a + b, 0) / KHOI);
}

// ── Phần «Khả năng nhớ» ──

interface NhoNhom {
  nhom: string;
  so: number;
  nho: number;
  ben: number;
}
export function nhoTheoNhom(ds: readonly MucOn<unknown>[], nay = todayStr()): NhoNhom[] {
  const gop = new Map<string, Nho[]>();
  for (const m of ds) if (m.nho) gop.set(m.nhom, [...(gop.get(m.nhom) ?? []), m.nho]);
  return [...gop]
    .map(([nhom, n]) => ({ nhom, so: n.length, nho: n.reduce((a, x) => a + khaNangNho(x, nay), 0) / n.length, ben: n.map((x) => x.s).sort((a, b) => a - b)[n.length >> 1] }))
    .sort((a, b) => a.nho - b.nho);
}

const phan = (v: number): string => `${Math.round(v * 100)}%`;

function bieuDo(ten: string, nhanX: string[], truc: string, v: number[]): string {
  const [x, y] = [(i: number): number => 40 + (i * 300) / Math.max(1, v.length - 1), (p: number): number => 110 - p * 95];
  // Nhãn trục hoành thưa bớt khi có nhiều điểm để không chạm nhau.
  const buoc = Math.ceil(v.length / 8);
  return `<figure class="ot-bd"><figcaption>${ten}</figcaption><svg viewBox="0 0 360 145" role="img" aria-label="${esc(`${ten}. ${v.map((p, i) => `${nhanX[i]}: ${phan(p)}`).join("; ")}`)}">
    ${[0, 0.5, 1].map((p) => `<path class="ot-luoi" d="M40 ${y(p)}H345"/><text x="34" y="${y(p) + 4}" text-anchor="end">${phan(p)}</text>`).join("")}
    <polyline points="${v.map((p, i) => `${x(i)},${y(p)}`).join(" ")}"/>${v.map((p, i) => `<circle cx="${x(i)}" cy="${y(p)}" r="3.500"/>${i % buoc ? "" : `<text x="${x(i)}" y="126" text-anchor="middle">${esc(nhanX[i])}</text>`}`).join("")}
    <text x="192" y="142" text-anchor="middle">${truc}</text></svg></figure>`;
}

/** Khả năng nhớ theo thời kỳ, đường quên và đường học của người học trên máy này. */
export function htmlNho(ds: readonly MucOn<unknown>[]): string {
  const nhom = nhoTheoNhom(ds);
  if (!nhom.length) return "";
  const ben = nhom.reduce((a, b) => (b.so > a.so ? b : a)).ben;
  const ngay = [0, 1, 3, 7, 14, 21, 30];
  const hoc = duongHoc(docNhatKy().map((x) => x[2]));
  return `<section class="ot-nho"><h3>Khả năng nhớ theo thời kỳ</h3><p>Xác suất trả lời đúng nếu gặp lại câu cũ hôm nay. Thời kỳ ở trên cùng cần ôn trước.</p>
    <ul>${nhom.map((n) => `<li><span>${esc(n.nhom)} <small>${n.so} câu</small></span><i aria-hidden="true"><b style="width:${phan(n.nho)}"></b></i><strong>${phan(n.nho)}</strong></li>`).join("")}</ul>
    ${bieuDo("Đường quên nếu không ôn", ngay.map(String), "số ngày không ôn", ngay.map((d) => nhoSau(ben, d)))}
    ${hoc.length >= 2 ? bieuDo("Đường học: tỉ lệ đúng ở lần gặp đầu tiên", hoc.map((_, i) => String((i + 1) * KHOI)), "số câu mới đã làm", hoc) : `<p>Đường học hiện ra sau ${KHOI * 2} câu mới, tính từ ngày 30/12/2026.</p>`}</section>`;
}
