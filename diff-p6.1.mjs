// diff-p6.1.mjs — pixel-diff the P6.1 render against the P6 PNG.
// Proves the hand-written draw-p6.1.mjs reproduces P6 everywhere except
// the intended P6.1 changes (masthead 43, tally AMERICAS 11 / 43 STORIES,
// ALSO header 16-43 + new row 43, footer 43 stories, pins 14/15).
// Reports the bounding box of changed pixels and counts per region.
// Run: node diff-p6.1.mjs
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const { createCanvas, loadImage } = require("/home/hatch/workspace/makefun/news-image-20261204/node_modules/@napi-rs/canvas");
const A = "/home/hatch/workspace/makefun/news-image-20261204-p6/entry-p6-822300688652.png";
const B = "/home/hatch/workspace/makefun/news-image-20261204/output/entry.png";
async function pixels(path) {
  const img = await loadImage(readFileSync(path));
  const c = createCanvas(1024, 1024);
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  return g.getImageData(0, 0, 1024, 1024).data;
}
const a = await pixels(A);
const b = await pixels(B);
let minX = 9999, minY = 9999, maxX = -1, maxY = -1, n = 0;
// per-region counters: [x0,y0,x1,y1,label]
const regions = [
  [0, 0, 1024, 95, "masthead 0-95"],
  [95, 95, 1024, 147, "strip 95-147"],
  [147, 147, 1024, 171, "timeline 147-171"],
  [12, 172, 1012, 355, "big cards 172-355"],
  [12, 357, 1012, 662, "small cards 357-662"],
  [12, 676, 352, 926, "map col 676-926"],
  [362, 676, 1012, 926, "ALSO col 676-926"],
  [12, 926, 1012, 1024, "footer 926-1024"],
];
const counts = regions.map(() => 0);
for (let y = 0; y < 1024; y++) {
  for (let x = 0; x < 1024; x++) {
    const i = (y * 1024 + x) * 4;
    if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]) {
      n++;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      regions.forEach(([x0, y0, x1, y1], ri) => {
        if (x >= x0 && x < x1 && y >= y0 && y < y1) counts[ri]++;
      });
    }
  }
}
console.log(`changed pixels: ${n} / ${1024 * 1024} (${(100 * n / (1024 * 1024)).toFixed(2)}%)`);
console.log(`bbox: x ${minX}..${maxX}, y ${minY}..${maxY}`);
regions.forEach(([,,, , label], ri) => console.log(`  ${label}: ${counts[ri]} px`));
// fine split inside the map column: pins area vs tally area
let pinArea = 0, tallyArea = 0;
for (let y = 690; y < 760; y++) for (let x = 140; x < 220; x++) {
  const i = (y * 1024 + x) * 4;
  if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) pinArea++;
}
for (let y = 876; y < 902; y++) for (let x = 12; x < 352; x++) {
  const i = (y * 1024 + x) * 4;
  if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) tallyArea++;
}
console.log(`  map pins box (x140-220,y690-760): ${pinArea} px`);
console.log(`  map tally strip (y876-902): ${tallyArea} px`);
