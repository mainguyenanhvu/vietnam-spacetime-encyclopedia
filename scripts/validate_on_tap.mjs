// Cổng cho lịch ôn (src/on-tap.ts): tiến độ SM-2 cũ giữ nguyên sau khi chuyển, thứ tự
// phiên ôn đúng, câu sai được hỏi lại sau ba câu.
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const goc = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ra = await build({ entryPoints: [path.join(goc, "src/on-tap.ts")], bundle: true, write: false, format: "esm", platform: "node", logLevel: "error" });
const O = await import(`data:text/javascript;base64,${Buffer.from(ra.outputFiles[0].text).toString("base64")}`);
const NAY = "2026-12-30";

const kiem = {
  "bản ghi SM-2 giữ ngày đến hạn, số lần ôn và khoảng cách"() {
    const cu = { ef: 2.6, reps: 4, interval: 20, due: "2027-01-05" };
    const n = O.docNho(cu);
    assert.deepEqual([n.due, n.lan, n.s, n.luc], ["2027-01-05", 4, 20, "2026-12-16"]);
    assert.deepEqual(O.docNho(JSON.parse(JSON.stringify(n))), n);
    assert.ok(O.docNho({ ...cu, ef: 1.3 }).d > O.docNho({ ...cu, ef: 2.8 }).d);
  },
  "bản ghi hỏng bị bỏ, bản ghi khác vẫn đọc được"() {
    assert.deepEqual(Object.keys(O.docKhoNho({ a: { due: "x" }, b: null, c: { ef: 2.5, reps: 1, interval: 1, due: NAY } })), ["c"]);
  },
  "khả năng nhớ bằng 90% khi số ngày bằng độ bền"() {
    const n = { s: 10, d: 5, luc: "2026-12-20", due: NAY, lan: 1, quen: 0 };
    assert.ok(Math.abs(O.khaNangNho(n, NAY) - 0.9) < 1e-9);
    assert.equal(O.khaNangNho({ ...n, luc: NAY }, NAY), 1);
  },
  "trả lời đúng thì giãn ra, trả lời sai thì gần lại"() {
    const cu = O.docNho({ ef: 2.5, reps: 3, interval: 10, due: NAY });
    const [dung, sai] = [O.lichOnMoi(cu, true, NAY), O.lichOnMoi(cu, false, NAY)];
    assert.ok(dung.s > cu.s && dung.due > "2027-01-09", dung.due);
    assert.ok(sai.s < cu.s && sai.due > NAY && sai.due < "2027-01-09", sai.due);
    assert.deepEqual([dung.quen, sai.quen, dung.luc], [0, 1, NAY]);
  },
  "phiên ôn: dễ quên nhất lên đầu, xen kẽ thời kỳ, câu mới ở sau"() {
    const n = (s, luc, due = NAY) => ({ s, d: 5, luc, due, lan: 1, quen: 0 });
    const ds = [
      { the: "moi", nhom: "A" },
      { the: "a-nho-hon", nhom: "A", nho: n(10, "2026-12-20") },
      { the: "a-quen", nhom: "A", nho: n(1, "2026-12-01") },
      { the: "b", nhom: "B", nho: n(20, "2026-12-15") },
      { the: "a-quen-nhi", nhom: "A", nho: n(2, "2026-12-01") },
      { the: "chua-han", nhom: "B", nho: n(1, "2026-12-01", "2026-12-31") },
    ];
    assert.deepEqual(O.phienOn(ds, 10, NAY).map((m) => m.the), ["a-quen", "b", "a-quen-nhi", "a-nho-hon", "moi"]);
    assert.deepEqual(O.phienOn(ds, 2, NAY).map((m) => m.the), ["a-quen", "a-quen-nhi"]);
  },
  "câu sai quay lại sau ba câu, hoặc ở cuối khi phiên còn ngắn"() {
    assert.deepEqual(O.hoiLai([1, 2, 3, 4], 0), [1, 2, 3, 0, 4]);
    assert.deepEqual(O.hoiLai([1], 0), [1, 0]);
  },
  "đường học tính theo khối mười câu"() {
    assert.deepEqual(O.duongHoc([...Array(10).fill(0), ...Array(5).fill(1), ...Array(5).fill(0), 1]), [0, 0.5]);
  },
};
let hong = 0;
for (const [ten, chay] of Object.entries(kiem)) {
  try {
    chay();
  } catch (e) {
    hong++;
    console.error(`❌ ${ten}\n   ${e.message}`);
  }
}
if (hong) process.exit(1);
console.log(`✅ validate_on_tap: ${Object.keys(kiem).length} kiểm thử lịch ôn`);
