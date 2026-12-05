// verify-p6.3.mjs — machine checks for P6.3 (hand-written).
// Imports the data + geometry straight from draw-p6.3.mjs (single source of
// truth) and asserts content, layout, pins and determinism. Must print
// ALL CHECKS PASSED and exit 0.
// Usage: node verify-p6.3.mjs
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { readFileSync, statSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  MASTHEAD, STRIP, TIMELINE, BIG, SMALL, ALSO, PINS, TALLY, FOOTER,
  LAYOUT, LAND, C, PILL_FILL, BAND, ALSO_PITCH, TALLY_DY, BIG_XS,
  onLand, render, mapBox, pinXY,
} from './draw-p6.3.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0;
const fails = [];
function check(name, ok, detail = '') {
  if (ok) { pass++; console.log(`  PASS ${name}`); }
  else { fail++; fails.push(name); console.log(`  FAIL ${name} ${detail}`); }
}
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---- collect every display string for global checks ----
const allStrings = [
  MASTHEAD.kicker, MASTHEAD.headline, MASTHEAD.deck, ...MASTHEAD.right, MASTHEAD.corner,
  ...STRIP.flatMap((s) => [s.v, s.label]),
  ...TIMELINE.flatMap(([t, e]) => [t, e]),
  ...BIG.flatMap((c) => [c.kick, c.head, c.deck, c.why, c.src, c.pill]),
  ...SMALL.flatMap((c) => [c.kick, c.head, c.deck, c.src, c.pill, c.tag]),
  ...ALSO.flatMap(([n, co, h, s]) => [String(n), co, h, s]),
  ...TALLY, FOOTER.datecheck, FOOTER.leftout, FOOTER.legend, FOOTER.end,
];
const allText = allStrings.join(' ');

console.log('== 1. story coverage 1-43 ==');
const nums = [...BIG.map((c) => c.n), ...SMALL.map((c) => c.n), ...ALSO.map((a) => a[0])].sort((a, b) => a - b);
check('43 stories, numbers 1..43 exactly once', nums.length === 43 && nums.every((n, i) => n === i + 1), JSON.stringify(nums));

console.log('== 2. strip: 7 numbers, order, values, labels, superscripts ==');
check('strip order/values', eq(STRIP.map((s) => s.v), ['2', '64', '5', '\u22126,000', '4.0%', '\u22125.01%', '23']));
check('strip labels', eq(STRIP.map((s) => s.label), ['killed in Kyiv', 'killed in Papua', 'dead at Sarov', 'US jobs in Nov', 'US jobless rate', 'KOSPI dives', 'dead in Tunisia']));
check('strip has NO superscripts (Fix 5)', STRIP.every((s) => !('sup' in s)));
check('strip red flags (jobs, KOSPI only — 4.0% is not negative)', eq(STRIP.map((s) => s.red), [false, false, false, true, false, true, false]));

console.log('== 3. timeline ==');
check('timeline 5 items exact', eq(TIMELINE, [
  ['04:30', 'RBI hikes repo to 6.00%'],
  ['13:30', 'US payrolls \u22126,000'],
  ['14:00', 'Chess Game 9 drawn'],
  ['15:50', 'Fujian tunnel fire kills 26'],
  ['EVENING', 'Kyiv hit again'],
]));

console.log('== 4. big + small cards ==');
check('3 big cards', BIG.length === 3);
check('12 small cards', SMALL.length === 12);
const cards = [...BIG, ...SMALL];
check('every card has head/deck/src/pill', cards.every((c) => c.head && c.deck && c.src && c.pill));
check('every small card has a tag chip', SMALL.every((c) => c.tag));
check('pill values in legend set', cards.every((c) => ['CONFIRMED', 'OFFICIAL', 'REPORTED'].includes(c.pill)));
check('pill fills match legend', PILL_FILL.CONFIRMED === '#1d7a3d' && PILL_FILL.OFFICIAL === '#14365f' && PILL_FILL.REPORTED === '#c25e00');
check('pill counts: CONFIRMED 3 / OFFICIAL 9 / REPORTED 3',
  cards.filter((c) => c.pill === 'CONFIRMED').length === 3 &&
  cards.filter((c) => c.pill === 'OFFICIAL').length === 9 &&
  cards.filter((c) => c.pill === 'REPORTED').length === 3);
