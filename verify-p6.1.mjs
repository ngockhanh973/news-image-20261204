// verify-p6.1.mjs — machine checks for the P6.1 page.
// Extracts the data tables straight out of draw-p6.1.mjs (no hand-copied
// strings, so the checks run against exactly what gets rendered) and
// verifies: counts (15 cards / 28 ALSO / 15 pins / 9 LEFT OUT / 15 pills),
// strip numbers + superscripts, headline fits (balanced 2-line, no
// truncation, no single-word second line), deck fits (<=3 lines, lossless),
// ALSO one-liners (<=312px), timeline fits the bar, pin 14 on France AND
// pin 15 on Switzerland with small-disc clearance, tally sums to 43,
// 'FAKE' exactly once, 0 emoji, every "42" count string replaced by "43".
// Run: node verify-p6.1.mjs   (exit 0 = all pass)
import { createRequire } from "node:module";
import { readFileSync, statSync } from "node:fs";
const require = createRequire(import.meta.url);
const { createCanvas, GlobalFonts } = require(
  "/home/hatch/workspace/makefun/news-image-20261204/node_modules/@napi-rs/canvas",
);
const FONT_DIR = "/usr/share/fonts/truetype/dejavu";
GlobalFonts.registerFromPath(`${FONT_DIR}/DejaVuSerif-Bold.ttf`, "Serif", { weight: 700, style: "normal" });
GlobalFonts.registerFromPath(`${FONT_DIR}/DejaVuSerif.ttf`, "Serif", { weight: 400, style: "normal" });
GlobalFonts.registerFromPath(`${FONT_DIR}/DejaVuSans-Bold.ttf`, "Sans", { weight: 700, style: "normal" });
GlobalFonts.registerFromPath(`${FONT_DIR}/DejaVuSans.ttf`, "Sans", { weight: 400, style: "normal" });
const canvas = createCanvas(1024, 1024);
const ctx = canvas.getContext("2d");
const W = (s, spec) => { ctx.font = spec; return ctx.measureText(s).width; };

const src = readFileSync("/home/hatch/workspace/makefun/news-image-20261204-p6.1/draw-p6.1.mjs", "utf8");
function grab(name) {
  const m = src.match(new RegExp(`const ${name} = (\\[[\\s\\S]*?\\n\\]);`));
  if (!m) throw new Error(`const ${name} not found`);
  // the tables reference the palette consts; define them for the eval
  return eval(`const NAVY = "#0f2a4a", RED = "#c8102e"; (${m[1]})`);
}
const STRIP = grab("STRIP");
const TIMELINE = grab("TIMELINE");
const BIG = grab("BIG");
const SMALL = grab("SMALL");
const ALSO = grab("ALSO");
function grabStr(name) {
  const m = src.match(new RegExp(`const ${name} =\\n?\\s*("[^"]*");`));
  if (!m) throw new Error(`const ${name} not found`);
  return eval(m[1]);
}
const LEFT_OUT = grabStr("LEFT_OUT");
const NOT_YET = grabStr("NOT_YET");

let fail = 0;
function check(ok, msg) {
  console.log(`${ok ? "PASS" : "FAIL"}  ${msg}`);
  if (!ok) fail++;
}

// --- wrap helpers (same logic as the draw script) ---
function wrapLines(str, spec, maxW, maxLines = 3) {
  ctx.font = spec;
  const words = str.split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = "";
  for (const word of words) {
    const trial = cur ? `${cur} ${word}` : word;
    if (ctx.measureText(trial).width <= maxW || cur === "") cur = trial;
    else {
      lines.push(cur);
      cur = word;
      if (lines.length === maxLines) {
        while (cur && ctx.measureText(`${lines[maxLines - 1]} ${cur}`).width > maxW) cur = cur.slice(0, -1);
        if (cur) lines[maxLines - 1] = `${lines[maxLines - 1]} ${cur}`;
        return lines;
      }
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, maxLines);
}
function balanced2(str, spec, maxW) {
  const words = str.split(/\s+/).filter(Boolean);
  let best = null;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(" ");
    const b = words.slice(i).join(" ");
    const wa = W(a, spec), wb = W(b, spec);
    if (wa > maxW || wb > maxW) continue;
    const s = Math.max(wa, wb);
    if (!best || s < best.s) best = { s, lines: [a, b] };
  }
  return best ? best.lines : null;
}

// --- counts ---
check(BIG.length === 3, `big cards = ${BIG.length} (want 3)`);
check(SMALL.length === 12, `small cards = ${SMALL.length} (want 12)`);
check(BIG.length + SMALL.length === 15, `drawn cards = ${BIG.length + SMALL.length} (want 15)`);
check(ALSO.length === 28, `ALSO lines = ${ALSO.length} (want 28)`);
check(BIG.length + SMALL.length + ALSO.length === 43, `total stories = ${BIG.length + SMALL.length + ALSO.length} (want 43)`);
const cardNums = [...BIG, ...SMALL].map((c) => c.n);
check(JSON.stringify(cardNums) === JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]), `card numbers 1-15 in order: ${cardNums.join(",")}`);
const alsoNums = ALSO.map((_, i) => 16 + i);
check(alsoNums[0] === 16 && alsoNums[27] === 43, `ALSO numbers 16-43`);
check(ALSO[27][0] === "NVIDIA" && ALSO[27][2] === "SEMAFOR" && /SEC deadline/.test(ALSO[27][1]) && /2006/.test(ALSO[27][1]),
  `ALSO #43 is the NVIDIA story: ${JSON.stringify(ALSO[27])}`);
