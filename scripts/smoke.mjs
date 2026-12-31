// Smoke test tự động qua Chrome DevTools Protocol — KHÔNG cần cài package nào.
//
// Vì sao không dùng jsdom/Playwright: jsdom không có WebGL nên vô dụng với
// MapLibre; Playwright kéo về ~300 MB browser. CDP dùng Chrome có sẵn trên máy +
// WebSocket built-in của Node, chi phí 0.
//
// Chạy:  npm run smoke
//        node --experimental-websocket scripts/smoke.mjs --keep   (không tắt Chrome)
//        node --experimental-websocket scripts/smoke.mjs --panel  (chỉ S10: vị trí mọi panel)
//
// Node 20 BẮT BUỘC cờ --experimental-websocket (repo đang ghim Node 20 ở .nvmrc);
// Node >= 22 có WebSocket ổn định nên bỏ được cờ.
//
// Script tự dựng vite dev server ở cổng riêng 5188 rồi tự tắt. Dùng DEV server
// (không phải `vite preview`) vì hook `window.__map` chỉ bật khi import.meta.env.DEV.
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync, existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 5188; // cổng riêng: 5173 là vite mặc định, 5199 do agent khác dùng
const ORIGIN = `http://127.0.0.1:${PORT}/`;
// Mở thẳng bản đồ: địa chỉ không có `#…` hiện trang mở đầu (src/trang-dau.ts)
// phủ kín màn hình, mọi phép đo trên bản đồ sẽ đo nhầm lớp phủ đó.
const TRANG_BAN_DO = `${ORIGIN}#ban-do`;
const CDP_PORT = 9333;
const KEEP = process.argv.includes("--keep");
// `--du-phong`: chỉ chạy hai lượt E và F (trang khi thiếu WebGL, khi mất nền bản đồ).
const CHI_DU_PHONG = process.argv.includes("--du-phong");
// `--panel`: chỉ chạy S10 (vị trí mọi panel). Chạy riêng cho nhanh khi sửa CSS panel.
const CHI_PANEL = process.argv.includes("--panel");
// `--man`: chỉ chạy S11 đến S15 (các màn trên ray điều hướng).
const CHI_MAN = process.argv.includes("--man");
// Kèm cả đường dẫn Linux: runner `ubuntu-latest` của GitHub Actions có sẵn
// Chrome ở /usr/bin/google-chrome. Không có nó thì cổng smoke chỉ chạy được
// trên máy Windows của người viết, tức là không chạy ở chỗ cần nhất.
const CHROME =
  process.env.CHROME_PATH ??
  [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    `${os.homedir()}\\AppData\\Local\\Google\\Chrome\\Application\\chrome.exe`,
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium-browser",
    "/usr/bin/chromium",
  ].find((p) => existsSync(p));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const record = (id, ten, ok, chi_tiet) => {
  results.push({ id, ten, ok, chi_tiet });
  const tag = ok === true ? "✅ ĐẠT " : ok === false ? "❌ HỎNG" : "⚠️ BỎ QUA";
  console.log(`${tag} ${id} · ${ten}`);
  for (const line of String(chi_tiet).split("\n")) console.log(`        ${line}`);
};

// ── Ngân hàng thẻ quiz: chép lại đúng logic buildCards() của src/quiz.ts ──────
// Cần để S4 gieo sẵn localStorage rồi kiểm thẻ "đến hạn" có được ưu tiên không.
function quizBank() {
  const gj = JSON.parse(
    readFileSync(path.join(ROOT, "public/data/boundaries/vn-34-tinh-2025.geojson"), "utf8"),
  );
  const provinces = gj.features.map((f) => f.properties).filter((p) => !p["loai"]);
  const cards = [];
  for (const p of provinces) {
    if (p.ten_tinh_cu && p.ten_tinh_cu !== p.ten_tinh) {
      cards.push({
        id: `hopthanh:${p.ten_tinh}`,
        q: `Từ 1/7/2025, «${p.ten_tinh}» hợp thành từ những tỉnh/thành nào?`,
      });
      for (const old of p.ten_tinh_cu.split(",").map((s) => s.trim()))
        if (old !== p.ten_tinh)
          cards.push({
            id: `sapnhap:${old}`,
            q: `Tỉnh «${old}» thuộc tỉnh/thành nào sau sắp xếp 1/7/2025?`,
          });
    }
  }
  for (const p of provinces)
    cards.push({
      id: `tthc:${p.ten_tinh}`,
      q: `Trung tâm hành chính của «${p.ten_tinh}» đặt tại đâu?`,
    });
  return cards;
}

// ── Kịch bản chèn trước khi trang chạy ───────────────────────────────────────
// Đếm WebGL context được tạo + bắt sự kiện mất context. Đây là cách đo rò
// context mà không cần API nội bộ của trình duyệt.
const GL_PROBE = `(() => {
  window.__gl = { created: 0, lost: 0, lostTuNguyen: 0, restored: 0 };
  // SwiftShader vẽ dưới 45 khung hình mỗi giây, nên src/do-khung-hinh.ts gắn
  // \`chuyen-dong-nhe\` và hành trình thôi dựng mô hình 3D: S2 đo ra 0 context
  // (lượt 2026-12-25). Chặn riêng lớp đó để S2 còn mô hình mà đo rò rỉ.
  const themLop = DOMTokenList.prototype.add;
  DOMTokenList.prototype.add = function (...ds) {
    return themLop.apply(this, ds.filter((d) => d !== "chuyen-dong-nhe"));
  };
  // Sự kiện cùng tên gỡ ô mô hình đang mở: để lọt thì một trong 20 lượt mất mô hình.
  window.addEventListener("chuyen-dong-nhe", (e) => e.stopImmediatePropagation(), true);
  const orig = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
    const ctx = orig.call(this, type, ...rest);
    if (ctx && /webgl/i.test(String(type))) {
      window.__gl.created++;
      // Bọc getExtension để bắt cả lần loseContext() do THƯ VIỆN gọi ngầm.
      // three.js dispose bằng renderer.forceContextLoss(), bên trong nó lấy
      // extension WEBGL_lose_context rồi gọi loseContext() — không đi qua code
      // của dự án nên không thể đặt cờ thủ công. Không bọc chỗ này thì mọi lần
      // nhả context ĐÚNG CÁCH đều bị đếm nhầm thành "Chrome thu hồi", tức S2
      // báo rò trong khi thực tế đã hết rò.
      if (!this.__extWrapped) {
        this.__extWrapped = true;
        const canvas = this;
        const origGetExt = ctx.getExtension.bind(ctx);
        ctx.getExtension = function (name) {
          const ext = origGetExt(name);
          if (ext && name === "WEBGL_lose_context" && !ext.__wrapped) {
            ext.__wrapped = true;
            const origLose = ext.loseContext.bind(ext);
            ext.loseContext = function () { canvas.__tuNguyen = true; return origLose(); };
          }
          return ext;
        };
      }
      if (!this.__glWatched) {
        this.__glWatched = true;
        this.addEventListener("webglcontextlost", () => {
          // Phân biệt mất context DO TA CHỦ ĐỘNG gọi loseContext() với mất do
          // Chrome tự thu hồi khi chạm trần — chỉ loại sau mới là rò rỉ.
          if (this.__tuNguyen) window.__gl.lostTuNguyen++;
          else window.__gl.lost++;
        });
        this.addEventListener("webglcontextrestored", () => { window.__gl.restored++; });
      }
    }
    return ctx;
  };
})();`;

// Ghim ngày hệ thống để chọn đúng câu đố cần kiểm (game.ts dùng new Date()).
const fakeDate = (iso) => `(() => {
  const FIXED = new Date("${iso}T09:00:00+07:00").getTime();
  const _D = Date;
  class D extends _D {
    constructor(...a) { if (a.length === 0) super(FIXED); else super(...a); }
    static now() { return FIXED; }
  }
  window.Date = D;
})();`;

// ── Máy CDP ──────────────────────────────────────────────────────────────────
class Cdp {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    this.consoleMsgs = [];
    this.netFail = [];
    this.netBytes = [];
    this.reqUrl = new Map();
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && this.pending.has(m.id)) {
        this.pending.get(m.id)(m);
        this.pending.delete(m.id);
        return;
      }
      if (m.method === "Log.entryAdded" && ["error", "warning"].includes(m.params.entry.level))
        this.consoleMsgs.push(`[${m.params.entry.level}] ${m.params.entry.text}`);
      if (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type))
        this.consoleMsgs.push(
          `[console.${m.params.type}] ${m.params.args.map((a) => a.description ?? a.value).join(" ")}`,
        );
      if (m.method === "Runtime.exceptionThrown")
        this.consoleMsgs.push(`[uncaught] ${m.params.exceptionDetails.text} ${m.params.exceptionDetails.exception?.description ?? ""}`);
      if (m.method === "Network.responseReceived" && m.params.response.status >= 400)
        this.netFail.push(`${m.params.response.status} ${m.params.response.url}`);
      if (m.method === "Network.loadingFailed")
        this.netFail.push(`FAILED ${m.params.errorText} ${m.params.requestId}`);
      // Gom byte theo URL để đo lượng dữ liệu tải lúc khởi động (S7).
      // responseReceived cho URL, loadingFinished mới cho số byte thật —
      // phải ghép hai sự kiện qua requestId.
      if (m.method === "Network.responseReceived")
        this.reqUrl.set(m.params.requestId, m.params.response.url);
      if (m.method === "Network.loadingFinished")
        this.netBytes.push({
          url: this.reqUrl.get(m.params.requestId) ?? "?",
          bytes: m.params.encodedDataLength ?? 0,
        });
    };
  }
  send(method, params = {}) {
    const mid = ++this.id;
    this.ws.send(JSON.stringify({ id: mid, method, params }));
    return new Promise((res) => this.pending.set(mid, res));
  }
  /** Chạy JS trong trang; ném lỗi nếu trang ném — không nuốt lỗi thành xanh giả. */
  async evaluate(expression) {
    const r = await this.send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    const ex = r.result?.exceptionDetails;
    if (ex) throw new Error(`lỗi trong trang: ${ex.text} ${ex.exception?.description ?? ""}`);
    return r.result?.result?.value;
  }
  reset() {
    this.consoleMsgs = [];
    this.netFail = [];
    // KHÔNG xoá netBytes/reqUrl — S7 đo lượt tải ĐẦU TIÊN, chạy sau các lượt
    // reset khác nên phải giữ tích luỹ từ lúc mở trang.
  }
}