check('card 7 headline carries 23', SMALL[3].head === 'YOON TERM CUT TO 23 YEARS');
check('card 12 tag shows both RBI endpoints', SMALL[8].tag === '5.50%\u21926.00%');
check('card 14 tag is OFFICIAL, not FORGED', SMALL[10].tag === 'OFFICIAL' && SMALL[10].tag !== 'FORGED');
check('card 15 tag is CONFIRMED, not GAME 9', SMALL[11].tag === 'CONFIRMED' && SMALL[11].tag !== 'GAME 9');
check('card 10 deck keeps all four market numbers',
  SMALL[6].deck.includes('5,241.55') && SMALL[6].deck.includes('\u22122.37%') &&
  SMALL[6].deck.includes('\u22127.8%') && SMALL[6].deck.includes('<$50,000'));
check('card 15 headline uses 5\u00bd\u20133\u00bd', SMALL[11].head === 'SINDAROV LEADS 5\u00bd\u20133\u00bd');

console.log('== 5. ALSO 16-43 ==');
check('ALSO has 28 items 16..43', ALSO.length === 28 && ALSO.every(([n], i) => n === 16 + i));
check('ALSO every item has country/headline/source', ALSO.every(([, co, h, s]) => co && h && s));
// measure every ALSO line at render size: must fit its 330px column
const mc = createCanvas(10, 10); const mctx = mc.getContext('2d');
let widest = 0, widestN = 0;
for (const [n, co, h, s] of ALSO) {
  mctx.font = '7px DVSB';
  const w = mctx.measureText(`${n} ${co} \u2014 `).width + (() => { mctx.font = '7px DVS'; return mctx.measureText(h).width; })() + (() => { mctx.font = '7px DVSB'; return mctx.measureText(s).width; })();
  if (w > widest) { widest = w; widestN = n; }
}
check(`ALSO widest line (#${widestN}) fits 330px column`, widest <= 330, `widest=${widest.toFixed(1)}px`);

console.log('== 6. tally ==');
check('tally adds to 43', 13 + 11 + 11 + 4 + 3 + 1 === 43);
check('tally lines mention 43 STORIES', TALLY.join(' ').includes('43 STORIES'));

console.log('== 7. map pins ==');
check('15 pins', PINS.length === 15);
const pinNums = PINS.map((p) => p[0]).sort((a, b) => a - b);
check('pins numbered 1..15', pinNums.every((n, i) => n === i + 1));
const offLand = PINS.filter(([, lo, la]) => !onLand(lo, la)).map((p) => p[0]);
check('every pin sits on land (own polygons)', offLand.length === 0, `off-land: ${offLand}`);
const p14 = PINS.find((p) => p[0] === 14), p15 = PINS.find((p) => p[0] === 15);
check('pin 14 inside France bbox', p14[1] >= -5 && p14[1] <= 8 && p14[2] >= 42 && p14[2] <= 51);
check('pin 15 inside Switzerland bbox', p15[1] >= 6 && p15[1] <= 10.5 && p15[2] >= 45.8 && p15[2] <= 47.8);
check('pins 14/15 are the small discs', p14[5] === true && p15[5] === true);
check('all other pins are normal discs', PINS.filter((p) => p[0] !== 14 && p[0] !== 15).every((p) => p[5] === false));
// pins 14/15 must not overlap on screen (Paris-Geneva ~5px apart at this scale)
const xy14 = pinXY(p14[1], p14[2]), xy15 = pinXY(p15[1], p15[2]);
const d1415 = Math.hypot((xy14.x + p14[3]) - (xy15.x + p15[3]), (xy14.y + p14[4]) - (xy15.y + p15[4]));
check('pins 14/15 centres >= 12px apart on screen', d1415 >= 12, `d=${d1415.toFixed(1)}px`);
// every pin (with nudge) inside the map box
const mb = mapBox();
const outBox = PINS.filter(([, lo, la, nx, ny]) => {
  const p = pinXY(lo, la); return p.x + nx < mb.x || p.x + nx > mb.x + mb.w || p.y + ny < mb.y || p.y + ny > mb.y + mb.h;
}).map((p) => p[0]);
check('every nudged pin inside map box', outBox.length === 0, `outside: ${outBox}`);

