// Xuất «Phim sa bàn» thành tệp MP4, từng khung một nên không phụ thuộc tốc độ máy.
//
//   npm run phim -- <id trận> [<id trận> …] [--doc] [--day-du] [--anh <giây>]
//
// `--doc`: khung dọc 720×1280. `--day-du`: phụ đề là toàn bộ lời dẫn. `--anh`: chỉ
// chụp một khung PNG. Tệp ra ở `phim-xuat/` (không đưa vào git). Cần ffmpeg và Chrome.
// Chạy lại cùng lệnh thì bỏ qua phim đã xuất xong.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const CHROME = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const FPS = 24;
const goc = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ra = path.join(goc, "phim-xuat");
const ts = process.argv.slice(2);
const doc = ts.includes("--doc");
const dayDu = ts.includes("--day-du");
const kAnh = ts.indexOf("--anh");
const giayAnh = kAnh >= 0 ? Number(ts[kAnh + 1]) : null;
const ids = ts.filter((x, i) => !x.startsWith("--") && (kAnh < 0 || i !== kAnh + 1));
if (!ids.length) {
  console.error("Thiếu id trận. Ví dụ: npm run phim -- bach-dang-938");
  process.exit(2);
}
for (const id of ids)
  if (!existsSync(path.join(goc, "public/data/battles", `${id}.json`))) {
    console.error(`Không có trận «${id}» trong public/data/battles/`);
    process.exit(2);
  }
mkdirSync(ra, { recursive: true });

const vite = await createServer({ root: goc, server: { port: 0, host: "localhost", hmr: false, watch: null }, logLevel: "error" });
await vite.listen();
const url = vite.resolvedUrls.local[0];
const hoSo = mkdtempSync(path.join(tmpdir(), "xuat-phim-"));
const cong = 9700 + (process.pid % 250);
const chrome = spawn(CHROME, ["--headless=new", "--no-first-run", "--disable-gpu", "--disable-3d-apis", `--remote-debugging-port=${cong}`, `--user-data-dir=${hoSo}`, "about:blank"], { stdio: "ignore" });
const don = async () => {
  chrome.kill();
  await vite.close();
  await new Promise((r) => setTimeout(r, 500));
  // ffmpeg còn giữ tệp khi dừng giữa chừng: lỗi dọn thư mục tạm không được che lỗi gốc.
  try {
    rmSync(hoSo, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 });
  } catch (e) {
    console.warn(`Chưa xoá được ${hoSo}: ${e.code}`);
  }
};

