// «Câu đố»: ôn tập giãn cách (FSRS, xem on-tap.ts), không tài khoản, không thu thập dữ liệu.
// Câu mới sinh từ dữ liệu ranh giới nên đáp án luôn khớp nguồn của bản đồ; câu của các bài
// «Học sử» đã đến hạn cũng vào phiên để xen kẽ thời kỳ.

interface CauDo {
  id: string;
  question: string;
  correct: string;
  distractors: string[];
  /** Mã câu trong «Học sử»; vắng mặt với câu về địa giới. */
  hoc?: string;
  giaiThich?: string;
}

interface QuizMetric {
  sessions: number;
  completed: number;
  answered: number;
  correct: number;
}

import { cauDaHoc, docBaiHoc, ghiCauHoc } from "./hoc";
import { docKhoNho, ghiLanDau, hoiLai, htmlNho, lichOnMoi, phienOn, type MucOn, type Nho } from "./on-tap";
import { fetchJson } from "./util/fetch";
import { shuffle } from "./util/tron";
import { esc } from "./util/html";
import { todayStr } from "./util/date";
import { showOnly } from "./panels";

const LS_REVIEWS = "quiz_reviews";
const LS_METRIC = "quiz_metric";
const SESSION_SIZE = 10;

const THOI_KY_CAU = "Sắp xếp tỉnh, thành 2025";

let cards: CauDo[] = [];
let baiHoc: ReturnType<typeof docBaiHoc> | null = null;
/** Các câu còn lại của phiên; câu trả lời sai được xếp vào lại sau ba câu. */
let session: MucOn<CauDo>[] = [];
let sessionTotal = 0;
let sessionCorrect = 0;
let sessionWrong = new Set<string>();
let dataUrl = "";

function loadReviews(): Record<string, Nho> {
  try {
    return docKhoNho(JSON.parse(localStorage.getItem(LS_REVIEWS) ?? "{}"));
  } catch {
    return {};
  }
}

function loadMetric(): QuizMetric {
  try {
    const m = JSON.parse(localStorage.getItem(LS_METRIC) ?? "null") as QuizMetric | null;
    if (
      m &&
      [m.sessions, m.completed, m.answered, m.correct].every((n) => Number.isFinite(n))
    )
      return m;
  } catch {
    /* bỏ qua */
  }
  return { sessions: 0, completed: 0, answered: 0, correct: 0 };
}

function saveMetric(m: QuizMetric): void {
  localStorage.setItem(LS_METRIC, JSON.stringify(m));
}

function applyAnswer({ the, nhom }: MucOn<CauDo>, ok: boolean): void {
  if (the.hoc) return ghiCauHoc(the.hoc, nhom, ok);
  const reviews = loadReviews();
  if (!reviews[the.id]) ghiLanDau(the.id, nhom, ok);
  reviews[the.id] = lichOnMoi(reviews[the.id], ok);
  localStorage.setItem(LS_REVIEWS, JSON.stringify(reviews));
}

/** Mọi câu của phần này kèm trạng thái nhớ: câu địa giới và câu «Học sử» đã từng trả lời. */
function mucOn(): MucOn<CauDo>[] {
  const reviews = loadReviews();
  const hoc = cauDaHoc(baiHoc ?? []).flatMap(({ the: t, nhom, nho }): MucOn<CauDo>[] => {
    const dungSai = t.kieu === "dung-sai";
    if (!dungSai && !((t.kieu === "chon" || t.kieu === "dien") && t.nhieu.length)) return [];
    const [correct, distractors] = dungSai ? [t.dung ? "Đúng" : "Sai", [t.dung ? "Sai" : "Đúng"]] : [t.dapAn, t.nhieu];
    return [{ the: { id: `hoc:${t.ma}`, question: t.cau, correct, distractors, hoc: t.ma, giaiThich: t.giaiThich }, nhom, nho }];
  });
  return [...shuffle(cards).map((the) => ({ the, nhom: THOI_KY_CAU, nho: reviews[the.id] })), ...hoc];
}

async function buildCards(): Promise<CauDo[]> {
  if (cards.length) return cards;
  // Thiếu bài học thì phần câu đố vẫn chạy với câu địa giới.
  baiHoc ??= await fetchJson("data/games/bai-hoc.json", docBaiHoc);
  const res = await fetch(dataUrl);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const gj = (await res.json()) as {
    features: Array<{ properties: Record<string, string> }>;
  };
  const provinces = gj.features
    .map((f) => f.properties)
    .filter((p) => !p["loai"]);
  const allNew = provinces.map((p) => p["Tỉnh thành mới"]);
  const allCapitals = provinces.map((p) => p["TT hành chính"]);
  const merged = provinces.filter(
    (p) => p["Tỉnh thành cũ"] && p["Tỉnh thành cũ"] !== p["Tỉnh thành mới"],
  );

  const pick = <T>(pool: T[], not: T, n: number): T[] =>
    shuffle([...new Set(pool.filter((x) => x !== not))]).slice(0, n);

  const bank: CauDo[] = [];
  for (const p of merged) {
    bank.push({
      id: `hopthanh:${p["Tỉnh thành mới"]}`,
      question: `Từ 1/7/2025, «${p["Tỉnh thành mới"]}» hợp thành từ những tỉnh/thành nào?`,
      correct: p["Tỉnh thành cũ"],
      distractors: pick(
        merged.map((m) => m["Tỉnh thành cũ"]),
        p["Tỉnh thành cũ"],
        3,
      ),
    });
    for (const old of p["Tỉnh thành cũ"].split(",").map((s) => s.trim())) {
      if (old !== p["Tỉnh thành mới"])
        bank.push({
          id: `sapnhap:${old}`,
          question: `Tỉnh «${old}» thuộc tỉnh/thành nào sau sắp xếp 1/7/2025?`,
          correct: p["Tỉnh thành mới"],
          distractors: pick(allNew, p["Tỉnh thành mới"], 3),
        });
    }
  }
  for (const p of provinces) {
    bank.push({
      id: `tthc:${p["Tỉnh thành mới"]}`,
      question: `Trung tâm hành chính của «${p["Tỉnh thành mới"]}» đặt tại đâu?`,
      correct: p["TT hành chính"],
      distractors: pick(allCapitals, p["TT hành chính"], 3),
    });
  }
  cards = bank;
  return bank;
}

