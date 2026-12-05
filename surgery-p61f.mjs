// surgery-p61f.mjs — pixel surgery on the P6.1 front page (news-image-20261204).
//
// Input : the committed P6.1 picture (commit 317723f, sha256
//         d38b2f44...1952). Output: the P6.1f picture — the SAME page with
//         exactly three regions repainted:
//   1. Card 7 headline: "YOON TERM / CUT ON APPEAL" -> "YOON TERM CUT /
//      TO 23 YEARS". Old lines erased with card bg #fffdf7 over
//      x524..668 y416..445; new lines drawn in the measured headline face
//      (DejaVu Serif Bold 13px, horizontal scale 0.9, ink #1c2430,
//      baselines 429/443, x525) — the face whose IoU vs the original ink
//      is 0.64/0.70 per line and whose L1 bbox matches exactly.
//   2. Strip: 7 number cells re-ordered to pin order 2, 64, 5, -6.000,
//      4,0%, -5,01%, 23. Whole cell interiors (y95..145) are copied as
//      pixel blocks from the ORIGINAL snapshot (cell5->2, cell2->3,
//      cell3->4, cell4->5; cells 1/6/7 stay). Then the decimal separators
//      are swapped with pixel blocks from the original: the original
//      period (x493..497 y119..123) replaces the comma in new cell 4
//      ("-6,000" -> "-6.000"); the original comma (x355..360 y119..126)
//      replaces the periods in new cell 5 ("4.0%" -> "4,0%") and cell 6
//      ("-5.01%" -> "-5,01%"). Every other strip pixel is untouched:
//      dividers, red rule, labels move with their numbers.
//   3. Pills (option b): card 14 "FORGED" -> "OFFICIAL", card 15
//      "GAME 9" -> "CONFIRMED" — both words already in the legend.
//      Old text erased with pill white #ffffff over its ink bbox only;
//      new text drawn in the measured pill face (DejaVu Sans Bold,
//      standard 9.5px, red #c8102e, baseline 528), shrunk by machine to
//      fit each pill box with >=2px margins. Pill position, size, bg
//      and outline are untouched.
// Every other pixel is copied verbatim from P6.1.
//
// Deterministic: no dates, no randomness, no network. Two runs produce
// byte-identical PNGs. Run: node surgery-p61f.mjs

import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const { createCanvas, GlobalFonts, loadImage } = require(
  "/home/hatch/workspace/makefun/news-image-20261204/node_modules/@napi-rs/canvas",
);

const FD = "/usr/share/fonts/truetype/dejavu";
GlobalFonts.registerFromPath(`${FD}/DejaVuSerif-Bold.ttf`, "Serif", { weight: 700 });
GlobalFonts.registerFromPath(`${FD}/DejaVuSans-Bold.ttf`, "Sans", { weight: 700 });

const WORK = "/home/hatch/workspace/makefun/news-image-20261204-p6.1f-work";
const REPO = "/home/hatch/workspace/makefun/news-image-20261204";
const SRC = `${WORK}/entry-p6.1-orig.png`;
const OUT = `${REPO}/output/entry.png`;

const W = 1024;
const H = 1024;

const STRIP_BG = "#fffdf6";
const CARD_BG = "#fffdf7";
const PILL_WHITE = "#ffffff";
const HEADLINE_INK = "#1c2430";
const PILL_RED = "#c8102e";

const srcBytes = readFileSync(SRC);
const orig = await loadImage(SRC);
const canvas = createCanvas(W, H);
const ctx = canvas.getContext("2d");
ctx.drawImage(orig, 0, 0);

// ---------- Fix 2a: strip cell re-order (pixel-block copies from ORIGINAL) ----------
// Cells (x-ranges measured from dividers): 1:[12,153] 2:[156,296] 3:[299,439]
// 4:[441,581] 5:[584,724] 6:[727,867] 7:[870,1011]; content rows y95..145.
// New order: 1<-1, 2<-5 (64 Papua), 3<-2 (5 Sarov), 4<-3 (-6,000 jobs),
// 5<-4 (4.0% jobless), 6<-6, 7<-7. Copies read from `orig`, never the canvas.
{
  const copy = (sx, dx, w) => ctx.drawImage(orig, sx, 95, w, 51, dx, 95, w, 51);
  copy(584, 156, 141); // cell 5 -> cell 2
  copy(156, 299, 141); // cell 2 -> cell 3
  copy(299, 441, 141); // cell 3 -> cell 4
  copy(441, 584, 141); // cell 4 -> cell 5
  console.log("strip: 4 cell blocks moved (5->2, 2->3, 3->4, 4->5)");
}

