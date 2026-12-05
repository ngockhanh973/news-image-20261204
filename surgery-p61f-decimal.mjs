// surgery-p61f-decimal.mjs — decimal-separator micro-fix on P6.1f
// (news-image-20261204). Pixel surgery only: 3 separators in the 7-number
// strip are switched from European style back to US style, matching the
// rest of the page ("rate 4.0%" card 5, "5.01%" card 10, "-6,000"
// timeline, "+86,000" body). NO numeric value changes, nothing else moves.
//
//   cell 4 "-6.000" -> "-6,000"   (period  -> comma)
//   cell 5 "4,0%"   -> "4.0%"     (comma   -> period)
//   cell 6 "-5,01%" -> "-5.01%"   (comma   -> period)
//
// Coordinates measured from the P6.1f pixels themselves by
// probe-p61f-decimal.mjs (work dir) — NOT copied from the brief blindly:
//   strip bg #fffdf6; numbers y110..126; separators sit on y119..126.
//   cell 4 period ink: x497..501 y119..123 (5x5 block, "#####" x5 rows).
//   cell 5 comma  ink: x636..640 y120..126 (inside 6x8 block x636..641
//     y119..126, top row blank/antialiased only).
//   cell 6 comma  ink: x776..780 y120..126 (inside 6x8 block x776..781
//     y119..126, same shape as cell 5).
//   Neighbour gaps (verified by probe): cell 4 "6" ends x493, next "0"
//     starts x505; cell 5 "4" ends x633, "%" starts x644; cell 6 left
//     digit ends x772, "%" starts x785. Every erase/draw box below stays
//     inside those gaps, so no digit, divider, label, superscript or red
//     rule pixel is touched.
//
// Method: the new marks are pixel blocks copied from THIS SAME P6.1f
// image (period block from cell 4, comma block from cell 5), so the glyphs
// are byte-identical to the marks already on the page — no font is drawn.
// Safety order: all 3 source blocks are snapshotted into small canvases
// FIRST (sources and destinations live in the same image), and only then
// is anything erased or drawn. The erase fills strip bg #fffdf6 over the
// old mark's full block before the new mark is pasted.
//
// Input : P6.1f image, sha256 d9544ee8... (asserted before any write).
// Output: output/entry.png in this worktree + a sha-versioned copy in the
//         work dir. Deterministic: two runs -> byte-identical PNG.
// Run: node surgery-p61f-decimal.mjs

import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const { createCanvas, loadImage } = require(
  "/home/hatch/workspace/makefun/news-image-20261204/node_modules/@napi-rs/canvas",
);

const WORK = "/home/hatch/workspace/makefun/news-image-20261204-p6.1f-work";
const SRC = `${WORK}/entry-p6.1f-d9544ee8.png`;
const OUT = "/home/hatch/workspace/makefun/news-image-20261204-p61f-wt/output/entry.png";
const EXPECTED_SRC_SHA =
  "d9544ee826962be20339841248770f2fa51e8fe162c92504f5016d468286f46d";

const W = 1024;
const H = 1024;
const STRIP_BG = "#fffdf6";

// --- input guard: refuse to touch anything unless the source is P6.1f ---
const srcBytes = readFileSync(SRC);
const srcSha = createHash("sha256").update(srcBytes).digest("hex");
if (srcSha !== EXPECTED_SRC_SHA) {
  throw new Error(`source sha mismatch: got ${srcSha}, want ${EXPECTED_SRC_SHA}`);
}
console.log(`source OK: ${SRC} (sha256 ${srcSha.slice(0, 8)}..., ${srcBytes.length} B)`);

const orig = await loadImage(SRC);
const canvas = createCanvas(W, H);
const ctx = canvas.getContext("2d");
ctx.drawImage(orig, 0, 0);

// --- snapshot the 3 source blocks FIRST (before any erase/draw) ---
// Period: cell 4, 5x5 at (497,119). Comma: cell 5, 6x8 at (636,119);
// comma #2: cell 6, 6x8 at (776,119) — snapshotted to confirm it matches.
const snap = (sx, sy, w, h) => {
  const c = createCanvas(w, h);
  c.getContext("2d").drawImage(orig, sx, sy, w, h, 0, 0, w, h);
  return c;
};
const periodBlock = snap(497, 119, 5, 5);
const commaBlock5 = snap(636, 119, 6, 8);
const commaBlock6 = snap(776, 119, 6, 8);
const same = (a, b) =>
  Buffer.from(a.toBuffer("image/png")).equals(Buffer.from(b.toBuffer("image/png")));
console.log(`snapshots taken: period 5x5 @497,119; comma 6x8 @636,119; comma 6x8 @776,119`);
console.log(`comma cell5 == comma cell6 (same glyph): ${same(commaBlock5, commaBlock6)}`);

// --- cell 4: "-6.000" -> "-6,000" ---
// Erase the period block + 1px margin: x496..503 y118..127.
// ("6" ends x493, "0" starts x505 — both clear of the erase.)
// Paste the cell-5 comma block at x497..502 y119..126 (same x as the
// period, tail drops to y126 exactly like the commas in cells 5/6).
ctx.fillStyle = STRIP_BG;
ctx.fillRect(496, 118, 8, 10);
ctx.drawImage(commaBlock5, 497, 119);
console.log('cell 4: period @497..501 y119..123 -> comma @497..502 y119..126 ("-6,000")');

// --- cell 5: "4,0%" -> "4.0%" ---
// Erase the comma block + 1px margin: x635..642 y118..127.
// ("4" ends x633, "%" starts x644 — both clear.)
// Paste the period block at x636..640 y119..123.
ctx.fillStyle = STRIP_BG;
ctx.fillRect(635, 118, 8, 10);
ctx.drawImage(periodBlock, 636, 119);
console.log('cell 5: comma @636..641 y119..126 -> period @636..640 y119..123 ("4.0%")');

// --- cell 6: "-5,01%" -> "-5.01%" ---
// Erase the comma block + 1px margin: x775..782 y118..127.
// (left digit ends x772, "%" starts x785 — both clear.)
// Paste the period block at x776..780 y119..123.
ctx.fillStyle = STRIP_BG;
ctx.fillRect(775, 118, 8, 10);
ctx.drawImage(periodBlock, 776, 119);
console.log('cell 6: comma @776..781 y119..126 -> period @776..780 y119..123 ("-5.01%")');

const png = canvas.toBuffer("image/png");
writeFileSync(OUT, png);
const sha = createHash("sha256").update(png).digest("hex");
const versioned = `${WORK}/entry-p61f-dec-${sha.slice(0, 8)}.png`;
writeFileSync(versioned, png);
console.log("wrote", OUT, `(${png.length} bytes, sha256 ${sha})`);
console.log("wrote", versioned);
