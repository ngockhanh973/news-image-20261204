// verify-p61f.mjs — diff new vs P6.1 original + content checks.
// Fails (exit 1) if any pixel changed outside the declared edit boxes.
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const { createCanvas, loadImage } = require(
  "/home/hatch/workspace/makefun/news-image-20261204/node_modules/@napi-rs/canvas",
);

const WORK = "/home/hatch/workspace/makefun/news-image-20261204-p6.1f-work";
const ORIG = `${WORK}/entry-p6.1-orig.png`;
const NEW = "/home/hatch/workspace/makefun/news-image-20261204/output/entry.png";

const imgO = await loadImage(ORIG);
const imgN = await loadImage(NEW);
const mk = (img) => {
  const c = createCanvas(1024, 1024);
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  return g.getImageData(0, 0, 1024, 1024).data;
};
const dO = mk(imgO);
const dN = mk(imgN);
const pxO = (x, y) => {
  const i = (y * 1024 + x) * 4;
  return [dO[i], dO[i + 1], dO[i + 2], dO[i + 3]];
};
const pxN = (x, y) => {
  const i = (y * 1024 + x) * 4;
  return [dN[i], dN[i + 1], dN[i + 2], dN[i + 3]];
};

// declared edit boxes: [name, x0, x1, y0, y1]
const BOXES = [
  ["headline#7", 524, 668, 416, 445],
  ["strip cell2", 156, 296, 95, 145],
  ["strip cell3", 299, 439, 95, 145],
  ["strip cell4", 441, 581, 95, 145],
  ["strip cell5", 584, 724, 95, 145],
  ["strip cell6 sep", 776, 782, 118, 127],
  ["pill14", 783, 838, 518, 530],
  ["pill15", 960, 1006, 518, 530],
];
const inBoxes = (x, y) => BOXES.some(([, x0, x1, y0, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);

let changed = 0;
const perBox = Object.fromEntries(BOXES.map(([n]) => [n, 0]));
let outside = 0;
let outBbox = null;
for (let y = 0; y < 1024; y++) {
  for (let x = 0; x < 1024; x++) {
    const i = (y * 1024 + x) * 4;
    if (dO[i] !== dN[i] || dO[i + 1] !== dN[i + 1] || dO[i + 2] !== dN[i + 2] || dO[i + 3] !== dN[i + 3]) {
      changed++;
      const b = BOXES.find(([, x0, x1, y0, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
      if (b) perBox[b[0]]++;
      else {
        outside++;
        if (!outBbox) outBbox = [x, y, x, y];
        else {
          outBbox[0] = Math.min(outBbox[0], x);
          outBbox[1] = Math.min(outBbox[1], y);
          outBbox[2] = Math.max(outBbox[2], x);
          outBbox[3] = Math.max(outBbox[3], y);
        }
      }
    }
  }
}
console.log(`diff: ${changed} px changed total (${(changed / 1048576 * 100).toFixed(3)}% of page)`);
for (const [n, c] of Object.entries(perBox)) console.log(`  ${n}: ${c} px`);
console.log(`  OUTSIDE declared boxes: ${outside} px` + (outBbox ? ` bbox ${JSON.stringify(outBbox)}` : ""));

// ---- content checks ----
const isCream = (c) => c[0] > 250 && c[1] > 250 && c[2] > 240;
const inkBbox = (data, x0, x1, y0, y1, test) => {
  let b = null;
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const i = (y * 1024 + x) * 4;
      if (test([data[i], data[i + 1], data[i + 2]])) {
        if (!b) b = [x, y, x, y];
        else {
          b[0] = Math.min(b[0], x);
          b[1] = Math.min(b[1], y);
          b[2] = Math.max(b[2], x);
          b[3] = Math.max(b[3], y);
        }
      }
    }
  return b;
};
const nonCream = (c) => !isCream(c);
const isRed = (c) => c[0] > 150 && c[1] < 90 && c[2] < 90;

// headline: dark ink in card7 text zone
const isDark = (c) => c[0] < 70 && c[1] < 70 && c[2] < 70;
console.log("headline L1 ink:", JSON.stringify(inkBbox(dN, 524, 668, 416, 430, isDark)));
console.log("headline L2 ink:", JSON.stringify(inkBbox(dN, 524, 668, 431, 445, isDark)));

// strip: label-row masks must equal the source cell label masks (translated)
const CELLS = [[12, 153], [156, 296], [299, 439], [441, 581], [584, 724], [727, 867], [870, 1011]];
const SRC_OF = { 1: 0, 2: 4, 3: 1, 4: 2, 5: 3, 6: 5, 7: 6 }; // new cell -> orig cell index
function mask(data, x0, x1, y0, y1, test) {
  const s = new Set();
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const i = (y * 1024 + x) * 4;
      if (test([data[i], data[i + 1], data[i + 2]])) s.add(y * 1024 + x);
    }
  return s;
}
function iou(a, b) {
  let inter = 0;
  for (const p of a) if (b.has(p)) inter++;
  return inter / (a.size + b.size - inter);
}
for (let nc = 1; nc <= 7; nc++) {
  const [nx0, nx1] = CELLS[nc - 1];
  const [sx0] = CELLS[SRC_OF[nc]];
  const dx = nx0 - sx0;
  // label rows y132..145, translated
  const oLab = mask(dO, sx0, CELLS[SRC_OF[nc]][1], 132, 145, nonCream);
  const nLab = mask(dN, nx0, nx1, 132, 145, nonCream);
  const oLabT = new Set([...oLab].map((p) => p + dx)); // same row, x shifted
  console.log(`strip cell ${nc} label IoU vs source: ${iou(oLabT, nLab).toFixed(3)}`);
  // number rows y95..126 excluding separator window for cells 4,5,6
  const sepWin = { 4: [495, 504], 5: [634, 643], 6: [774, 784] }[nc];
  // exclusion window in SOURCE coords (translate back by dx)
  const sepSrc = sepWin ? [sepWin[0] - dx, sepWin[1] - dx] : null;
  const oNum = new Set();
  for (let y = 95; y <= 126; y++)
    for (let x = sx0; x <= CELLS[SRC_OF[nc]][1]; x++) {
      const i = (y * 1024 + x) * 4;
      if (nonCream([dO[i], dO[i + 1], dO[i + 2]]) && !(sepSrc && x >= sepSrc[0] && x <= sepSrc[1]))
        oNum.add(y * 1024 + x + dx);
    }
  const nNum = new Set();
  for (let y = 95; y <= 126; y++)
    for (let x = nx0; x <= nx1; x++) {
      const i = (y * 1024 + x) * 4;
      if (nonCream([dN[i], dN[i + 1], dN[i + 2]]) && !(sepWin && x >= sepWin[0] && x <= sepWin[1]))
        nNum.add(y * 1024 + x);
    }
  console.log(`strip cell ${nc} number IoU vs source (excl sep window): ${iou(oNum, nNum).toFixed(3)}`);
}
// separator glyphs in the new image
console.log("cell4 sep window ink (expect period 5x5 y119..123):", JSON.stringify(inkBbox(dN, 496, 503, 118, 127, nonCream)));
console.log("cell5 sep window ink (expect comma 6x8 y119..126):", JSON.stringify(inkBbox(dN, 635, 642, 118, 127, nonCream)));
console.log("cell6 sep window ink (expect comma 6x8 y119..126):", JSON.stringify(inkBbox(dN, 775, 783, 118, 127, nonCream)));
// pills: red text ink in pill zones
console.log("pill14 red text ink:", JSON.stringify(inkBbox(dN, 783, 838, 518, 530, isRed)));
console.log("pill15 red text ink:", JSON.stringify(inkBbox(dN, 960, 1006, 518, 530, isRed)));
// pill bg still white around text is checked visually via crops
const sha = createHash("sha256").update(readFileSync(NEW)).digest("hex");
console.log("new sha256:", sha);

if (outside > 0) {
  console.log("FAIL: pixels changed outside declared boxes");
  process.exit(1);
}
console.log("VERIFY OK: 0 px outside declared boxes");
