// Từ câu hỏi tiếng Việt tới câu trả lời: tìm trong kho rồi soạn một chương trình
// OpenUI Lang. Không có mô hình ngôn ngữ; mọi chữ trong câu trả lời là chữ của kho.
import { normalizeVi } from "./search";

export interface MucTim {
  loai: "Trận đánh" | "Nhân vật" | "Sự kiện" | "Mô hình 3D";
  ten: string;
  nam: string;
  so: number;
  mo: string;
  dia: string;
  tim: string;
}
export interface YHoi {
  tu: number | null;
  den: number | null;
  loai: MucTim["loai"] | null;
  chu: string[];
}

const TRIEU: [RegExp, number, number][] = [
  [/ (?:nha|thoi|trieu) dinh /, 968, 980],
  [/ tien le /, 980, 1009],
  [/ (?:nha|thoi|trieu) ly /, 1009, 1225],
  [/ (?:nha|thoi|trieu) tran /, 1225, 1400],
  [/ (?:nha|thoi|trieu) ho (?!chi minh)/, 1400, 1407],
  [/ (?:le so|lam son) /, 1418, 1527],
  [/ (?:nha|thoi|trieu) mac /, 1527, 1592],
  [/ tay son /, 1771, 1802],
  [/ (?:nha|thoi|trieu) nguyen /, 1802, 1945],
  [/ chong phap /, 1858, 1954],
  [/ chong my /, 1954, 1975],
  [/ bac thuoc /, -179, 938],
];
const THUA = new Set(
  "ai la gi nao o dau khi co nhung cac cua va voi trong ve cho toi biet hay ke liet tat ca duoc bi nhieu bao may the ky nam tu den thoi danh chien dich nhan vat su kien mo hinh ba chieu 3d vi tuong vua nguoi mot truoc sau cong nguyen tcn dien ra xay noi ten".split(" "),
);