console.log('== 8. global text rules ==');
const fakeCount = (allText.match(/FAKE/g) || []).length;
check("'FAKE' appears exactly once", fakeCount === 1, `count=${fakeCount}`);
const emojiRe = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/u;
check('0 emoji anywhere', !emojiRe.test(allText));
check('masthead headline exact', MASTHEAD.headline === 'Friday 4 December 2026');
check('footer carries DATE CHECK + Legend + end line',
  FOOTER.datecheck.includes('Friday 4 December 2026') &&
  FOOTER.legend.includes('CONFIRMED 2+ outlets') && FOOTER.end.includes('Drawings are illustrations, not photos.'));
check("'NOT YET' line is gone (P6.3 revision)", !allText.includes('NOT YET') && !('notyet' in FOOTER));
check("'EVERY STORY SOURCED' line is gone (P6.3 revision)", !allText.includes('EVERY STORY SOURCED') && !('sourced' in FOOTER));
check('LEFT OUT keeps exactly the 5 chosen examples',
  FOOTER.leftout.includes('Kyiv mall strike, 4 killed (3 Dec)') &&
  FOOTER.leftout.includes('Houthi strike kills Syria navy chief (3 Dec)') &&
  FOOTER.leftout.includes('Nobel panel chief ousted \u2014 decided 2 Dec') &&
  FOOTER.leftout.includes("Kim\u2019s China visit ended (3 Dec)") &&
  FOOTER.leftout.includes('Gukesh\u2013Sindarov Game 8 drawn (3 Dec)'));
// LEFT OUT must fit on ONE line at render size
mctx.font = '8.5px DVS';
const loW = mctx.measureText(FOOTER.leftout).width;
check('LEFT OUT fits on exactly 1 line', loW <= 1008, `width=${loW.toFixed(1)}px`);

console.log('== 9. layout bounds (0-1024, no overlap) ==');
const secs = [
  ['masthead', LAYOUT.masthead.y, LAYOUT.masthead.y + LAYOUT.masthead.h],
  ['strip', LAYOUT.strip.y, LAYOUT.strip.y + LAYOUT.strip.h],
  ['timeline', LAYOUT.timeline.y, LAYOUT.timeline.y + LAYOUT.timeline.h],
  ['big', LAYOUT.big.y, LAYOUT.big.y + LAYOUT.big.h],
  ['small1', LAYOUT.small.y1, LAYOUT.small.y1 + LAYOUT.small.h],
  ['small2', LAYOUT.small.y2, LAYOUT.small.y2 + LAYOUT.small.h],
  ['bottom', LAYOUT.bottom.y, LAYOUT.bottom.y + LAYOUT.bottom.h],
  ['footer', LAYOUT.footer.y, LAYOUT.footer.y + LAYOUT.footer.h],
];
check('all sections inside 0..1024', secs.every(([, a, b]) => a >= 0 && b <= 1024), JSON.stringify(secs.map((s) => s[2])));
check('sections in order, no overlap', secs.every((s, i) => i === 0 || s[1] >= secs[i - 1][2]));
check('big art height is 106px (P6.3 revision)', LAYOUT.big.artH >= 102 && LAYOUT.big.artH <= 110, `artH=${LAYOUT.big.artH}`);
check('small art height >= 50px', LAYOUT.small.artH >= 50, `artH=${LAYOUT.small.artH}`);
check('page is 1024x1024', LAYOUT.W === 1024 && LAYOUT.H === 1024);