function renderStart(xong: boolean): void {
  const content = document.getElementById("quiz-content");
  if (!content) return;
  const metric = loadMetric();
  if (xong) {
    metric.completed += 1;
    saveMetric(metric);
  }
  const ds = mucOn();
  const den = ds.filter((m) => m.nho && m.nho.due <= todayStr()).length;
  content.innerHTML = `
    <h2>Ôn tập</h2>
    ${xong ? `<p>Hoàn thành phiên: <b>${sessionCorrect}/${sessionTotal}</b> câu đúng ngay lần đầu.</p>` : ""}
    <p class="muted">Đã học ${ds.filter((m) => m.nho).length} câu · đến hạn ôn hôm nay: ${den} · tỉ lệ đúng tích luỹ: ${
      metric.answered ? Math.round((100 * metric.correct) / metric.answered) : 0
    }%</p>
    <button id="quiz-start" type="button">Bắt đầu phiên mới (${SESSION_SIZE} câu)</button>
    <p class="muted" id="quiz-het">Mỗi câu quay lại khi khả năng nhớ giảm còn khoảng 90%; câu sai được hỏi lại sau ba câu. Tiến trình nằm trên máy của bạn.</p>
    ${htmlNho(ds)}`;
  document.getElementById("quiz-start")?.addEventListener("click", () => {
    session = phienOn(mucOn(), SESSION_SIZE);
    if (!session.length) {
      const fb = document.getElementById("quiz-het");
      if (fb) fb.textContent = "Bạn đã học hết các câu và chưa có câu nào đến hạn. Hãy quay lại vào ngày mai.";
      return;
    }
    sessionTotal = session.length;
    sessionCorrect = 0;
    sessionWrong = new Set();
    const m = loadMetric();
    m.sessions += 1;
    saveMetric(m);
    renderQuestion();
  });
}

function renderQuestion(): void {
  const content = document.getElementById("quiz-content");
  if (!content) return;
  const muc = session[0];
  if (!muc) return renderStart(sessionTotal > 0);
  const card = muc.the;
  const lai = sessionWrong.has(card.id);
  const options = shuffle([card.correct, ...card.distractors]);
  content.innerHTML = `
    <h2>Ôn tập <span class="muted">còn ${session.length} câu${lai ? " · hỏi lại" : ""}</span></h2>
    <p class="muted">${esc(muc.nhom)}</p>
    <p class="quiz-question">${esc(card.question)}</p>
    <div class="quiz-options">${options
      .map((o) => `<button type="button" class="quiz-option" data-v="${esc(o)}">${esc(o)}</button>`)
      .join("")}</div>
    <div id="quiz-feedback" aria-live="polite"></div>`;
  content.querySelectorAll<HTMLButtonElement>(".quiz-option").forEach((btn) =>
    btn.addEventListener("click", () => {
      const ok = btn.dataset.v === card.correct;
      session.shift();
      // Lần hỏi lại trong phiên không đổi lịch ôn: lịch đã tính ở lần trả lời đầu.
      if (!lai) {
        applyAnswer(muc, ok);
        const m = loadMetric();
        m.answered += 1;
        if (ok) m.correct += 1;
        saveMetric(m);
        if (ok) sessionCorrect += 1;
      }
      if (!ok) {
        sessionWrong.add(card.id);
        session = hoiLai(session, muc);
      }
      content.querySelectorAll<HTMLButtonElement>(".quiz-option").forEach((b) => {
        b.disabled = true;
        if (b.dataset.v === card.correct) b.classList.add("quiz-right");
        else if (b === btn) b.classList.add("quiz-wrong");
      });
      const fb = document.getElementById("quiz-feedback");
      if (fb)
        fb.innerHTML = `<p>${ok ? "Chính xác." : `Đáp án đúng: <b>${esc(card.correct)}</b>`}</p>${card.giaiThich ? `<p>${esc(card.giaiThich)}</p>` : ""}
          <button id="quiz-next" type="button">Câu tiếp theo →</button>`;
      document.getElementById("quiz-next")?.addEventListener("click", renderQuestion);
    }),
  );
}

export function initQuiz(geojsonUrl: string): void {
  dataUrl = geojsonUrl;
  document.getElementById("quiz-btn")?.addEventListener("click", () => {
    const panel = document.getElementById("quiz-panel");
    if (!panel) return;
    showOnly("quiz-panel");
    const content = document.getElementById("quiz-content");
    if (content && !cards.length)
      content.innerHTML = `<p class="muted">Đang chuẩn bị câu hỏi…</p>`;
    void buildCards()
      .then(() => {
        session = [];
        sessionTotal = 0;
        renderQuestion();
      })
      .catch(() => {
        const c = document.getElementById("quiz-content");
        if (c)
          c.innerHTML = `<p class="muted">Không tải được ngân hàng câu hỏi — vui lòng kiểm tra kết nối và thử lại.</p>`;
      });
  });
  document.getElementById("quiz-close")?.addEventListener("click", () => {
    const panel = document.getElementById("quiz-panel");
    if (panel) panel.hidden = true;
  });
}
