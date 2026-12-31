# vietnam_encyclopedia — project guide for Claude Code

**Bách khoa Việt Nam — Không gian & Thời gian.** An open-source educational site: Vietnam's territorial history on an interactive map, from Văn Lang – Âu Lạc through the dynasties to the 2025 reorganisation into 34 provinces/cities. Drag the timeline → administrative boundaries change; click a province → its full encyclopedia page.

> Read this file first (the map). **`PLAN.md` is the single plan file** — it holds everything still to do. Finished work moves to `RELEASE.md`. Superseded plans live in `docs/lich-su/`; read them for decision history, **never for current numbers**.

---

## 🔴 Content invariants — non-negotiable, check before any data edit

1. **Sovereignty.** Quần đảo **Hoàng Sa** and quần đảo **Trường Sa** are Vietnamese territory and must be rendered on **every map, in every period**. A map layer, style change, or bbox crop that drops them is a release blocker, not a styling detail.
2. **Legal compliance.** Content follows Vietnamese law, including **Luật Đo đạc và Bản đồ 2018**. Boundary rendering is a legal surface, not just a visual one.
3. **Mandatory citation.** For relics, a Buddhist journal, a museum page or a local tourism portal may be the sole source (owner decision 2026-12-31). Every data entry carries a `sources[]` field pointing to an official source — Cổng TTĐT Chính phủ, Tổng cục Thống kê, NXB Chính trị quốc gia Sự thật, NXB Giáo dục, Viện Sử học. **An entry without `sources[]` does not ship.** Never invent a date, a decree number, or a population figure to fill a gap — leave it empty and flag it.
4. **Historical accuracy over narrative appeal.** Where sources conflict (see `docs/ranh-gioi-1887-1895-phan-quyet.md`), present the conflict; do not silently pick the tidier version.
5. **Sensitive entries** are tracked in `docs/section9-sensitive.json` — read it before editing anything it lists. The file is a flat array of `{file, id, ten, tang}`; `tang` is the sensitivity tier:

   | Tầng | Nghĩa |
   |---|---|
   | **T1** | Mới mất (2024–2026) |
   | **T2** | Chiến tranh · chính trị · nguyên lãnh đạo |
   | **T3** | Bán-huyền sử · thần tích |
   | **T4** | Đánh giá phức tạp (thuộc địa, án oan) |
   | **T5** | Trùng tên, rủi ro nhận nhầm người |
   | **T6** | Trẻ vị thành niên **còn sống**, nêu tên thật |

   **T6 mở 2026-08-27 theo quyết định của chủ dự án** (lớp `thieu-nien-anh-hung`: học sinh còn sống, họ tên + trường + ngày + địa điểm — cho publish). Đó là **tiền lệ áp cho mọi lớp**: lớp nào sắp thêm người còn sống có định danh thì xếp T6 và trỏ về quyết định này, **đừng hỏi lại**.

   T1–T5 vốn chỉ được định nghĩa trong `docs/lich-su/four-track-plan.md` — một file đã bị thay thế, và một agent đã mất công đi tra mới thấy. Chép về đây 2026-08-28 để định nghĩa nằm ở chỗ còn hiệu lực.

## Stack

- **Vite 5 + TypeScript 5.6**, ES modules, Node ≥ 20.
- **MapLibre GL JS 4.7** — interactive map, deliberately no API key and no vendor lock-in.
- **Three.js 0.185** (pinned exactly, with matching `@types/three`) — 3D reconstructions, landmarks, ocean.
- **Static JSON/GeoJSON in-repo. No backend.** This is what keeps hosting free — do not introduce a server dependency without saying so explicitly.

