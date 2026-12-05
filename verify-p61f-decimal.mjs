// verify-p61f-decimal.mjs — verify the P6.1f decimal-separator surgery.
// Checks, all by machine (no eyeballing):
//   1. Determinism: running surgery-p61f-decimal.mjs twice produces
//      byte-identical output (same sha256).
//   2. Diff vs the P6.1f source: changed pixels lie ONLY inside the 3
//      change boxes (union of each erase + draw area); 0 px outside.
//      Box A (cell 4): x496..503, y118..127.
//      Box B (cell 5): x635..642, y118..127.
//      Box C (cell 6): x775..782, y118..127.
//      Each box must contain >0 changed pixels (the fix really landed).
//   3. New marks read correctly, measured as ink bboxes (pixel < 200 on
//      any channel vs strip bg #fffdf6):
//      cell 4 comma ink: x497..501, y120..126 (matches source comma ink
//        x636..640 y120..126 shifted by -139).
//      cell 5 period ink: x636..640, y119..123.
//      cell 6 period ink: x776..780, y119..123.
//   4. Neighbours intact: the digits flanking each separator have the
//      same ink bboxes as in P6.1f (checked implicitly by rule 2, since
//      any digit change would fall outside the 3 boxes — and explicitly
//      for the six flanking digit windows).
// Registry (43 story, ALSO 28, tally 43, timeline, map+pins) is proven
// unchanged by rule 2: all of it lies outside the 3 boxes.
// Run: node verify-p61f-decimal.mjs   (expects output/entry.png to exist)

import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";

const require = createRequire(import.meta.url);
const { loadImage, createCanvas } = require(
  "/home/hatch/workspace/makefun/news-image-20261204/node_modules/@napi-rs/canvas",
);

const WORK = "/home/hatch/workspace/makefun/news-image-20261204-p6.1f-work";
const WT = "/home/hatch/workspace/makefun/news-image-20261204-p61f-wt";
const SRC = `${WORK}/entry-p6.1f-d9544ee8.png`;
const NEW = `${WT}/output/entry.png`;

const pixels = async (path) => {
  const img = await loadImage(path);
  const c = createCanvas(1024, 1024);
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  return g.getImageData(0, 0, 1024, 1024).data;
};
const isInk = (d, x, y) => {
  const i = (y * 1024 + x) * 4;
  return d[i] < 200 || d[i + 1] < 200 || d[i + 2] < 200;
};
const inkBbox = (d, x0, x1, y0, y1) => {
  let mnx = 1e9, mxx = -1, mny = 1e9, mxy = -1, n = 0;
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++)
      if (isInk(d, x, y)) {
        n++;
        if (x < mnx) mnx = x;
        if (x > mxx) mxx = x;
        if (y < mny) mny = y;
        if (y > mxy) mxy = y;
      }
  return n ? { x0: mnx, x1: mxx, y0: mny, y1: mxy, n } : null;
};

