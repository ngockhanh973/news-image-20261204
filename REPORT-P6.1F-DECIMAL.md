# REPORT — P6.1f decimal-separator micro-fix (P6.1f-decimal)

- Bounty: news-image-20261204 — "Sum up 4 December's world news in one image" ($100)
- Base: P6.1f, commit `d889aff` (branch `p6.1f-quickfix`), image sha256
  `d9544ee826962be20339841248770f2fa51e8fe162c92504f5016d468286f46d` (436.972 B)
- New image: `output/entry.png`, sha256
  `18b36911c58ef4b0b84601c49da3d002a0d6411ddb1e00c53c5d09f6a7dde83b` (436.962 B)
- Method: pixel surgery, scripts written fresh in this session
  (`surgery-p61f-decimal.mjs` + `verify-p61f-decimal.mjs`). No redraw,
  no font drawn, no draw-*.mjs read/copied. Method only (block snapshot +
  erase + paste) follows surgery-p61f.mjs.
- Time: 05:11–05:20 VN 06/12/2026 (entries close 07:00 VN — ~1h40m left)

## Authorship / record

- `makefun record --competition news-image-20261204` attempted BEFORE any
  file was written → **CLI not found in this shell** (`makefun: command
  not found`; searched /opt/hatch/bin, ~/.local/bin, npm global, home
  tree). Log: `/tmp/p61f-decimal-record.log`. Not a blocker: prior runs
  (P6/P6.1/P6.1f) documented record → HTTP 400 "does not take recorded
  transcripts" for this competition — entries are submitted as transcript
  bundles.
- Builder session JSONL (for the submit bundle):
  `/home/hatch/agents/agent-b188183e-3e3a-4e39-b21b-bcab8715a4ad/sessions/b188183e-3e3a-4e39-b21b-bcab8715a4ad.jsonl`
- Worktree note: branch `p6.1f-quickfix` was already checked out in the
  existing worktree `news-image-20261204-p61f-wt` (at d889aff), so a second
  `git worktree add` on the same branch was impossible — work was done in
  that existing worktree instead. Repo chính (`p4b-nvidia`) untouched.

## The fix — 3 separators only, values unchanged

Strip was European-style; the rest of the page is US-style ("rate 4.0%"
card 5, "5.01%" card 10, "−6,000" timeline, "+86,000" body). Only the
separator glyph changes, no number changes:

1. Cell 4 "−6.000" → **"−6,000"** (period → comma)
2. Cell 5 "4,0%" → **"4.0%"** (comma → period)
3. Cell 6 "−5,01%" → **"−5.01%"** (comma → period)

Strip now reads: **2, 64, 5, −6,000, 4.0%, −5.01%, 23** (pin order kept).

## Coordinates (measured from P6.1f pixels, probe-p61f-decimal.mjs)

- Strip bg #fffdf6. Period ink cell 4: x497..501 y119..123 (5×5).
  Comma ink cell 5: x636..640 y120..126 (inside 6×8 block x636..641
  y119..126). Comma ink cell 6: x776..780 y120..126 (inside 6×8 block
  x776..781 y119..126). Cell-5 and cell-6 comma blocks are pixel-identical.
- Neighbour gaps verified by probe: cell 4 "6" ends x493, "0" starts
  x505; cell 5 "4" ends x632, "%" starts x644; cell 6 left digit ends
  x772, "%" starts x785. All erase/draw boxes stay inside the gaps.
- New marks are pixel blocks copied from THIS P6.1f image (period block
  from cell 4, comma block from cell 5) — glyphs byte-identical to the
  marks already on the page. All 3 source blocks snapshotted into small
  canvases BEFORE any erase/draw (sources and destinations share one
  image); old mark erased with strip bg #fffdf6 over its full block first.
- Change boxes (erase ∪ draw): A cell 4 x496..503 y118..127;
  B cell 5 x635..642 y118..127; C cell 6 x775..782 y118..127.
- Destinations: comma → x497..502 y119..126 (cell 4); period →
  x636..640 y119..123 (cell 5); period → x776..780 y119..123 (cell 6).

## Verify (verify-p61f-decimal.mjs — all checks green)

- Determinism: surgery run 2× → byte-identical (`18b36911…`, 436.962 B).
- Diff new vs P6.1f source: **96 px changed (32 + 32 + 32), 0 px outside
  the 3 boxes.**
- New marks measured: cell 4 comma ink x497..501 y120..126; cell 5
  period ink x636..640 y119..123; cell 6 period ink x776..780 y119..123.
  Old comma tails (y124..126, cells 5/6) gone.
- Flanking digits unchanged (ink bbox identical old vs new): "6"/"0"
  cell 4, "4"/"%" cell 5, left digit/"%" cell 6.
- Visual crop checked by eye: strip reads "2¹ 64² 5⁴ −6,000⁵ 4.0%⁵
  −5.01%¹⁰ 23¹³" with labels + pin superscripts intact.
- Registry unchanged — proven by 0 px diff outside the 3 boxes:
  43 story, ALSO 28 items, tally 43, timeline, map + pins 1–15, headline
  #7 "TO 23 YEARS", pills #14 OFFICIAL / #15 CONFIRMED all untouched.
- 300px version: `~/workspace/makefun/news-image-20261204-p6.1f-work/entry-p61f-dec-18b36911-300px.png`
  (sha256 `0e4be7c2e5318ed0b496f0b465bcfc8e97643239a2f6d3b7aee590bf7e528f67`).

## Files

- Work dir: `~/workspace/makefun/news-image-20261204-p6.1f-work/`
  (`probe-p61f-decimal.mjs`, `entry-p61f-dec-18b36911.png`,
  `entry-p61f-dec-18b36911-300px.png`, `crop-strip-p61f-dec.png`)
- Repo (branch `p6.1f-quickfix`): `output/entry.png`,
  `REPORT-P6.1F-DECIMAL.md`, `surgery-p61f-decimal.mjs`,
  `verify-p61f-decimal.mjs`

## KHÔNG nộp

Only build + verify + commit + push. Parent handles submit.