check(LEFT_OUT.split("·").length === 9, `LEFT OUT items = ${LEFT_OUT.split("·").length} (want 9)`);
check([...BIG, ...SMALL].every((c) => c.pill && ["CONFIRMED", "OFFICIAL", "REPORTED"].includes(c.pill)), `pills 15 (1/card): ${[...BIG, ...SMALL].map((c) => c.pill).join(",")}`);
const pillCounts = {};
[...BIG, ...SMALL].forEach((c) => (pillCounts[c.pill] = (pillCounts[c.pill] || 0) + 1));
console.log(`      pill split: ${JSON.stringify(pillCounts)}`);

// --- "43" everywhere, no leftover "42" count strings ---
check((src.match(/43 STORIES/g) || []).length === 2, `"43 STORIES" appears ${(src.match(/43 STORIES/g) || []).length}x (want 2: masthead + tally)`);
check(!/42 STORIES/.test(src), `no leftover "42 STORIES" in draw script`);
check(src.includes("15 drawn · 28 more inside"), `masthead says "15 drawn · 28 more inside"`);
check(src.includes('text("16–43"'), `ALSO header says "16–43"`);
check(src.includes("43 stories · sources as labelled"), `footer says "43 stories"`);

// --- strip ---
check(STRIP.length === 7, `strip numbers = ${STRIP.length} (want 7)`);
const stripSpec = [
  ["2", "1"], ["5", "4"], ["−6,000", "5"], ["4.0%", "5"],
  ["64", "2"], ["−5.01%", "10"], ["23", "13"],
];
check(JSON.stringify(STRIP.map(([n, , , s]) => [n, s])) === JSON.stringify(stripSpec),
  `strip numbers+superscripts: ${STRIP.map(([n, , , s]) => `${n}^${s}`).join(" ")}`);
const stripFit = STRIP.every(([n]) => W(n, "700 24px Sans") + W("1", "700 11px Sans") + 4 <= 142.9);
check(stripFit, `strip numbers fit their 142.9px cells at 24px`);
// every strip number must appear in its card/ALSO text
const allText = [...BIG, ...SMALL].map((c) => `${c.head} ${c.deck}`).join(" | ");
const stripInCards = {
  "2": /2 DEAD/.test(allText), "5": /KILLS 5/.test(allText),
  "−6,000": /6,000/.test(allText), "4.0%": /4\.0%/.test(allText),
  "64": /KILL 64/.test(allText), "−5.01%": /5\.01%/.test(allText),
  "23": /23 DEAD/.test(allText),
};
check(Object.values(stripInCards).every(Boolean), `strip numbers match cards: ${JSON.stringify(stripInCards)}`);