## Commands

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # tsc && vite build → dist/
npm run preview
npm run validate   # node scripts/run_validators.mjs — data integrity
```

`npm run validate` is the project's own data gate. **Run it after any change under the data files**, and treat a failure as blocking.

## Layout

- `src/` — flat TS modules by feature: `timeline`, `quocgia`, `panels`, `search`, `story`, `journey`, `battle`, `quiz`, `olympia`, and the 3D set (`models3d`, `landmarks3d`, `figures3d`, `ocean3d`).
- Large screens (`man-hinh.ts` frame + `ray-dieu-huong.ts` nav rail): `nhan-vat.ts` (people), `hoc.ts` (lessons), `truyen.ts` + `truyen-canh.ts` (illustrated tales; scenes drawn from keywords in the text). `mo-hinh.ts` (3D models). Routes: `#nhan-vat[/id]`, `#hoc[/bài]`, `#truyen[/id]`, `#mo-hinh[/id]`.
- Campaign films: `phim-sa-ban.ts` (`#phim[/id]`) plays what `src/phim/` builds from the battle data (`kich-ban` script → `canh` frame, `bo-ve` drawing, `am-thanh` sound); `npm run phim -- <id>` exports MP4 to `phim-xuat/` (git-ignored, about 17 minutes a film).
- Film terrain: `public/data/battles-dia-hinh/<id>.png` + `_index.json` (real relief, water, forest; built by `scripts/build_dia_hinh_tran.mjs`, anchors in `scripts/dia-hinh-tran-neo.json`), read by `src/phim/dia-hinh-that.ts`, painted by `nen-that.ts`. A new battle needs `node scripts/build_dia_hinh_tran.mjs <id>`. The film prints what is measured and what is illustration (`ghiDiaHinh` in `canh.ts`); keep that text true.
- Film figures: `src/phim/{hinh-quan,hinh-khi-tai,hinh-cong-trinh,mo-hinh-phim}.ts` draw dress, weapons and buildings by period; sources are in `public/data/phim/hinh.json` (`node scripts/build_hinh_phim.mjs`). Every label on a film or sa đồ goes through `xepNhan` in `src/phim/nhan.ts`. A conflict between sources is written for readers in the battle field `ghi_chu_dich`.
- Old city sheets: `pho-xua.ts` (`#pho-xua[/<city>/<year>[/<place>]]`) reads `public/data/pho-xua/`, built by `node scripts/build_pho_xua.mjs` from `scripts/pho-xua-chot.json`; the screen prints the measured error of each sheet.
- Film series: `public/data/phim/loat.json` (16 series; gate `validate_loat_phim.mjs`). `DoDai` in `kich-ban.ts` picks the full or the one-minute script; `npm run phim -- <id> --ngan` exports the short one.
- Reigns inside a period: `TRIEU_DAI` in `src/main.ts` (strip `#chon-trieu`); old units in `public/data/geo/don-vi-hanh-chinh-xua.json` carry the reign as `ky_id`, regions are built by `node scripts/build_vung_don_vi_xua.mjs`. The regions colour present-day provinces from historical texts and are not surveyed borders (owner decision 2026-12-31).
- Topographic sheet index: `to-dia-hinh.ts` (Library tab) reads `media/to-dia-hinh.json`, built by `scripts/build_to_dia_hinh.mjs` from Sudoc and BnF open metadata. Never copy the CartoMundi catalogue.
- Boundary change between periods: `bien-hinh.ts` morphs the shapes on both maps and prints that intermediate frames are illustration; keep that line (owner decision 2026-12-31).
- Costumes: `trang-phuc.ts` (`#trang-phuc[/<id>]`) draws `public/data/trang-phuc/54-dan-toc.json` through `trang-phuc-ve.ts` (gate `validate_trang_phuc.mjs`); hatching marks a colour the source does not give. The owner approved all 54 on 2026-12-31: a changed drawing needs a new approval.
- Questions: `vi-sao.ts` (`#vi-sao[/<id>[/<step>]]`, `#vi-sao/nguon-khac`) reads `public/data/vi-sao/vi-sao.json` (gate `validate_vi_sao.mjs`). `ngay-nay.ts` draws the front-page daily block from `_index/ngay-nay.json` (`node scripts/build_ngay_nay.mjs`, part of `npm run build:index`), which also holds the list of source conflicts.
- Review schedule: `on-tap.ts` (FSRS-6), used by `quiz.ts` and `hoc.ts`.
- Map frame: `khung-ban-do.ts` (period buttons, names under the slider, «Toàn cảnh thời kỳ» panel). The panel plays OpenUI Lang programs from `_index/thoi-ky.json` (`node scripts/build_thoi_ky.mjs`, rerun after any battle, people, event or model change). Relief images for the no-WebGL map: `public/images/nen-dia-hinh/` (`scripts/build_nen_dia_hinh.mjs`); they carry no text and no boundary.
- Other screens: `hoi-su-lieu.ts` (`#hoi`, OpenUI Lang rendered by `src/openui/`), `thi-thu.ts` (`#thi`), `bao-tang.ts` (`#bao-tang`), `tieu-su.ts` (`#bac-ho`, `#co-gi-moi`), `to-ban-do.ts` (`#ban-do-xua/<id>[@x,y,w]`), `tinh-trang.ts` (`#du-lieu`). Then/now comparison: `so-sanh-ban-do.ts` on the WebGL map, `xua-nay.ts` without WebGL.
- 3D models: `khung-3d.ts` is the one viewer; it uses WebGL when hardware WebGL exists and `ve-mem-3d.ts` (CPU rasteriser) otherwise, so a new model must stay light enough for the CPU path. Builders: `mo-hinh-di-san.ts` (from `khoi-3d.ts` parts), `figures3d.ts`, `models3d.ts`. A new model also needs a line in `scripts/mo-hinh-chot.mjs`, then `node scripts/build_mo_hinh.mjs`.
- People without a known place go in `public/data/figures/nhan-vat-bo-sung.json` (no lon/lat required); people with a place stay in their overlay. `build_nhan_vat.mjs` merges both into `_index/nhan-vat.json`, which the «Nhân vật» screen reads. Role, sex, period and same-person merges that cannot be derived from the entry are fixed by hand in `scripts/nhan-vat-chot-tay.mjs`; the build stops when a key there no longer exists.
- `scripts/` — validators and data tooling.
- `docs/` — `image-generation-spec.xml`, `section9-sensitive.json`, `ranh-gioi-1887-1895-phan-quyet.md`, `references/`, `research/`. Superseded material is under `docs/lich-su/`.
- `public/` · `dist/` (generated) · `.github/`

