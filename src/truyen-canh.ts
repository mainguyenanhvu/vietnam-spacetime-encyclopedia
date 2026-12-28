// Cảnh minh hoạ của «Truyện tranh», dựng từ lời kể.
//
// Mỗi đoạn kể thành một cảnh: bầu trời, địa hình, tối đa ba nhân vật và ba vật.
// Mỗi vật là một thẻ <svg> riêng đặt theo phần trăm khung: chuyển động áp lên cả
// thẻ nên trình duyệt chỉ dời lớp, không vẽ lại (đo 2026-12-25: SVG lớn có phần tử
// chuyển động lặp còn 27/132 khung hình trên máy không có GPU). Nhân vật ở trang đọc
// cũng theo cách đó: đầu, mí mắt, miệng, cánh tay, cẳng tay và chân là các thẻ riêng
// xoay quanh khớp.

const p = (d: string, mau: string, them = ""): string => `<path d="${d}" fill="${mau}"${them}/>`;
const n = (d: string, mau: string, day = 2): string =>
  `<path d="${d}" fill="none" stroke="${mau}" stroke-width="${day}" stroke-linecap="round" stroke-linejoin="round"/>`;
const c = (x: number, y: number, r: number, mau: string): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="${mau}"/>`;
const lap = (k: number, f: (i: number) => string): string => Array.from({ length: k }, (_, i) => f(i)).join("");

// ── Nhân vật ───────────────────────────────────────────────────────────────

type Nguoi = "trai" | "gai" | "vua" | "hoang-hau" | "ong" | "ba" | "but" | "tien" | "linh" | "be" | "trang-si" | "quan";
const DA = "#f0c39a";
const TOC = "#2d211c";

interface BoPhan {
  than: string;
  chan: [string, string];
  tay: [string, string];
  cang: [string, string];
  dau: string;
  mi: string;
  mieng: string;
}

/** Hình người đứng trong ô 60×100, chân ở y=98, tách theo khớp. */
function boPhan(k: Nguoi): BoPhan {
  const nu = k === "gai" || k === "hoang-hau" || k === "ba" || k === "tien";
  const [ao, vien, quan] = ({
    trai: ["#8a5a33", "#e6c99a", "#4a3524"], gai: ["#c2453a", "#f6d9a8", "#3a2b3f"], vua: ["#e2ab2f", "#a3271f", "#a3271f"],
    "hoang-hau": ["#b8322a", "#f0c352", "#7c1f3c"], ong: ["#6a6f78", "#d8d3c6", "#3c4048"], ba: ["#6d4a6b", "#dccbb4", "#3a2b3f"],
    but: ["#f5e3a8", "#c98b3a", "#d9b25c"], tien: ["#7fc1c4", "#fdf3d8", "#5a9aa6"], linh: ["#a4502f", "#e6b54a", "#5a2f1e"],
    be: ["#d9562f", "#ffe0a3", "#6a3b22"], "trang-si": ["#8b2f25", "#e2ab2f", "#4a241b"], quan: ["#2f5d7c", "#e9dcc0", "#22394a"],
  } as Record<Nguoi, string[]>)[k];
  const chan: [string, string] = nu
    ? [p("M21 92h8v6h-9q-1-3 1-6z", vien), p("M31 92h8q2 3 1 6h-9z", vien)]
    : [p("M22 72h7v24h-8z", quan), p("M31 72h7l1 24h-8z", quan)];
  const than = nu
    ? p("M21 46q9-5 18 0l7 48q-16 6-32 0z", ao) + p("M27 46h6l2 50h-10z", vien, ' opacity=".55"') + p("M20 60q10 5 20 0l1 6q-11 5-22 0z", vien)
    : p("M19 47q11-6 22 0l4 30q-15 5-30 0z", ao) + n("M26 46l5 9 5-9", vien, 2.4) + p("M17 64q13 5 26 0v5q-13 5-26 0z", vien);
  const tay: [string, string] = [n("M21 50L15.500 60", ao, 6), n("M39 50L45.500 59", ao, 6)];
  const mat = `${c(30, 30, 12.5, DA)}${c(25.5, 31, 1.5, TOC)}${c(34.5, 31, 1.5, TOC)}${c(23, 34.500, 2, "#f0a184")}${c(37, 34.500, 2, "#f0a184")}`;
  const bac = "#ece8e0";
  const dau: Record<Nguoi, string> = {
    trai: p("M17 30q-1-15 13-15t13 15q-4-8-13-8t-13 8z", TOC) + p("M17 24q13-8 26 0v-4q-13-8-26 0z", "#c2453a"),
    gai: p("M16 40q-3-25 14-25t14 25q-3-3-3-10-4-7-11-7t-11 7q0 7-3 10z", TOC) + c(30, 14, 5, TOC),
    vua: p("M17 28q-1-13 13-13t13 13q-13-7-26 0z", TOC) + p("M18 22h24l3-11-7 5-8-9-8 9-7-5z", "#f0c352") + c(30, 15, 2, "#c22f2f"),
    "hoang-hau": p("M15 42q-3-27 15-27t15 27q-4-3-4-12-4-7-11-7t-11 7q0 9-4 12z", TOC) + p("M20 19h20l2-8-6 3-6-7-6 7-6-3z", "#f0c352"),
    ong: p("M18 28q0-12 12-12t12 12q-12-6-24 0z", bac) + p("M22 38q8 6 16 0l-3 16q-5 5-10 0z", bac),
    ba: p("M16 36q-2-21 14-21t14 21q-4-11-14-11t-14 11z", bac) + p("M16 30q0-16 14-16t14 16q-14-9-28 0z", "#5b3a56"),
    but: p("M19 26q1-10 11-10t11 10q-11-5-22 0z", bac) + p("M21 37q9 7 18 0l-3 24q-6 7-12 0z", "#fffdf6") + c(30, 13, 4, bac),
    tien: p("M15 46q-3-31 15-31t15 31q-4-5-4-16-4-7-11-7t-11 7q0 11-4 16z", TOC) + c(24, 13, 4, TOC) + c(36, 13, 4, TOC) + c(30, 17, 2.4, "#f6a7b8"),
    linh: p("M12 26 30 9l18 17q-18 6-36 0z", "#d9b25c") + c(30, 10, 2.4, "#c22f2f"),
    be: p("M18 28q0-12 12-12t12 12q-3-5-8-5-2 3-4 0-6 0-12 5z", TOC) + c(19, 17, 4, TOC) + c(41, 17, 4, TOC),
    "trang-si": p("M16 30q0-16 14-16t14 16l-4-6q-10-5-20 0z", "#c79a35") + n("M30 14V6", "#c22f2f", 4),
    quan: p("M18 27h24v-8q-5-1-6-6H24q-1 5-6 6z", "#1f1a18") + n("M18 23H7M42 23h11", "#1f1a18", 4),
  };
  const cam: Partial<Record<Nguoi, string>> = {
    ong: n("M50 58v40", "#7a4a22", 3), ba: n("M50 58v40", "#7a4a22", 3), but: n("M50 44v54", "#8a5a2b", 3) + c(50, 44, 4, "#8a5a2b"),
    linh: n("M50 20v78", "#7a4a22", 2.6) + p("m50 8 4 13h-8z", "#cfd6da"), "trang-si": n("M50 34v40", "#dfe6ea", 3.4) + n("M45 68h10", "#e2ab2f", 3),
    tien: n("M12 46Q-2 70 14 90M46 46q16 24 2 46", "#fdf3d8", 3),
  };
  return {
    than, chan, tay,
    cang: [n("M15.500 60L15 69", ao, 6) + c(15, 72, 3, DA), (cam[k] ?? "") + n("M45.500 59L46 66", ao, 6) + c(46, 69, 3, DA)],
    dau: mat + dau[k],
    mi: `<ellipse cx="25.500" cy="31" rx="2.600" ry="2.300" fill="${DA}"/><ellipse cx="34.500" cy="31" rx="2.600" ry="2.300" fill="${DA}"/>` + n("M23.500 31.500h4M32.500 31.500h4", TOC, 1),
    mieng: n("M27 36q3 2.600 6 0", "#9c4a34", 1.4),
  };
}

const khungNguoi = (h: string, lop = ""): string => `<svg${lop ? ` class="${lop}"` : ""} viewBox="0 0 60 100">${h}</svg>`;

/** Bản một thẻ cho bìa truyện: đứng yên nên không cần tách khớp. */
function nguoiPhang(k: Nguoi): string {
  const b = boPhan(k);
  return khungNguoi(b.chan.join("") + b.than + b.mieng.replace(/^/, b.dau) + b.tay.join("") + b.cang.join(""));
}

function nguoiKhop(k: Nguoi, hanh: Hanh): string {
  const b = boPhan(k);
  const tay = (i: 0 | 1): string => `<i class="tk-tay tk-${i ? "p" : "t"}">${khungNguoi(b.tay[i])}<i class="tk-cang">${khungNguoi(b.cang[i])}</i></i>`;
  return (
    khungNguoi(b.chan[0], "tk-chan tk-t") + khungNguoi(b.chan[1], "tk-chan tk-p") +
    `<i class="tk-tren">${khungNguoi(b.than)}<i class="tk-dau">${khungNguoi(b.dau)}${khungNguoi(b.mieng, "tk-mieng")}${khungNguoi(b.mi, "tk-mi")}` +
    `${hanh === "khoc" ? khungNguoi(p("M25 34q-2 4 0 5 2-1 0-5z", "#6db7e0") + p("M35 34q-2 4 0 5 2-1 0-5z", "#6db7e0"), "tk-le") : ""}</i>${tay(0)}${tay(1)}</i>`
  );
}

// ── Vật ────────────────────────────────────────────────────────────────────

/** [viewBox, hình]; đáy hình chạm đáy khung. */
const VAT: Record<string, [string, string]> = {
  "dua-hau": ["0 0 120 60", n("M4 50Q40 20 116 44M30 34q-8-14 6-18", "#4b7a35", 3) + p("M30 34q-14-2-16-14 14-4 18 6zM88 36q2-16 16-16 2 14-10 20z", "#5f9a44") +
    c(42, 40, 18, "#2f7a3c") + n("M32 26q-6 14 0 28M42 22v36M52 26q6 14 0 28", "#16472a", 3) + p("M66 58a22 22 0 0 1 44 0z", "#2f7a3c") + p("M70 58a18 18 0 0 1 36 0z", "#e6423c") + [78, 86, 94, 100].map((x, i) => `<ellipse cx="${x}" cy="${i % 2 ? 48 : 53}" rx="1.500" ry="2.600" fill="#2b1512"/>`).join("")],
  tre: ["0 0 90 160", lap(5, (i) => n(`M${12 + i * 16} 160Q${10 + i * 16} 80 ${4 + i * 19} ${14 + (i % 3) * 12}`, i % 2 ? "#6f9a3a" : "#557f2e", 6) + lap(5, (j) => p(`M${11 + i * 16} ${120 - j * 22}q${i % 2 ? 16 : -16}-10 ${i % 2 ? 22 : -20} 2-12 4-${i % 2 ? 22 : -20}-2z`, "#7fb04a")))],
  "cay-da": ["0 0 180 170", p("M78 170q8-40-4-84h34q-10 44 6 84z", "#7a5233") + [60, 74, 108, 122].map((x) => n(`M${x} 80v${50 + (x % 7) * 5}`, "#8a6240", 3)).join("") +
    c(50, 60, 38, "#4c8a42") + c(130, 60, 38, "#4c8a42") + c(90, 40, 42, "#5c9d4e") + c(70, 72, 30, "#3f7838") + c(116, 74, 28, "#3f7838")],
  "cay-xoai": ["0 0 120 150", p("M54 150q4-34 0-66h14q-4 32 2 66z", "#7a5233") + c(60, 48, 38, "#4c8a42") + c(34, 66, 24, "#5c9d4e") + c(88, 66, 24, "#3f7838") + [[40, 60], [66, 40], [82, 70], [58, 78]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="7" fill="#f0b429"/>`).join("")],
  "cay-khe": ["0 0 120 150", p("M54 150q4-34 0-66h14q-4 32 2 66z", "#7a5233") + c(60, 48, 38, "#5a9a48") + c(34, 66, 24, "#6bab57") + c(88, 66, 24, "#4a853c") + [[40, 58], [66, 36], [84, 68], [58, 78]].map(([x, y]) => p(`M${x} ${y - 8}l3 5 6 0-4 5 2 6-7-3-7 3 2-6-4-5 6 0z`, "#ffd23f")).join("")],
  "trau-cau": ["0 0 110 170", n("M44 170Q48 90 44 40", "#a08a68", 9) + lap(6, (i) => n(`M39 ${150 - i * 20}h11`, "#7f6a4a", 1.6)) + lap(7, (i) => n(`M44 40Q${44 + (i - 3) * 16} ${4 + Math.abs(i - 3) * 6} ${44 + (i - 3) * 22} ${34 + Math.abs(i - 3) * 8}`, "#4c8a42", 6)) +
    [38, 44, 50, 41, 47].map((x, i) => c(x, 48 + (i > 2 ? 7 : 0), 4, "#e39a2c")).join("") + n("M52 168Q34 140 50 116T46 74", "#3f7838", 3) + [[34, 134], [58, 116], [36, 94]].map(([x, y]) => p(`M${x} ${y}q-10-12 0-16 10 4 0 16z`, "#5fae55")).join("")],
  sen: ["0 0 120 60", `<ellipse cx="60" cy="50" rx="54" ry="9" fill="#4c8a5a"/>` + [-40, -20, 0, 20, 40].map((g) => `<path d="M60 48Q50 26 60 8q10 18 0 40z" fill="${g ? "#f29ab2" : "#f7bccb"}" transform="rotate(${g} 60 48)"/>`).join("") + c(60, 40, 5, "#f0c352")],
  ngua: ["0 0 140 110", p("M28 52q30-10 56 0l14-26q8-12 20-10l12 14-4 8-14-2-10 26q2 12-6 20H40Q26 74 28 52z", "#7d8790") + p("M98 28q-14 8-18 24l8 2q6-14 14-20z", "#c22f2f") + p("M28 54Q10 58 8 84q12-6 24-18z", "#c22f2f") +
    [38, 50, 78, 90].map((x, i) => p(`M${x} 76h9l${i % 2 ? 4 : -3} 32h-9z`, i % 2 ? "#646d75" : "#7d8790")).join("") + c(118, 24, 2, "#1d1a18") + p("M48 48q14-6 28 0l-2 16H50z", "#e2ab2f")],
  lua: ["0 0 80 90", p("M40 90C8 88 8 58 24 42q2 12 10 12-6-26 10-46 0 22 14 34 14 14 8 34-6 14-26 14z", "#e8582a") + p("M40 90c-16-2-16-18-6-28 2 8 6 8 6 2 8 4 14 12 10 20-2 5-6 6-10 6z", "#ffc93c")],
  rong: ["0 0 200 120", n("M12 92Q30 40 62 74T112 72Q130 34 156 46", "#2f8a62", 20) + n("M12 92Q30 40 62 74T112 72Q130 34 156 46", "#7fd0a0", 6) + lap(7, (i) => p(`M${26 + i * 18} ${[52, 48, 62, 62, 56, 44, 34][i]}l8-13 6 13z`, "#e2ab2f")) +
    p("M146 34q20-14 38 4l12 12-16 10q-22 6-34-8z", "#2f8a62") + n("M156 32 146 12M166 28l2-20", "#e2ab2f", 4) + c(172, 40, 4, "#fff") + c(173, 40, 2, "#1d1a18") + n("M190 50q10 8 6 18M182 56q4 12-4 18", "#e2ab2f", 2.6) + p("M12 92-2 78l4 16-8 10 20 0z", "#e2ab2f")],
  rua: ["0 0 130 80", p("M20 58a44 38 0 0 1 88 0z", "#8a6a2f") + n("M44 56V32l20-10 20 10v24M44 34 28 46M84 34l16 12", "#d9b25c", 3) + p("M106 50q4-16 16-14 10 6 2 16-8 6-18 4z", "#6f9a56") + c(119, 42, 2, "#1d1a18") + p("M28 58h16l-2 16H28zM84 58h16l2 16H86z", "#6f9a56") + p("M20 58 6 64l14 2z", "#6f9a56")],
  ca: ["0 0 90 50", p("M14 26Q38 0 66 24q8-10 20-10-6 12 0 24-12 0-20-10Q38 50 14 26z", "#e8742c") + n("M34 16q8 10 0 20M46 16q8 10 0 20", "#ffd9a0", 2) + c(24, 23, 2.6, "#1d1a18")],
  chim: ["0 0 110 80", p("M20 44q10-18 34-12 24 4 40 20-20 14-44 10-22-2-30-18z", "#e2ab2f") + p("M48 38Q52 6 84 4 80 30 64 44z", "#c2453a") + p("M20 44 4 48l16 4z", "#e8742c") + c(30, 41, 2.4, "#1d1a18") + p("M90 50q12-2 18 6-10 6-22 2z", "#c2453a")],
  ho: ["0 0 140 90", p("M24 46q30-14 78-4 14 6 12 22H28q-10-8-4-18z", "#e8912c") + [36, 50, 84, 98].map((x) => p(`M${x} 60h11v28h-11z`, "#d67d1c")).join("") + c(112, 40, 17, "#e8912c") + c(101, 26, 5, "#e8912c") + c(123, 26, 5, "#e8912c") + n("M44 42v14M58 39v16M72 38v16M86 40v14M107 28v6M113 27v7M119 28v6", "#3a2115", 3.4) + c(107, 39, 2, "#1d1a18") + c(118, 39, 2, "#1d1a18") + p("M109 46h7l-3.500 4z", "#3a2115") + n("M25 50Q4 44 8 24", "#e8912c", 7)],
  voi: ["0 0 150 120", p("M20 56q8-32 50-32 34 0 40 26v32H24q-8-10-4-26z", "#8d949b") + [28, 46, 78, 94].map((x) => p(`M${x} 78h15v40H${x}z`, "#7b8289")).join("") + c(112, 48, 24, "#8d949b") + p("M96 34q-20 4-14 30 14 4 20-8z", "#a6adb3") + n("M132 54q14 14 6 44", "#8d949b", 11) + c(120, 44, 2.400, "#1d1a18") + p("M124 62q12 4 18-4-8 0-12-4z", "#fff8e6") + p("M44 26h40v18H44z", "#c2453a") + p("M44 44h40v4H44z", "#e2ab2f")],
  trau: ["0 0 140 90", p("M22 40q38-16 78 0 8 12 2 28H26q-10-12-4-28z", "#555158") + [32, 46, 78, 90].map((x) => p(`M${x} 62h11v26h-11z`, "#46424a")).join("") + p("M96 34q18-8 28 6l2 18q-10 10-20 2z", "#555158") + n("M102 34Q90 16 104 8M120 34q12-10 6-26", "#cfc3a8", 5) + c(113, 45, 2, "#fff") + n("M22 44Q10 52 14 70", "#46424a", 3)],
  ran: ["0 0 130 100", n("M12 92h70q20-4 10-20T60 62q-20-8 0-24 18-8 30-18", "#4c7a3a", 14) + n("M16 92h64q14-4 8-14T58 64q-24-14 0-30 16-6 28-14", "#b7c95a", 3) + p("M82 8q20-6 28 8-2 16-22 14-12-8-6-22z", "#4c7a3a") + c(97, 15, 2.600, "#ffd23f") + n("M110 18l12 2-6 4M122 20l-4-5", "#c22f2f", 2)],
  coc: ["0 0 90 60", p("M12 56q-4-34 32-34t34 34z", "#8a7a3a") + c(30, 20, 8, "#8a7a3a") + c(58, 20, 8, "#8a7a3a") + c(30, 19, 4, "#ffe08a") + c(58, 19, 4, "#ffe08a") + c(30, 19, 2, "#1d1a18") + c(58, 19, 2, "#1d1a18") + n("M28 38q16 10 32 0", "#4a3a16", 2.400) + [[20, 44], [68, 44], [44, 30]].map(([x, y]) => c(x, y, 2.600, "#6a5c26")).join("")],
  khi: ["0 0 80 90", p("M24 88q-6-34 16-34t18 34z", "#8a5a33") + c(40, 34, 20, "#8a5a33") + c(40, 38, 13, "#efc99a") + c(19, 32, 6, "#efc99a") + c(61, 32, 6, "#efc99a") + c(35, 34, 2, "#1d1a18") + c(45, 34, 2, "#1d1a18") + n("M35 43q5 3 10 0", "#7a3a24", 1.800) + n("M58 80q20 0 14-28", "#8a5a33", 5)],
  ga: ["0 0 90 90", p("M22 50q14-20 36-10l16-22q12-2 8 14-2 34-32 38-26 0-28-20z", "#d9562f") + p("M22 52Q0 40 6 14q10 2 12 12Q22 12 32 12q-4 20-2 32z", "#2f6b5a") + p("M66 18q0-12 8-12l2 6 6-4v12z", "#c22f2f") + p("M82 26l8 4-8 4z", "#e2ab2f") + c(75, 24, 2, "#1d1a18") + n("M44 70v18M54 70v18M38 88h20", "#e2ab2f", 3)],
  "banh-chung": ["0 0 120 60", p("M8 58h60V14H8z", "#4c8a42") + n("M8 36h60M38 14v44M22 14v44M54 14v44", "#e9d9a4", 2.600) + p("M70 58a24 13 0 0 1 48 0z", "#fffdf2") + `<ellipse cx="94" cy="58" rx="24" ry="3" fill="#e9dfc4"/>`],
  "nha-tranh": ["0 0 160 110", p("M26 54h108v56H26z", "#c99a5b") + n("M44 54v56M62 54v56M98 54v56M116 54v56", "#a87a3f", 2.400) + p("M68 66h26v44H68z", "#5a3a22") + p("M6 60 40 12h82l32 48q-74 12-148 0z", "#b98a3a") + n("M20 54 48 18M44 58l16-42M72 60l4-46M104 59 92 15M132 56l-20-40", "#98702a", 2)],
  "cung-dien": ["0 0 220 150", p("M20 134h180v16H20z", "#b9a58a") + p("M36 84h148v50H36z", "#f0d9a4") + [44, 72, 100, 112, 140, 168].map((x) => p(`M${x} 84h8v50h-8z`, "#b8322a")).join("") + p("M8 88q20-6 28-30h148q8 24 28 30-104 10-204 0z", "#8f3a22") + p("M56 58h108v-14H56z", "#f0d9a4") + p("M40 48q16-6 24-24h92q8 18 24 24-70 8-140 0z", "#a8452a") + n("M64 24q-8-8-16-4M156 24q8-8 16-4M110 24V10", "#e2ab2f", 4)],
  thuyen: ["0 0 170 120", p("M10 84h150q-12 32-34 32H42Q18 116 10 84z", "#7a4a22") + n("M14 90h142", "#e2ab2f", 3) + n("M84 84V6", "#5a3a22", 5) + p("M88 8q48 20 54 68H88z", "#c2453a") + n("M90 30h32M90 50h44", "#8f2b22", 2) + p("M80 20Q50 42 44 76h36z", "#e8b14a")],
  guom: ["0 0 60 130", p("M26 90 30 4l5 86z", "#e6edf1") + n("M30 14v72", "#9fb0ba", 1.600) + p("M12 88h38v7H12z", "#e2ab2f") + p("M27 95h8v24h-8z", "#7a2a1c") + c(31, 122, 6, "#e2ab2f") + lap(8, (i) => `<path d="M30 40 29-20h2z" fill="#ffe89a" opacity=".5" transform="rotate(${i * 45} 30 44)"/>`)],
  no: ["0 0 150 80", n("M20 14Q75-14 130 14", "#7a4a22", 8) + n("M20 14 75 42l55-28", "#e6d9b8", 2) + p("M69 8h12v68H69z", "#8a5a2b") + n("M75 40V2M66 40V6M84 40V6", "#cfd6da", 2.600) + p("M66 48h18v12H66z", "#e2ab2f")],
  trung: ["0 0 130 70", `<ellipse cx="65" cy="62" rx="60" ry="8" fill="#b98a3a"/>` + [[24, 50], [42, 52], [62, 52], [82, 52], [104, 50], [34, 36], [54, 36], [74, 36], [94, 36], [64, 22]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="13" fill="#fffaf0" stroke="#e0cfa8" stroke-width="1.500"/>`).join("")],
  trong: ["0 0 100 80", p("M10 20h80l-8 24 8 32H10l8-32z", "#a8702a") + `<ellipse cx="50" cy="20" rx="40" ry="11" fill="#e2b35a"/><ellipse cx="50" cy="20" rx="26" ry="7" fill="none" stroke="#8a5a1c" stroke-width="2"/>` + c(50, 20, 4, "#8a5a1c") + n("M16 36h68M14 62h72", "#e2b35a", 2.600)],
  gieng: ["0 0 90 80", `<ellipse cx="45" cy="34" rx="38" ry="12" fill="#8c8f8a"/><ellipse cx="45" cy="34" rx="28" ry="8" fill="#2c4d63"/>` + p("M7 34v34q38 20 76 0V34q-38 24-76 0z", "#a5a8a2") + n("M8 52q37 20 74 0M26 44v16M60 45v15M44 56v14", "#7d807a", 2)],
  vang: ["0 0 90 60", lap(9, (i) => `<ellipse cx="${14 + (i % 5) * 15 + (i > 4 ? 8 : 0)}" cy="${i > 4 ? 40 : 52}" rx="9" ry="6" fill="#f3c33c" stroke="#b9851a" stroke-width="1.600"/>`) + p("M36 34l9-14 9 14z", "#f7d667")],
  "qua-thi": ["0 0 60 80", n("M30 0v16", "#6a4a2a", 3) + p("M30 18q-14-14-26-4 10 10 26 6zM30 18q14-14 26-4-10 10-26 6z", "#4c8a42") + c(30, 46, 24, "#f2b52c") + c(22, 38, 6, "#fbd772")],
  giay: ["0 0 90 50", p("M6 30Q4 12 20 14q8 14 30 14 26 0 34 12-2 8-12 8H14Q6 46 6 30z", "#c2453a") + n("M20 16q8 14 30 14", "#f0c352", 3) + c(60, 36, 4, "#f0c352")],
  dan: ["0 0 60 130", p("M30 74q-22 4-22 28t22 24 22-24-22-28z", "#b9702c") + c(30, 100, 7, "#4a2a14") + p("M27 8h6v72h-6z", "#5a3218") + n("M29 14v92M31.500 14v92", "#f0e3c0", 1) + n("M20 14h20M20 24h20", "#5a3218", 3)],
  hoa: ["0 0 90 50", lap(6, (i) => n(`M${10 + i * 14} 50V${28 - (i % 3) * 5}`, "#4c8a42", 2) + lap(5, (j) => `<circle cx="${10 + i * 14 + 5 * Math.cos(j * 1.257)}" cy="${24 - (i % 3) * 5 + 5 * Math.sin(j * 1.257)}" r="3.600" fill="${["#f29ab2", "#ffd23f", "#fffdf2"][i % 3]}"/>`) + c(10 + i * 14, 24 - (i % 3) * 5, 2.600, "#e8742c"))],
  lua_gao: ["0 0 120 60", lap(13, (i) => n(`M${6 + i * 9} 60Q${8 + i * 9} 30 ${16 + i * 9} ${14 + (i % 3) * 4}`, i % 2 ? "#c9a227" : "#a8b23c", 3) + `<ellipse cx="${16 + i * 9}" cy="${16 + (i % 3) * 4}" rx="3" ry="8" fill="#e6bd3a" transform="rotate(24 ${16 + i * 9} ${16 + (i % 3) * 4})"/>`)],
  den: ["0 0 150 110", p("M22 58h106v52H22z", "#d9b98a") + p("M62 70h26v40H62z", "#7a2a1c") + [26, 48, 94, 116].map((x) => p(`M${x} 58h8v52h-8z`, "#a3271f")).join("") + p("M4 62q16-4 24-26h94q8 22 24 26-71 10-142 0z", "#7d3a26") + n("M28 36q-6-8-14-6M122 36q6-8 14-6", "#e2ab2f", 4)],
  da: ["0 0 120 70", p("M6 70q4-34 30-40 14-26 38-16 30 6 34 34 8 8 8 22z", "#8c8f92") + n("M36 30q8 14 4 26M74 14q-4 18 8 30", "#6d7073", 2.600)],
  "da-vong-phu": ["0 0 80 150", p("M14 150q2-30 14-44-4-22 4-34-6-24 10-30 18 4 12 28 10 14 6 38 8 16 8 42z", "#7b7f86") + p("M52 82q14-4 16 10 0 14-14 14z", "#8c9097") + c(60, 76, 8, "#8c9097")],
};
const SONG = `<svg viewBox="0 0 1600 120" preserveAspectRatio="none">${p(`M0 40${lap(16, () => "q25-30 50 0t50 0")}V120H0z`, "#3f8fb5")}${p(`M0 66${lap(16, () => "q25-24 50 0t50 0")}V120H0z`, "#2f7499")}</svg>`;

// ── Nền ────────────────────────────────────────────────────────────────────

const TROI: Record<string, [string, string]> = {
  ngay: ["#8fd0ea", "#fdf0cf"], hoang: ["#e8824a", "#fbdc9a"], dem: ["#16254a", "#4a5f92"], bao: ["#3e4a59", "#8b97a0"], thuy: ["#0f5c7a", "#5cc1c4"], trong: ["#7a2a1c", "#e2a85a"],
};
function nenSvg(troi: string, dat: string, mam: number): string {
  const [tren, duoi] = TROI[troi];
  const dem = troi === "dem";
  const id = `tc${mam}${troi}`;
  const nui = dem ? ["#2f3f68", "#26345a"] : troi === "bao" ? ["#5d6b72", "#4b585e"] : ["#9cc3b4", "#6fa58d"];
  const mat = dem ? c(640, 80, 34, "#fdf3c4") + c(626, 72, 30, tren) + lap(26, (i) => c((i * 97 + mam * 31) % 800, (i * 53) % 190, 1 + (i % 3) * 0.6, "#fff"))
    : troi === "ngay" ? c(660, 84, 40, "#ffe27a") + c(660, 84, 56, "#ffe27a55") : troi === "hoang" ? c(600, 200, 56, "#ffcf5a") : "";
  const cao = `M0 300Q70 ${190 + (mam % 5) * 8} 150 250T300 210Q360 ${150 + (mam % 3) * 20} 430 230T600 200Q690 ${170 + (mam % 4) * 14} 800 260V450H0z`;
  let nenDat = "";
  if (dat === "bien") nenDat = p("M0 290h800v160H0z", dem ? "#1f3f66" : "#4ba3c3") + n("M40 330h90M220 316h120M480 336h110M660 318h90M120 372h140M400 380h120", "#ffffff66", 3) + p("M-20 460Q160 372 430 402T820 390v80z", dem ? "#8d7a5a" : "#ecd292");
  else if (dat === "song") nenDat = p("M0 330q200-34 420-18t380-22V450H0z", dem ? "#2e4a3a" : "#8fbf62") + p("M0 384q180-26 380-8t420-20v64q-240 24-430 10T0 446z", dem ? "#2d5277" : "#5fb1cf");
  else if (dat === "rung") nenDat = lap(12, (i) => p(`M${i * 72 - 30} 340l40-${120 + ((i * 37 + mam) % 60)} 40 ${120 + ((i * 37 + mam) % 60)}z`, i % 2 ? (dem ? "#1f3b34" : "#3f7a4c") : dem ? "#24463c" : "#4f8f58")) + p("M0 330q200-20 420-6t380-12v140H0z", dem ? "#24402f" : "#6fa34a");
  else if (dat === "cung") return `<svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice">${p("M0 0h800v450H0z", "#f3dca6")}${lap(5, (i) => p(`M${40 + i * 170} 0h40v360h-40z`, "#b8322a") + p(`M${34 + i * 170} 340h52v24h-52z`, "#8a5a2b"))}${p("M0 0h800v46H0z", "#7a2a1c")}${lap(20, (i) => p(`M${i * 40} 46h20l-10 16z`, "#e2ab2f"))}${p("M0 360h800v90H0z", "#a8562f")}${p("M250 360h300l80 90H170z", "#c2453a")}${n("M262 360h276l66 90M262 360l-72 90", "#e2ab2f", 4)}</svg>`;
  else if (dat === "thuy") return `<svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="#5cc1c4"/><stop offset="1" stop-color="#0f4f6e"/></linearGradient></defs><rect width="800" height="450" fill="url(#${id})"/>${lap(5, (i) => p(`M${60 + i * 160} 0h50l60 450H${20 + i * 160}z`, "#ffffff14"))}${lap(9, (i) => n(`M${30 + i * 94} 450q-16-40 0-70t0-${50 + (i % 3) * 20}`, i % 2 ? "#2f8a62" : "#e8742c", 9))}${lap(14, (i) => c((i * 131) % 800, 60 + ((i * 71) % 300), 3 + (i % 4) * 2, "#ffffff55"))}${p("M0 420q200-24 400-6t400-8v44H0z", "#d9c08a")}</svg>`;
  else nenDat = p("M0 326q180-34 400-14t400-20V450H0z", dem ? "#2e4a3a" : "#a9cf6a") + p("M0 380q220-26 430-6t370-14v90H0z", dem ? "#26402f" : "#86b84f") + lap(6, (i) => n(`M${i * 150 - 40} 450Q${i * 140 + 40} 380 ${i * 130 + 90} 330`, "#ffffff2e", 3));
  return `<svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${tren}"/><stop offset="1" stop-color="${duoi}"/></linearGradient></defs><rect width="800" height="450" fill="url(#${id})"/>${mat}<g opacity=".75">${p(cao, nui[0])}</g>${p("M0 330Q120 250 230 300T470 280Q600 230 800 310V450H0z", nui[1])}${nenDat}</svg>`;
}
const MAY = `<svg viewBox="0 0 800 160">${[[110, 60, 1], [390, 36, 0.8], [650, 76, 1.1]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})" fill="#ffffff" opacity=".8"><ellipse rx="58" ry="16"/><circle cx="-20" cy="-12" r="20"/><circle cx="12" cy="-18" r="26"/><circle cx="36" cy="-6" r="15"/></g>`).join("")}</svg>`;
const MUA = `<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice">${n(lap(60, (i) => `M${(i * 73) % 400} ${(i * 131) % 400}l-6 26`), "#dcebf5aa", 2)}</svg>`;

