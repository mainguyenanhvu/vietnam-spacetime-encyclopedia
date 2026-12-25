// Cổng khung hình: mỗi màn hình chính phải vẽ được trên máy KHÔNG có GPU, ở
// cả hai trường hợp: không có WebGL, và WebGL chạy bằng phần mềm.
//
//   node --experimental-websocket scripts/verify_khung_hinh.mjs
//   KH_CHI=sa-do node --experimental-websocket scripts/verify_khung_hinh.mjs
//   KH_URL=http://localhost:5173/ …   (dùng máy chủ đang chạy, không dựng mới)
//
// Vì sao có cổng này: Chrome của chủ dự án mất tiến trình GPU, mọi điểm ảnh do
// CPU vẽ. Ngày 2026-12-25 một hoạ tiết sóng biển trượt bằng transform làm sa đồ
// còn 27 khung hình trong 3 giây và tab Chrome thật không trả lời lệnh nào
// trong 45 giây, trong khi tsc, 21 cổng dữ liệu và ảnh chụp tĩnh đều đạt.
// Ảnh chụp không đo được chuyển động; cổng này đếm số lần requestAnimationFrame
// chạy trong 3 giây ở Chrome headless khởi động với --disable-gpu.
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.KH_PORT ?? 5199);
const GOC = process.env.KH_URL ?? `http://localhost:${PORT}/`;
const CHI = process.env.KH_CHI ?? "";
// 60 khung hình mỗi giây là trần của headless; bản công khai trước 2026-12-25
// đo 132 khung trong 3 giây ở sa đồ. Ngưỡng 90 = 30 khung hình mỗi giây.
const NGUONG = Number(process.env.KH_NGUONG ?? 90);

const moTran = (id) =>
  `window.dispatchEvent(new CustomEvent('sado:mo-tran',{detail:{id:'${id}'}}));`;
const bam = (id) => `document.getElementById('${id}')?.click();`;

/** `kiem` là biểu thức JS phải đúng sau khi mở: màn hình không mở được thì
 *  số khung hình của trang nền không chứng minh gì. */
const MAN_HINH = [
  { ten: "trang-dau", hash: "", js: "", kiem: "!!document.querySelector('#trang-dau, .td-khung, [class^=td-]')" },
  { ten: "ban-do", hash: "#ban-do", js: "", kiem: "!!document.querySelector('#map canvas, #map svg')" },
  { ten: "sa-do-muc-luc", hash: "#ban-do", js: bam("battle-btn"), kiem: "!!document.querySelector('.sd-index')" },
  { ten: "sa-do-bach-dang-1288", hash: "#ban-do", js: moTran("bach-dang-1288"), kiem: "!!document.querySelector('.sd-svg-tq .sd-bien-nuoc')" },
  { ten: "sa-do-hoang-sa-1974", hash: "#ban-do", js: moTran("hai-chien-hoang-sa-1974"), kiem: "!!document.querySelector('.sd-svg-tq .sd-bien-nuoc')" },
  { ten: "sa-do-chi-lang-1427", hash: "#ban-do", js: moTran("chi-lang-1427"), kiem: "!!document.querySelector('.sd-svg-tq')" },
  { ten: "sa-do-dien-bien-phu-1954", hash: "#ban-do", js: moTran("dien-bien-phu-1954"), kiem: "!!document.querySelector('.sd-svg-tq')" },
  { ten: "hanh-trinh", hash: "#ban-do", js: bam("journey-btn"), kiem: "(() => { const p = document.getElementById('journey-panel'); return !!p && !p.hidden; })()" },
  { ten: "nhan-vat", hash: "#nhan-vat", js: "", kiem: "document.querySelectorAll('.nv-the').length === 60" },
  { ten: "hoc-su", hash: "#hoc", js: "", kiem: "!!document.querySelector('.hs-nut')" },
  { ten: "truyen-doc", hash: "#truyen/su-tich-dua-hau", js: "", kiem: "!!document.querySelector('.tr-san .tc-vat')" },
  { ten: "mo-hinh-3d", hash: "#mo-hinh/khue-van-cac", js: "", kiem: "!!document.querySelector('.m3-khung canvas')" },
  { ten: "viet-nam-trong-toi", hash: "#ban-do", js: bam("quocgia-btn"), kiem: "(() => { const p = document.getElementById('quocgia-panel'); return !!p && !p.hidden; })()" },
];

