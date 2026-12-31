// Cổng chữ trong phim sa bàn: chiếu mọi phim ở khung ngang và khung dọc, ghi lại
// hộp của từng dòng chữ vẽ lên khung hình rồi đếm các cặp hộp đè nhau.
//
//   npm run verify:nhanphim [-- <id trận> …] [--sa-do] [--ngan]
//
// Sa đồ tĩnh của từng trận soát cùng lượt; `--sa-do` chỉ soát phần đó.
//
// Đỏ khi: hai dòng chữ đè nhau · chữ ra ngoài khung · nhãn có điểm neo trong khung mà
// không hiện lần nào trong cảnh · nhãn nhảy chỗ giữa hai khung hình liền nhau.
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const CHROME = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const goc = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const chon = process.argv.slice(2).filter((x) => !x.startsWith("--"));
const ids = chon.length ? chon : JSON.parse(readFileSync(path.join(goc, "public/data/battles/_index.json"), "utf8")).ids;
const chiSaDo = process.argv.includes("--sa-do");
const doDai = process.argv.includes("--ngan") ? "ngan" : "day-du";
const LUONG = Math.min(4, ids.length);
const vite = await createServer({ root: goc, server: { port: 0, host: "localhost", hmr: false, watch: null }, logLevel: "error" });
await vite.listen();
const url = vite.resolvedUrls.local[0];
const hoSo = mkdtempSync(path.join(tmpdir(), "nhan-phim-"));
const cong = 9950 + (process.pid % 40);
const chrome = spawn(CHROME, ["--headless=new", "--no-first-run", "--disable-gpu", "--disable-3d-apis", `--remote-debugging-port=${cong}`, `--user-data-dir=${hoSo}`, "about:blank"], { stdio: "ignore" });

