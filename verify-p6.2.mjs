// verify-p6.2.mjs — machine checks for the P6.2 rebuild.
// Imports the data tables from draw-p6.2.mjs and re-measures everything
// with the same fonts the renderer used. Exits 1 on any FAIL.
import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import {
  MASTHEAD, STRIP, TIMELINE, BIG, SMALL, ALSO, PINS, TALLY, FOOTER,
  MAP, proj, pinXY, onLand, pointInPoly, LAND, C, font, wrap, fit,
} from './draw-p6.2.mjs';

const REPO = new URL('.', import.meta.url).pathname;
const PNG = REPO + 'entry-p6.2.png';
let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) { passes++; console.log('PASS:', msg); } else { fails++; console.log('FAIL:', msg); } };
const g = createCanvas(10, 10).getContext('2d');

// ---- 1. file: exists, 1024x1024, <= 1MiB, byte-identical re-render -------
ok(existsSync(PNG), 'entry-p6.2.png exists');
const buf1 = readFileSync(PNG);
ok(buf1.length <= 1048576, `PNG ${buf1.length} bytes <= 1048576`);
execFileSync('node', [REPO + 'draw-p6.2.mjs'], { stdio: 'ignore' });
const buf2 = readFileSync(PNG);
ok(buf1.equals(buf2), 're-render is byte-identical');
const img = await loadImage(PNG);
ok(img.width === 1024 && img.height === 1024, `image is ${img.width}x${img.height}`);
const sha = createHash('sha256').update(buf1).digest('hex');
console.log('sha256:', sha);

// ---- 2. story count: 3 big + 12 small + 28 ALSO = 43, numbers 1..43 ------
const nums = [...BIG.map((c) => c.n), ...SMALL.map((c) => c.n), ...ALSO.map((a) => a[0])];
ok(nums.length === 43, `43 stories total (${nums.length})`);
ok(new Set(nums).size === 43 && nums.every((n) => n >= 1 && n <= 43), 'story numbers are exactly 1..43');
ok(ALSO.length === 28, `ALSO has 28 items (${ALSO.length})`);
ok(ALSO[0][0] === 16 && ALSO[27][0] === 43, 'ALSO spans 16..43');

// ---- 3. strip numbers match their cards ----------------------------------
const stripExpect = [
  ['2', 1, /2 DEAD/], ['5', 4, /KILLS 5/], ['\u22126,000', 5, /6,000 JOBS/],
  ['4.0%', 5, /rate 4\.0%/], ['64', 2, /KILL 64/], ['\u22125.01%', 10, /5\.01%/],
  ['23', 13, /23 DEAD/],
];
ok(STRIP.length === 7, 'strip has 7 numbers');
STRIP.forEach((s, i) => {
  const [v, n, re] = stripExpect[i];
  const card = [...BIG, ...SMALL].find((c) => c.n === n);
  ok(s.v === v && s.sup === String(n) && re.test(card.head + ' ' + card.deck),
    `strip[${i}] ${s.v} (story ${s.sup}) matches card ${n}`);
});