let trang;
for (let i = 0; i < 60 && !trang; i++) {
  await new Promise((r) => setTimeout(r, 250));
  trang = await fetch(`http://127.0.0.1:${cong}/json`).then((r) => r.json()).then((l) => l.find((x) => x.type === "page")).catch(() => null);
}
if (!trang) {
  await don();
  throw new Error("Không mở được Chrome");
}
const ws = new WebSocket(trang.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let so = 0;
const cho = new Map();
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id) cho.get(m.id)?.(m), cho.delete(m.id);
};
const gui = (method, params = {}) => new Promise((r) => (cho.set(++so, r), ws.send(JSON.stringify({ id: so, method, params }))));
const chay = async (ma) => {
  const r = await gui("Runtime.evaluate", { expression: `(async()=>{${ma}})()`, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? "Lỗi trong trang");
  return r.result.result.value;
};

let hong = 0;
try {
  await gui("Page.enable");
  await gui("Page.navigate", { url: `${url}#phim` });
  await new Promise((r) => setTimeout(r, 4000));
  for (const id of ids) {
    const ten = `phim-sa-ban-${id}${doc ? "-doc" : ""}${dayDu ? "-day-du" : ""}`;
    const dich = path.join(ra, `${ten}.mp4`);
    if (giayAnh === null && existsSync(dich)) {
      console.log(`Bỏ qua ${ten}.mp4: đã có`);
      continue;
    }
    const dai = await chay(`
      const C=await import('/src/phim/canh.ts'),K=await import('/src/phim/kich-ban.ts'),B=await import('/src/phim/bo-ve.ts'),M=await import('/src/ban-do-nho.ts');
      const lay=async d=>(await fetch('${new URL("data/", url).pathname}'+d)).json();
      const T=await import('/src/phim/dia-hinh-that.ts');const tran=K.docTran(await lay('battles/${id}.json'),await T.napDiaHinhThat('${id}'));
      const {kb,nen}=C.dungPhim(tran,${dayDu},1.6);
      const it=(await lay('overlays/chien-dich-tran-danh.json')).items.find(x=>x.id==='${id}');
      await Promise.all(["700 20px 'Playfair Display Variable'","italic 600 20px 'Playfair Display Variable'","400 20px 'Be Vietnam Pro'","600 20px 'Be Vietnam Pro'","700 20px 'Be Vietnam Pro'"].map(f=>document.fonts.load(f,'Tiếng Việt đủ dấu: ố ễ ự ẩ')));
      const c=document.createElement('canvas');c.width=${doc ? 720 : 1280};c.height=${doc ? 1280 : 720};
      const bv=new B.BoVeSaBan();bv.datCo(c.width,c.height);
      const tc={muiTen:true,nhan:true,phuDe:true,the:true,mayRieng:null,banDo:await M.napBanDoNho(),viTri:it&&it.lon!=null?M.chieuBanDoNho(it.lon,it.lat):null};
      if(!tc.banDo) throw new Error('Thiếu bản đồ nhỏ');
      window.__khung=(t,loai)=>{C.veKhung(c.getContext('2d'),bv,kb,nen,t,c.width,c.height,tc);return c.toDataURL(loai||'image/jpeg',.93).split(',')[1]};
      window.__kb=kb;return kb.dai;`);
    if (giayAnh !== null) {
      const tep = path.join(ra, `${ten}-${giayAnh}s.png`);
      writeFileSync(tep, Buffer.from(await chay(`return window.__khung(${giayAnh},'image/png')`), "base64"));
      console.log(tep);
      continue;
    }
    const wav = path.join(hoSo, `${id}.wav`);
    writeFileSync(wav, Buffer.from(await chay(`
      const A=await import('/src/phim/am-thanh.ts'),C=await import('/src/phim/canh.ts');const kb=window.__kb,sr=32000;
      const ac=new OfflineAudioContext(1,Math.ceil(kb.dai*sr),sr),g=ac.createGain();g.gain.value=.4;g.connect(ac.destination);
      for(let t=.3,n=0;t<kb.dai-.6;n++){const d=C.doDon(kb,t);A.goTrong(ac,g,t,n,d);t+=A.khoangNhip(d)}
      const x=(await ac.startRendering()).getChannelData(0),b=new DataView(new ArrayBuffer(44+x.length*2));
      const s=(o,v)=>[...v].forEach((k,i)=>b.setUint8(o+i,k.charCodeAt(0)));
      s(0,'RIFF');b.setUint32(4,36+x.length*2,true);s(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,sr,true);b.setUint32(28,sr*2,true);b.setUint16(32,2,true);b.setUint16(34,16,true);s(36,'data');b.setUint32(40,x.length*2,true);
      x.forEach((v,i)=>b.setInt16(44+i*2,Math.max(-1,Math.min(1,v))*32767,true));
      const u=new Uint8Array(b.buffer);let r='';for(let i=0;i<u.length;i+=8192)r+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(r);`), "base64"));
    const tam = path.join(ra, `${ten}.dang-xuat.mp4`);
    const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-r", String(FPS), "-i", "-", "-i", wav, "-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-shortest", "-movflags", "+faststart", tam], { stdio: ["pipe", "inherit", "inherit"] });
    const xong = new Promise((r) => ff.on("close", r));
    const tong = Math.floor(dai * FPS);
    const dau = Date.now();
    for (let i = 0; i < tong; i++) {
      const anh = Buffer.from(await chay(`return window.__khung(${i / FPS})`), "base64");
      if (!ff.stdin.write(anh)) await new Promise((r) => ff.stdin.once("drain", r));
      if (i % 480 === 479) console.log(`${ten}: ${i + 1}/${tong} khung, ${Math.round((Date.now() - dau) / 1000)} s`);
    }
    ff.stdin.end();
    if ((await xong) !== 0) {
      console.error(`ffmpeg lỗi ở ${id}`);
      hong++;
      continue;
    }
    renameSync(tam, dich);
    console.log(`Xong ${dich} (${Math.round(dai)} s phim)`);
  }
} finally {
  ws.close();
  await don();
}
process.exit(hong ? 1 : 0);