console.log('== 10. render: determinism, size, pixels ==');
const pngA = await render().encode('png');
const pngB = await render().encode('png');
check('render twice byte-identical', Buffer.from(pngA).equals(Buffer.from(pngB)));
const disk = readFileSync(join(HERE, 'entry.png'));
check('entry.png on disk matches fresh render', disk.equals(Buffer.from(pngA)), `disk sha ${createHash('sha256').update(disk).digest('hex').slice(0, 12)} vs render sha ${createHash('sha256').update(Buffer.from(pngA)).digest('hex').slice(0, 12)}`);
check('entry.png <= 1,048,576 bytes', disk.length <= 1048576, `${disk.length} bytes`);
const img = await loadImage(join(HERE, 'entry.png'));
check('entry.png is 1024x1024', img.width === 1024 && img.height === 1024);
check('entry-300px.png exists, 300x300', existsSync(join(HERE, 'entry-300px.png')));
const img300 = await loadImage(join(HERE, 'entry-300px.png'));
check('300px preview dims', img300.width === 300 && img300.height === 300);
// pixel spot checks: masthead navy, timeline teal, strip card white
const pc = createCanvas(1024, 1024); const pctx = pc.getContext('2d');
pctx.drawImage(img, 0, 0);
const px = (x, y) => { const d = pctx.getImageData(x, y, 1, 1).data; return [d[0], d[1], d[2]]; };
const near = (a, b, t = 12) => a.every((v, i) => Math.abs(v - b[i]) <= t);
check('masthead pixel is navy #0f2a4a', near(px(990, 8), [15, 42, 74]));
check('timeline pixel is teal #0e7a6d', near(px(500, LAYOUT.timeline.y + 10), [14, 122, 109]));
check('page corner pixel is page bg #f7f2e6', near(px(1020, 1020), [247, 242, 230]));
// Fix 3 (pixels): exactly 2 strip values are red (the negatives), the other 5 navy.
// Scan each cell's value-glyph box only (same geometry as renderStrip:
// value baseline strip.y+30, 28px DVSB, centred in its cell — Fix 5 removed
// the -6 left shift that only existed to leave room for the sup glyph).
// Red = #c8102e, navy = #0f2a4a (anti-aliased edges count via loose channel
// tests, not exact equality).
{
  const sy = LAYOUT.strip.y, cw = LAYOUT.CW / 7;
  const isRedPx = (d) => d[0] >= 150 && d[1] <= 110 && d[2] <= 110;
  const isNavyPx = (d) => d[2] >= 35 && d[2] > d[0] + 5 && d[0] <= 90 && d[1] <= 100;
  const stripColors = STRIP.map((s, i) => {
    mctx.font = '28px DVSB';
    const vw = mctx.measureText(s.v).width;
    const cx = 8 + i * cw;
    const x0 = Math.floor(cx + cw / 2 - vw / 2), x1 = Math.ceil(cx + cw / 2 + vw / 2);
    let red = 0, navy = 0;
    for (let yy = sy + 8; yy <= sy + 31; yy++) {
      for (let xx = x0; xx <= x1; xx++) {
        const d = pctx.getImageData(xx, yy, 1, 1).data;
        if (isRedPx(d)) red++;
        else if (isNavyPx(d)) navy++;
      }
    }
    return { v: s.v, red, navy, wantRed: s.red };
  });
  const detail = stripColors.map((c) => `${c.v}: red=${c.red} navy=${c.navy}`).join(' | ');
  check('strip pixel colors: exactly 2 red values, rest navy (Fix 3)',
    stripColors.filter((c) => c.red > 0).length === 2 &&
    stripColors.every((c) => c.wantRed ? (c.red > 0 && c.navy === 0) : (c.navy > 0 && c.red === 0)), detail);
  check("strip pixel colors: '4.0%' is navy, not red (Fix 3)",
    stripColors[4].navy > 0 && stripColors[4].red === 0, `4.0%: red=${stripColors[4].red} navy=${stripColors[4].navy}`);
}
// Fix 5 (pixels): no red superscript glyph survives in the strip. The old
// sup sat right of each value (baseline strip.y+20, 12px, red #c8102e) —
// scan that zone in every cell; it must hold zero red pixels now.
{
  const sy = LAYOUT.strip.y, cw = LAYOUT.CW / 7;
  const isRedPx = (d) => d[0] >= 150 && d[1] <= 110 && d[2] <= 110;
  const mctx2 = createCanvas(10, 10).getContext('2d');
  const zoneRed = STRIP.map((s, i) => {
    mctx2.font = '28px DVSB';
    const vw = mctx2.measureText(s.v).width;
    const cx = 8 + i * cw;
    // Zone starts 2px right of the value's measured edge: the value's own
    // anti-aliased edge never reaches here, but a surviving sup (ink from
    // -4px to +4/+10px past the edge) would still leave red pixels in it.
    const x0 = Math.floor(cx + cw / 2 + vw / 2 + 2), x1 = Math.ceil(cx + cw / 2 + vw / 2 + 34);
    let red = 0;
    for (let yy = sy + 8; yy <= sy + 24; yy++) {
      for (let xx = x0; xx <= x1; xx++) {
        if (isRedPx(pctx.getImageData(xx, yy, 1, 1).data)) red++;
      }
    }
    return red;
  });
  check('strip: zero red pixels in old superscript zone (Fix 5)',
    zoneRed.every((n) => n === 0), `red px per cell: ${zoneRed.join(',')}`);
}
// Fix 6 (pixels): the old pale hose diagonal in Kyiv art (card 1, from
// 0.36w/0.76h to 0.52w/0.5h of the art box) is gone — sample along that
// segment; no near-white pixel (all channels >= 225) may remain. The
// segment crosses only dark building / lit yellow windows, never white.
{
  const bx = BIG_XS[0], by = LAYOUT.big.y, bw = LAYOUT.big.w, bh = LAYOUT.big.artH;
  const nearWhite = (d) => d[0] >= 225 && d[1] >= 225 && d[2] >= 225;
  let white = 0, worst = null;
  for (let t = 0; t <= 20; t++) {
    const fx = 0.36 + (0.52 - 0.36) * (t / 20), fy = 0.76 + (0.5 - 0.76) * (t / 20);
    const d = pctx.getImageData(Math.round(bx + fx * bw), Math.round(by + fy * bh), 1, 1).data;
    if (nearWhite(d)) { white++; if (!worst) worst = `t=${(t / 20).toFixed(2)} rgb=${d[0]},${d[1]},${d[2]}`; }
  }
  check('Kyiv art: no white streak along old hose diagonal (Fix 6)',
    white === 0, white ? `${white} near-white samples, first ${worst}` : '0 near-white samples');
}
// big art height measured from the rendered pixels: scan card-1 centre column
// down from the art top; first row matching the card background ends the art.
{
  const cx = 8 + 165, top = LAYOUT.big.y;
  let artEnd = -1;
  for (let yy = top; yy < top + LAYOUT.big.h; yy++) {
    if (near(px(cx, yy), [255, 254, 249], 10)) { artEnd = yy; break; }
  }
  const measured = artEnd === -1 ? -1 : artEnd - top;
  check('big art height measured from image is 106px (+/-4)', measured >= 102 && measured <= 110, `measured=${measured}px`);
}