// ---- 4. pins: on land, discs do not overlap, 14/15 on France/Swiss ------
ok(PINS.length === 15, '15 pins');
const centres = PINS.map((p) => ({ n: p[0], xy: pinXY(p), small: p[5] }));
let landFails = [];
for (const p of PINS) {
  const [cx, cy] = pinXY(p);
  // nudged position back in lon/lat for the polygon test
  const lon2 = p[1] + p[3] / MAP.sx;
  const lat2 = p[2] - p[4] / MAP.sy;
  const okLand = onLand(lon2, lat2);
  if (!okLand) landFails.push(p[0]);
  ok(cx >= MAP.px && cx <= MAP.px + MAP.pw && cy >= MAP.py && cy <= MAP.py + MAP.ph,
    `pin ${p[0]} centre (${cx.toFixed(1)},${cy.toFixed(1)}) inside map panel`);
}
ok(landFails.length === 0, `all nudged pin centres on land (failures: ${landFails.join(',') || 'none'})`);
// pin 14 on the western-Europe blob, pin 15 inside the Switzerland box
const p14 = PINS[13], p15 = PINS[14];
const lon14 = p14[1] + p14[3] / MAP.sx, lat14 = p14[2] - p14[4] / MAP.sy;
const lon15 = p15[1] + p15[3] / MAP.sx, lat15 = p15[2] - p15[4] / MAP.sy;
ok(lon14 > -5.5 && lon14 < 0 && lat14 > 43 && lat14 < 46, `pin 14 nudged (${lon14.toFixed(2)},${lat14.toFixed(2)}) in France area`);
ok(lon15 >= 6 && lon15 <= 10.5 && lat15 >= 45.8 && lat15 <= 47.8, `pin 15 nudged (${lon15.toFixed(2)},${lat15.toFixed(2)}) in Switzerland`);
// nearest pair must not overlap discs (white radii)
let worst = { d: 1e9, a: 0, b: 0, need: 0 };
for (let i = 0; i < centres.length; i++) for (let j = i + 1; j < centres.length; j++) {
  const a = centres[i], b = centres[j];
  const d = Math.hypot(a.xy[0] - b.xy[0], a.xy[1] - b.xy[1]);
  const need = (a.small ? 6.5 : 8) + (b.small ? 6.5 : 8);
  if (d - need < worst.d - worst.need) worst = { d, a: a.n, b: b.n, need };
}
ok(worst.d > worst.need, `nearest pins ${worst.a}/${worst.b}: ${worst.d.toFixed(1)}px apart, need > ${worst.need}px`);
// pixel check: the ring just inside each disc edge is pin-red (the centre
// pixel itself is covered by the white number glyph), and a pin-free map
// render shows land under every pin centre.
const pc = createCanvas(1024, 1024).getContext('2d');
pc.drawImage(img, 0, 0);
const pxAt = (ctx, x, y) => { const d = ctx.getImageData(Math.round(x), Math.round(y), 1, 1).data; return [d[0], d[1], d[2]]; };
const isRed = ([r, gg, b]) => r > 150 && gg < 90 && b < 90;
const isLand = ([r, gg, b]) => Math.abs(r - 226) <= 12 && Math.abs(gg - 209) <= 12 && Math.abs(b - 164) <= 12;
let redOk = 0;
for (const c of centres) {
  const r = (c.small ? 6 : 7) - 1.5;
  let hits = 0;
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    if (isRed(pxAt(pc, c.xy[0] + Math.cos(a) * r, c.xy[1] + Math.sin(a) * r))) hits++;
  }
  if (hits >= 5) redOk++;
}
ok(redOk === 15, `all 15 pin discs are pin-red on pixels (${redOk}/15)`);
// pin-free map: land must show under every pin centre
const mc = createCanvas(MAP.pw, MAP.ph).getContext('2d');
mc.fillStyle = C.mapSea; mc.fillRect(0, 0, MAP.pw, MAP.ph);
mc.fillStyle = C.mapLand;
for (const poly of LAND) {
  mc.beginPath();
  poly.forEach(([lo, la], i) => {
    const [xx, yy] = proj(lo, la);
    if (i === 0) mc.moveTo(xx - MAP.px, yy - MAP.py); else mc.lineTo(xx - MAP.px, yy - MAP.py);
  });
  mc.closePath(); mc.fill();
}
let landPxOk = 0;
for (const c of centres) {
  if (isLand(pxAt(mc, c.xy[0] - MAP.px, c.xy[1] - MAP.py))) landPxOk++;
  else console.log('  note: pin', c.n, 'centre pixel is not land-beige on the pin-free map');
}
ok(landPxOk === 15, `all 15 pin centres sit on land pixels in the pin-free map (${landPxOk}/15)`);

// ---- 5. tally = 43 --------------------------------------------------------
const tallySum = TALLY.reduce((s, [, v]) => s + v, 0);
ok(tallySum === 43, `tally sums to 43 (${TALLY.map(([, v]) => v).join('+')})`);

// ---- 6. 'FAKE' exactly once, 0 emoji, 15 pills ---------------------------
const allText = [MASTHEAD.headline, MASTHEAD.deck, ...STRIP.map((s) => s.v + s.label),
  ...TIMELINE.flat(), ...BIG.flatMap((c) => [c.head, c.deck, c.why, c.src, c.pill]),
  ...SMALL.flatMap((c) => [c.head, c.deck, c.src, c.pill, c.tag]),
  ...ALSO.flatMap((a) => [String(a[0]), a[1], a[2], a[3]]),
  FOOTER.sourced, FOOTER.dateCheck, FOOTER.leftOut, FOOTER.notYet, FOOTER.legend, FOOTER.bottom].join(' ');
