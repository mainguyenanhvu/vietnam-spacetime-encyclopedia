// Đọc văn bản thành tiếng bằng giọng Việt có sẵn trên máy. Máy không có giọng Việt
// thì nút không hiện: giọng nước khác đọc sai dấu.
export const giongViet = (): SpeechSynthesisVoice | undefined =>
  "speechSynthesis" in window ? speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("vi")) : undefined;

// Chrome nạp danh sách giọng sau lần hỏi đầu, nên nút đọc luôn được dựng và lớp gốc này quyết định nó hiện hay ẩn.
const datLopGiong = (): void => void document.documentElement.classList.toggle("co-giong-viet", !!giongViet());
if ("speechSynthesis" in window) {
  datLopGiong();
  speechSynthesis.addEventListener("voiceschanged", datLopGiong);
}

let dang: HTMLElement | null = null;

export function ngungDoc(): void {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  dang?.setAttribute("aria-pressed", "false");
  dang = null;
}

/** Bấm lần đầu thì đọc, bấm lại nút đang đọc thì ngừng. */
export function docTo(nut: HTMLElement, chu: string): void {
  const cu = dang;
  ngungDoc();
  const g = giongViet();
  if (cu === nut || !g || !chu.trim()) return;
  const u = new SpeechSynthesisUtterance(chu);
  u.voice = g;
  u.lang = g.lang;
  u.rate = 0.95;
  u.onend = () => {
    if (dang === nut) ngungDoc();
  };
  dang = nut;
  nut.setAttribute("aria-pressed", "true");
  speechSynthesis.speak(u);
}
