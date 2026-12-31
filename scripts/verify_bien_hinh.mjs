// Cổng biến hình ranh giới: ở mọi khung hình trung gian, hai quần đảo và nhãn chủ quyền
// phải còn hiện, dòng chữ «chỉ để minh hoạ» phải có trên màn hình, và khi chạy xong thì
// hình đứng yên của thời kỳ mới trở lại đầy đủ. Đo trên bản đồ không WebGL.
//   node --experimental-websocket scripts/verify_bien_hinh.mjs      (BH_URL=… dùng máy chủ đang chạy)
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.BH_PORT ?? 5197);
const GOC = process.env.BH_URL ?? `http://localhost:${PORT}/`;
const OUT = path.join(mkdtempSync(path.join(os.tmpdir(), "bien-hinh-")), "cuoi.png");
// Chỉ số thời kỳ trong PERIODS: 34 tỉnh → 63 tỉnh → Pháp thuộc → Đại Nam → Đại Việt 1490, rồi 63 → 34.
const CAP = [[12, 11], [11, 10], [10, 9], [9, 8], [8, 4], [11, 12]];

const js = `
  const cho = (ms) => new Promise((r) => setTimeout(r, ms));
  const doi = async (f, ms) => { for (const h = performance.now() + ms; performance.now() < h; await cho(30)) if (f()) return true; return false; };
  await doi(() => document.querySelector('#ky-nhan'), 20000);
  await cho(800);
  const s = document.getElementById('timeline');
  const dat = (v) => { s.value = v; s.dispatchEvent(new Event('input', { bubbles: true })); };
  const hien = (e) => { const c = getComputedStyle(e), b = e.getBoundingClientRect(); return c.visibility === 'visible' && c.display !== 'none' && b.width > 0; };
  const chuQuyen = () => {
    const nhan = [...document.querySelectorAll('.bdtt-chu-quyen')].filter(hien).map((e) => e.textContent).join(' ');
    return nhan.includes('Hoàng Sa') && nhan.includes('Trường Sa') && [...document.querySelectorAll('.bdtt-dao')].filter(hien).length >= 5;
  };
  const ra = [];
  for (const [a, b] of ${JSON.stringify(CAP)}) {
    dat(a);
    await doi(() => !document.querySelector('.bien-hinh') && !document.querySelector('.bdtt-dang-bien'), 8000);
    await cho(400);
    await doi(() => !document.querySelector('.bien-hinh') && !document.querySelector('.bdtt-dang-bien'), 8000);
    dat(b);
    const co = await doi(() => document.querySelector('.bien-hinh'), 8000);
    let khung = 0, matDao = 0, matChu = 0;
    while (document.querySelector('.bien-hinh')) {
      khung++;
      if (!chuQuyen()) matDao++;
      const c = document.querySelector('.bien-hinh-chu');
      if (!c || !hien(c) || !c.textContent.includes('minh hoạ')) matChu++;
      await new Promise((r) => requestAnimationFrame(r));
    }
    await cho(100);
    ra.push({ cap: a + '→' + b, co, khung, matDao, matChu, anLai: !!document.querySelector('.bdtt-dang-bien'), tinh: [...document.querySelectorAll('.bdtt-tinh[data-tinh]')].filter(hien).length, daoSau: chuQuyen() });
  }
  // Chú thích hoặc thanh chọn triều đè lên nhãn quần đảo thì phép kiểm hiển thị ở trên không thấy.
  const deNhan = () => {
    const nhan = [...document.querySelectorAll('.bdtt-chu-quyen')].filter(hien).map((e) => e.getBoundingClientRect());
    // Chú thích bị ẩn tạm trong lúc biến hình vẫn giữ nguyên khung, nên đo cả lúc đó.
    return [...document.querySelectorAll('.bdtt-chu-thich, #chon-trieu, .bien-hinh-chu')].some((e) => {
      const b = e.getBoundingClientRect();
      return b.width > 0 && nhan.some((n) => n.left < b.right && b.left < n.right && n.top < b.bottom && b.top < n.bottom);
    });
  };
  const xong = () => doi(() => !document.querySelector('.bien-hinh') && !document.querySelector('.bdtt-dang-bien'), 8000);
  const de = [];
  let soTrang = 0;
  for (let v = 0; v <= Number(s.max); v++) {
    dat(v);
    await cho(250);
    await xong();
    const trieu = [...document.querySelectorAll('#chon-trieu:not([hidden]) [data-trieu]')].map((e) => e.dataset.trieu);
    for (const t of trieu.length ? trieu : [null]) {
      if (t) { document.querySelector('[data-trieu="' + t + '"]').click(); await cho(250); await xong(); }
      soTrang++;
      if (!chuQuyen() || deNhan()) de.push(t ?? 'thời kỳ ' + v);
    }
  }
  return JSON.stringify({ ra, de, soTrang });
`;

let server = null;
if (!process.env.BH_URL) {
  server = spawn(process.execPath, [path.join(ROOT, "node_modules/vite/bin/vite.js"), "--port", String(PORT), "--strictPort"], { cwd: ROOT, stdio: "ignore" });
  for (let i = 0; i < 120 && !(await fetch(GOC).then((r) => r.ok, () => false)); i++) await new Promise((r) => setTimeout(r, 500));
}
let loi = 0;
try {
  const r = spawnSync(
    process.execPath,
    ["--experimental-websocket", path.join(ROOT, "scripts/chup_man_hinh.mjs"), "--url", `${GOC}#ban-do`, "--out", OUT, "--khong-webgl", "--tat-gpu", "--cong", String(PORT + 4300), "--cho", "4000", "--cho-sau", "100", "--js", js],
    { encoding: "utf8", timeout: 170_000 },
  );
  const { ra: kq, de, soTrang } = JSON.parse(JSON.parse(r.stdout.trim().split("\n").pop()).ketQua[0]);
  for (const k of kq) {
    const dat = k.co && k.khung >= 10 && !k.matDao && !k.matChu && !k.anLai && k.tinh > 0 && k.daoSau;
    if (!dat) loi++;
    console.log(`${dat ? "✅" : "❌"} ${k.cap}: ${k.khung} khung hình, ${k.matDao} khung mất quần đảo, ${k.matChu} khung mất dòng minh hoạ, ${k.tinh} hình sau khi xong`);
  }
  if (kq.length !== CAP.length) loi++;
  if (de.length || soTrang < 20) loi++;
  console.log(`${de.length || soTrang < 20 ? "❌" : "✅"} nhãn hai quần đảo không bị che: ${soTrang - de.length}/${soTrang} trang${de.length ? `, hỏng: ${de.join(", ")}` : ""}`);
} catch (e) {
  console.error("❌ verify_bien_hinh:", e.message);
  loi++;
} finally {
  server?.kill();
}
process.exit(loi ? 1 : 0);