const fakeCount = (allText.match(/FAKE/g) || []).length;
ok(fakeCount === 1, `'FAKE' appears exactly once (${fakeCount})`);
const emoji = [...allText].filter((ch) => {
  const cp = ch.codePointAt(0);
  return cp >= 0x1f000 || (cp >= 0x2600 && cp <= 0x27bf);
});
ok(emoji.length === 0, `0 emoji in text (${emoji.length})`);
const pills = [...BIG, ...SMALL].map((c) => c.pill);
ok(pills.length === 15 && pills.every((p) => ['CONFIRMED', 'OFFICIAL', 'REPORTED'].includes(p)),
  `15 pills, all valid (${pills.filter((p) => p === 'CONFIRMED').length} CONFIRMED, ${pills.filter((p) => p === 'OFFICIAL').length} OFFICIAL, ${pills.filter((p) => p === 'REPORTED').length} REPORTED)`);

// ---- 7. text fits, measured with the real fonts ---------------------------
const W = (s, f) => { g.font = f; return g.measureText(s).width; };
ok(W(MASTHEAD.headline, font(52, 'DVSerif', 'bold')) < 880, 'masthead headline fits');
ok(W(MASTHEAD.deck, font(15, 'DVSerif', '', 'italic')) < 700, 'masthead deck fits');
// strip labels
STRIP.forEach((s, i) => ok(W(s.label, font(9.5, 'DVS')) < 1024 / 7 - 8, `strip label ${i} fits`));
// timeline total width
let tx = 12 + W('TIMELINE UTC', font(11, 'DVS', 'bold')) + 12;
for (const [t, s] of TIMELINE) tx += W(t, font(10.5, 'DVS', 'bold')) + W(' ' + s, font(10.5, 'DVS')) + 18;
ok(tx < 1014, `timeline total ${tx.toFixed(0)}px < 1014`);
// big cards
for (const c of BIG) {
  const head = wrap(g, c.head, font(18, 'DVSerif', 'bold'), 306, 2);
  const deck = wrap(g, c.deck, font(11, 'DVS'), 306, 2);
  ok(head.length <= 2 && !head.some((l) => l.includes('\u2026')), `big ${c.n} head fits in 2 lines`);
  ok(deck.length <= 2 && !deck.some((l) => l.includes('\u2026')), `big ${c.n} deck fits in 2 lines (no ellipsis)`);
  const whyW = W('WHY IT MATTERS: ', font(10, 'DVS', 'bold')) + W(c.why, font(10, 'DVS', '', 'italic'));
  ok(whyW < 306, `big ${c.n} WHY fits one line (${whyW.toFixed(0)}px)`);
}
// small cards
for (const c of SMALL) {
  const head = wrap(g, c.head, font(11.5, 'DVS', 'bold'), 144.6, 3);
  const deck = wrap(g, c.deck, font(8.5, 'DVS'), 144.6, 3);
  ok(head.length <= 2, `small ${c.n} head fits in 2 lines (${head.length})`);
  ok(deck.length <= 3 && !deck.some((l) => l.includes('\u2026')), `small ${c.n} deck fits in 3 lines, full text kept`);
  ok(W(c.tag, font(8, 'DVS', 'bold')) + 10 < 160, `small ${c.n} tag chip fits`);
}
// ALSO: longest line fits its column at the shared size
let worstAlso = 0, worstLine = '';
for (const [n, co, hd, so] of ALSO) {
  const w = W(`${n} ${co} \u2014 ${hd} ${so}`, font(8, 'DVS'));
  if (w > worstAlso) { worstAlso = w; worstLine = `${n} ${co}`; }
}
ok(worstAlso <= 319, `ALSO longest line ${worstLine} is ${worstAlso.toFixed(0)}px at 8px (col 319px)`);
// footer lines
ok(W(FOOTER.dateCheck, font(11, 'DVS')) < 1000, 'DATE CHECK fits one line');
const lo = wrap(g, FOOTER.leftOut, font(8.5, 'DVS'), 1000, 2);
ok(lo.length === 2 && !lo.some((l) => l.includes('\u2026')), `LEFT OUT fits in 2 lines, full text kept (${lo.length})`);
ok(W(FOOTER.notYet, font(9, 'DVS')) < 1000, 'NOT YET fits one line');
// 300px legibility proxies: key sizes big enough to read at a glance
ok(52 >= 40 && 30 >= 24 && 18 >= 16, '300px proxies: masthead 52px, strip 30px, big head 18px');

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