// ---------- Fix 2b: decimal separators (pixel blocks from ORIGINAL) ----------
// Period source: orig cell 4 "4.0%" x493..497 y119..123. Comma source:
// orig cell 3 "-6,000" x355..360 y119..126.
{
  ctx.fillStyle = STRIP_BG;
  // new cell 4 "-6,000" -> "-6.000": comma now at x497..502 y119..126
  ctx.fillRect(496, 118, 8, 10);
  ctx.drawImage(orig, 493, 119, 5, 5, 497, 119, 5, 5);
  // new cell 5 "4.0%" -> "4,0%": period now at x636..640 y119..123
  ctx.fillRect(635, 118, 7, 7);
  ctx.drawImage(orig, 355, 119, 6, 8, 636, 119, 6, 8);
  // cell 6 "-5.01%" -> "-5,01%": period at x777..781 y119..123
  ctx.fillRect(776, 118, 7, 7);
  ctx.drawImage(orig, 355, 119, 6, 8, 776, 119, 6, 8);
  console.log("strip: separators swapped (cell4 comma->period, cell5+6 period->comma)");
}

// ---------- Fix 1: card 7 headline ----------
// Erase old lines (kicker ends y414, body starts y455 — clear of both).
// New lines: DejaVu Serif Bold 13px, scaleX 0.9, baselines 429/443, x525.
{
  ctx.fillStyle = CARD_BG;
  ctx.fillRect(524, 416, 145, 30); // x524..668, y416..445
  ctx.fillStyle = HEADLINE_INK;
  ctx.font = "700 13px Serif";
  ctx.textBaseline = "alphabetic";
  const l1 = "YOON TERM CUT";
  const l2 = "TO 23 YEARS";
  const w1 = ctx.measureText(l1).width * 0.9;
  const w2 = ctx.measureText(l2).width * 0.9;
  console.log(`headline: "${l1}" ${w1.toFixed(1)}px, "${l2}" ${w2.toFixed(1)}px (box 525..666 = 142px)`);
  if (w1 > 141 || w2 > 141) throw new Error("headline overflows its box");
  ctx.save();
  ctx.translate(525, 429);
  ctx.scale(0.9, 1);
  ctx.fillText(l1, 0, 0);
  ctx.restore();
  ctx.save();
  ctx.translate(525, 443);
  ctx.scale(0.9, 1);
  ctx.fillText(l2, 0, 0);
  ctx.restore();
}

// ---------- Fix 3: pills 14/15 (option b) ----------
// Pill boxes measured from white extents: 14: x783..838 y518..530 (+tail),
// 15: x960..1006 y518..530. Old red text ink bboxes: 14: x796..832 y521..527,
// 15: x966..1000 y521..527. New text: DejaVu Sans Bold, standard 9.5px,
// red #c8102e, baseline 528, shrunk by machine to fit inner width - 4px.
{
  const measureInk = (text, size) => {
    const c = createCanvas(200, 30);
    const g = c.getContext("2d");
    g.font = `700 ${size}px Sans`;
    return g.measureText(text).width;
  };
  const fixPill = (label, pillX0, pillX1, oldX0, oldX1, newText) => {
    // inner width at text rows: pill edges minus 2px each side
    const inner = pillX1 - pillX0 + 1 - 4;
    let size = 9.5;
    while (size > 5 && measureInk(newText, size) > inner) size -= 0.25;
    // erase old text only (white pill bg)
    ctx.fillStyle = PILL_WHITE;
    ctx.fillRect(oldX0 - 1, 520, oldX1 - oldX0 + 3, 9); // y520..528
    // draw centred on pill centre, baseline 528
    const cx = (pillX0 + pillX1) / 2;
    const tw = measureInk(newText, size);
    ctx.fillStyle = PILL_RED;
    ctx.font = `700 ${size}px Sans`;
    ctx.textBaseline = "alphabetic";
    ctx.fillText(newText, cx - tw / 2, 528);
    console.log(`pill ${label}: "${newText}" @${size}px width ${tw.toFixed(1)} (inner ${inner}px, pill x${pillX0}..${pillX1})`);
    return size;
  };
  fixPill("14", 783, 838, 796, 832, "OFFICIAL");
  fixPill("15", 960, 1006, 966, 1000, "CONFIRMED");
}

const png = canvas.toBuffer("image/png");
writeFileSync(OUT, png);
const sha = createHash("sha256").update(png).digest("hex");
const versioned = `${WORK}/entry-p6.1f-${sha.slice(0, 8)}.png`;
writeFileSync(versioned, png);
console.log("wrote", OUT, `(${png.length} bytes, sha256 ${sha})`);
console.log("wrote", versioned);