async function waitPort(url, timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const r = await fetch(url);
      if (r.ok) return true;
    } catch {
      /* server chưa lên */
    }
    await sleep(400);
  }
  return false;
}

async function firstPage() {
  for (let i = 0; i < 80; i++) {
    try {
      const j = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`)).json();
      const p = j.filter((t) => t.type === "page" && t.webSocketDebuggerUrl);
      if (p.length) return p[0];
    } catch {
      /* chrome chưa sẵn sàng */
    }
    await sleep(500);
  }
  throw new Error("không kết nối được CDP");
}

// ── Các kịch bản ─────────────────────────────────────────────────────────────

/** S1 — tải trang sạch: không lỗi console, không HTTP >= 400, không 404 glyph. */
async function s1(cdp) {
  const hasCanvas = await cdp.evaluate(`!!document.querySelector("#map canvas")`);
  // favicon.ico thuộc index.html (ngoài phạm vi đợt sửa này) và không ảnh hưởng
  // chức năng — bỏ qua để smoke không đỏ vĩnh viễn vì một thứ vô hại.
  const NHIEU = /favicon\.ico/;
  const netFail = cdp.netFail.filter((s) => !NHIEU.test(s));
  // Chrome 159 headless + SwiftShader tự đọc lại bộ đệm vẽ WebGL và ghi cảnh báo
  // này; đo 2026-12-24: mã của trang gọi readPixels 0 lần, một canvas WebGL trống
  // cũng sinh đủ 4 dòng. Chỉ bỏ đúng chuỗi này (chủ dự án duyệt 2026-12-24).
  const CANH_BAO_DRIVER = /GPU stall due to ReadPixels/;
  const boQuaDriver = cdp.consoleMsgs.filter((s) => CANH_BAO_DRIVER.test(s)).length;
  const consoleMsgs = cdp.consoleMsgs.filter(
    (s) => !NHIEU.test(s) && !/status of 404/.test(s) && !CANH_BAO_DRIVER.test(s),
  );
  // `/fonts/` (số nhiều) là đường dẫn glyph TỰ HOST sau khi bỏ demotiles;
  // `/font/` là đường cũ. Bắt cả hai, nếu không cổng này mù ngay sau khi
  // chuyển sang self-host — đúng lúc nó cần thiết nhất.
  const fontFails = netFail.filter((s) => /\/fonts?\//.test(s));
  const ok = hasCanvas && consoleMsgs.length === 0 && netFail.length === 0;
  cdp.consoleMsgs = consoleMsgs;
  cdp.netFail = netFail;
  record(
    "S1",
    "Tải trang sạch (console · HTTP · glyph)",
    ok,
    [
      `canvas bản đồ: ${hasCanvas ? "có" : "KHÔNG CÓ"}`,
      `console error/warning: ${cdp.consoleMsgs.length}`,
      ...cdp.consoleMsgs.slice(0, 8).map((s) => "  " + s),
      `cảnh báo driver «GPU stall due to ReadPixels» đã bỏ qua: ${boQuaDriver}`,
      `HTTP >= 400: ${cdp.netFail.length}`,
      ...[...new Set(cdp.netFail)].slice(0, 8).map((s) => "  " + s),
      `404 fontstack (/font/): ${fontFails.length}${fontFails.length ? " ← LỖI DỮ KIỆN (a)" : ""}`,
    ].join("\n"),
  );
}

/** S2 — rò WebGL context khi chuyển qua lại panel có mô hình 3D. */
async function s2(cdp, cycles = 20) {
  const before = await cdp.evaluate(`JSON.stringify(window.__gl)`);
  await cdp.evaluate(`(async () => {
    const j = document.getElementById("journey-btn");
    const b = document.getElementById("battle-btn");
    if (!j || !b) throw new Error("thiếu journey-btn hoặc battle-btn");
    for (let i = 0; i < ${cycles}; i++) {
      const truoc = window.__gl.created;
      j.click();
      // Chờ mô hình dựng xong, tối đa 5 giây: mức chờ cố định 420 ms thiếu khi máy bận.
      for (let k = 0; k < 50 && window.__gl.created === truoc; k++) await new Promise(r => setTimeout(r, 100));
      b.click(); await new Promise(r => setTimeout(r, 180));
    }
  })()`);
  await cdp.send("HeapProfiler.collectGarbage");
  await sleep(600);
  const after = JSON.parse(await cdp.evaluate(`JSON.stringify(window.__gl)`));
  const tooMany = cdp.consoleMsgs.filter((s) => /too many active webgl/i.test(s));
  // Tiêu chí cũ `after.lost === 0` SAI kể từ khi vá bằng forceContextLoss():
  // nhả context là hành vi ĐÚNG, nên nó làm `lost` tăng và kịch bản báo đỏ giả.
  // Phải tách như chính S2b đã tách: chỉ mất context NGOÀI Ý MUỐN mới là lỗi.
  const truoc = JSON.parse(before);
  const tuNguyen = after.lostTuNguyen - truoc.lostTuNguyen;
  // Probe đã tách sẵn hai bộ đếm: `lostTuNguyen` và `lost`. Đừng trừ thêm lần
  // nữa, nếu không số «bị thu hồi» ra âm — vô nghĩa và che mất rò rỉ thật.
  const biThuHoi = after.lost - truoc.lost;
  // Mỗi lượt phải dựng một mô hình 3D. src/do-khung-hinh.ts gỡ mô hình khi
  // máy đo ra dưới 45 khung hình mỗi giây; lúc đó «0 context bị thu hồi» là
  // kết quả của việc không dựng gì, không phải của việc dọn đúng.
  const soDung = after.created - truoc.created;
  const ok = biThuHoi === 0 && tooMany.length === 0 && soDung >= cycles;
  record(
    "S2",
    `Rò WebGL context sau ${cycles} lượt Hành trình↔Sa đồ`,
    ok,
    [
      `trước: ${before}`,
      `sau  : created=${after.created} lost=${after.lost} restored=${after.restored}`,
      `context TỰ NGUYỆN nhả: ${tuNguyen} (forceContextLoss — càng nhiều càng tốt)`,
      `context bị Chrome THU HỒI ngoài ý muốn: ${biThuHoi} (đây mới là rò)`,
      `cảnh báo "Too many active WebGL contexts": ${tooMany.length}`,
      `→ created tăng ${soDung} sau ${cycles} lượt${soDung < cycles ? " — THIẾU: có lượt không dựng mô hình 3D" : ""}`,
    ].join("\n"),
  );
  return after;
}

/**
 * S2b — thí nghiệm cơ chế: BỎ THAM CHIẾU một WebGL context có đủ để trình duyệt
 * thu hồi nó không? Trả lời câu hỏi «dispose-on-hide đã đủ chưa», tách khỏi mọi
 * chi tiết của three.js.
 *
 * @param tuNguyen true = gọi WEBGL_lose_context.loseContext() sau khi tạo
 *                 (đúng việc mà renderer.forceContextLoss() làm bên trong).
 */
async function s2b(cdp, tuNguyen) {
  const out = await cdp.evaluate(`(async () => {
    const truoc = { ...window.__gl };
    for (let i = 0; i < 24; i++) {
      const c = document.createElement("canvas");
      c.width = c.height = 32;
      const gl = c.getContext("webgl2") || c.getContext("webgl");
      if (${tuNguyen} && gl) { c.__tuNguyen = true; gl.getExtension("WEBGL_lose_context")?.loseContext(); }
      // không giữ tham chiếu nào tới c/gl — mô phỏng đúng renderer.dispose()
    }
    await new Promise(r => setTimeout(r, 1500));
    const sau = { ...window.__gl };
    const canvas = document.createElement("canvas");
    const probe = canvas.getContext("webgl2") || canvas.getContext("webgl");
    return { truoc, sau, contextMoiHopLe: !!probe && !probe.isContextLost() };
  })()`);
  await cdp.send("HeapProfiler.collectGarbage");
  const batBuoc = out.sau.lost - out.truoc.lost;
  // S2b-1 KHÔNG phải một cổng gác — nó là thí nghiệm đối chứng, và kết quả
  // "đúng" của nó chính là batBuoc > 0 (Chrome thu hồi context bị bỏ rơi).
  // Chấm nó bằng `batBuoc === 0` như mọi kịch bản khác thì nó đỏ vĩnh viễn và
  // kéo cả bộ smoke sang exit 1, che mất kịch bản nào hỏng thật. `ok = null`
  // in ra "⚠️ BỎ QUA": vẫn thấy con số, không cộng vào tổng hỏng.
  const ok = tuNguyen ? batBuoc === 0 : null;
  record(
    tuNguyen ? "S2b-2" : "S2b-1",
    tuNguyen
      ? "Cơ chế: tạo 24 context CÓ gọi loseContext()"
      : "Cơ chế: tạo 24 context rồi chỉ BỎ THAM CHIẾU",
    ok,
    [
      `context bị Chrome thu hồi ngoài ý muốn: ${batBuoc}`,
      `context tự nguyện nhả: ${out.sau.lostTuNguyen - out.truoc.lostTuNguyen}`,
      `xin context mới sau đó: ${out.contextMoiHopLe ? "hợp lệ" : "HỎNG"}`,
      tuNguyen
        ? "→ nhả tường minh thì không ai bị thu hồi oan"
        : "→ nếu số này > 0: bỏ tham chiếu KHÔNG đủ, phải nhả context tường minh",
    ].join("\n"),
  );
}

/** S3 — mở lần lượt mọi panel: luôn chỉ đúng 1 panel hiện. */
async function s3(cdp) {
  const out = await cdp.evaluate(`(async () => {
    const PANELS = ["province-panel","library-panel","game-panel","quiz-panel","story-panel",
      "namtien-panel","olympia-panel","battle-panel","journey-panel","quocgia-panel","timeline-panel"];
    const BTNS = ["library-btn","game-btn","quiz-btn","story-btn","olympia-btn","battle-btn",
      "journey-btn","quocgia-btn","period-label","namtien-btn"];
    const visible = () => PANELS.filter(id => { const e = document.getElementById(id); return e && !e.hidden; });
    const rows = [];
    for (const b of BTNS) {
      const el = document.getElementById(b);
      if (!el) { rows.push([b, "THIẾU NÚT", []]); continue; }
      el.click();
      await new Promise(r => setTimeout(r, 350));
      rows.push([b, visible().length, visible()]);
    }
    // dọn: đóng hết
    for (const id of PANELS) { const e = document.getElementById(id); if (e) e.hidden = true; }
    document.body.classList.remove("kid-mode");
    return rows;
  })()`);
  const bad = out.filter((r) => typeof r[1] === "number" && r[1] > 1);
  record(
    "S3a",
    "Mở panel tuần tự: luôn chỉ 1 panel hiện",
    bad.length === 0,
    out.map((r) => `${String(r[0]).padEnd(14)} → ${r[1]} panel hiện ${r[1] > 1 ? "❌ " + r[2].join(", ") : ""}`).join("\n"),
  );
}

/**
 * S3b — «panel mồ côi»: namtien-panel là panel KHÔNG module nào ẩn hộ. Mở nó
 * trước rồi bấm từng nút để xem nút nào thật sự dọn sạch màn hình. Kịch bản
 * tuần tự (S3a) không lộ được điều này vì nó chỉ kiểm cặp liền kề.
 */
async function s3b(cdp) {
  const out = await cdp.evaluate(`(async () => {
    const BTNS = ["library-btn","game-btn","quiz-btn","story-btn","olympia-btn","battle-btn",
      "journey-btn","quocgia-btn","period-label"];
    const nt = document.getElementById("namtien-btn");
    const rows = [];
    for (const b of BTNS) {
      const el = document.getElementById(b);
      const panel = document.getElementById("namtien-panel");
      if (!el || !nt || !panel) { rows.push([b, "THIẾU"]); continue; }
      if (panel.hidden) { nt.click(); await new Promise(r => setTimeout(r, 250)); }
      el.click();
      await new Promise(r => setTimeout(r, 320));
      rows.push([b, panel.hidden ? "ẩn ✔" : "CÒN HIỆN ✘"]);
    }
    for (const id of ["namtien-panel"]) { const e = document.getElementById(id); if (e) e.hidden = true; }
    return rows;
  })()`);
  const bad = out.filter((r) => r[1] !== "ẩn ✔");
  record(
    "S3b",
    "Nút nào ẩn được «panel mồ côi» namtien-panel",
    bad.length === 0,
    [
      ...out.map((r) => `${String(r[0]).padEnd(14)} → namtien-panel ${r[1]}`),
      `${bad.length} nút chưa dọn (nằm ngoài 5 file được sửa đợt này: library/story/olympia/battle do main + sec-audit giữ)`,
    ].join("\n"),
  );
}

/** S4 — lịch ôn (gieo bằng bản ghi SM-2 cũ): thẻ ĐẾN HẠN phải được ưu tiên vào phiên ôn, không bị trộn lẫn. */
async function s4(cdp) {
  const bank = quizBank();
  const due = bank.slice(0, 3);
  const dueIds = due.map((c) => c.id);
  const reviews = {};
  const far = "2099-01-01";
  const today = new Date().toISOString().slice(0, 10);
  for (const c of bank) reviews[c.id] = { ef: 2.5, reps: 1, interval: 1, due: far };
  for (const c of due) reviews[c.id].due = today;
  // để CÒN thẻ unseen thì phải bỏ review của một phần thẻ — nếu mọi thẻ đều có
  // review thì `unseen` rỗng và bài kiểm không phân biệt được trước/sau khi sửa.
  for (const c of bank.slice(3, 60)) delete reviews[c.id];

  const seen = await cdp.evaluate(`(async () => {
    localStorage.setItem("quiz_reviews", ${JSON.stringify(JSON.stringify(reviews))});
    localStorage.removeItem("quiz_metric");
    document.getElementById("quiz-btn").click();
    await new Promise(r => setTimeout(r, 900));
    const start = document.getElementById("quiz-start");
    if (!start) throw new Error("không thấy nút 'Bắt đầu phiên mới'");
    start.click();
    await new Promise(r => setTimeout(r, 250));
    const qs = [];
    for (let i = 0; i < 3; i++) {
      const q = document.querySelector(".quiz-question");
      if (!q) break;
      qs.push(q.textContent.trim());
      document.querySelector(".quiz-option")?.click();
      await new Promise(r => setTimeout(r, 120));
      document.getElementById("quiz-next")?.click();
      await new Promise(r => setTimeout(r, 150));
    }
    document.getElementById("quiz-panel").hidden = true;
    return qs;
  })()`);
  const expected = due.map((c) => c.q);
  const hit = seen.filter((q) => expected.includes(q)).length;
  record(
    "S4",
    "Thẻ đến hạn được ưu tiên (FSRS)",
    hit === 3,
    [
      `3 thẻ gieo sẵn ĐẾN HẠN hôm nay: ${dueIds.join(" · ")}`,
      `ngân hàng: ${bank.length} thẻ, trong đó ${Object.keys(reviews).length} đã có lịch ôn`,
      `3 câu đầu phiên trúng thẻ đến hạn: ${hit}/3`,
      ...seen.map((q, i) => `  ${i + 1}. ${expected.includes(q) ? "✔ due" : "✘ KHÔNG phải due"} — ${q.slice(0, 72)}`),
    ].join("\n"),
  );
}

/** S5 — hình bóng câu đố không bị quần đảo xa kéo giãn khung. */
async function s5(cdp, tinh, mongDoi) {
  const out = await cdp.evaluate(`(async () => {
    // Chờ theo điều kiện, không theo thời gian cố định: máy đang bận thì trang
    // dựng nút và hình bóng chậm hơn 1,5 giây (đo 2026-12-25, CPU 100%: S5 hỏng
    // với «không thấy .dtx-silhouette», chạy lại lúc máy rảnh thì đạt).
    const cho = async (lay) => {
      for (let i = 0; i < 150; i++) {
        const v = lay();
        if (v) return v;
        await new Promise(r => setTimeout(r, 200));
      }
      return null;
    };
    const nut = await cho(() => document.getElementById("game-btn"));
    if (!nut) throw new Error("không thấy #game-btn sau 30 giây");
    nut.click();
    const svg = await cho(() => document.querySelector(".dtx-silhouette"));
    if (!svg) throw new Error("không thấy .dtx-silhouette sau 30 giây");
    const vb = svg.getAttribute("viewBox").split(/\\s+/).map(Number);
    const h2 = document.querySelector("#game-content h2");
    return { viewBox: vb, tieu_de: h2 ? h2.textContent.trim() : "" };
  })()`);
  const [, , w, h] = out.viewBox;
  const huong = w > h ? "ngang" : "dọc";
  const ok = huong === mongDoi;
  record(
    "S5",
    `Hình bóng «${tinh}» không bị quần đảo kéo giãn`,
    ok,
    [
      `viewBox đo được: ${w}×${h} → khung ${huong} (mong đợi: ${mongDoi})`,
      `tỉ lệ w/h = ${(w / h).toFixed(2)}`,
      `${tinh}: đất liền 108,55–109,44° lon nhưng cả tỉnh tới 116,94° (Trường Sa)`,
      `khung "ngang" 220×155 = đang scale theo 8,39° → hình đất liền teo còn ~19% bề ngang`,
    ].join("\n"),
  );
}

/**
 * S7 — byte dữ liệu `/data/` tải ở lượt mở trang đầu, ĐO TRÊN LUỒNG CHÍNH.
 *
 * ⚠️ GIỚI HẠN PHẢI BIẾT: MapLibre nạp GeoJSON của `addSource` bên trong WEB
 * WORKER, mà miền `Network` của CDP gắn vào page target KHÔNG bắt request của
 * worker. Nên con số này KHÔNG bao gồm 3 file ranh giới tỉnh. Muốn đo cả worker
 * phải `Target.setAutoAttach({flatten:true})` rồi bật Network trên từng session
 * con — chưa làm.
 *
 * Vì vậy S7 chỉ chứng minh được ĐÚNG MỘT điều, và đó là điều nó được dựng ra để
 * chứng minh: `initNamTien()` trước đây gọi `fetch()` THẲNG trên luồng chính để
 * lấy bản sao thứ hai của `vn-34-tinh-2025.geojson` (1,16 MB) cho một tính năng
 * nằm sau nút bấm. Nếu file đó còn xuất hiện trong danh sách dưới đây thì việc
 * nạp lười đã hỏng.
 */
async function s7(cdp) {
  // Source GeoJSON của MapLibre về SAU sự kiện map "load" — chờ trang lắng,
  // nếu không sẽ đo hụt và báo xanh giả.
  await new Promise((r) => setTimeout(r, 3000));
  const geo = cdp.netBytes.filter((r) => /\/data\/.*\.(geojson|json)(\?|$)/.test(r.url));
  const tong = geo.reduce((s, r) => s + r.bytes, 0);
  const NGUONG = 1_400_000;
  record(
    "S7",
    "Nam tiến KHÔNG fetch lại 1,16 MB ranh giới lúc khởi động",
    tong > 0 && tong < NGUONG && !geo.some((r) => /vn-34-tinh-2025\.geojson/.test(r.url)),
    [
      `luồng chính tải ${(tong / 1e6).toFixed(2)} MB qua ${geo.length} request · ngưỡng ${(NGUONG / 1e6).toFixed(2)} MB`,
      `KHÔNG đo được 3 file ranh giới (MapLibre nạp trong web worker, CDP page target không thấy)`,
      ...geo.map((r) => `  ${(r.bytes / 1024).toFixed(0)} KB  ${r.url.replace(/^https?:\/\/[^/]+/, "")}`),
      tong === 0
        ? `  ⚠️ không thấy .geojson — tổng bắt được ${cdp.netBytes.length} request; 5 URL đầu: ${cdp.netBytes.slice(0, 5).map((r) => r.url.slice(-60)).join(" | ")}`
        : "",
    ]
      .filter(Boolean)
      .join("\n"),
  );
}

/** S6 — hook window.__map (main.ts thêm, chỉ bật ở DEV). Thiếu thì BÁO ĐỎ. */
async function s6(cdp) {
  const has = await cdp.evaluate(`typeof window.__map === "object" && window.__map !== null`);
  if (!has) {
    record(
      "S6",
      "Hook window.__map + lớp bản đồ render thật",
      false,
      [
        "window.__map KHÔNG TỒN TẠI → không thể kiểm lớp bản đồ có vẽ ra thật hay không.",
        "Cần main.ts thêm đúng 1 dòng sau khi khởi tạo map:",
        '  if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__map = map;',
        "KHÔNG coi đây là ĐẠT — S6 tính là HỎNG cho tới khi có hook.",
      ].join("\n"),
    );
    return;
  }
  const out = await cdp.evaluate(`(async () => {
    const m = window.__map;
    if (!m.loaded()) await new Promise(r => m.once("idle", r));
    const ids = ["song-lines","song-labels","nui-markers","nui-labels","chu-quyen-labels"];
    return ids.map(i => {
      const l = m.getLayer(i);
      return { id: i, ton_tai: !!l, rendered: l ? m.queryRenderedFeatures({ layers: [i] }).length : 0 };
    });
  })()`);
  const missing = out.filter((l) => !l.ton_tai);
  record(
    "S6",
    "Hook window.__map + lớp bản đồ render thật",
    missing.length === 0,
    out.map((l) => `${l.id.padEnd(18)} tồn tại=${l.ton_tai} rendered=${l.rendered}`).join("\n"),
  );
}

// Giả lập trình duyệt không có WebGL: getContext trả null cho mọi kiểu webgl,
// đúng đường mà Chrome đi khi tăng tốc đồ hoạ bị tắt (GL_VENDOR = Disabled).
const KHONG_WEBGL = `(() => {
  const goc = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kieu, ...con) {
    if (/webgl/i.test(String(kieu))) return null;
    return goc.call(this, kieu, ...con);
  };
})();`;

const CHO_TRONG_TRANG = `const cho = (dk, ms) => new Promise((xong) => {
  const t0 = Date.now();
  const lap = () => (dk() ? xong(true) : Date.now() - t0 > ms ? xong(false) : setTimeout(lap, 200));
  lap();
});
const nhan = () => document.getElementById("period-label")?.textContent ?? "";`;

/** S8 — không có WebGL: trang vẫn khởi động, bản đồ thay thế vẫn giữ hai quần đảo. */
async function s8(cdp) {
  const r = await cdp.evaluate(`(async () => {
    ${CHO_TRONG_TRANG}
    const coNhan = await cho(() => nhan() !== "" && !/Đang tải/.test(nhan()), 20000);
    const coTinh = await cho(() => document.querySelectorAll("#map svg [data-tinh]").length >= 34, 20000);
    const chu = [...document.querySelectorAll("#map svg text")].map((t) => t.textContent).join("|");
    const trangDau = !!document.getElementById("td-lop");
    document.querySelector("#td-lop [data-lam=dong]")?.click();
    document.querySelector("#map svg [data-tinh]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    const moHoSo = await cho(() => document.getElementById("province-panel")?.hidden === false, 5000);
    document.getElementById("library-btn")?.click();
    const moThuVien = await cho(() => document.getElementById("library-panel")?.hidden === false, 5000);
    return {
      nhan: nhan(), coNhan, coTinh, trangDau, moHoSo, moThuVien,
      soTinh: document.querySelectorAll("#map svg [data-tinh]").length,
      hoangSa: /Quần đảo Hoàng Sa/.test(chu), truongSa: /Quần đảo Trường Sa/.test(chu),
      thanhTruot: document.getElementById("timeline")?.disabled === false,
      thongBao: !!document.querySelector("#map .bdtt-bao"),
    };
  })()`);
  const loi = cdp.consoleMsgs.filter((s) => /\[uncaught\]/.test(s));
  const dat = r.coNhan && r.coTinh && r.trangDau && r.moHoSo && r.moThuVien && r.hoangSa && r.truongSa &&
    r.thanhTruot && r.thongBao && loi.length === 0;
  record("S8", "Không có WebGL: trang khởi động, bản đồ thay thế có Hoàng Sa và Trường Sa", dat, [
    `nhãn thời kỳ = «${r.nhan}» · thanh trượt bật=${r.thanhTruot} · trang mở đầu=${r.trangDau}`,
    `bản đồ thay thế: ${r.soTinh} đơn vị · nhãn Hoàng Sa=${r.hoangSa} · nhãn Trường Sa=${r.truongSa} · thông báo=${r.thongBao}`,
    `bấm một tỉnh mở hồ sơ=${r.moHoSo} · nút Thư viện mở panel=${r.moThuVien}`,
    `lỗi không bắt: ${loi.length}${loi.length ? "\n  " + loi.slice(0, 3).join("\n  ").slice(0, 600) : ""}`,
  ].join("\n"));
}

/**
 * S11 — ba màn lớn mở bằng ray điều hướng: danh bạ mở được hồ sơ, một bài học
 * làm hết được (câu đầu cố ý sai: phải trừ một tim, quay lại cuối hàng, bài vẫn
 * lưu với 2 sao), truyện lật được trang.
 */
async function s11(cdp) {
  const r = await cdp.evaluate(`(async () => {
    ${CHO_TRONG_TRANG}
    const w = (ms) => new Promise((x) => setTimeout(x, ms));
    const q = (s) => document.querySelector(s);
    const loi = [];
    const can = async (dieu, chu) => { if (!(await cho(dieu, 15000))) loi.push(chu); };
    localStorage.removeItem("hoc_su");
    if (!(await cho(() => q('[data-ray="nhan-vat"]'), 60000))) return { loi: ["không có ray điều hướng"], luot: 0 };
    q('[data-ray="nhan-vat"]').click();
    await can(() => document.querySelectorAll(".nv-the").length === 60, "danh bạ không hiện 60 thẻ");
    const o = q("#nv-o"); o.value = "trieu da"; o.dispatchEvent(new Event("input", { bubbles: true }));
    await can(() => /Triệu Đà/.test(q(".nv-the b")?.textContent ?? ""), "tìm không dấu «trieu da» không ra Triệu Đà");
    q(".nv-the")?.click();
    await can(() => q(".nv-hs h2") && document.querySelectorAll(".nv-nguon li").length > 0, "hồ sơ không có nguồn");
    if (!location.hash.startsWith("#nhan-vat/")) loi.push("địa chỉ không theo hồ sơ");

    location.hash = "#nhan-vat/nghe-an-ho-chi-minh";
    await can(() => /Hồ Chí Minh/.test(q(".nv-hs h2")?.textContent ?? "") && document.querySelectorAll(".nv-nguon li").length > 0, "hồ sơ rút từ hồ sơ tỉnh không hiện nguồn");
    if (/Anh hùng, liệt sĩ/.test(q(".nv-hs")?.textContent ?? "")) loi.push("sai vai trò của Chủ tịch Hồ Chí Minh");

    q('[data-ray="hoc"]').click();
    await can(() => q(".hs-nut"), "lộ trình không hiện");
    const kho = (await (await fetch("data/games/bai-hoc.json")).json()).chuong[0].bai[0];
    q(".hs-nut").click();
    q("[data-lam=vao-the]").click();
    let sai = false, luot = 0, tim = "";
    while (!q(".hs-ket") && luot++ < kho.the.length + 4) {
      const chu = q(".hs-cau").textContent;
      const t = kho.the.find((x) => x.cau.replace("___", "") === chu);
      if (!t) { loi.push("không nhận ra câu: " + chu); break; }
      const nut = (v) => [...document.querySelectorAll(".hs-than [data-v]")].find((b) => b.dataset.v === v);
      if (t.kieu === "ghep") for (const [a, b] of t.cap) { nut(a).click(); nut(b).click(); }
      else if (t.kieu === "sap-xep") for (const x of t.thu_tu) nut(x.ten).click();
      else if (t.kieu === "ban-do") {
        await can(() => q(".hs-ghim"), "bản đồ của bài học không hiện");
        const nhan = [...document.querySelectorAll(".hs-ban-do text")].map((n) => n.textContent).join("|");
        if (!/Quần đảo Hoàng Sa/.test(nhan) || !/Quần đảo Trường Sa/.test(nhan)) loi.push("bản đồ bài học thiếu nhãn quần đảo");
        const khung = q(".hs-ban-do svg, svg.hs-ban-do").getBoundingClientRect();
        for (const n of document.querySelectorAll(".hs-ban-do .sd-mm-nhan-dao")) {
          const b = n.getBoundingClientRect();
          if (b.right > khung.right + 0.5 || b.left < khung.left - 0.5) loi.push("nhãn bị cắt ở mép bản đồ: " + n.textContent);
        }
        nut(kho.id + ":" + kho.the.indexOf(t)).dispatchEvent(new MouseEvent("click", { bubbles: true }));
      } else if (!sai && t.kieu === "chon") { nut(t.nhieu[0]).click(); sai = true; }
      else nut(t.kieu === "dung-sai" ? String(t.dung) : t.dap_an).click();
      if (t.kieu !== "ghep") q("[data-lam=cham]").click();
      await w(30);
      tim = q(".hs-tim").textContent;
      q("[data-lam=tiep]").click();
      await w(30);
    }
    const tt = JSON.parse(localStorage.getItem("hoc_su") ?? "{}");
    if (tim !== "4") loi.push("số tim cuối bài là " + tim + ", mong 4");
    if (tt.xong?.[kho.id] !== 2) loi.push("bài không được lưu với 2 sao: " + JSON.stringify(tt.xong));
    if (!(tt.xp > 0) || tt.chuoi !== 1) loi.push("điểm hoặc chuỗi ngày không được lưu");
    if (Object.keys(tt.on ?? {}).length !== kho.the.length) loi.push("lịch ôn thiếu câu");

    q('[data-ray="truyen"]').click();
    await can(() => document.querySelectorAll(".tr-the").length > 40, "kho truyện không hiện");
    q('[data-truyen="su-tich-dua-hau"]')?.click();
    const doan1 = q(".tr-loi")?.textContent;
    q(".tr-mui.sau")?.click();
    if (!doan1 || q(".tr-loi").textContent === doan1) loi.push("truyện không lật trang");
    q('[data-toi="0"]')?.click();
    (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    if (q(".tr-loi").textContent === doan1) loi.push("phím mũi tên không lật trang sau khi bấm chấm trang");
    for (let i = 0; i < 2; i++) document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    if (q("#mh-lop")) loi.push("Escape không đóng màn");
    localStorage.removeItem("hoc_su");
    return { loi, luot };
  })()`);
  const nem = cdp.consoleMsgs.filter((s) => /\[uncaught\]/.test(s));
  record("S11", "Nhân vật, Học sử, Truyện tranh: mở, dùng hết một lượt, lưu tiến trình", r.loi.length === 0 && nem.length === 0,
    [...r.loi, `số lượt trả lời: ${r.luot}`, `lỗi không bắt: ${nem.length} ${nem.slice(0, 2).join(" ").slice(0, 400)}`].join("\n"));
}

/**
 * S12 — màn «Mô hình 3D» khi không có WebGL: thẻ có hình, mọi mô hình trong danh
 * mục dựng và vẽ được, khung xoay theo thời gian và theo phím, có nguồn, có lối đi
 * từ truyện và từ hồ sơ nhân vật.
 */
async function s12(cdp) {
  cdp.reset();
  const r = await cdp.evaluate(`(async () => {
    ${CHO_TRONG_TRANG}
    const w = (ms) => new Promise((x) => setTimeout(x, ms));
    const q = (s) => document.querySelector(s);
    const loi = [];
    const can = async (dieu, chu) => { if (!(await cho(dieu, 15000))) loi.push(chu); };
    const mau = document.createElement("canvas");
    mau.width = 96; mau.height = 72;
    const x = mau.getContext("2d", { willReadFrequently: true });
    const diem = (c) => { x.clearRect(0, 0, 96, 72); x.drawImage(c, 0, 0, 96, 72); return x.getImageData(0, 0, 96, 72).data; };
    // Ảnh trống hoặc một màu (canvas bị thu về 1 px) cho dưới 12 màu.
    const soMau = (c) => { const d = diem(c), t = new Set(); for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) t.add((d[i] >> 3) * 1024 + (d[i + 1] >> 3) * 32 + (d[i + 2] >> 3)); return t.size; };
    const khac = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 3] - b[i + 3]) > 24) n++; return n; };
    const kho = (await (await fetch("data/_index/mo-hinh.json")).json()).items;

    q('[data-ray="mo-hinh"]').click();
    await can(() => document.querySelectorAll(".m3-the").length === kho.length, "kho không hiện đủ " + kho.length + " thẻ");
    await can(() => { const c = q(".m3-hinh canvas"); return c && soMau(c) >= 12; }, "thẻ đầu không có hình");
    const o = q("#m3-o"); o.value = "trong dong"; o.dispatchEvent(new Event("input", { bubbles: true }));
    await can(() => q('[data-mo="trong-dong"]') && document.querySelectorAll(".m3-the").length < 8, "tìm không dấu «trong dong» sai");
    o.value = ""; o.dispatchEvent(new Event("input", { bubbles: true }));

    let ve = 0, lau = 0, lauNhat = "";
    for (const m of kho) {
      const t0 = performance.now();
      // Đo: SwiftShader của lượt chạy này giữ khung hình đầu tiên 6 đến 8 giây trong
      // tiến trình GPU, luồng chính rảnh; Chrome tắt GPU vẽ khung đầu sau 1 đến 2 giây.
      location.hash = "#mo-hinh/" + m.id;
      const dat = await cho(() => q(".m3-loi h2")?.textContent === m.ten && q(".m3-khung canvas") && soMau(q(".m3-khung canvas")) >= 12, 15000);
      const ms = Math.round(performance.now() - t0);
      if (ms > lau) { lau = ms; lauNhat = m.id; }
      if (!dat) loi.push("mô hình không vẽ được: " + m.id + " · tiêu đề «" + q(".m3-loi h2")?.textContent + "» · số màu " + (q(".m3-khung canvas") ? soMau(q(".m3-khung canvas")) : "không có canvas") + " · địa chỉ " + location.hash);
      else if (!document.querySelectorAll(".m3-loi .nv-nguon li").length) loi.push("không hiện nguồn: " + m.id);
      else ve++;
    }
    location.hash = "#mo-hinh/khue-van-cac";
    await can(() => q(".m3-loi h2")?.textContent === "Khuê Văn Các" && q(".m3-khung canvas") && soMau(q(".m3-khung canvas")) >= 12, "Khuê Văn Các không mở lại được");
    let c = q(".m3-khung canvas"), truoc = diem(c);
    await w(1500);
    const tuXoay = khac(truoc, diem(c));
    if (tuXoay < 60) loi.push("mô hình không tự xoay: " + tuXoay);
    q("[data-lam=xoay]").click();
    await w(400);
    truoc = diem(c); await w(700);
    const dung = khac(truoc, diem(c));
    if (dung > 0) loi.push("nút «Dừng xoay» không dừng: " + dung);
    for (let i = 0; i < 4; i++) c.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    await w(400);
    const phim = khac(truoc, diem(c));
    if (phim < 60) loi.push("phím mũi tên không xoay mô hình: " + phim);

    location.hash = "#truyen/su-tich-dua-hau";
    await can(() => q(".tr-cham button"), "truyện không mở");
    [...document.querySelectorAll(".tr-cham button")].pop()?.click();
    q(".tr-loi [data-khoi]")?.click();
    await can(() => /Mai An Tiêm/.test(q(".m3-loi h2")?.textContent ?? ""), "từ truyện không sang được mô hình");
    location.hash = "#nhan-vat/ngo-quyen";
    await can(() => q(".nv-hs [data-khoi]"), "hồ sơ Ngô Quyền không có lối sang mô hình");
    q(".nv-hs [data-khoi]")?.click();
    await can(() => /Ngô Quyền/.test(q(".m3-loi h2")?.textContent ?? ""), "từ hồ sơ không sang được mô hình");
    for (let i = 0; i < 2; i++) document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    if (q("#mh-lop")) loi.push("Escape không đóng màn");
    return { loi, ve, lau, lauNhat, tong: kho.length, tuXoay, phim };
  })()`);
  const nem = cdp.consoleMsgs.filter((s) => /\[uncaught\]/.test(s));
  record("S12", "Mô hình 3D không cần WebGL: mọi mô hình vẽ được, xoay được, có nguồn và lối vào", r.loi.length === 0 && nem.length === 0,
    [...r.loi, `vẽ được ${r.ve}/${r.tong} mô hình, lâu nhất ${r.lau} ms (${r.lauNhat}) · điểm ảnh đổi khi tự xoay ${r.tuXoay}, khi bấm phím ${r.phim}`, `lỗi không bắt: ${nem.length} ${nem.slice(0, 2).join(" ").slice(0, 400)}`].join("\n"));
}

/**
 * S13 — phim sa bàn, hỏi sử liệu, thi thử, bảo tàng, tiểu sử, thanh trượt xưa và
 * nay: mỗi màn làm đúng thao tác chính và bản đồ Việt Nam có đủ hai quần đảo.
 */
async function s13(cdp) {
  cdp.reset();
  const r = await cdp.evaluate(`(async () => {
    ${CHO_TRONG_TRANG}
    const w = (ms) => new Promise((x) => setTimeout(x, ms));
    const q = (s) => document.querySelector(s);
    const loi = [];
    const can = async (dieu, chu) => { if (!(await cho(dieu, 20000))) loi.push(chu); };
    const mau = document.createElement("canvas");
    mau.width = 96; mau.height = 54;
    const x = mau.getContext("2d", { willReadFrequently: true });
    const diem = (c) => { x.clearRect(0, 0, 96, 54); x.drawImage(c, 0, 0, 96, 54); return x.getImageData(0, 0, 96, 54).data; };
    const soMau = (c) => { const d = diem(c), t = new Set(); for (let i = 0; i < d.length; i += 4) t.add((d[i] >> 3) * 1024 + (d[i + 1] >> 3) * 32 + (d[i + 2] >> 3)); return t.size; };
    const khac = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) > 16) n++; return n; };

    location.hash = "#phim/bach-dang-938";
    await can(() => q(".ph-c") && soMau(q(".ph-c")) >= 20, "phim Bạch Đằng 938 không vẽ");
    if (q(".ph-c")) {
      const gio = q(".ph-gio").textContent, truoc = diem(q(".ph-c"));
      await can(() => q(".ph-gio").textContent !== gio && khac(truoc, diem(q(".ph-c"))) > 60, "phim không chạy");
      if (document.querySelectorAll(".ph-canh > li").length < 3) loi.push("phim thiếu danh sách cảnh");
    }

    location.hash = "#hoi/" + encodeURIComponent("Bạch Đằng");
    await can(() => document.querySelectorAll("#hsl-kq .oui-the").length >= 4, "hỏi «Bạch Đằng» không ra mục nào");
    const the = [...document.querySelectorAll("#hsl-kq .oui-the b")].map((b) => b.textContent);
    if (!/Bạch Đằng/.test(the[0] ?? "") || the.filter((t) => /Bạch Đằng/.test(t)).length < 4) loi.push("mục mang tên «Bạch Đằng» không đứng đầu: " + the.join(" | "));

    location.hash = "#thi";
    await can(() => q("[data-tt=vao]"), "màn thi không hiện");
    q("[data-tt=vao]")?.click();
    await can(() => q("[data-pa]"), "đề thi không hiện");
    const soCau = document.querySelectorAll(".tt-luoi [data-cau]").length;
    const khoThi = (await (await fetch("data/games/bai-hoc.json")).json()).chuong.flatMap((c) => c.bai).flatMap((b) => b.the);
    let mong = 0;
    for (let i = 0; i < soCau; i++) {
      q(".tt-luoi [data-cau='" + i + "']").click();
      const cau = q(".tt-lam main h2").textContent, pa = q("[data-pa='0'] span").textContent;
      if (khoThi.some((t) => t.cau.replace("___", "……") === cau && (t.kieu === "dung-sai" ? (t.dung ? "Đúng" : "Sai") : t.dap_an) === pa)) mong++;
      q("[data-pa='0']").click();
    }
    q("[data-tt=nop]")?.click();
    await can(() => q(".tt-kq b"), "nộp bài không ra kết quả");
    const lai = [...document.querySelectorAll(".tt-lai > li")];
    const dung = lai.filter((l) => /\\(đúng\\)/.test(l.textContent)).length;
    if (lai.length !== soCau || dung !== mong || !(q(".tt-kq")?.textContent ?? "").includes("Đúng " + mong + " trên " + soCau)) loi.push("điểm không khớp đáp án của kho: chấm " + dung + ", kho " + mong + "/" + soCau + " · " + q(".tt-kq")?.textContent);

    location.hash = "#bao-tang";
    await can(() => q(".bt-c") && soMau(q(".bt-c")) >= 20, "bảo tàng không vẽ");
    if (q(".bt-c")) {
      await w(1500);
      const truoc = diem(q(".bt-c"));
      document.querySelectorAll(".bt-phong [data-phong]")[2]?.click();
      await can(() => khac(truoc, diem(q(".bt-c"))) > 200, "nút phòng của bảo tàng không đưa đi đâu");
    }

    location.hash = "#bac-ho";
    await can(() => /Cuộc đời Chủ tịch Hồ Chí Minh/.test(q("#mh-lop h2, #mh-lop h1")?.textContent ?? ""), "màn tiểu sử không hiện");
    if (!document.querySelector("#mh-lop .nv-nguon a")) loi.push("tiểu sử không có nguồn");

    q('[data-ray="trang-dau"]').click();
    await can(() => q(".xn svg, .xn img"), "thanh trượt xưa và nay không hiện");
    const chu = q(".xn")?.textContent ?? "";
    if (!/Hoàng Sa/.test(chu) || !/Trường Sa/.test(chu)) loi.push("thanh trượt xưa và nay thiếu nhãn quần đảo");
    return { loi, soCau, dung, the: the.length };
  })()`);
  const nem = cdp.consoleMsgs.filter((s) => /\[uncaught\]/.test(s));
  record("S13", "Phim, hỏi sử liệu, thi thử, bảo tàng, tiểu sử, xưa và nay: làm được thao tác chính", r.loi.length === 0 && nem.length === 0,
    [...r.loi, `đề ${r.soCau} câu, đúng ${r.dung} · hỏi ra ${r.the} mục`, `lỗi không bắt: ${nem.length} ${nem.slice(0, 2).join(" ").slice(0, 400)}`].join("\n"));
}

/**
 * S14 — phố xưa: tờ cũ vẽ được lên đường phố ngày nay, đổi năm và kéo màn đổi hình,
 * địa điểm có tiểu sử kèm nguồn, tên trên bản đồ không đè nhau, đủ hai quần đảo.
 */
async function s14(cdp) {
  cdp.reset();
  const r = await cdp.evaluate(`(async () => {
    ${CHO_TRONG_TRANG}
    const w = (ms) => new Promise((x) => setTimeout(x, ms));
    const q = (s) => document.querySelector(s);
    const loi = [];
    const can = async (dieu, chu) => { if (!(await cho(dieu, 30000))) loi.push(chu); };
    // Ảnh tờ bản đồ ở máy chủ khác nên canvas không đọc lại được điểm ảnh; đếm lệnh vẽ ảnh thay cho màu.
    const goc = CanvasRenderingContext2D.prototype.drawImage;
    let veTo = "";
    CanvasRenderingContext2D.prototype.drawImage = function (a, ...x) { if (a instanceof HTMLImageElement) veTo = a.src; return goc.call(this, a, ...x); };
    const deNhau = () => {
      const h = [...document.querySelectorAll(".px-nhan")].filter((n) => n.style.visibility !== "hidden").map((n) => [n.textContent, n.getBoundingClientRect()]);
      const ra = [];
      h.forEach(([a, p], i) => h.slice(i + 1).forEach(([b, z]) => { if (Math.min(p.right, z.right) - Math.max(p.left, z.left) > 1 && Math.min(p.bottom, z.bottom) - Math.max(p.top, z.top) > 1) ra.push(a + " × " + b); }));
      return { so: h.length, ra };
    };
    let soTen = 0;
    for (const [tp, nam] of [["sai-gon", "1923"], ["ha-noi", "1936"]]) {
      veTo = "";
      location.hash = "#pho-xua/" + tp + "/" + nam;
      await can(() => q("[data-nam='" + nam + "'][aria-pressed=true]") && q(".px-dinh-vi svg"), tp + ": màn không hiện");
      await can(() => veTo !== "", tp + ": tờ năm " + nam + " không được vẽ");
      await w(600);
      const d = deNhau();
      soTen += d.so;
      if (d.so < 3) loi.push(tp + ": chỉ " + d.so + " tên địa điểm hiện");
      if (d.ra.length) loi.push(tp + ": tên đè nhau: " + d.ra.join("; "));
      const mm = q(".px-dinh-vi")?.textContent ?? "";
      if (!/Hoàng Sa/.test(mm) || !/Trường Sa/.test(mm)) loi.push(tp + ": bản đồ định vị thiếu quần đảo");
    }
    const truoc = veTo;
    q("[data-nam='1891']").click();
    await can(() => veTo && veTo !== truoc, "đổi năm mà tờ bản đồ không đổi");
    q("[data-kieu=man]").click();
    await can(() => !q(".px-man").hidden, "màn kéo không hiện");
    q(".px-ds [data-dd=ga-ha-noi]").click();
    await can(() => document.querySelectorAll(".px-ts ol > li").length >= 3, "tiểu sử Ga Hà Nội không hiện");
    if ([...document.querySelectorAll(".px-ts ol > li")].some((l) => !l.querySelector(".nv-nguon a"))) loi.push("có mốc tiểu sử thiếu nguồn");
    if (location.hash !== "#pho-xua/" + encodeURIComponent("ha-noi/1891/ga-ha-noi")) loi.push("địa chỉ không theo màn: " + location.hash);
    CanvasRenderingContext2D.prototype.drawImage = goc;
    return { loi, soTen };
  })()`);
  const nem = cdp.consoleMsgs.filter((s) => /\[uncaught\]/.test(s));
  record("S14", "Phố xưa: tờ cũ, đổi năm, kéo màn, tiểu sử địa điểm", r.loi.length === 0 && nem.length === 0,
    [...r.loi, `${r.soTen} tên địa điểm hiện ở hai thành phố`, `lỗi không bắt: ${nem.length} ${nem.slice(0, 2).join(" ").slice(0, 400)}`].join("\n"));
}

/** S15 — «Vì sao?»: hình của bước, câu trả lời, câu hỏi kiểm tra; danh sách nguồn ghi khác nhau; khối theo ngày ở trang đầu. */
async function s15(cdp) {
  cdp.reset();
  const r = await cdp.evaluate(`(async () => {
    ${CHO_TRONG_TRANG}
    const q = (s) => document.querySelector(s);
    const loi = [];
    const can = async (dieu, chu) => { if (!(await cho(dieu, 30000))) loi.push(chu); };
    location.hash = "#vi-sao";
    await can(() => document.querySelectorAll(".vs-the").length >= 12, "danh sách câu hỏi thiếu");
    location.hash = "#vi-sao/bang-chung-chu-quyen-hoang-sa-truong-sa/2";
    await can(() => q(".vs-khung svg image") && q(".vs-dinh-vi svg"), "bước không có hình bản đồ");
    for (const o of [".vs-khung", ".vs-dinh-vi"]) if (!/Hoàng Sa/.test(q(o)?.textContent ?? "") || !/Trường Sa/.test(q(o)?.textContent ?? "")) loi.push(o + " thiếu tên quần đảo");
    if (!q(".vs-chu .nv-nguon a")) loi.push("bước không dẫn nguồn");
    q(".vs-buoc li:last-child button").click();
    await can(() => q(".vs-ket [data-pa]"), "không có câu trả lời");
    q(".vs-ket [data-pa]").click();
    if (!q(".vs-do .vs-dung") || !/^(Đúng|Chưa đúng)/.test(q(".vs-do p").textContent)) loi.push("câu kiểm tra không chấm");
    location.hash = "#vi-sao/nguon-khac";
    await can(() => document.querySelectorAll(".vs-khac li").length >= 20, "danh sách nguồn ghi khác nhau thiếu");
    q("[data-ray=trang-dau]").click();
    await can(() => document.querySelectorAll(".td-ngay li").length === 5 && q(".td-hien-vat img"), "trang đầu thiếu khối theo ngày");
    q(".td-dong")?.click();
    return { loi };
  })()`);
  const nem = cdp.consoleMsgs.filter((s) => /\[uncaught\]/.test(s));
  record("S15", "Vì sao?: từng bước có hình và nguồn, câu trả lời, nguồn ghi khác nhau, khối theo ngày", r.loi.length === 0 && nem.length === 0,
    [...r.loi, `lỗi không bắt: ${nem.length} ${nem.slice(0, 2).join(" ").slice(0, 400)}`].join("\n"));
}

/** S9 — nền bản đồ không tải được: giao diện vẫn dựng xong, nhãn chủ quyền vẫn có. */
async function s9(cdp) {
  const r = await cdp.evaluate(`(async () => {
    ${CHO_TRONG_TRANG}
    const coNhan = await cho(() => nhan() !== "" && !/Đang tải/.test(nhan()), 30000);
    const coBang = await cho(() => !!document.getElementById("layer-control"), 5000);
    const m = window.__map;
    return {
      nhan: nhan(), coNhan, coBang,
      chuQuyen: !!(m && m.getLayer("chu-quyen-labels")),
      thanhTruot: document.getElementById("timeline")?.disabled === false,
      thongBao: !!document.querySelector(".bd-mat-nen"),
    };
  })()`);
  const dat = r.coNhan && r.coBang && r.chuQuyen && r.thanhTruot && r.thongBao;
  record("S9", "Nền bản đồ bị chặn: giao diện vẫn dựng xong, nhãn chủ quyền vẫn có", dat,
    `nhãn thời kỳ = «${r.nhan}» · bảng lớp=${r.coBang} · lớp chu-quyen-labels=${r.chuQuyen} · thanh trượt bật=${r.thanhTruot} · thông báo=${r.thongBao}`);
}

// Danh sách panel đọc thẳng từ src/panels.ts: panel mới đăng ký mà chưa có lối mở
// trong LOI_MO_PANEL thì S10 đỏ, không lặng lẽ bỏ qua.
const PANEL_IDS = [
  ...readFileSync(path.join(ROOT, "src/panels.ts"), "utf8")
    .match(/export const PANEL_IDS = \[([\s\S]*?)\]/)[1]
    .matchAll(/"([a-z0-9-]+)"/g),
].map((m) => m[1]);

const bamNut = (id) => `(() => { const n = document.getElementById("${id}"); n?.click(); return !!n; })()`;
// Mỗi panel mở bằng đúng nút mà người xem bấm. Hồ sơ tỉnh chỉ mở được từ bản đồ
// SVG (lượt không WebGL); Nam tiến chỉ có nút khi có WebGL: hai lượt bù cho nhau.
const LOI_MO_PANEL = {
  "province-panel": `(() => {
    const t = document.querySelector("#map svg [data-tinh]");
    t?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    return !!t;
  })()`,
  "library-panel": bamNut("library-btn"),
  "game-panel": bamNut("game-btn"),
  "quiz-panel": bamNut("quiz-btn"),
  "story-panel": bamNut("story-btn"),
  "namtien-panel": bamNut("namtien-btn"),
  "olympia-panel": bamNut("olympia-btn"),
  "battle-panel": bamNut("battle-btn"),
  "journey-panel": bamNut("journey-btn"),
  "quocgia-panel": bamNut("quocgia-btn"),
  "timeline-panel": bamNut("period-label"),
  "huongdan-panel": bamNut("huongdan-btn"),
};

// Màn hình của chủ dự án đo 2026-12-25: 1536×730 px CSS. Ở cỡ này topbar cao
// 124px (hai hàng) nên một biến chiều cao lệch là panel chui dưới topbar.
const MAN_HINH_S10 = { width: 1536, height: 730, deviceScaleFactor: 1, mobile: false };

async function doPanelMotLuot(cdp) {
  await cdp.evaluate(`(async () => {
    ${CHO_TRONG_TRANG}
    await cho(() => nhan() !== "" && !/Đang tải/.test(nhan()), 30000);
    await cho(() => (document.getElementById("chip-bar")?.offsetHeight ?? 0) > 0, 20000);
    // Nút của nhiều panel được gắn vào topbar sau một lượt fetch: chờ tới khi số
    // nút đứng yên 2 giây, nếu không lượt đo bỏ sót panel vì «chưa có lối mở».
    let soNut = -1, tu = Date.now();
    await cho(() => {
      const n = document.querySelectorAll("#topbar-nav button").length;
      if (n !== soNut) { soNut = n; tu = Date.now(); }
      return Date.now() - tu > 2000;
    }, 25000);
  })()`);
  const ra = {};
  for (const id of PANEL_IDS) {
    if (!LOI_MO_PANEL[id]) continue;
    ra[id] = await cdp.evaluate(`(async () => {
      ${CHO_TRONG_TRANG}
      const lay = () => document.getElementById("${id}");
      if (!(${LOI_MO_PANEL[id]})) return { khongCoLoiMo: true };
      if (!(await cho(() => lay() && !lay().hidden, 6000))) return { loi: ["bấm lối mở mà panel không hiện"] };
      const p = lay();
      // Đo trạng thái cuối: hiệu ứng mở (scale 0,985) làm nút đóng 44px đo ra 43px,
      // và nội dung tải sau làm panel cao dần. Kết thúc hiệu ứng, chờ khung đứng yên.
      const ketThucHieuUng = () => p.getAnimations().forEach((a) => a.finish());
      let khungCu = "", tuLuc = Date.now();
      await cho(() => {
        ketThucHieuUng();
        const k = JSON.stringify(p.getBoundingClientRect());
        if (k !== khungCu) { khungCu = k; tuLuc = Date.now(); }
        return Date.now() - tuLuc > 800;
      }, 8000);
      const r = p.getBoundingClientRect();
      const tb = document.getElementById("topbar").getBoundingClientRect();
      const bar = document.getElementById("timeline-bar").getBoundingClientRect();
      const loi = [];
      if (r.top < tb.bottom - 0.5) loi.push("đỉnh " + Math.round(r.top) + " < đáy topbar " + Math.round(tb.bottom));
      if (r.bottom > bar.top + 0.5) loi.push("đáy " + Math.round(r.bottom) + " > đỉnh thanh dưới " + Math.round(bar.top));
      if (r.left < -0.5 || r.right > innerWidth + 0.5) loi.push("tràn ngang " + Math.round(r.left) + ".." + Math.round(r.right));
      const dong = p.querySelector('[id$="-close"], [aria-label^="Đóng"]');
      if (!dong) loi.push("không có nút đóng");
      else {
        const d = dong.getBoundingClientRect();
        const tren = document.elementFromPoint(d.left + d.width / 2, d.top + d.height / 2);
        if (d.width < 43.5 || d.height < 43.5) loi.push("nút đóng " + Math.round(d.width) + "×" + Math.round(d.height) + " < 44");
        if (!tren || !(tren === dong || dong.contains(tren))) loi.push("nút đóng bị che");
      }
      // Cuộn phần tử cuối vào tầm nhìn: chỉ panel được cuộn, trang phải đứng yên.
      p.lastElementChild?.scrollIntoView({ block: "end" });
      const tbSau = document.getElementById("topbar").getBoundingClientRect().top;
      if (scrollY !== 0 || Math.abs(tbSau) > 0.5) loi.push("cả trang cuộn theo: scrollY=" + scrollY + ", đỉnh topbar=" + Math.round(tbSau));
      p.scrollTop = 0;
      dong?.click();
      if (!(await cho(() => p.hidden, 2000))) p.hidden = true;
      return { khung: [r.left, r.top, r.right, r.bottom].map(Math.round), loi };
    })()`);
  }
  return ra;
}

/**
 * Nút «Toàn màn hình» của sa đồ khi trình duyệt từ chối yêu cầu (Chrome trả
 * «not granted», đo 2026-12-25): khung phải phủ kín trang, bấm lần hai thì về chỗ cũ.
 */
async function doToanManHinhBiTuChoi(cdp) {
  return cdp.evaluate(`(async () => {
    ${CHO_TRONG_TRANG}
    Element.prototype.requestFullscreen = () => Promise.reject(new TypeError("not granted"));
    window.dispatchEvent(new CustomEvent("sado:mo-tran", { detail: { id: "bach-dang-1288" } }));
    const nut = () => document.getElementById("battle-toan");
    if (!(await cho(() => nut() && document.querySelector(".sd-svg-tq"), 30000))) return ["sa đồ Bạch Đằng 1288 không mở"];
    const p = document.getElementById("battle-panel");
    const khung = () => { const r = p.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round).join(","); };
    const truoc = khung();
    const kin = [0, 0, innerWidth, innerHeight].join(",");
    const loi = [];
    nut().click();
    if (!(await cho(() => khung() === kin, 3000))) loi.push("bấm «Toàn màn hình» bị từ chối: khung " + khung() + ", cần " + kin);
    else {
      const giua = document.elementFromPoint(innerWidth / 2, 8);
      if (!giua || !p.contains(giua)) loi.push("khung phủ trang nằm dưới thanh đầu");
      if (nut().getAttribute("aria-pressed") !== "true") loi.push("nút không báo trạng thái đang bật");
    }
    nut().click();
    if (!(await cho(() => khung() === truoc, 3000))) loi.push("bấm lần hai không trả khung về " + truoc + ": " + khung());
    document.getElementById("battle-close")?.click();
    return loi;
  })()`);
}

/**
 * 🔴 Bất biến #1 trên ba bản đồ nhỏ dựng bằng SVG (mục lục sa đồ, bản đồ định
 * vị trong một trận, lộ trình của hành trình): mỗi bản đồ có nhãn chữ của cả
 * hai quần đảo, nằm trong khung. `verify:chuquyen` chỉ đo bản đồ chính.
 */
async function doNhanQuanDaoBanDoNho(cdp) {
  return cdp.evaluate(`(async () => {
    ${CHO_TRONG_TRANG}
    const loi = [];
    const kiem = (ten, chon) => {
      const nhan = [...document.querySelectorAll(chon)];
      for (const qd of ["Hoàng Sa", "Trường Sa"]) {
        const t = nhan.find((n) => n.textContent.includes(qd));
        if (!t) { loi.push(ten + ": thiếu nhãn «" + qd + "»"); continue; }
        const r = t.getBoundingClientRect();
        const k = t.ownerSVGElement.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) loi.push(ten + ": nhãn «" + qd + "» không được vẽ");
        else if (r.left < k.left - 0.5 || r.right > k.right + 0.5 || r.top < k.top - 0.5 || r.bottom > k.bottom + 0.5)
          loi.push(ten + ": nhãn «" + qd + "» tràn khỏi khung bản đồ");
      }
    };
    document.getElementById("battle-btn")?.click();
    if (!(await cho(() => document.querySelector(".sd-ix-svg .sd-mm-dao-cham"), 20000))) loi.push("mục lục sa đồ: bản đồ không dựng");
    else kiem("mục lục sa đồ", ".sd-ix-svg .sd-mm-nhan-dao");
    window.dispatchEvent(new CustomEvent("sado:mo-tran", { detail: { id: "bach-dang-1288" } }));
    if (!(await cho(() => document.querySelector(".sd-mm-svg:not(.sd-ix-svg) .sd-mm-dao-cham"), 30000))) loi.push("sa đồ một trận: bản đồ định vị không dựng");
    else kiem("sa đồ một trận", ".sd-mm-svg:not(.sd-ix-svg) .sd-mm-nhan-dao");
    document.getElementById("journey-btn")?.click();
    if (!(await cho(() => document.querySelector("#journey-panel .jn-bd-dao-cham"), 30000))) loi.push("hành trình: bản đồ lộ trình không dựng");
    else kiem("hành trình", "#journey-panel .jn-bd-nhan-dao");
    document.getElementById("journey-close")?.click();
    return loi;
  })()`);
}

/** S10 — mọi panel đã đăng ký, khi mở, nằm trọn giữa topbar và thanh dòng thời gian. */
async function s10(cdp) {
  await cdp.send("Emulation.setDeviceMetricsOverride", MAN_HINH_S10);
  const luot = [];
  let loiToan = ["chưa đo"];
  let loiDao = ["chưa đo"];
  for (const tatWebgl of [true, false]) {
    const ma = tatWebgl
      ? await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: KHONG_WEBGL })
      : null;
    cdp.reset();
    await cdp.send("Page.navigate", { url: "about:blank" });
    await sleep(400);
    await cdp.send("Page.navigate", { url: TRANG_BAN_DO });
    luot.push({ ten: tatWebgl ? "không WebGL" : "có WebGL", do: await doPanelMotLuot(cdp) });
    if (tatWebgl) {
      loiToan = await doToanManHinhBiTuChoi(cdp);
      loiDao = await doNhanQuanDaoBanDoNho(cdp);
    }
    if (ma) await cdp.send("Page.removeScriptToEvaluateOnNewDocument", { identifier: ma.result.identifier });
  }
  await cdp.send("Emulation.clearDeviceMetricsOverride");

  const dong = [];
  let dat = true;
  for (const id of PANEL_IDS) {
    const daDo = luot.filter((l) => l.do[id] && !l.do[id].khongCoLoiMo);
    if (daDo.length === 0) {
      dat = false;
      dong.push(`${id.padEnd(16)} CHƯA ĐO: ${LOI_MO_PANEL[id] ? "không lượt nào có lối mở" : "thiếu lối mở trong LOI_MO_PANEL"}`);
      continue;
    }
    for (const l of daDo) {
      const d = l.do[id];
      if (d.loi.length) dat = false;
      dong.push(`${id.padEnd(16)} ${l.ten.padEnd(11)} khung=${JSON.stringify(d.khung ?? null)} ${d.loi.length ? "LỖI: " + d.loi.join(" · ") : "đạt"}`);
    }
  }
  if (loiToan.length) dat = false;
  dong.push(`sa đồ, toàn màn hình bị từ chối: ${loiToan.length ? "LỖI: " + loiToan.join(" · ") : "khung phủ kín trang, bấm lần hai về chỗ cũ — đạt"}`);
  if (loiDao.length) dat = false;
  dong.push(`ba bản đồ nhỏ, nhãn hai quần đảo: ${loiDao.length ? "LỖI: " + loiDao.join(" · ") : "đủ «Hoàng Sa» và «Trường Sa», nằm trong khung — đạt"}`);
  record(
    "S10",
    `Panel nằm giữa topbar và thanh dưới (${PANEL_IDS.length} panel, ${MAN_HINH_S10.width}×${MAN_HINH_S10.height})`,
    dat,
    dong.join("\n"),
  );
}

// ── Điều phối ────────────────────────────────────────────────────────────────
async function main() {
  if (!CHROME) {
    console.error("❌ Không tìm thấy chrome.exe. Đặt biến môi trường CHROME_PATH.");
    process.exit(2);
  }
  console.log(`▶ dựng vite dev server ở cổng ${PORT}…`);
  // --host 127.0.0.1 là BẮT BUỘC: mặc định vite bind "localhost", trên Windows
  // phân giải thành ::1 (IPv6) nên fetch tới 127.0.0.1 sẽ không bao giờ tới.
  const server = spawn(
    process.execPath,
    [
      path.join(ROOT, "node_modules/vite/bin/vite.js"),
      "--host",
      "127.0.0.1",
      "--port",
      String(PORT),
      "--strictPort",
    ],
    { cwd: ROOT, stdio: "ignore" },
  );
  const profile = mkdtempSync(path.join(os.tmpdir(), "vnenc-smoke-"));
  let chrome = null;
  let exitCode = 0;
  try {
    if (!(await waitPort(ORIGIN))) throw new Error(`vite không lên ở ${ORIGIN}`);
    console.log(`▶ mở Chrome headless (swiftshader — có WebGL thật, chạy được trên CI không GPU)…`);
    chrome = spawn(
      CHROME,
      [
        "--headless=new",
        `--remote-debugging-port=${CDP_PORT}`,
        `--user-data-dir=${profile}`,
        "--no-first-run",
        "--no-default-browser-check",
        // Chỉ trên CI: runner chạy trong container nên sandbox của Chrome hay
        // dựng không lên. Ở máy thật KHÔNG bỏ sandbox — profile là thư mục tạm
        // nhưng trang được nạp vẫn là mã thật, không có lý do nới quyền.
        ...(process.env.CI ? ["--no-sandbox", "--disable-dev-shm-usage"] : []),
        "--enable-unsafe-swiftshader",
        "--use-gl=angle",
        "--use-angle=swiftshader",
        "--window-size=1280,900",
        "--hide-scrollbars",
        "about:blank",
      ],
      { stdio: "ignore" },
    );

    const page = await firstPage();
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((res, rej) => {
      ws.onopen = res;
      ws.onerror = rej;
    });
    const cdp = new Cdp(ws);
    await cdp.send("Runtime.enable");
    await cdp.send("Log.enable");
    await cdp.send("Network.enable");
    await cdp.send("Page.enable");
    await cdp.send("HeapProfiler.enable");

    if (!CHI_DU_PHONG && !CHI_PANEL && !CHI_MAN) {
      // ── Lượt tải A: ngày thật ──
      const glScript = await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: GL_PROBE });
      cdp.reset();
      await cdp.send("Page.navigate", { url: TRANG_BAN_DO });
      // Chờ ĐIỀU KIỆN, không chờ cứng: trước đây là sleep(7000), đủ lúc viết
      // nhưng trang lớn dần tới ~12s (vite dev nguội + swiftshader). Lúc đó S7
      // đo trước khi trang kịp fetch /data/ nào → 0 byte → hỏng, trông như lỗi
      // tải dữ liệu trong khi thật ra là bộ đo mù (2026-09-23).
      const hanChot = Date.now() + 60000;
      let sanSang = false;
      while (!sanSang && Date.now() < hanChot) {
        sanSang = await cdp
          .evaluate(`!!(window.__map && __map.isStyleLoaded() && __map.getLayer("chu-quyen-labels"))`)
          .catch(() => false);
        if (!sanSang) await sleep(500);
      }
      if (!sanSang) throw new Error("MapLibre không sẵn sàng sau 60s — dừng, mọi kịch bản sau sẽ đo rác");
      await sleep(1500);

      console.log("\n──────── LƯỢT A (ngày thật) ────────");
      await s1(cdp);
      await s7(cdp);
      await s6(cdp);
      await s3(cdp);
      await s3b(cdp);
      await s4(cdp);
      await s2(cdp);

      // ── Lượt tải B: ghim ngày 2026-01-20 → câu đố rơi vào Khánh Hòa ──
      // (tính sẵn: FNV-1a("2026-01-20") % 34 = chỉ số của Khánh Hòa trong lớp 34 tỉnh)
      const dateScript = await cdp.send("Page.addScriptToEvaluateOnNewDocument", {
        source: fakeDate("2026-01-20"),
      });
      cdp.reset();
      // Qua about:blank trước: từ `…/#tk=…` sang `…/#ban-do` chỉ khác phần sau
      // dấu #, Chrome coi là chuyển trong cùng tài liệu và KHÔNG nạp lại trang,
      // script ghim ngày vừa cài sẽ không chạy.
      await cdp.send("Page.navigate", { url: "about:blank" });
      await sleep(400);
      await cdp.send("Page.navigate", { url: TRANG_BAN_DO });
      await sleep(6000);
      console.log("\n──────── LƯỢT B (ghim ngày 2026-01-20 → Khánh Hòa) ────────");
      await s5(cdp, "Khánh Hòa", "dọc");
      await cdp.send("Page.removeScriptToEvaluateOnNewDocument", {
        identifier: dateScript.result.identifier,
      });
      void glScript;

      // ── Lượt C & D: thí nghiệm cơ chế thu hồi WebGL context, mỗi phép đo một
      // trang sạch để hai phép không nhiễu nhau.
      console.log("\n──────── LƯỢT C/D (thí nghiệm cơ chế WebGL context) ────────");
      for (const tuNguyen of [false, true]) {
        cdp.reset();
        await cdp.send("Page.navigate", { url: "about:blank" });
        await sleep(400);
        await cdp.send("Page.navigate", { url: TRANG_BAN_DO });
        await sleep(5000);
        await s2b(cdp, tuNguyen);
      }
    }

    if (!CHI_PANEL && !CHI_MAN) {
      // ── Lượt E: trình duyệt không tạo được ngữ cảnh WebGL ──
      // Mở địa chỉ KHÔNG có `#…`: đúng lượt vào đầu tiên của người mới tới.
      console.log("\n──────── LƯỢT E (không có WebGL) ────────");
      const tatGl = await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: KHONG_WEBGL });
      cdp.reset();
      await cdp.send("Page.navigate", { url: "about:blank" });
      await sleep(400);
      await cdp.send("Page.navigate", { url: ORIGIN });
      await s8(cdp);
      await cdp.send("Page.removeScriptToEvaluateOnNewDocument", { identifier: tatGl.result.identifier });

      // ── Lượt F: máy chủ nền bản đồ không tới được ──
      console.log("\n──────── LƯỢT F (nền bản đồ bị chặn) ────────");
      await cdp.send("Network.setBlockedURLs", { urls: ["*tiles.openfreemap.org*"] });
      cdp.reset();
      await cdp.send("Page.navigate", { url: "about:blank" });
      await sleep(400);
      await cdp.send("Page.navigate", { url: TRANG_BAN_DO });
      await s9(cdp);
      await cdp.send("Network.setBlockedURLs", { urls: [] });
    }

    // ── Lượt G: vị trí panel ở cỡ màn hình của chủ dự án, hai lượt tải riêng ──
    if (!CHI_DU_PHONG && !CHI_PANEL) {
      console.log("\n──────── LƯỢT H (các màn lớn) ────────");
      const tatGl = await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: KHONG_WEBGL });
      cdp.reset();
      await cdp.send("Page.navigate", { url: "about:blank" });
      await sleep(400);
      await cdp.send("Page.navigate", { url: TRANG_BAN_DO });
      await s11(cdp);
      await s12(cdp);
      await s13(cdp);
      await s14(cdp);
      await s15(cdp);
      await cdp.send("Page.removeScriptToEvaluateOnNewDocument", { identifier: tatGl.result.identifier });
    }

    if (!CHI_DU_PHONG && !CHI_MAN) {
      console.log("\n──────── LƯỢT G (vị trí panel) ────────");
      await s10(cdp);
    }

    const shot = await cdp.send("Page.captureScreenshot", { format: "png" });
    if (shot.result?.data) {
      const out = path.join(os.tmpdir(), "vnenc-smoke.png");
      writeFileSync(out, Buffer.from(shot.result.data, "base64"));
      console.log(`\nảnh chụp: ${out}`);
    }
    ws.close();
  } catch (e) {
    record("FATAL", "Smoke test không chạy được", false, String(e?.stack ?? e));
  } finally {
    if (chrome && !KEEP) chrome.kill();
    server.kill();
  }

  const hong = results.filter((r) => r.ok === false);
  console.log("\n════════ TỔNG KẾT ════════");
  console.log(`${results.filter((r) => r.ok === true).length} đạt · ${hong.length} hỏng · ${results.length} kịch bản`);
  for (const r of hong) console.log(`  ❌ ${r.id} ${r.ten}`);
  exitCode = hong.length ? 1 : 0;
  process.exit(exitCode);
}

await main();
