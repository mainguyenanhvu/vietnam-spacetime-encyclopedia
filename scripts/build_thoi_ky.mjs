// Soạn sẵn bảng «Toàn cảnh thời kỳ» của màn Bản đồ: mỗi thời kỳ một chương trình OpenUI
// Lang, viết bởi chính soanThoiKy() của trang. Soạn lúc dựng để trang không phải tải
// nhan-vat.json (836 KB) ngay khi mở bản đồ.
//   node scripts/build_thoi_ky.mjs → public/data/_index/thoi-ky.json
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const GOC = join(dirname(fileURLToPath(import.meta.url)), "..");
export const TEP = join(GOC, "public", "data", "_index", "thoi-ky.json");

/** Đọc một hằng chỉ gồm giá trị viết sẵn trong src/main.ts. */
function hang(main, ten) {
  const m = new RegExp(`^const ${ten}(?::[^=]+)? = ([\\s\\S]*?);\\r?$`, "m").exec(main);
  if (!m) throw new Error(`src/main.ts không có hằng ${ten}`);
  return new Function(`return ${m[1]}`)();
}

/** search.ts và mo-hinh-kho.ts kéo theo hai thư viện vẽ; soạn chữ không gọi tới chúng. */
const BO_VE = {
  name: "bo-ve",
  setup(b) {
    b.onResolve({ filter: /^(three(\/.*)?|maplibre-gl)$/ }, (a) => ({ path: a.path, namespace: "rong" }));
    b.onLoad({ filter: /.*/, namespace: "rong" }, () => ({ contents: "module.exports = {}" }));
  },
};

export async function dungThoiKy() {
  const main = readFileSync(join(GOC, "src", "main.ts"), "utf8");
  const [ky, nam, ket] = ["PERIODS", "NAM_MOC_KY", "NAM_KET_MOC"].map((t) => hang(main, t));
  if (ky.length !== nam.length) throw new Error(`PERIODS có ${ky.length} phần tử, NAM_MOC_KY có ${nam.length}`);
  const tam = mkdtempSync(join(tmpdir(), "thoi-ky-"));
  const fetchCu = globalThis.fetch;
  try {
    const ra = join(tam, "soan.mjs");
    await build({
      stdin: { contents: `export { napKhoTim } from "./src/kho-tim"; export { soanThoiKy } from "./src/soan-tra-loi";`, resolveDir: GOC, loader: "ts" },
      bundle: true, format: "esm", platform: "node", outfile: ra, logLevel: "error",
      loader: { ".css": "empty" }, plugins: [BO_VE],
      define: { "import.meta.env.BASE_URL": '""', "import.meta.env.DEV": "false" },
    });
    globalThis.fetch = async (u) => ({ ok: true, json: async () => JSON.parse(readFileSync(join(GOC, "public", String(u)), "utf8")) });
    const { napKhoTim, soanThoiKy } = await import(pathToFileURL(ra).href);
    const kho = await napKhoTim();
    return {
      ghi_chu: "SINH TỰ ĐỘNG bởi scripts/build_thoi_ky.mjs — KHÔNG SỬA TAY. Chương trình OpenUI Lang của bảng «Toàn cảnh thời kỳ».",
      ky: Object.fromEntries(ky.map((p, i) => [p.id, soanThoiKy(p.ten_nuoc, p.nhan, nam[i], nam[i + 1] ?? ket + 1, kho)])),
    };
  } finally {
    globalThis.fetch = fetchCu;
    rmSync(tam, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const d = await dungThoiKy();
  writeFileSync(TEP, `${JSON.stringify(d, null, 1)}\n`);
  console.log(`✅ thoi-ky.json: ${Object.keys(d.ky).length} thời kỳ`);
}