/** Chạy trong trang: trả danh sách lỗi của một trận. */
async function soat(id, doDai) {
  const [C, K, B, T, HD] = await Promise.all(["canh", "kich-ban", "bo-ve", "dia-hinh-that", "hinh-dung"].map((m) => import(/* @vite-ignore */ `/src/phim/${m}.ts`)));
  // Đo bằng đúng phông của trang; phông dự phòng có bề rộng chữ khác.
  if (!window.__phong) {
    await Promise.all(["@fontsource-variable/playfair-display/wght.css", "@fontsource-variable/playfair-display/wght-italic.css", ...["vietnamese", "latin"].flatMap((t) => [400, 600, 700].map((d) => `@fontsource/be-vietnam-pro/${t}-${d}.css`))].map((d) => import(/* @vite-ignore */ `/node_modules/${d}`)));
    await C.napPhong();
    if (!document.fonts.check("700 20px 'Playfair Display Variable'", "ố") || [...document.fonts].filter((f) => f.status === "loaded").length < 5) throw new Error("Phông của trang chưa nạp");
    window.__phong = true;
  }
  const raw = await (await fetch(`/data/battles/${id}.json`)).json();
  const tran = K.docTran(raw, await T.napDiaHinhThat(id), await HD.napHinhTran(id));
  const M = await import(/* @vite-ignore */ "/src/ban-do-nho.ts");
  const banDo = await M.napBanDoNho();
  if (!banDo) throw new Error("Thiếu bản đồ nhỏ");
  const loi = {};
  const them = (k, v) => (loi[k] ??= []).push(v);
  const P = CanvasRenderingContext2D.prototype;
  const goc = (window.__fillText ??= P.fillText);
  let hop = [];
  P.fillText = function (s, x, y) {
    if (this.globalAlpha < 0.05 || !String(s).trim()) return;
    const m = this.measureText(s);
    const a = this.getTransform();
    const goc4 = [[x - m.actualBoundingBoxLeft, y - m.actualBoundingBoxAscent], [x + m.actualBoundingBoxRight, y + m.actualBoundingBoxDescent]].map(([u, v]) => [a.a * u + a.c * v + a.e, a.b * u + a.d * v + a.f]);
    hop.push({ s: String(s), x0: goc4[0][0], y0: goc4[0][1], x1: goc4[1][0], y1: goc4[1][1] });
  };
  let khung = 0;
  let san;
  try {
    for (const [W, H] of [[1280, 720], [720, 1280]]) {
      const { kb, nen } = C.dungPhim(tran, doDai, 0.35, san);
      san = nen;
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      const g = c.getContext("2d");
      // Chỉ đo chữ: bỏ các lệnh tô mảng để 290 phim chiếu xong trong vài phút.
      g.fillRect = g.drawImage = g.fill = g.stroke = g.strokeText = g.strokeRect = () => {};
      const bv = new B.BoVeSaBan();
      bv.datCo(W, H);
      // Bản đồ nhỏ của trang nằm đè lên khung ngang, góc phải: chữ không được chui xuống dưới.
      const nho = W > H ? { x: W * 0.78 - 14, y: H * 0.18, w: W * 0.22, h: W * 0.132 } : null;
      const tc = { muiTen: false, nhan: true, phuDe: true, the: true, mayRieng: null, banDo, viTri: null, oNho: nho };
      kb.canh.forEach((canh, i) => {
        const daHien = new Set();
        const can = new Set();
        for (let u = 0.75; u < canh.dai; u += Math.max(0.35, canh.dai / 14)) {
          const t = canh.bat + u;
          const chup = (k) => {
            hop = [];
            C.veLopChu(g, bv, kb, nen, k, W, H, tc);
            khung++;
            return hop;
          };
          const a = chup(t);
          for (let p = 0; p < a.length; p++) {
            const q = a[p];
            if (q.x0 < -1 || q.y0 < -1 || q.x1 > W + 1 || q.y1 > H + 1) them("ngoai-khung", `${W}×${H} cảnh ${i} giây ${t.toFixed(1)}: «${q.s}»`);
            if (nho && canh.kieu === "buoc" && q.x0 < nho.x + nho.w && q.x1 > nho.x && q.y0 < nho.y + nho.h && q.y1 > nho.y) them("duoi-ban-do-nho", `cảnh ${i} giây ${t.toFixed(1)}: «${q.s}»`);
            for (let r = p + 1; r < a.length; r++) {
              const v = a[r];
              if (Math.min(q.x1, v.x1) - Math.max(q.x0, v.x0) > 1 && Math.min(q.y1, v.y1) - Math.max(q.y0, v.y0) > 1) them("de-nhau", `${W}×${H} cảnh ${i} giây ${t.toFixed(1)}: «${q.s}» × «${v.s}»`);
            }
          }
          // Khung kế tiếp rơi sang cảnh sau, hoặc sang câu phụ đề sau, thì chữ đổi chỗ là đúng.
          const cau = (k) => canh.phuDe.findIndex((p) => k >= p.tu && k < p.den);
          if (canh.kieu !== "buoc" || u + 0.04 >= canh.dai || cau(u) !== cau(u + 0.04)) continue;
          const neo = () => canh.nhan.map((n) => bv.chieu(n.x, n.y, bv.docCao(nen, n.x, n.y)));
          const n0 = neo();
          const sau = chup(t + 0.04);
          const b = new Map(sau.map((q) => [q.s, q]));
          // Cùng một chuỗi có mặt hai nơi (tiêu đề và nhãn) thì không biết chữ nào ứng với chữ nào.
          const mot = (ds, x) => ds.filter((z) => z.s === x).length === 1;
          // Máy quay lia nhanh thì mọi nhãn cùng dời; chỉ tính là nhảy khi nhãn dời xa hơn điểm neo.
          const lia = Math.max(0, ...neo().map((p, k) => (p && n0[k] ? Math.hypot(p.x - n0[k].x, p.y - n0[k].y) : 0)));
          for (const q of a) {
            const v = b.get(q.s);
            if (v && mot(a, q.s) && mot(sau, q.s) && Math.hypot(v.x0 - q.x0, v.y0 - q.y0) > W * 0.012 + lia * 1.2) them("nhay", `${W}×${H} cảnh ${i} giây ${t.toFixed(1)}: «${q.s}»`);
          }
          const chuKhung = a.map((q) => q.s).join(" ");
          for (const n of canh.nhan) {
            const d = bv.chieu(n.x, n.y, bv.docCao(nen, n.x, n.y));
            if (d && d.x > W * 0.05 && d.x < W * 0.95 && d.y > H * 0.2 && d.y < H * 0.7) can.add(n.chu);
            if (chuKhung.includes(n.chu.split(/\s+/)[0]) && n.chu.split(/\s+/).every((k) => chuKhung.includes(k.replace(/…$/, "")))) daHien.add(n.chu);
          }
        }
        for (const s of can) if (!daHien.has(s)) them("khong-hien", `${W}×${H} cảnh ${i}: «${s}»`);
      });
    }
  } finally {
    P.fillText = goc;
  }
  return { loi, khung };
}