**Do not create new `*-plan.md` files.** One plan file, `PLAN.md`, is the rule.

## Before you search or edit data

Read `public/data/_index/catalog.json` first — one file per data file, with entry count, wrapper shape, source-field name, and a one-line description. Then `public/data/_index/entries-index.json` for entry-level lookup (~4.500 entries, flat) and its `trung_ten` / `trung_toa_do` blocks for duplicate detection. Open the source JSON only once you have narrowed the target. Globbing 98 files blind is the thing these indexes exist to replace.

Both are generated: `npm run build:index` (or `node scripts/build_catalog.mjs && node scripts/build_entries_index.mjs`); people changes also need `node scripts/build_nhan_vat.mjs && node scripts/build_mo_hinh.mjs` first, and `node scripts/build_thoi_ky.mjs` after. `validate_catalog_freshness.mjs` fails the data gate if they drift from the real files — regenerate rather than hand-editing them.

## Verification — what proves a change works

| Change | Proof |
|---|---|
| Data (JSON/GeoJSON) | `npm run validate` **plus** load the affected period in the browser and confirm the boundary renders. |
| Map / boundary rendering | Open the map at that period and **visually confirm Hoàng Sa + Trường Sa are present**. A passing build proves nothing here. |
| 3D scene | Render it; check the console is clean and it does not tank frame rate on a mid laptop. |
| Boundary change between periods, map captions | `npm run verify:bienhinh`; it also fails when a caption or the reign strip overlaps either archipelago label. |
| Film or sa đồ label, drawing | `npm run verify:nhanphim [-- <id> …] [--sa-do] [--ngan]`, then look at one scene of an affected battle. |
| Any build | `npm run build` — this runs `tsc`, so a type error fails the build. |
| CSS colour / theme token | `npm run verify:tuongphan` (all three modes), then look at its screenshots (`TP_ANH=<dir>`). It measures HTML + SVG text, hover/focus states and focus rings — not icons or other shapes. Headless Chrome has no page focus: screenshotting `:focus-visible` needs `Emulation.setFocusEmulationEnabled`. |

Per the global rule: a green `tsc` is not evidence the map is correct. Look at it.

## Conventions

- Source fields: `nguon[]` in an entry, `sources[]` at file level; GeoJSON property keys are snake_case without diacritics. `validate_ten_truong.mjs` rejects other names.
- Vietnamese for all user-facing strings, place names, and content. Keep proper diacritics — a stripped-diacritic name is a data error.
- Dates ISO 8601 in data; Vietnamese display formatting in UI.
- Three.js version is pinned exactly on purpose; keep `three` and `@types/three` in lockstep.
- Git: ad-hoc project — commit logical chunks and report, push freely, ask before opening a PR. Branch prefixes `feat/`, `fix/`, `chore/`, `docs/`.
