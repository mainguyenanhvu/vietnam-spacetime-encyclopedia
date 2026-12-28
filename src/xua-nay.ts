// «Xưa và nay»: kéo vạch để so một tờ bản đồ xưa đã căn toạ độ với hình 34 tỉnh. Dùng ở
// trang mở đầu (tờ Taberd 1838) và ở trang của từng tờ; không cần WebGL.
//
// Ảnh đặt đúng bốn góc đã căn trong ban-do-co.json trên cùng phép chiếu với bản
// đồ nhỏ. Nhãn hai quần đảo vẽ sau cùng, nằm trên cả hai lớp.
import "./xua-nay.css";
import { chieuBanDoNho, napBanDoNho } from "./ban-do-nho";
import { arr, num, rec, str } from "./types/parse";
import { fetchJson } from "./util/fetch";
import { anhCommonsNho, esc } from "./util/html";

export async function dungXuaNay(o: HTMLElement, ma = "an-nam-dai-quoc-hoa-do-1838"): Promise<void> {
  const [bd, to] = await Promise.all([
    napBanDoNho(),
    fetchJson("data/media/ban-do-co.json", (r) => {
      const x = arr(rec(r).items, rec).find((k) => str(k.id) === ma);
      const goc = arr(rec(x?.georef).goc, (c) => (Array.isArray(c) ? [num(c[0]) ?? 0, num(c[1]) ?? 0] : [0, 0]));
      return x && goc.length === 4 ? { anh: str(x.anh), goc, ten: str(x.ten), nam: str(x.nam_hien_thi, str(x.nam)) } : null;
    }),
  ]);
  if (!bd || !to || !o.isConnected) return;
  const [x0, y0] = chieuBanDoNho(to.goc[0][0], to.goc[0][1]);
  const [x1, y1] = chieuBanDoNho(to.goc[2][0], to.goc[2][1]);
  const nhan = bd.dao.filter((d) => d.ten.startsWith("Quần đảo"));
  o.innerHTML = `<h3 id="td-h-xn" class="td-h">Xưa và nay</h3>
    <p class="td-dan">Kéo vạch giữa để so «${esc(to.ten)}» (${esc(to.nam)}) với 34 tỉnh, thành phố hiện nay.</p>
    <div class="xn" style="--vt:46%"><svg viewBox="0 0 ${bd.w} ${bd.h}" role="img" aria-label="${esc(to.ten)} đặt trên hình 34 tỉnh, thành phố; có quần đảo Hoàng Sa và quần đảo Trường Sa của Việt Nam">
      <g class="xn-nay">${bd.tinh.map((t) => `<path d="${esc(t.d)}"><title>${esc(t.ten)}</title></path>`).join("")}${bd.dao.map((t) => `<path d="${esc(t.d)}"/>`).join("")}</g>
      <image class="xn-xua" href="${esc(anhCommonsNho(to.anh, 960))}" x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" preserveAspectRatio="none"/>
      ${nhan.map((d) => `<g class="xn-dao" transform="translate(${d.x} ${d.y})"><circle r="3"/><text x="8" y="-2">${esc(d.ten)}</text><text x="8" y="11">(Việt Nam)</text></g>`).join("")}</svg>
      <input type="range" min="0" max="100" value="46" aria-label="Vị trí vạch so sánh: trái là bản đồ xưa, phải là hiện nay"><i aria-hidden="true"></i>
      <b class="xn-t" aria-hidden="true">${esc(to.nam)}</b><b class="xn-p" aria-hidden="true">Hiện nay</b></div>`;
  const xn = o.querySelector<HTMLElement>(".xn");
  o.querySelector("input")?.addEventListener("input", (e) => xn?.style.setProperty("--vt", `${(e.target as HTMLInputElement).value}%`));
}

/** Hoạ tiết mặt trống đồng: mặt trời 14 tia, vành chim Lạc bay ngược chiều kim đồng hồ. */
export function svgMatTrong(): string {
  const quay = (n: number, x: string): string => Array.from({ length: n }, (_, i) => `<g transform="rotate(${(i * 360) / n})">${x}</g>`).join("");
  const vanh = (r: number): string => `<circle r="${r}"/>`;
  return `<svg class="td-trong" viewBox="-250 -250 500 500" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6">
    ${quay(14, `<path d="M-9 -24 0 -66 9 -24"/><path d="m-5 -44 5 -8 5 8" transform="rotate(12.86)"/>`)}${[22, 74, 80, 104, 110, 164, 170, 196, 202, 240, 246].map(vanh).join("")}
    ${quay(36, `<circle cy="-92" r="6"/><circle cy="-92" r="1.5"/>`)}
    ${quay(18, `<path d="M22 -140c-10 -4-18 -5-26 -2l-22 -4 18 9c-6 3-12 9-16 16 12 -6 24 -8 34 -11l12 7-4 -10z"/><circle cx="16" cy="-139" r="1.4"/>`)}
    ${quay(72, `<path d="M0 -174v18" transform="translate(0 -20)"/>`)}${quay(48, `<path d="m-8 -208 8 24 8 -24"/>`)}</svg>`;
}