let fail = 0;
const check = (label, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? " — " + detail : ""}`);
  if (!ok) fail++;
};

// 1. Determinism: re-run the surgery, compare sha with the committed file.
const before = readFileSync(NEW);
const beforeSha = createHash("sha256").update(before).digest("hex");
execSync("node surgery-p61f-decimal.mjs", { cwd: WT, stdio: "pipe" });
const after = readFileSync(NEW);
const afterSha = createHash("sha256").update(after).digest("hex");
check("determinism (2 runs byte-identical)", beforeSha === afterSha,
  `run1 ${beforeSha.slice(0, 8)}… run2 ${afterSha.slice(0, 8)}… (${after.length} B)`);

const oldD = await pixels(SRC);
const newD = await pixels(NEW);

// 2. Diff containment.
const boxes = [
  { name: "A cell4", x0: 496, x1: 503, y0: 118, y1: 127 },
  { name: "B cell5", x0: 635, x1: 642, y0: 118, y1: 127 },
  { name: "C cell6", x0: 775, x1: 782, y0: 118, y1: 127 },
];
const inBox = (x, y) => boxes.some((b) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1);
let changedTotal = 0, outside = 0;
const perBox = [0, 0, 0];
for (let y = 0; y < 1024; y++) {
  for (let x = 0; x < 1024; x++) {
    const i = (y * 1024 + x) * 4;
    if (oldD[i] !== newD[i] || oldD[i + 1] !== newD[i + 1] ||
        oldD[i + 2] !== newD[i + 2] || oldD[i + 3] !== newD[i + 3]) {
      changedTotal++;
      if (!inBox(x, y)) outside++;
      boxes.forEach((b, k) => {
        if (x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1) perBox[k]++;
      });
    }
  }
}
check("diff: 0 px changed outside the 3 boxes", outside === 0,
  `${changedTotal} px changed total, ${outside} outside`);
boxes.forEach((b, k) =>
  check(`diff: box ${b.name} actually changed`, perBox[k] > 0, `${perBox[k]} px`));

// 3. New marks read correctly (ink bboxes in the new image).
// Windows are the separator gap only: flanking digits end/start outside
// them ("6" ends x494 / "0" starts x505; "4" ends x632 / "%" starts x644;
// left digit ends x772 / "%" starts x785), so the bbox found is the mark
// alone, not a digit edge.
const comma4 = inkBbox(newD, 495, 504, 118, 127);
check('cell 4 reads "-6,000" (comma ink x497..501 y120..126)',
  comma4 && comma4.x0 === 497 && comma4.x1 === 501 && comma4.y0 === 120 && comma4.y1 === 126,
  JSON.stringify(comma4));
const period5 = inkBbox(newD, 635, 642, 118, 127);
check('cell 5 reads "4.0%" (period ink x636..640 y119..123)',
  period5 && period5.x0 === 636 && period5.x1 === 640 && period5.y0 === 119 && period5.y1 === 123,
  JSON.stringify(period5));
const period6 = inkBbox(newD, 775, 782, 118, 127);
check('cell 6 reads "-5.01%" (period ink x776..780 y119..123)',
  period6 && period6.x0 === 776 && period6.x1 === 780 && period6.y0 === 119 && period6.y1 === 123,
  JSON.stringify(period6));

// Old marks are gone: no ink where the old comma tails / period were.
const oldCommaTail5 = inkBbox(newD, 636, 641, 124, 126);
check("cell 5 old comma tail (y124..126) is gone",
  oldCommaTail5 === null || oldCommaTail5.n === 0, JSON.stringify(oldCommaTail5));
const oldCommaTail6 = inkBbox(newD, 776, 781, 124, 126);
check("cell 6 old comma tail (y124..126) is gone",
  oldCommaTail6 === null || oldCommaTail6.n === 0, JSON.stringify(oldCommaTail6));

// 4. Flanking digits intact (same ink bbox as P6.1f in each window).
const flanks = [
  ["cell4 '6' left", 488, 494, 115, 124],
  ["cell4 '0' right", 504, 510, 115, 124],
  ["cell5 '4' left", 628, 634, 115, 124],
  ["cell5 '%' right", 643, 650, 115, 127],
  ["cell6 left digit", 768, 774, 115, 124],
  ["cell6 '%' right", 783, 790, 115, 127],
];
for (const [label, x0, x1, y0, y1] of flanks) {
  const o = inkBbox(oldD, x0, x1, y0, y1);
  const n = inkBbox(newD, x0, x1, y0, y1);
  check(`${label} unchanged`, JSON.stringify(o) === JSON.stringify(n),
    `old ${JSON.stringify(o)} new ${JSON.stringify(n)}`);
}

console.log(`\nchanged px total: ${changedTotal} (A:${perBox[0]} B:${perBox[1]} C:${perBox[2]})`);
console.log(`new image sha256: ${afterSha} (${after.length} B)`);
if (fail) {
  console.log(`\nVERIFY FAILED: ${fail} check(s) failed`);
  process.exit(1);
}
console.log("\nVERIFY PASS — all checks green");