// ── Đọc lời kể thành cảnh ──────────────────────────────────────────────────

const tu = (s: string): RegExp => new RegExp(`(?<![\\p{L}])(?:${s})(?![\\p{L}])`, "iu");
const LUAT_TROI: [RegExp, string][] = [
  [tu("thuỷ cung|thủy cung|long cung|đáy biển|dưới nước"), "thuy"], [tu("mưa|bão|giông|sấm|sét|lũ|lụt|dâng nước|hô mưa"), "bao"],
  [tu("đêm|trăng|ngủ|chiêm bao|nằm mơ|nửa đêm|canh ba"), "dem"], [tu("chiều|hoàng hôn|sáng sớm|bình minh|rạng đông|giặc|đánh nhau"), "hoang"],
];
const LUAT_DAT: [RegExp, string][] = [
  [tu("thuỷ cung|thủy cung|long cung|đáy biển"), "thuy"], [tu("biển|đảo|bờ cát|sóng"), "bien"], [tu("trong cung|triều đình|cung vua|ngai|sứ giả|yết kiến|truyền ngôi|vua cha|vua hùng|nhà vua"), "cung"],
  [tu("rừng|núi|hang|đốn củi|đi săn"), "rung"], [tu("sông|suối|hồ|ao|bến|thuyền"), "song"],
];
const LUAT_NGUOI: [RegExp, Nguoi][] = [
  [tu("vua|hoàng tử|lang liêu|thái tử|lạc long quân|an dương vương"), "vua"], [tu("hoàng hậu|công chúa|mị nương|mỵ nương|mị châu|mỵ châu|tiên dung"), "hoang-hau"],
  [tu("bụt|(?<!nỏ |tinh |quỷ )thần|ông tiên|tiên ông|sứ thanh giang"), "but"], [tu("(?<!đầu |tổ |trước |ưu )tiên|âu cơ|nàng tiên|tiên nữ"), "tien"], [tu("gióng|tráng sĩ|dũng sĩ|sơn tinh|tướng|thạch sanh|lê lợi"), "trang-si"],
  [tu("quan|sứ giả|thầy đồ|học trò|phú ông"), "quan"], [tu("lính|(?<!long |táo |phu )quân|giặc"), "linh"], [tu("cậu bé|em bé|đứa bé|đứa con|con trai|con nhỏ|sọ dừa|chú bé"), "be"],
  [tu("bà lão|bà cụ|mẹ già|dì ghẻ|bà mẹ|mụ|bà"), "ba"], [tu("ông lão|cha|ông cụ|lão|ông"), "ong"], [tu("vợ|nàng|cô|chị|em gái|người con gái|mẹ|tấm|cám"), "gai"],
  [tu("chồng|chàng|anh|người em|người anh|em trai|trai làng|dân làng|nông dân|an tiêm|cuội|bác"), "trai"],
];
/** [mẫu, vật, bề rộng %, chuyển động, chỗ đứng] */
const LUAT_VAT: [RegExp, string, number, string, "dat" | "troi" | "nuoc" | "sau"][] = [
  [tu("dưa hấu|quả dưa|dưa|hạt dưa"), "dua-hau", 22, "", "dat"], [tu("bánh chưng|bánh giầy|bánh dày|bánh"), "banh-chung", 20, "", "dat"], [tu("ngựa"), "ngua", 26, "nhun", "dat"],
  [tu("rồng|long quân|giao long"), "rong", 34, "bay", "troi"], [tu("rùa|kim quy"), "rua", 20, "nhun", "dat"], [tu("nỏ|lẫy"), "no", 20, "", "dat"], [tu("gươm|kiếm|thuận thiên"), "guom", 9, "nhun", "dat"],
  [tu("trứng"), "trung", 22, "nhun", "dat"], [tu("trầu|cau"), "trau-cau", 16, "lac", "sau"], [tu("khế"), "cay-khe", 24, "lac", "sau"], [tu("cây đa"), "cay-da", 32, "lac", "sau"], [tu("tre|trăm đốt"), "tre", 18, "lac", "sau"],
  [tu("xoan|xoài|cây"), "cay-xoai", 20, "lac", "sau"], [tu("quả thị|trái thị|cây thị"), "qua-thi", 9, "lac", "dat"], [tu("giày|hài"), "giay", 13, "", "dat"], [tu("cá|cá bống|bống|ngư tinh"), "ca", 13, "boi", "nuoc"],
  [tu("đại bàng|chim|quạ|phượng hoàng|cò|chim sáo|vàng anh"), "chim", 17, "bay", "troi"], [tu("hổ|cọp"), "ho", 24, "nhun", "dat"], [tu("voi"), "voi", 28, "nhun", "dat"], [tu("trâu"), "trau", 24, "nhun", "dat"],
  [tu("rắn|trăn|chằn tinh|thuồng luồng"), "ran", 22, "nhun", "dat"], [tu("cóc|ếch"), "coc", 15, "nhun", "dat"], [tu("khỉ|vượn"), "khi", 14, "nhun", "dat"], [tu("gà"), "ga", 13, "nhun", "dat"],
  [tu("thuyền|bè|tàu"), "thuyen", 26, "boi", "nuoc"], [tu("cây đàn|tiếng đàn|gảy đàn|đàn thần|đàn tính"), "dan", 8, "", "dat"], [tu("trống"), "trong", 16, "", "dat"], [tu("giếng"), "gieng", 16, "", "dat"], [tu("vàng bạc|trả vàng|lấy vàng|thỏi vàng|cục vàng|đầy vàng|đảo vàng|bạc vàng|châu báu|của cải"), "vang", 14, "", "dat"],
  [tu("lửa|cháy|đốt|bếp"), "lua", 12, "nhun", "dat"], [tu("sen"), "sen", 18, "", "dat"], [tu("lúa|gạo|nếp|thóc|ruộng"), "lua_gao", 24, "lac", "dat"], [tu("hoá đá|hóa đá|vọng phu"), "da-vong-phu", 13, "", "sau"], [tu("đá|tảng đá|hang"), "da", 20, "", "sau"],
  [tu("đền|miếu|lập đền|thờ|chùa"), "den", 28, "", "sau"], [tu("cung điện|kinh đô|xây thành|thành ốc|cổ loa|kinh thành|hoàng cung"), "cung-dien", 36, "", "sau"], [tu("nhà|làng|túp lều|lều|xóm"), "nha-tranh", 30, "", "sau"], [tu("hoa"), "hoa", 16, "lac", "dat"],
];
type Hanh = "danh" | "khoc" | "lay" | "ngu" | "chay" | "lam" | "vui" | "noi" | "di" | "dung";
/** Thứ tự là thứ tự ưu tiên khi một người có nhiều động từ trong cùng đoạn. */
const LUAT_HANH: [RegExp, Hanh][] = ([
  ["đánh|chém|giết|bắn|xông|giao chiến|đấu|diệt|vung|nhổ", "danh"], ["khóc|buồn|thương tiếc|than thở|nức nở|đau xót|tủi", "khoc"],
  ["lạy|quỳ|cúi|khấn|tạ ơn|bái|dâng|cầu xin|xin tha", "lay"], ["ngủ|chiêm bao|nằm mơ|ốm nặng|thiếp đi", "ngu"], ["chạy|trốn|đuổi|phi", "chay"],
  ["đốn|gánh|cày|gieo|trồng|dệt|nấu|đào|nhặt|gói|giã|cuốc|hái|câu|kéo|xây|đẽo|vác|khiêng|bắt|làm ruộng", "lam"], ["mừng|vui|cười|sung sướng|hạnh phúc|reo|hát|cưới|múa", "vui"],
  ["nói|bảo|hỏi|kể|dặn|gọi|đáp|thưa|phán|truyền|hẹn|khuyên|ra lệnh|thách", "noi"], ["đi|đến|về|lên đường|trở lại|tới|bước|lên|xuống", "di"],
] as [string, Hanh][]).map(([s, h]) => [new RegExp(tu(s).source, "giu"), h]);

