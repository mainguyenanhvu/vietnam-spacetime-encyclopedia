// Chụp một trang bằng Chrome headless qua CDP, có chạy JS trước khi chụp.
//
// Dùng để xem một màn hình sau khi sửa mà không chiếm tab Chrome thật:
//   node --experimental-websocket scripts/chup_man_hinh.mjs \
//     --url "http://localhost:5173/#ban-do" --out shot.png \
//     [--khong-webgl] [--tat-gpu] [--w 1536] [--h 730] [--cho 4000] [--cong 9341] \
//     [--js "document.getElementById('battle-btn').click()"] [--cho-sau 2500] \
//     [--them "url2|js2|out2.png" ...]   (chụp tiếp trên cùng trang)
//     [--phim Escape ...]   (nhấn phím thật sau khi trang tải, trước --js)
//
// `--khong-webgl` cho getContext trả null với mọi kiểu webgl: đó là trạng thái
// Chrome thật trên máy chủ dự án đo ngày 2026-12-24 và 2026-12-25.
// In ra stdout một dòng JSON: {anh:[...], console:[...], ketQua:[...]}.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const thamSo = (ten, macDinh) => {
  const i = process.argv.indexOf(`--${ten}`);
  return i > 0 ? process.argv[i + 1] : macDinh;
};
const tatCa = (ten) =>
  process.argv.flatMap((a, i) => (a === `--${ten}` ? [process.argv[i + 1]] : []));

const URL0 = thamSo("url");
const OUT0 = thamSo("out");
if (!URL0 || !OUT0) {
  console.error("thiếu --url hoặc --out");
  process.exit(2);
}
const W = Number(thamSo("w", "1536"));
const H = Number(thamSo("h", "730"));
const CHO = Number(thamSo("cho", "4000"));
const CHO_SAU = Number(thamSo("cho-sau", "2500"));
const CONG = Number(thamSo("cong", "9341"));
const KHONG_WEBGL = process.argv.includes("--khong-webgl");
// Chrome thật của chủ dự án (đo 2026-12-25) mất cả tiến trình GPU: mọi thứ vẽ
// bằng CPU. `--tat-gpu` dựng lại điều kiện đó để đo số khung hình mỗi giây.
const TAT_GPU = process.argv.includes("--tat-gpu");

const CHROME =
  process.env.CHROME_PATH ??
  [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].find((p) => existsSync(p));

const ngu = (ms) => new Promise((r) => setTimeout(r, ms));

const TAT_WEBGL = `(() => {
  const goc = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kieu, ...con) {
    if (/webgl/i.test(String(kieu))) return null;
    return goc.call(this, kieu, ...con);
  };
})();`;

const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    `--remote-debugging-port=${CONG}`,
    `--user-data-dir=${mkdtempSync(path.join(os.tmpdir(), "chup-"))}`,
    `--window-size=${W},${H}`,
    "--hide-scrollbars",
    ...(TAT_GPU ? ["--disable-gpu"] : ["--enable-unsafe-swiftshader"]),
    "--no-first-run",
    "about:blank",
  ],
  { stdio: "ignore" },
);

let ma = 1;
try {
  let trang = null;
  for (let i = 0; i < 80 && !trang; i++) {
    try {
      const ds = await (await fetch(`http://127.0.0.1:${CONG}/json/list`)).json();
      trang = ds.find((t) => t.type === "page" && t.webSocketDebuggerUrl) ?? null;
    } catch {
      /* Chrome chưa mở cổng */
    }
    if (!trang) await ngu(300);
  }
  if (!trang) throw new Error("Chrome không mở cổng CDP");

  const ws = new WebSocket(trang.webSocketDebuggerUrl);
  await new Promise((r, j) => ((ws.onopen = r), (ws.onerror = j)));
  let id = 0;
  const cho = new Map();
  const nhatKy = [];
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && cho.has(m.id)) return cho.get(m.id)(m), cho.delete(m.id);
    if (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type))
      nhatKy.push(`[${m.params.type}] ${m.params.args.map((a) => a.description ?? a.value).join(" ")}`);
    if (m.method === "Runtime.exceptionThrown")
      nhatKy.push(`[uncaught] ${m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text}`);
  };
  const gui = (method, params = {}) =>
    new Promise((r) => (cho.set(++id, r), ws.send(JSON.stringify({ id, method, params }))));
  const chay = async (js) => {
    const r = await gui("Runtime.evaluate", { expression: `(async()=>{${js}})()`, awaitPromise: true, returnByValue: true });
    const loi = r.result?.exceptionDetails;
    if (loi) return `LỖI: ${loi.exception?.description ?? loi.text}`;
    return r.result?.result?.value ?? null;
  };
  const chup = async (tep) => {
    const r = await gui("Page.captureScreenshot", { format: "png" });
    writeFileSync(tep, Buffer.from(r.result.data, "base64"));
  };

  await gui("Page.enable");
  await gui("Runtime.enable");
  await gui("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await gui("Emulation.setFocusEmulationEnabled", { enabled: true });
  if (KHONG_WEBGL) await gui("Page.addScriptToEvaluateOnNewDocument", { source: TAT_WEBGL });

  const anh = [];
  const ketQua = [];
  const luot = [[URL0, thamSo("js", ""), OUT0], ...tatCa("them").map((s) => s.split("|"))];
  let urlDang = null;
  for (const [url, js, tep] of luot) {
    if (url && url !== urlDang) {
      await gui("Page.navigate", { url });
      urlDang = url;
      await ngu(CHO);
    }
    // Phím thật (isTrusted) gửi qua CDP: sự kiện tạo bằng mã trong trang không
    // kích hoạt các đường xử lý chỉ nhận phím của người dùng.
    for (const phim of tatCa("phim")) {
      await gui("Input.dispatchKeyEvent", { type: "keyDown", key: phim, code: phim, windowsVirtualKeyCode: phim === "Escape" ? 27 : 0 });
      await gui("Input.dispatchKeyEvent", { type: "keyUp", key: phim, code: phim, windowsVirtualKeyCode: phim === "Escape" ? 27 : 0 });
      await ngu(800);
    }
    if (js) {
      ketQua.push(await chay(js));
      await ngu(CHO_SAU);
    }
    await chup(tep);
    anh.push(tep);
  }
  console.log(JSON.stringify({ anh, console: nhatKy.slice(0, 30), ketQua }));
  ma = 0;
} catch (e) {
  console.error(String(e));
} finally {
  chrome.kill();
}
process.exit(ma);