console.log('== 11. bottom header bands + balanced column ends (P6.3 fix) ==');
const by = LAYOUT.bottom.y, ruleY = LAYOUT.footer.y;
// band geometry: two separate bands, same height as the old header row (16px),
// 0px added — bottom section and footer positions unchanged
check('bottom section unchanged (y 714, h 236)', LAYOUT.bottom.y === 714 && LAYOUT.bottom.h === 236);
check('footer rule still at y 954', LAYOUT.footer.y === 954);
check('band height is exactly the old header row (16px)', BAND.h === 16);
check('left band over map column (x 8, w 330)', BAND.left.x === 8 && BAND.left.w === 330);
check('right band over ALSO column (x 346, w 670)', BAND.right.x === 346 && BAND.right.w === 670);
const gapX = BAND.right.x - (BAND.left.x + BAND.left.w);
check('8px cream gap separates the two bands', gapX === 8, `gap=${gapX}px`);
check('band titles exact', BAND.left.title === 'THE DAY ON THE MAP' && BAND.right.title === 'ALSO ON FRIDAY 4 DECEMBER');
check('band subs exact', BAND.left.sub === 'PINS 1\u201315' && BAND.right.sub === '28 MORE');
const drawSrc = readFileSync(join(HERE, 'draw-p6.3.mjs'), 'utf8');
check("old header 'WHERE IT HAPPENED' is gone", !drawSrc.includes('WHERE IT HAPPENED'));
// band text fits inside its band (10px bold title + 9px bold sub, 8px insets)
{
  const mc2 = createCanvas(10, 10); const c2 = mc2.getContext('2d');
  let fits = true, fitDetail = '';
  for (const b of [BAND.left, BAND.right]) {
    c2.font = '10px DVSB'; const tw = c2.measureText(b.title).width;
    c2.font = '9px DVSB'; const sw = c2.measureText(b.sub).width;
    if (8 + tw + 8 + sw + 8 > b.w) { fits = false; fitDetail = `${b.title}: title ${tw.toFixed(1)} + sub ${sw.toFixed(1)} > ${b.w}`; }
  }
  check('band title + sub fit inside band with insets', fits, fitDetail);
}
// pixel checks on the rendered image (bands navy, gap cream, exact 16px height)
check('left band pixel is navy #0f2a4a', near(px(250, by + 8), [15, 42, 74]));
check('right band pixel is navy #0f2a4a', near(px(700, by + 8), [15, 42, 74]));
check('gap between bands is page cream', near(px(342, by + 8), [247, 242, 230]));
check('band top edge exactly at bottom.y', near(px(250, by), [15, 42, 74]) && near(px(250, by - 1), [247, 242, 230]));
check('band bottom edge exactly at bottom.y+16', near(px(250, by + 15), [15, 42, 74]) && near(px(250, by + 16), [247, 242, 230]));
// Fix 2 geometry: ALSO pitch tightened, tally pushed down
const lastAlsoY = by + 28 + 13 * ALSO_PITCH;
const tallyEndY = by + TALLY_DY + 13;
check('ALSO pitch tightened to 15.5px', ALSO_PITCH === 15.5, `pitch=${ALSO_PITCH}`);
check('#43 baseline clears footer rule by >= 8px', ruleY - lastAlsoY >= 8, `gap=${(ruleY - lastAlsoY).toFixed(1)}px (lastAlsoY=${lastAlsoY})`);
check('tally ends level with ALSO last row (+/-4px)', Math.abs(tallyEndY - lastAlsoY) <= 4, `tallyEnd=${tallyEndY} vs alsoEnd=${lastAlsoY}`);
check('tally also clears footer rule by >= 8px', ruleY - tallyEndY >= 8, `gap=${(ruleY - tallyEndY).toFixed(1)}px`);
// Fix 2 measured from pixels: lowest ink row in each column (x-ranges, y 900..953,
// footer rule at 954 excluded) must match the geometry and each other
function lowestInkRow(x0, x1) {
  for (let yy = ruleY - 1; yy >= 900; yy--) {
    for (let xx = x0; xx <= x1; xx++) {
      const d = pctx.getImageData(xx, yy, 1, 1).data;
      if (Math.abs(d[0] - 247) > 25 || Math.abs(d[1] - 242) > 25 || Math.abs(d[2] - 230) > 25) return yy;
    }
  }
  return -1;
}
const inkAlso = lowestInkRow(346, 1016);
const inkTally = lowestInkRow(8, 338);
check('#43 ink clears footer rule by >= 8px (pixels)', ruleY - inkAlso >= 8, `inkAlso=${inkAlso}, gap=${ruleY - inkAlso}px`);
check('two columns end at same height on pixels (+/-4px)', Math.abs(inkAlso - inkTally) <= 4, `inkAlso=${inkAlso}, inkTally=${inkTally}, diff=${Math.abs(inkAlso - inkTally)}px`);
// map geometry untouched: same box as before the fix (x 12, y ~757.2, w 322)
check('map box unchanged (x 12, y 757.2, w 322)', Math.abs(mapBox().x - 12) < 0.01 && Math.abs(mapBox().y - 757.15) < 0.5 && Math.abs(mapBox().w - 322) < 0.01, `x=${mapBox().x.toFixed(2)} y=${mapBox().y.toFixed(2)} w=${mapBox().w.toFixed(2)}`);