// WebGL phần mềm không mang lớp `khong-webgl`: chuyển động lặp chạy cho tới khi
// src/do-khung-hinh.ts đếm xong (1 giây chờ + 2 giây đếm) và tắt chúng. Chỉ đo
// các màn hình có chuyển động lặp; bản đồ WebGL phần mềm tải chậm hơn.
const CO_LAP = /^sa-do-(?!muc-luc)|^hanh-trinh$/;
const LUOT = [
  ...MAN_HINH.map((m) => ({ ...m, co: ["--khong-webgl", "--tat-gpu"], cho: "6000" })),
  ...MAN_HINH.filter((m) => CO_LAP.test(m.ten)).map((m) => ({
    ...m,
    ten: `${m.ten}·webgl-phan-mem`,
    co: ["--tat-gpu"],
    cho: "9000",
    // Phép đo trong trang theo dõi tối đa 11 giây sau khi mở rồi mới tắt
    // chuyển động lặp; đếm trước mốc đó là đếm trạng thái chưa ổn định.
    choDem: 12000,
  })),
].filter((m) => !CHI || m.ten.includes(CHI));
if (LUOT.length === 0) {
  console.error(`❌ verify_khung_hinh: KH_CHI="${CHI}" không khớp màn hình nào, không đo gì.`);
  process.exit(1);
}

// Chờ thanh trên có nút rồi mới bấm: nút của các panel gắn sau một lượt fetch.
const CHO_SAN = `
  for (let i = 0; i < 160 && document.querySelectorAll('#topbar-nav button').length < 5; i++)
    await new Promise((r) => setTimeout(r, 250));
`;

const dem = (choDem) => `
  await new Promise((r) => setTimeout(r, ${choDem}));
  let n = 0;
  const t0 = performance.now();
  await new Promise((xong) => {
    const f = (t) => { n++; if (t - t0 < 3000) requestAnimationFrame(f); else xong(); };
    requestAnimationFrame(f);
  });
`;

const choCong = async (url) => {
  for (let i = 0; i < 120; i++) {
    try {
      if ((await fetch(url)).ok) return true;
    } catch {
      /* máy chủ chưa lên */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
};

let server = null;
if (!process.env.KH_URL) {
  // Cổng đã có máy chủ khác thì vite thoát vì --strictPort và phép đo sẽ chạy
  // trên mã của máy chủ đó, không phải của thư mục này.
  if (await fetch(GOC).then(() => true, () => false)) {
    console.error(`❌ verify_khung_hinh: ${GOC} đã có máy chủ trả lời. Đặt KH_URL để đo máy chủ đó, hoặc KH_PORT để dùng cổng khác.`);
    process.exit(1);
  }
  server = spawn(
    process.execPath,
    [path.join(ROOT, "node_modules/vite/bin/vite.js"), "--port", String(PORT), "--strictPort"],
    { cwd: ROOT, stdio: "ignore" },
  );
}
const tam = mkdtempSync(path.join(os.tmpdir(), "khung-hinh-"));
let loi = 0;
try {
  if (!(await choCong(GOC))) throw new Error(`máy chủ không lên ở ${GOC}`);
  let cong = 9420;
  for (const m of LUOT) {
    const r = spawnSync(
      process.execPath,
      [
        "--experimental-websocket",
        path.join(ROOT, "scripts/chup_man_hinh.mjs"),
        "--url", `${GOC}${m.hash}`,
        "--out", path.join(tam, `${m.ten}.png`),
        ...m.co,
        "--cong", String(cong++),
        "--cho", m.cho, "--cho-sau", "200",
        "--js", `${CHO_SAN}${m.js}${dem(m.choDem ?? 3000)} return JSON.stringify({ khung: n, mo: ${m.kiem} });`,
      ],
      { encoding: "utf8", timeout: 180_000 },
    );
    let kq = null;
    try {
      kq = JSON.parse(JSON.parse(r.stdout.trim().split("\n").pop()).ketQua[0]);
    } catch {
      /* kq giữ null: báo lỗi ở dưới */
    }
    if (!kq) {
      loi++;
      console.log(`❌ ${m.ten}: không đo được (${(r.stderr || r.stdout || "không có đầu ra").trim().slice(0, 200)})`);
    } else if (!kq.mo) {
      loi++;
      console.log(`❌ ${m.ten}: màn hình không mở, số đo ${kq.khung} khung là của trang nền`);
    } else if (kq.khung < NGUONG) {
      loi++;
      console.log(`❌ ${m.ten}: ${kq.khung} khung hình trong 3 giây, dưới ngưỡng ${NGUONG}`);
    } else {
      console.log(`✅ ${m.ten}: ${kq.khung} khung hình trong 3 giây`);
    }
  }
} catch (e) {
  loi++;
  console.error(`❌ ${String(e)}`);
} finally {
  server?.kill();
  rmSync(tam, { recursive: true, force: true });
}
console.log(
  loi
    ? `\n❌ verify_khung_hinh: ${loi}/${LUOT.length} lượt đo không đạt trên Chrome không có GPU`
    : `\n✅ verify_khung_hinh: ${LUOT.length} lượt đo đạt từ ${NGUONG} khung hình trong 3 giây trở lên, Chrome không có GPU`,
);
process.exit(loi ? 1 : 0);