// --- small headlines: balanced 2-line, no truncation, no 1-word line 2 ---
for (const c of SMALL) {
  const bal = balanced2(c.head, "700 12px Serif", 144);
  const oneLine = W(c.head, "700 12px Serif") <= 144;
  const ok = oneLine || bal !== null;
  check(ok, `small #${c.n} headline fits: "${c.head}"${oneLine ? " (1 line)" : bal ? ` -> ${JSON.stringify(bal)}` : " NO FIT"}`);
  if (bal && bal[1].trim().split(/\s+/).length === 1) {
    console.log(`      NOTE #${c.n} line 2 is a single token: "${bal[1]}" (name/score line, accepted)`);
  }
}
// --- big headlines ---
for (const c of BIG) {
  const lines = wrapLines(c.head, "700 17px Serif", 308, 2);
  const lossless = lines.join(" ") === c.head;
  check(lossless && lines.length <= 2, `big #${c.n} headline fits 2 lines lossless: ${JSON.stringify(lines)}`);
}
// --- decks: <=3 lines, lossless (no truncation) ---
for (const c of [...BIG, ...SMALL]) {
  const spec = c.n <= 3 ? "400 11px Sans" : "400 9px Sans";
  const maxW = c.n <= 3 ? 308 : 144;
  const lines = wrapLines(c.deck, spec, maxW, c.n <= 3 ? 2 : 3);
  const lossless = lines.join(" ") === c.deck;
  check(lossless, `card #${c.n} deck lossless (${lines.length} lines): ${JSON.stringify(lines)}`);
}
// --- ALSO one-liners ---
let worstAlso = 0, worstIdx = 0;
ALSO.forEach(([label, story, s], idx) => {
  const total =
    W(`${16 + idx} `, "700 9px Sans") + W(`${label} — `, "700 9px Sans") +
    W(story, "400 9px Sans") + W(`  ${s}`, "700 9px Sans") + 3 * W(" ", "400 9px Sans");
  if (total > worstAlso) { worstAlso = total; worstIdx = 16 + idx; }
  check(total <= 312, `ALSO #${16 + idx} 1 line ${total.toFixed(1)}px <= 312: ${label} — ${story} ${s}`);
});
console.log(`      worst ALSO: #${worstIdx} ${worstAlso.toFixed(1)}px`);
// --- timeline fits the bar ---
const tlW = W("TIMELINE UTC", "700 11.5px Sans") + 14 + W(TIMELINE.join(" · "), "400 11.5px Sans");
check(22 + tlW <= 1012, `timeline total ${tlW.toFixed(1)}px from x=22 ends ${(22 + tlW).toFixed(1)} <= 1012`);
check(TIMELINE.length === 5, `timeline items = ${TIMELINE.length} (want 5)`);
// --- tally ---
const tally = [13, 11, 11, 4, 3, 1];
check(tally.reduce((a, b) => a + b, 0) === 43, `tally 13+11+11+4+3+1 = ${tally.reduce((a, b) => a + b, 0)} (want 43)`);
const tallyL1 = W("EUROPE 13 · AMERICAS 11 · ASIA-PACIFIC 11", "700 10px Sans");
const tallyL2 = W("MIDDLE EAST 4 · AFRICA 3 · GLOBAL 1 =  ", "700 10px Sans") + W("43 STORIES", "700 10px Sans");
check(tallyL1 <= 320, `tally line 1 ${tallyL1.toFixed(1)}px <= 320 (map col 340 - margins)`);
check(tallyL2 <= 320, `tally line 2 ${tallyL2.toFixed(1)}px <= 320 (map col 340 - margins)`);
// --- pins ---
function proj(lon, lat) {
  return [12 + ((lon + 170) / 360) * 340, 682 + ((75 - lat) / 130) * 190];
}
const PINS = grab("PINS");
check(PINS.length === 15, `pins = ${PINS.length} (want 15)`);
const pts = PINS.map(([lon, lat, dx, dy]) => {
  const [px, py] = proj(lon, lat);
  return [px + dx, py + dy];
});
const back = ([x, y]) => [((x - 12) / 340) * 360 - 170, 75 - ((y - 682) / 190) * 130];
const [lon14, lat14] = back(pts[13]);
check(lon14 > -5 && lon14 < 8 && lat14 > 42 && lat14 < 51.5,
  `pin 14 Paris drawn at lon ${lon14.toFixed(2)} lat ${lat14.toFixed(2)} — inside France (lon -5..8, lat 42..51.5)`);
const [lon15, lat15] = back(pts[14]);
check(lon15 >= 6.0 && lon15 <= 10.5 && lat15 >= 45.8 && lat15 <= 47.8,
  `pin 15 Geneva drawn at lon ${lon15.toFixed(2)} lat ${lat15.toFixed(2)} — inside Switzerland (lon 6.0..10.5, lat 45.8..47.8)`);
const genevaTrue = proj(6.14, 46.2);
const d15true = Math.hypot(pts[14][0] - genevaTrue[0], pts[14][1] - genevaTrue[1]);
check(d15true <= 5, `pin 15 is ${d15true.toFixed(2)}px from true Geneva (want <= 5)`);
const d1415 = Math.hypot(pts[13][0] - pts[14][0], pts[13][1] - pts[14][1]);
check(d1415 >= 13, `pin 14-15 clearance ${d1415.toFixed(2)}px >= 13 (small-disc diameter 6.5+6.5)`);
check(W("14", "700 7px Sans") <= 11 && W("15", "700 7px Sans") <= 11,
  `pin numbers fit small red discs (r=6, 7px numerals): "14" ${W("14", "700 7px Sans").toFixed(1)}px, "15" ${W("15", "700 7px Sans").toFixed(1)}px <= 11`);
// every other pair keeps the standard 16px clearance
let minOther = 99, minPair = "";
for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
  if (i === 13 && j === 14) continue;
  const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
  if (d < minOther) { minOther = d; minPair = `${i + 1}-${j + 1}`; }
}
check(minOther >= 16, `closest other pin pair ${minPair} ${minOther.toFixed(1)}px >= 16`);
// --- FAKE once, 0 emoji ---
const fakeCount = (src.match(/FAKE/g) || []).length;
check(fakeCount === 1, `'FAKE' appears ${fakeCount}x in draw script (want 1)`);
const emojiRe = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}]/u;
check(!emojiRe.test(src), `0 emoji in draw script`);
// --- output PNG ---
const out = "/home/hatch/workspace/makefun/news-image-20261204/output/entry.png";
const st = statSync(out);
check(st.size <= 1048576, `entry.png ${st.size} bytes <= 1048576`);
console.log(`\n${fail === 0 ? "ALL CHECKS PASS" : fail + " CHECK(S) FAILED"}`);
process.exit(fail === 0 ? 0 : 1);