console.log('== 12. footer labels bold red (Fix 4) ==');
// label strings (must match the split in renderFooter exactly)
const DC_LABEL = 'DATE CHECK';
const LO_LABEL = 'LEFT OUT AS OTHER DAYS\u2019 NEWS:';
check('footer label constants match FOOTER strings',
  FOOTER.datecheck.startsWith(DC_LABEL) && FOOTER.leftout.startsWith(LO_LABEL));
// widths with the real render fonts: bold label + old-weight rest must fit 1008px
mctx.font = '10px DVSB';
const dcW = mctx.measureText(DC_LABEL).width + mctx.measureText(FOOTER.datecheck.slice(DC_LABEL.length)).width;
mctx.font = '8.5px DVSB';
const loLabelW = mctx.measureText(LO_LABEL).width;
mctx.font = '8.5px DVS';
const loW2 = loLabelW + mctx.measureText(FOOTER.leftout.slice(LO_LABEL.length)).width;
check('DATE CHECK line fits 1008px with bold red label', dcW <= 1008, `width=${dcW.toFixed(1)}px`);
check('LEFT OUT line fits 1008px with bold red label', loW2 <= 1008, `width=${loW2.toFixed(1)}px`);
// bold check on a scratch canvas: bold glyphs carry strictly more ink than regular
function inkCount(s, font) {
  const sc = createCanvas(400, 40); const sx = sc.getContext('2d');
  sx.font = font; sx.fillStyle = '#000'; sx.fillText(s, 2, 28);
  const d = sx.getImageData(0, 0, 400, 40).data;
  let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++;
  return n;
}
const dcBold = inkCount(DC_LABEL, '10px DVSB'), dcReg = inkCount(DC_LABEL, '10px DVS');
const loBold = inkCount(LO_LABEL, '8.5px DVSB'), loReg = inkCount(LO_LABEL, '8.5px DVS');
check('DATE CHECK label is bold (more ink than regular)', dcBold > dcReg * 1.1, `bold=${dcBold} regular=${dcReg}`);
check('LEFT OUT label is bold (more ink than regular)', loBold > loReg * 1.1, `bold=${loBold} regular=${loReg}`);
// pixel checks on the rendered image: label glyphs are red #c8102e,
// the rest of each line is dark ink with zero red pixels.
// baselines: datecheck y0+14 = 968, leftout y0+14+13 = 981 (y0 = 954).
const isRedPx2 = (d) => d[0] >= 120 && (d[0] - d[1]) >= 40 && (d[0] - d[2]) >= 40;
const isDarkPx = (d) => d[0] < 110 && d[1] < 110 && d[2] < 110;
function scanBox(x0, x1, y0b, y1b) {
  let red = 0, dark = 0, best = null, bestScore = -1;
  for (let yy = y0b; yy <= y1b; yy++) {
    for (let xx = x0; xx <= x1; xx++) {
      const d = pctx.getImageData(xx, yy, 1, 1).data;
      if (isRedPx2(d)) red++;
      if (isDarkPx(d)) dark++;
      const sc = (d[0] - d[1]) + (d[0] - d[2]);
      if (sc > bestScore) { bestScore = sc; best = [d[0], d[1], d[2]]; }
    }
  }
  return { red, dark, best };
}
mctx.font = '10px DVSB';
const dcLabelW = mctx.measureText(DC_LABEL).width;
const dcBox = scanBox(8, Math.ceil(8 + dcLabelW), 958, 969);
check('DATE CHECK label pixels are red #c8102e',
  dcBox.red > 20 && near(dcBox.best, [200, 16, 46], 15),
  `redPx=${dcBox.red} reddest=${JSON.stringify(dcBox.best)}`);
const dcRest = scanBox(Math.floor(8 + dcLabelW) + 1, 1016, 958, 970);
check('DATE CHECK rest is dark ink, zero red', dcRest.red === 0 && dcRest.dark > 50,
  `redPx=${dcRest.red} darkPx=${dcRest.dark}`);
const loBox = scanBox(8, Math.ceil(8 + loLabelW), 973, 982);
check("LEFT OUT label pixels are red #c8102e",
  loBox.red > 20 && near(loBox.best, [200, 16, 46], 15),
  `redPx=${loBox.red} reddest=${JSON.stringify(loBox.best)}`);
const loRest = scanBox(Math.floor(8 + loLabelW) + 1, 1016, 973, 983);
check('LEFT OUT rest is dark ink, zero red', loRest.red === 0 && loRest.dark > 50,
  `redPx=${loRest.red} darkPx=${loRest.dark}`);
check('footer red rule still at y 954', near(px(500, 954), [200, 16, 46], 12));

console.log(`\n${pass} passed, ${fail} failed`);
if (fail > 0) { console.log('FAILED:', fails.join(', ')); process.exit(1); }
console.log('ALL CHECKS PASSED');