/** Mỗi động từ thuộc về người được nhắc gần nhất đứng trước nó. */
function chiaHanh(loi: string, ds: Nguoi[]): Map<Nguoi, Hanh> {
  const nhac = ds.flatMap((k) => LUAT_NGUOI.filter(([, x]) => x === k).flatMap(([r]) => [...loi.matchAll(new RegExp(r.source, "giu"))].map((m) => ({ k, o: m.index ?? 0 }))));
  nhac.sort((a, b) => b.o - a.o);
  const ra = new Map<Nguoi, Hanh>();
  for (const [r, h] of LUAT_HANH)
    for (const m of loi.matchAll(r)) {
      const k = nhac.find((x) => x.o < (m.index ?? 0))?.k ?? ds[0];
      if (!ra.has(k)) ra.set(k, h);
    }
  return ra;
}

/** Những kiểu nhân vật được nhắc trong đoạn, nhiều nhất ba. */
const nguoiTrong = (loi: string, chu: string): Nguoi[] => {
  const ds = [...new Set(LUAT_NGUOI.filter(([r]) => r.test(loi)).map(([, k]) => k))].slice(0, 3);
  return ds.length ? ds : [dau(LUAT_NGUOI, chu) ?? "trai"];
};

const dau = <T>(ds: [RegExp, T][], s: string): T | undefined => ds.find(([r]) => r.test(s))?.[1];

