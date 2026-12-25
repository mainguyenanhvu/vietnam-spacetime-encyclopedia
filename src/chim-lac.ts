// Chim Lạc — linh vật của màn «Học sử», phỏng theo chim mỏ dài bay trên mặt
// trống đồng Đông Sơn. Cánh vỗ bằng CSS (hoc.css), đứng yên khi người dùng chọn
// giảm chuyển động.
export type ThanThai = "vui" | "ke" | "buon";

export function chimLac(t: ThanThai): string {
  const mat =
    t === "buon"
      ? `<path d="M69 36q4-4 8 0" fill="none" stroke="#3a1a10" stroke-width="2.600" stroke-linecap="round"/>`
      : `<circle cx="73" cy="36" r="5.500" fill="#fff"/><circle cx="74.500" cy="36" r="3" fill="#3a1a10"/><circle cx="75.500" cy="34.800" r="1" fill="#fff"/>`;
  const mo =
    t === "buon"
      ? `<path d="M82 38q18 5 30 14-18-3-31-7z" fill="#e08a1e"/>`
      : `<path d="M82 34q20-2 34 5-17 1-34 2z" fill="#f0a02c"/><path d="M82 41q15 1 26 6-15 2-27-2z" fill="#d9801a"/>`;
  return (
    `<svg class="cl cl-${t}" viewBox="0 0 120 120" aria-hidden="true" focusable="false">` +
    // đuôi
    `<path d="M34 72 4 84l10 3-8 9 13-2-3 10 24-20z" fill="#a5321f"/><path d="M34 74 12 86l24-4z" fill="#f2c04c"/>` +
    // mào
    `<path d="M66 24Q50 4 30 8q12 3 16 9-10-2-17 3 14 0 22 9z" fill="#d9472c"/><path d="M64 24Q52 12 40 12q10 5 16 14z" fill="#f2c04c"/>` +
    // chân
    `<path d="M52 98v14m-6 0h12M66 98v14m-6 0h12" fill="none" stroke="#e08a1e" stroke-width="3.500" stroke-linecap="round"/>` +
    // thân, cổ, đầu
    `<path d="M32 74c0-14 14-20 24-24 3-14 7-28 18-28 9 0 13 8 12 16-1 10-6 14-6 24 2 24-10 38-26 38-13 0-22-10-22-26z" fill="#d9472c"/>` +
    `<path d="M60 60c10-4 16-4 20 2 1 22-9 36-24 36-6 0-10-2-14-5 14-3 20-14 18-33z" fill="#fbe3b0"/>` +
    `<g fill="none" stroke="#c98b3a" stroke-width="1.800"><circle cx="67" cy="78" r="3"/><circle cx="58" cy="88" r="3"/><circle cx="72" cy="68" r="2.500"/></g>` +
    mo + mat +
    // cánh
    `<g class="cl-canh"><path d="M52 62C34 54 18 56 10 46c0 14 6 20 12 23-4 0-8-1-11-3 3 10 12 15 20 16 10 1 20-5 21-20z" fill="#a5321f"/><path d="M48 64C36 60 26 60 18 56c4 8 10 10 16 11-4 1-8 1-11 0 6 7 22 9 25-3z" fill="#f2c04c"/></g>` +
    `</svg>`
  );
}