/** Sa đồ tĩnh của cùng trận: mọi bước, sau khi đã gắn hình dựng. */
async function soatSaDo(id) {
  const [B, H] = await Promise.all(["battle", "phim/hinh-sa-do"].map((m) => import(/* @vite-ignore */ `/src/${m}.ts`)));
  if (!window.__css) window.__css = await Promise.all(["theme", "sado"].map((m) => import(/* @vite-ignore */ `/src/${m}.css`)));
  const ho = await (await fetch(`/data/battles/${id}.json`)).json();
  const o = document.createElement("div");
  o.style.width = "1000px";
  document.body.append(o);
  o.innerHTML = B.buildTongQuatSvg(ho);
  const svg = o.querySelector("svg");
  const loi = {};
  const them = (k, v) => (loi[k] ??= []).push(v);
  const coGan = await H.ganHinhSaDo(svg, ho, id, B.diaDanhSvg());
  if (!coGan && ho.phan_tu.some((p) => /^(quan|thanh|thuyen)$/.test(p.kieu))) them("sa-do-thieu-hinh", "không phần tử nào có hình dựng");
  ho.buoc.forEach((b, i) => {
    for (const g of svg.querySelectorAll(".sd-layer")) g.classList.toggle("sd-layer-hidden", !b.hien.includes(g.dataset.key));
    B.veNenNhan(svg);
    const hop = [...svg.querySelectorAll(".sd-nhan-g")].filter((g) => !g.closest(".sd-layer-hidden")).map((g) => {
      const r = g.querySelector(".sd-nhan-nen").getBBox();
      const m = g.transform.baseVal.consolidate()?.matrix;
      return { s: g.dataset.chu, x: r.x + (m?.e ?? 0), y: r.y + (m?.f ?? 0), w: r.width, h: r.height };
    });
    hop.forEach((a, p) => {
      if (a.x < 0 || a.y < 0 || a.x + a.w > 1000 || a.y + a.h > 600) them("sa-do-ngoai-khung", `bước ${i + 1}: «${a.s}»`);
      for (const c of hop.slice(p + 1)) if (Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x) > 1 && Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y) > 1) them("sa-do-de-nhau", `bước ${i + 1}: «${a.s}» × «${c.s}»`);
    });
  });
  o.remove();
  return { loi, khung: ho.buoc.length };
}

const tong = {};
const viDu = {};
const tranHong = new Set();
let khung = 0;
let hong = 0;
try {
  let ok = false;
  for (let i = 0; i < 80 && !ok; i++) {
    await new Promise((r) => setTimeout(r, 250));
    ok = await fetch(`http://127.0.0.1:${cong}/json/version`).then((r) => r.ok).catch(() => false);
  }
  if (!ok) throw new Error("Không mở được Chrome");
  const cho = [...ids];
  const luong = async () => {
    const trang = await fetch(`http://127.0.0.1:${cong}/json/new?about:blank`, { method: "PUT" }).then((r) => r.json());
    const ws = new WebSocket(trang.webSocketDebuggerUrl);
    await new Promise((r) => (ws.onopen = r));
    let so = 0;
    const doi = new Map();
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.id) doi.get(m.id)?.(m), doi.delete(m.id);
    };
    const gui = (method, params = {}) => new Promise((r) => (doi.set(++so, r), ws.send(JSON.stringify({ id: so, method, params }))));
    const chay = async (bt) => {
      const r = await gui("Runtime.evaluate", { expression: bt, awaitPromise: true, returnByValue: true });
      if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? "Lỗi trong trang");
      return r.result.result.value;
    };
    await gui("Page.navigate", { url: `${url}data/battles/_index.json` });
    await new Promise((r) => setTimeout(r, 1200));
    await chay(`(async()=>{const s=document.createElement('script');s.type='module';s.textContent="import '/src/style.css'";document.head.append(s);await new Promise(r=>setTimeout(r,2500));})()`);
    for (let id = cho.shift(); id; id = cho.shift()) {
      const phim = chiSaDo ? { loi: {}, khung: 0 } : await chay(`(${soat.toString()})(${JSON.stringify(id)},${JSON.stringify(doDai)})`);
      const saDo = await chay(`(${soatSaDo.toString()})(${JSON.stringify(id)})`);
      khung += phim.khung + saDo.khung;
      for (const [k, ds] of [...Object.entries(phim.loi), ...Object.entries(saDo.loi)]) {
        tong[k] = (tong[k] ?? 0) + ds.length;
        tranHong.add(id);
        (viDu[k] ??= []).push(...ds.slice(0, 2).map((s) => `${id} · ${s}`));
      }
    }
    ws.close();
  };
  await Promise.all(Array.from({ length: LUONG }, luong));
} catch (e) {
  console.error(`❌ verify_nhan_phim: ${e.message}`);
  hong = 1;
} finally {
  chrome.kill();
  await vite.close();
  await new Promise((r) => setTimeout(r, 400));
  try {
    rmSync(hoSo, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 });
  } catch (e) {
    console.warn(`Chưa xoá được ${hoSo}: ${e.code}`);
  }
}
for (const [k, n] of Object.entries(tong)) console.error(`❌ ${k}: ${n}\n   ${viDu[k].slice(0, 12).join("\n   ")}`);
if (!khung) hong = 1;
if (tranHong.size || hong) {
  console.error(`verify_nhan_phim: ${tranHong.size}/${ids.length} phim có lỗi, ${khung} khung hình đã chiếu`);
  process.exit(1);
}
console.log(`✅ verify_nhan_phim: ${ids.length} phim, ${khung} khung hình, không có chữ đè nhau, chữ mất hay nhãn nhảy chỗ`);