/**
 * Dựng cảnh cho một đoạn. `chu` là tên truyện: nhân vật và vật trong tên luôn
 * được giữ khi đoạn kể không nhắc thứ gì vẽ được. `truoc` là lời đoạn ngay trước
 * (chuỗi rỗng ở đoạn đầu): người chưa có mặt thì bước vào từ mép khung. Bỏ trống
 * tham số này thì cảnh đứng yên.
 */
export function htmlCanh(loi: string, chu: string, mam: number, truocDo?: string): string {
  const troi = dau(LUAT_TROI, loi) ?? "ngay";
  const dat = dau(LUAT_DAT, loi) ?? "dong";
  const trong = dat === "cung" || dat === "thuy";
  const nguoiCo = nguoiTrong(loi, chu);
  const dong = truocDo !== undefined;
  const daCo = truocDo ? nguoiTrong(truocDo, chu) : [];
  const hanh = dong ? chiaHanh(loi, nguoiCo) : new Map<Nguoi, Hanh>();
  let vat = LUAT_VAT.filter(([r]) => r.test(loi));
  if (!vat.length) vat = LUAT_VAT.filter(([r]) => r.test(chu));
  if (!vat.length) vat = [LUAT_VAT.find((v) => v[1] === "nha-tranh")!];
  vat = vat.filter((v) => !(trong && v[4] === "sau"));
  const sau = vat.filter((v) => v[4] === "sau").slice(0, 2);
  const truoc = vat.filter((v) => v[4] !== "sau").slice(0, 3 - Math.min(1, sau.length));
  const truocDat = truoc.filter((v) => v[4] !== "troi");
  const o = (ten: string, x: number, day: number, rong: number, cd: string, lat = false): string =>
    `<span class="tc-vat ${cd ? `tc-${cd}` : ""}" style="left:${x}%;bottom:${day}%;width:${rong}%;--tre:${(x % 7) * -0.4}s"><svg viewBox="${VAT[ten][0]}"${lat ? ' style="transform:scaleX(-1)"' : ""}>${VAT[ten][1]}</svg></span>`;
  // Người đứng thành cụm bên này, vật bên kia, đổi bên theo cảnh để các trang khác nhau.
  const trai = mam % 2 === 0;
  // Bãi cát chỉ cao chừng một phần mười khung.
  const san = dat === "bien" ? 2 : 6;
  const xNguoi = (i: number): number => (trai ? 9 : 55) + i * 13;
  const xVat = (i: number, rong: number): number => (trai ? 52 + i * 18 : 6 + i * 18) - (rong > 25 ? 4 : 0);
  return (
    `<div class="tc-canh" aria-hidden="true"><div class="tc-nen">${nenSvg(troi, dat, mam)}</div>` +
    (trong ? "" : `<div class="tc-may">${MAY}</div>`) +
    sau.map((v, i) => o(v[1], trai ? 58 - i * 40 : 8 + i * 48, 21, v[2], v[3])).join("") +
    truoc.filter((v) => v[4] === "troi").map((v, i) => o(v[1], trai ? 48 + i * 10 : 14 + i * 12, 54, v[2], v[3])).join("") +
    truocDat.filter((v) => v[1] === "thuyen").map((v) => o("thuyen", trai ? 62 : 8, dat === "bien" ? 14 : 8, v[2], v[3], !trai)).join("") +
    (dat === "bien" && truocDat.some((v) => v[1] === "thuyen") ? `<div class="tc-song">${SONG}</div>` : "") +
    truocDat.filter((v) => v[1] !== "thuyen").map((v, i) => o(v[1], xVat(i, v[2]), dat === "thuy" && v[4] === "nuoc" ? 36 : san + (i % 2) * 4, v[2], v[3], !trai)).join("") +
    nguoiCo.map((k, i) => {
      const dat = `left:${xNguoi(i)}%;bottom:${san + (i % 2) * 4}%;width:${k === "be" ? 9 : 12.5}%`;
      if (!dong) return `<span class="tc-vat" style="${dat}">${nguoiPhang(k)}</span>`;
      const h = hanh.get(k) ?? "dung";
      const vao = !daCo.includes(k) || h === "di" || h === "chay";
      return `<span class="tc-vat tk ${vao ? "tk-vao" : ""}" style="${dat};--huong:${trai ? -1 : 1};--k:${i}"><i class="tk-nguoi tk-${h}${k === "tien" || k === "but" ? " tk-tien" : ""}"><i class="${trai ? "" : "tk-lat"}">${nguoiKhop(k, h)}</i></i></span>`;
    }).join("") +
    (troi === "bao" ? `<div class="tc-mua">${MUA}</div>` : "") +
    `</div>`
  );
}