export function hieuCauHoi(q: string): YHoi {
  // «trận» và «Trần» trùng nhau khi bỏ dấu: bỏ «trận» trước để tên người còn đủ họ.
  let s = ` ${normalizeVi(q.replace(/trận/gi, " "))} `;
  const ra: YHoi = { tu: null, den: null, loai: null, chu: [] };
  const goc = q.toLowerCase();
  if (/trận|chiến dịch|đánh/.test(goc)) ra.loai = "Trận đánh";
  else if (/mô hình|3d/.test(goc)) ra.loai = "Mô hình 3D";
  else if (/nhân vật|\bai\b|vua|tướng|người|danh nhân|anh hùng/.test(goc)) ra.loai = "Nhân vật";
  else if (/sự kiện|xảy ra|mốc/.test(goc)) ra.loai = "Sự kiện";
  s = s.replace(/[?!.,;:«»"“”()]/g, " ").replace(/\s+/g, " ");
  const tcn = / (?:tcn|truoc cong nguyen) /.test(s);
  const dau = (n: number): number => (tcn ? -n : n);
  const tk = /the ky (\d{1,2})(?!\d)/.exec(s);
  const khoang = /(?<!\d)(\d{1,4})\s*(?:den|toi|-|–)\s*(?:nam )?(\d{1,4})(?!\d)/.exec(s);
  const mot = /nam (\d{1,4})(?!\d)/.exec(s) ?? /(?<!\d|(?:doi|doan|cao|tau|duong|ham|nha) )(\d{3,4})(?!\d)/.exec(s);
  const xep = (a: number, b: number): [number, number] => (a < b ? [a, b] : [b, a]);
  if (khoang) [ra.tu, ra.den] = xep(dau(Number(khoang[1])), dau(Number(khoang[2])));
  else if (tk) [ra.tu, ra.den] = xep(dau(Number(tk[1]) * 100 - 99), dau(Number(tk[1]) * 100));
  else if (mot) {
    const n = dau(Number(mot[1]));
    if (/ sau (?:nam )?\d/.test(s)) [ra.tu, ra.den] = [n + 1, 9999];
    else if (/ truoc (?:nam )?\d/.test(s)) [ra.tu, ra.den] = [-9999, n - 1];
    else [ra.tu, ra.den] = [n, n];
  } else
    for (const [r, a, b] of TRIEU)
      if (r.test(s)) {
        [ra.tu, ra.den] = [a, b];
        s = s.replace(r, " ");
        break;
      }
  // Số không đọc được thành năm vẫn là từ khoá («Đại đội 915»), không lặng lẽ bỏ đi.
  ra.chu = s.split(/[^a-z0-9]+/).filter((w) => (/^\d+$/.test(w) ? ra.tu === null : w.length > 1 && !THUA.has(w)));
  return ra;
}

export function timTraLoi(kho: MucTim[], y: YHoi, toiDa = 60): MucTim[] {
  const cum = y.chu.join(" ");
  if (!cum && y.tu === null && !y.loai) return [];
  // Có mục chứa nguyên cụm thì bỏ các mục chỉ trùng từng chữ rời («Bạch Mai», «Hải Đằng»).
  const coCum = y.chu.length > 1 && kho.some((m) => (!y.loai || m.loai === y.loai) && m.tim.includes(cum));
  return kho
    .map((m) => {
      if (y.loai && m.loai !== y.loai) return { m, d: 0 };
      if (y.tu !== null && y.den !== null && (m.so === 0 || m.so < y.tu || m.so > y.den)) return { m, d: 0 };
      if (!cum) return { m, d: 1 };
      if (coCum && !m.tim.includes(cum)) return { m, d: 0 };
      const ten = normalizeVi(m.ten);
      const trung = y.chu.filter((w) => ` ${m.tim} `.includes(` ${w} `));
      if (trung.length < Math.ceil(y.chu.length * 0.75)) return { m, d: 0 };
      const trongTen = y.chu.filter((w) => ` ${ten} `.includes(` ${w} `)).length;
      return { m, d: trung.length + trongTen * 3 + (ten.includes(cum) ? 12 : 0) + (m.tim.includes(cum) ? 4 : 0) };
    })
    .filter((x) => x.d > 0)
    .sort((a, b) => b.d - a.d || a.m.so - b.m.so)
    .slice(0, toiDa)
    .map((x) => x.m);
}

const NUT: Record<MucTim["loai"], string> = { "Trận đánh": "Xem phim sa bàn", "Nhân vật": "Mở hồ sơ", "Sự kiện": "Mở dòng thời gian", "Mô hình 3D": "Xoay mô hình" };
const gon = (s: string, dai = 190): string => (s.length > dai ? `${s.slice(0, dai).replace(/\s+\S*$/, "")}…` : s);

/** Chuỗi JSON là chuỗi hợp lệ của OpenUI Lang; nội dung kho không thoát ra ngoài chuỗi được. */
export function soanChuongTrinh(q: string, kq: MucTim[]): string {
  const s = JSON.stringify;
  if (!kq.length)
    return [`root = Trang(${s("Chưa tìm thấy trong kho")}, [loi])`, `loi = Doan(${s("Kho của trang không có mục khớp với câu hỏi này. Thử nêu tên người, tên trận, một năm hoặc một triều đại.")})`].join("\n");
  const loai = [...new Set(kq.map((m) => m.loai))];
  const dong = kq.map((m) => ({ loai: m.loai, ten: m.ten, nam: m.nam, so: m.so, mo: gon(m.mo), dia: m.dia, nut: NUT[m.loai] }));
  const nhieu = loai.length > 1;
  return [
    `root = Trang(${s(q.trim())}, [so, ${nhieu ? "chon, " : ""}truc, ds])`,
    `$nhom = "Tất cả"`,
    `kq = ${s(dong)}`,
    `loc = $nhom == "Tất cả" ? kq : @Filter(kq, "loai", "==", $nhom)`,
    `so = HangSo([SoLieu("mục khớp", @Count(loc)), ${loai.map((l) => `SoLieu(${s(l === "Mô hình 3D" ? "mô hình 3D" : l.toLowerCase())}, @Count(@Filter(kq, "loai", "==", ${s(l)})))`).join(", ")}])`,
    ...(nhieu ? [`chon = ChonNhom("Nhóm kết quả", ${s(["Tất cả", ...loai])}, $nhom)`] : []),
    `truc = TrucNam(loc)`,
    `ds = DanhSach(loc)`,
  ].join("\n");
}

/** Bảng «Toàn cảnh thời kỳ» trên bản đồ: số mục của kho trong đoạn năm và các mục đầu mỗi nhóm. */
export function soanThoiKy(ten: string, nhan: string, tu: number, den: number, kho: MucTim[]): string {
  const s = JSON.stringify;
  const trong = kho.filter((m) => m.so !== 0 && m.so >= tu && m.so < den);
  const loai = (["Trận đánh", "Sự kiện", "Nhân vật", "Mô hình 3D"] as const).filter((l) => trong.some((m) => m.loai === l));
  // Câu hỏi có khoảng năm chỉ đọc được khi cả hai đầu sau Công nguyên.
  const hoi = tu > 0 ? `Từ ${tu} đến ${den - 1}` : "";
  const dong = loai.flatMap((l) => {
    const ds = trong.filter((m) => m.loai === l).sort((a, b) => a.so - b.so);
    // Lấy rải đều theo năm để thấy cả đoạn, không chỉ những năm đầu.
    const buoc = Math.max(1, ds.length / 12);
    return Array.from({ length: Math.min(12, ds.length) }, (_, i) => ds[Math.floor(i * buoc)]).map((m) => ({ loai: m.loai, ten: m.ten, nam: m.nam, so: m.so, mo: gon(m.mo, 96), dia: m.dia, nut: NUT[m.loai] }));
  });
  if (!loai.length) return [`root = Trang(${s(ten)}, [nhan, loi])`, `nhan = Doan(${s(nhan)})`, `loi = Doan("Kho chưa có mục nào ghi năm thuộc đoạn này.")`].join("\n");
  return [
    `root = Trang(${s(ten)}, [nhan, so, chon, truc, ds${hoi ? ", hoi" : ""}])`,
    `nhan = Doan(${s(nhan)})`,
    `$nhom = ${s(loai[0])}`,
    `kq = ${s(dong)}`,
    `loc = @Filter(kq, "loai", "==", $nhom)`,
    `so = HangSo([${loai.map((l) => `SoLieu(${s(l === "Mô hình 3D" ? "mô hình 3D" : l.toLowerCase())}, ${trong.filter((m) => m.loai === l).length})`).join(", ")}])`,
    `chon = ChonNhom("Nhóm mục", ${s(loai)}, $nhom)`,
    `truc = TrucNam(loc)`,
    `ds = DanhSach(loc)`,
    ...(hoi ? [`hoi = Nut("Hỏi thêm về thời kỳ này", @OpenUrl(${s(`#hoi/${encodeURIComponent(hoi)}`)}))`] : []),
  ].join("\n");
}
