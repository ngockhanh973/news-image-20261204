// THE WORLD TODAY — Friday 4 December 2026
// make.fun news-image-20261204. One 1024x1024 front page, drawn with @napi-rs/canvas.
// Deterministic: no clock, no random, no network. Run: node main.ts  ->  /output/entry.png
//
// NUMBERS REGISTRY (every number on the page, with its source — brief §2):
//   2 killed Kyiv .......... REUTERS / Kyiv mayor Klitschko, evening strike 4 Dec
//   5 dead Sarov ........... Russian Emergencies Ministry, Federal Nuclear Centre fire 4 Dec
//   -6,000 US jobs Nov ..... BLS payrolls (forecast +86,000); jobless rate 4.0%, lowest since Jan 2025;
//                            178,000 left the workforce; Fed votes 9 Dec
//   64 killed Papua ........ Indonesia Police: 62 in Papua + 2 in Kendari; 69 hurt; 11,000+ displaced
//   EUR 1.79bn ............. European Commission, 9th payment under EUR 90bn loan (SAMP/T, drones, ammo)
//   12 wounded Kyiv ........ Klitschko; 14 killed 2-3 Dec (city mourning)
//   500 troops / 60 days ... Board of Peace head (Gen. Jeffers, 3 Dec); Mladenov to AP 4 Dec: "in a month"
//   Nasdaq -2.37% .......... NYSE close 4 Dec; Nvidia -7.8% on filing delay; Bitcoin under $50,000
//   1,000+ diary pages ..... US District Court, Bolton: 6 months, $2.25m fine, pension lost
//   6 Indigenous remains ... France/AP: returned after 134 years
//   50 bps / repo 6.00% .... Reserve Bank of India, 4 Dec
//   Tally: EUROPE 10 + AMERICAS 9 + ASIA-PACIFIC 5 + MIDDLE EAST 3 + AFRICA 2 + GLOBAL 2 = 31 stories

import pkg from '@napi-rs/canvas';
const { createCanvas, GlobalFonts } = pkg;
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

// ---- fonts (system DejaVu / Liberation, already on the VM) ----
// Each weight/style gets its own family name: this build of @napi-rs/canvas
// does not distinguish weights registered under one family, so bold/italic
// are registered as separate families and selected by name in font() below.
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf', 'NewsSerif');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', 'NewsSerifBold');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 'NewsSans');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 'NewsSansBold');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/liberation/LiberationSans-Italic.ttf', 'NewsSansItalic');

const W = 1024;
const H = 1024;
const M = 12;            // side margin
const CW = W - 2 * M;    // 1000 content width

// Build-time guardrail: any text that would be silently cut with "…" is
// recorded here instead, and main() fails the build (exit 1) so the cut can
// never ship again unnoticed. The image is still written for inspection.
const overflowErrors = [];

// ---- palette ----
const NAVY = '#0A1E3C';
const NAVY2 = '#12325E';
const RED = '#C8102E';
const RED_DK = '#9E0C24';
const GOLD = '#D9A441';
const PAPER = '#FFFDF6';
const INK = '#141414';
const GREY = '#5A5A5A';
const LINE = '#C9C2B4';
const GREEN = '#1E7A34';
const ORANGE = '#C85A00';
const CREAM = '#FBF6E9';

// ---- helpers ----
function font(ctx, px, family, weight = 400, style = '') {
  let fam = family;
  if (style === 'italic') fam = 'NewsSansItalic';
  else if (weight === 700) fam = family === 'NewsSerif' ? 'NewsSerifBold' : 'NewsSansBold';
  ctx.font = `${px}px ${fam}`;
}
function tw(ctx, s) { return ctx.measureText(s).width; }

function wrap(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (tw(ctx, t) <= maxW || !cur) cur = t;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}

// wrap, shrinking the font until the text fits maxLines (returns [lines, px])
function wrapFit(ctx, text, maxW, startPx, family, weight, maxLines) {
  let px = startPx;
  while (px > 8) {
    font(ctx, px, family, weight);
    const lines = wrap(ctx, text, maxW);
    if (lines.length <= maxLines) return [lines, px];
    px -= 0.5;
  }
  font(ctx, px, family, weight);
  return [wrap(ctx, text, maxW), px];
}

// Fit a small-card deck into at most 2 lines (line 1 full width, line 2 stops
// before the pill). Shrinks 9 -> 8px; returns [line1, line2, px], or null.
// A '\n' in the text forces the break, so a key phrase can stay whole
// (card 4: "cause under investigation" must never be cut or split).
// NEVER truncate with "…" — a null return fails the build loudly.
function deckLines(ctx, text, maxW1, maxW2) {
  const forced = text.split('\n');
  for (let px = 9; px >= 8; px -= 0.5) {
    font(ctx, px, 'NewsSans', 400);
    if (forced.length === 2) {
      const l1 = wrap(ctx, forced[0], maxW1);
      const l2 = wrap(ctx, forced[1], maxW2);
      if (l1.length === 1 && l2.length === 1) return [l1[0], l2[0], px];
      continue;
    }
    const words = text.split(' ');
    const l1 = [];
    let w1 = 0, i = 0;
    while (i < words.length) {
      const ww = tw(ctx, (l1.length ? ' ' : '') + words[i]);
      if (w1 + ww <= maxW1) { l1.push(words[i]); w1 += ww; i++; } else break;
    }
    const l2 = [];
    let w2 = 0;
    while (i < words.length) {
      const ww = tw(ctx, (l2.length ? ' ' : '') + words[i]);
      if (w2 + ww <= maxW2) { l2.push(words[i]); w2 += ww; i++; } else break;
    }
    if (i >= words.length) return [l1.join(' '), l2.join(' '), px];
  }
  return null;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function pill(ctx, xRight, y, label, color, px = 9) {
  font(ctx, px, 'NewsSans', 700);
  const w = tw(ctx, label) + 12;
  const h = px + 7;
  rr(ctx, xRight - w, y, w, h, 3);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, xRight - w + 6, y + h / 2 + 0.5);
  ctx.textBaseline = 'alphabetic';
  return w;
}

function pin(ctx, x, y, n, r = 13) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = NAVY;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();
  font(ctx, r > 11 ? 12 : 9, 'NewsSans', 700);
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(n), x, y + 0.5);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function tag(ctx, xRight, y, text, px = 12) {
  font(ctx, px, 'NewsSans', 700);
  const w = tw(ctx, text) + 14;
  const h = px + 9;
  ctx.fillStyle = RED;
  ctx.fillRect(xRight - w, y, w, h);
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, xRight - w + 7, y + h / 2 + 0.5);
  ctx.textBaseline = 'alphabetic';
  return w;
}

function cardFrame(ctx, x, y, w, h) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(x, y, w, h);
  ctx.lineWidth = 1;
  ctx.strokeStyle = LINE;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

// ---- data ----
const STRIP = [
  { n: '2', pin: 1, label: 'killed in Kyiv strike', sub: 'today', red: false },
  { n: '5', pin: 2, label: 'dead at Sarov nuclear lab', sub: 'today', red: false },
  { n: '−6,000', pin: 3, label: 'US jobs lost in Nov', sub: 'BLS', red: true },
  { n: '4.0%', pin: 3, label: 'US jobless rate', sub: 'Nov', red: false },
  { n: '64', pin: 7, label: 'killed in Papua riots', sub: 'police', red: false },
  { n: '€1.79bn', pin: 5, label: 'EU defence payout', sub: 'today', red: false },
];

const BIG = [
  {
    n: 1, region: 'KYIV · WAR', pillLabel: 'CONFIRMED', pillColor: GREEN,
    source: 'REUTERS · KLITSCHKO', tag: '2 KILLED',
    headline: 'BALLISTIC STRIKES HIT KYIV AGAIN: 2 DEAD',
    deck: 'Evening attack wounds 12, damages broadcaster’s office; 4th day of strikes as city mourns 14 killed 2–3 Dec.',
    why: 'Russia hits the capital on its day of mourning.',
  },
  {
    n: 2, region: 'RUSSIA · NUCLEAR', pillLabel: 'OFFICIAL', pillColor: NAVY,
    source: 'RUSSIAN EMERG. MINISTRY', tag: '5 DEAD',
    headline: 'BLAST AT NUCLEAR ARMS LAB KILLS 5',
    deck: 'Fire at the Federal Nuclear Centre in Sarov; officials say no radiation leaked, no threat to the public.',
    why: 'The lab builds Russia’s nuclear weapons.',
  },
  {
    n: 3, region: 'US · JOBS', pillLabel: 'OFFICIAL', pillColor: NAVY,
    source: 'BLS', tag: '−6,000',
    headline: 'US SHEDS 6,000 JOBS; RATE 4.0%',
    deck: 'Payrolls miss +86,000 forecast; jobless rate lowest since Jan 2025 as 178,000 leave the workforce; Fed votes Dec 9.',
    why: 'The last big reading before the Fed’s rate vote.',
  },
];

const SMALL = [
  { n: 4, region: 'HORMUZ · IRAN WAR', pillLabel: 'REPORTED', pillColor: ORANGE, source: 'CENTCOM · WSJ', tag: 'PILOT SAFE',
    headline: 'F-16 DOWN NEAR HORMUZ; PILOT RESCUED',
    deck: 'Drone boat picks up pilot off Oman;\ncause under investigation.' },
  { n: 5, region: 'EU · DEFENCE', pillLabel: 'OFFICIAL', pillColor: NAVY, source: 'EUROPEAN COMMISSION', tag: '€1.79BN',
    headline: 'EU PAYS €1.79BN FOR UKRAINE AIR DEFENCE',
    deck: '9th payment under €90bn loan: SAMP/T, drones, ammo.' },
  { n: 6, region: 'EUROPE · DIPLOMACY', pillLabel: 'OFFICIAL', pillColor: NAVY, source: 'UK · FRANCE GOVTS', tag: 'FAKE',
    headline: 'KREMLIN READS ‘FAKE’ MACRON CALL',
    deck: 'Russia summons UK, French envoys over ‘fake’ transcript.' },
  { n: 7, region: 'INDONESIA · UNREST', pillLabel: 'OFFICIAL', pillColor: NAVY, source: 'INDONESIA POLICE', tag: '64 DEAD',
    headline: 'PAPUA RIOTS KILL 64',
    deck: '62 in Papua, 2 in Kendari; 69 hurt, 11,000+ displaced.' },
  { n: 8, region: 'US · COURTS', pillLabel: 'OFFICIAL', pillColor: NAVY, source: 'US DISTRICT COURT', tag: '6 MONTHS',
    headline: 'BOLTON GETS 6 MONTHS IN PRISON',
    deck: 'Shared 1,000+ diary pages; $2.25m fine, pension lost.' },
  { n: 9, region: 'GAZA · PEACE FORCE', pillLabel: 'REPORTED', pillColor: ORANGE, source: 'AP · BOARD OF PEACE', tag: '500 IN 60 DAYS',
    headline: 'GAZA FORCE ‘IN A MONTH’',
    deck: '500 troops in 60 days, first in Rafah; no US troops.' },
  { n: 10, region: 'US · MARKETS', pillLabel: 'OFFICIAL', pillColor: NAVY, source: 'NYSE CLOSE', tag: '−2.37%',
    headline: 'WALL ST TUMBLES ON AI FEARS',
    deck: 'Nasdaq −2.37%; Nvidia −7.8%; Bitcoin under $50,000.' },
  { n: 11, region: 'VENEZUELA · POLITICS', pillLabel: 'REPORTED', pillColor: ORANGE, source: 'AP', tag: 'RETURNS',
    headline: 'GONZÁLEZ BACK IN VENEZUELA',
    deck: 'Opposition leader returns after 2 years in exile.' },
  { n: 12, region: 'INDIA · RATES', pillLabel: 'OFFICIAL', pillColor: NAVY, source: 'RESERVE BANK OF INDIA', tag: '6.00%',
    headline: 'INDIA HIKES RATE TO 6.00%',
    deck: 'Central bank raises repo 50 bps to curb inflation.' },
  { n: 13, region: 'FRANCE · HISTORY', pillLabel: 'OFFICIAL', pillColor: NAVY, source: 'FRANCE · AP', tag: '134 YEARS',
    headline: 'FRANCE RETURNS ‘HUMAN ZOO’ REMAINS',
    deck: '6 Indigenous South Americans head home after 134 years.' },
];

const ALSO = [
  ['PHILIPPINES', 'VP testifies in impeachment trial over unexplained wealth', 'AP'],
  ['CONGO', 'Rebel violence rages a year after Trump said he ended it', 'AP'],
  ['LEBANON', 'Hezbollah supporters block Beirut roads in weapons case standoff', 'AP'],
  ['EL SALVADOR', 'Economy takes off after Bukele’s gang war; many left behind', 'AP'],
  ['HAITI', 'Haitian-Salvadoran force retakes power plant, coast guard HQ in gang area', 'AP'],
  ['CUBA', 'Canadian pilot drops leaflets over Havana — with his dog aboard', 'AP'],
  ['CUBA', 'Shipwreck off north coast kicks off ‘treasure’ hunt', 'AP'],
  ['UN', 'Conference urges nuclear states to keep humans in control of weapons, warns on AI', 'AP'],
  ['SENEGAL', 'TikTok removes migration posts at Senegal police request', 'REUTERS'],
  ['CANADA', 'Carney concedes Canada will miss climate targets, unveils investment plan', 'SCMP'],
  ['WEALTH', 'Billionaires top 3,000; wealth nears $20 trillion', 'SCMP'],
  ['WEF', 'Christine Lagarde elected next World Economic Forum chair', 'WEF'],
  ['G20', 'Putin set to skip Trump-hosted G20 summit in Florida', 'SCMP'],
  ['UK', 'Student, 20, jailed 25+ years for ‘Dexter’-inspired murder', 'REUTERS'],
  ['BANGLADESH', '4 security personnel killed in separatist ambush in hills', 'THE HINDU'],
  ['INDIA', 'Ex-Punjab CM Amarinder Singh quits BJP, rejoins Congress', 'THE HINDU'],
  ['BOXING', 'Azim beats Valenzuela to win IBF super-lightweight eliminator', 'FIGHTMAG'],
  ['VATICAN', 'Panel faults Church for ‘gaslighting’ abuse victims', 'SCMP'],
];

// ---- masthead ----
function drawMasthead(ctx) {
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, W, 118);
  font(ctx, 15, 'NewsSans', 700);
  ctx.fillStyle = GOLD;
  ctx.fillText('T H E   W O R L D   T O D A Y', M, 24);
  font(ctx, 46, 'NewsSerif', 700);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('Friday 4 December 2026', M, 70);
  ctx.fillStyle = RED;
  ctx.fillRect(0, 80, W, 3);
  font(ctx, 10.5, 'NewsSans', 700);
  ctx.fillStyle = '#B9C6D6';
  ctx.fillText('31 STORIES  ·  10 REGIONS  ·  EVERY STORY SOURCED  ·  TIMES UTC UNLESS MARKED', M, 97);
  font(ctx, 11.5, 'NewsSans', 700);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('Kyiv hit again  ·  Sarov blast kills 5  ·  US sheds 6,000 jobs  ·  F-16 down near Hormuz  ·  Papua riots kill 64', M, 113);
}

// ---- numbers strip ----
function drawStrip(ctx) {
  const y0 = 118, y1 = 180;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, y0, W, y1 - y0);
  // label block
  font(ctx, 11, 'NewsSans', 700);
  ctx.fillStyle = RED;
  ctx.fillText('FRIDAY', M, y0 + 24);
  ctx.fillText('IN NUMBERS', M, y0 + 40);
  const labelW = 96;
  const cellW = (CW - labelW) / 6;
  for (let i = 0; i < 6; i++) {
    const s = STRIP[i];
    const cx = M + labelW + i * cellW;
    if (i > 0) {
      ctx.strokeStyle = '#DDD6C8';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cx + 0.5, y0 + 10); ctx.lineTo(cx + 0.5, y1 - 10); ctx.stroke();
    }
    font(ctx, 29, 'NewsSerif', 700);
    ctx.fillStyle = s.red ? RED : NAVY;
    const nw = tw(ctx, s.n);
    ctx.fillText(s.n, cx + 12, y0 + 33);
    // pin number above the value, red
    font(ctx, 10, 'NewsSans', 700);
    ctx.fillStyle = RED;
    ctx.fillText(String(s.pin), cx + 12 + nw + 4, y0 + 20);
    font(ctx, 9.5, 'NewsSans', 400);
    ctx.fillStyle = GREY;
    ctx.fillText(s.label, cx + 12, y0 + 48);
    ctx.fillText(s.sub, cx + 12, y0 + 60);
  }
  ctx.fillStyle = RED;
  ctx.fillRect(0, y1, W, 2);
}

// ---- big-card illustrations: three DIFFERENT colour worlds, each with a bright
// block / white text on a dark-coloured ground (NI-F2: no three uniform navy dusks) ----
function artKyiv(ctx, x, y, w, h) {
  // Warm pale sky + WHITE broadcaster building + big orange fire + red fire truck.
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#F7EBCB');
  sky.addColorStop(1, '#E9CFA0');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // distant blocks, muted blue-grey
  ctx.fillStyle = '#8FA3B8';
  ctx.fillRect(x + 12, y + 62, 52, 86);
  ctx.fillRect(x + 258, y + 52, 56, 96);
  ctx.fillStyle = '#6E8296';
  ctx.fillRect(x + 22, y + 72, 6, 6); ctx.fillRect(x + 40, y + 72, 6, 6);
  ctx.fillRect(x + 22, y + 88, 6, 6); ctx.fillRect(x + 40, y + 88, 6, 6);
  ctx.fillRect(x + 268, y + 62, 6, 6); ctx.fillRect(x + 286, y + 62, 6, 6);
  // white building (bright block) with blue windows
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x + 78, y + 44, 168, 104);
  ctx.fillStyle = '#2E5F8A';
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 7; c++)
      ctx.fillRect(x + 88 + c * 22, y + 54 + r * 22, 14, 13);
  ctx.fillStyle = '#0A1E3C';
  ctx.fillRect(x + 78, y + 44, 168, 8);
  // smoke
  ctx.fillStyle = 'rgba(90,90,90,0.55)';
  ctx.beginPath(); ctx.arc(x + 210, y + 26, 16, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 228, y + 14, 12, 0, Math.PI * 2); ctx.fill();
  // big orange flame over the roof, right side
  ctx.fillStyle = '#FF6A00';
  ctx.beginPath();
  ctx.moveTo(x + 196, y + 52);
  ctx.quadraticCurveTo(x + 176, y + 18, x + 200, y + 2);
  ctx.quadraticCurveTo(x + 208, y + 20, x + 224, y + 6);
  ctx.quadraticCurveTo(x + 240, y + 26, x + 232, y + 52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#FFC400';
  ctx.beginPath();
  ctx.moveTo(x + 202, y + 52);
  ctx.quadraticCurveTo(x + 196, y + 30, x + 210, y + 20);
  ctx.quadraticCurveTo(x + 218, y + 34, x + 224, y + 52);
  ctx.closePath(); ctx.fill();
  // red fire truck, bottom left
  ctx.fillStyle = '#C8102E';
  ctx.fillRect(x + 8, y + 118, 86, 22);
  ctx.fillRect(x + 66, y + 104, 28, 14);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x + 72, y + 107, 16, 9);
  ctx.fillStyle = '#141414';
  ctx.beginPath(); ctx.arc(x + 24, y + 140, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 76, y + 140, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#D9D9D9';
  ctx.fillRect(x + 8, y + 112, 86, 3);
}

function artSarov(ctx, x, y, w, h) {
  // Dark navy ground + huge orange/red fireball + yellow warning triangle.
  const bg = ctx.createLinearGradient(0, y, 0, y + h);
  bg.addColorStop(0, '#0A1E3C');
  bg.addColorStop(1, '#12325E');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);
  // lab block silhouette with lit windows
  ctx.fillStyle = '#050D1A';
  ctx.fillRect(x, y + 96, w, 52);
  ctx.fillStyle = '#FFC400';
  for (let c = 0; c < 9; c++) ctx.fillRect(x + 14 + c * 34, y + 108, 12, 10);
  ctx.fillStyle = '#050D1A';
  ctx.fillRect(x + 36, y + 62, 26, 34);
  ctx.fillRect(x + 262, y + 70, 22, 26);
  // fireball: concentric orange / amber / yellow
  const cx = x + w / 2, cy = y + 62;
  ctx.fillStyle = '#E63E00';
  ctx.beginPath(); ctx.arc(cx, cy, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FF7A1A';
  ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FFB347';
  ctx.beginPath(); ctx.arc(cx, cy, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FFE27A';
  ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.fill();
  // sparks
  ctx.fillStyle = '#FFB347';
  const sparks = [[-58, -18], [58, -22], [-44, 26], [48, 24], [-70, 4], [70, 2]];
  for (const [dx, dy] of sparks) { ctx.beginPath(); ctx.arc(cx + dx, cy + dy, 3, 0, Math.PI * 2); ctx.fill(); }
  // yellow warning triangle, bottom right
  ctx.fillStyle = '#FFC400';
  ctx.beginPath();
  ctx.moveTo(x + w - 78, y + h - 14);
  ctx.lineTo(x + w - 46, y + h - 14);
  ctx.lineTo(x + w - 62, y + h - 52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#141414';
  font(ctx, 20, 'NewsSans', 700);
  ctx.textAlign = 'center';
  ctx.fillText('!', x + w - 62, y + h - 20);
  ctx.textAlign = 'left';
}

function artJobs(ctx, x, y, w, h) {
  // Bright cream data card: grey expected bar UP vs red actual bar DOWN + big 4.0%.
  // All labels sit inside the 148px image band; nothing is clipped at the bottom.
  ctx.fillStyle = CREAM;
  ctx.fillRect(x, y, w, h);
  const axisY = y + 96;
  const baseX = x + 40;
  // expected bar (grey, up): +86
  ctx.fillStyle = '#9AA5B1';
  ctx.fillRect(baseX, axisY - 62, 56, 62);
  font(ctx, 13, 'NewsSans', 700);
  ctx.fillStyle = '#5A6B7A';
  ctx.fillText('+86,000', baseX - 2, axisY - 68);
  font(ctx, 9, 'NewsSans', 400);
  ctx.fillStyle = GREY;
  ctx.fillText('EXPECTED', baseX + 2, axisY + 14);
  // actual bar (red, down): -6
  ctx.fillStyle = RED;
  ctx.fillRect(baseX + 96, axisY, 56, 20);
  font(ctx, 13, 'NewsSans', 700);
  ctx.fillStyle = RED;
  ctx.fillText('−6,000', baseX + 96, axisY + 34);
  font(ctx, 9, 'NewsSans', 400);
  ctx.fillStyle = GREY;
  ctx.fillText('ACTUAL', baseX + 100, axisY + 46);
  // axis
  ctx.strokeStyle = '#141414';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 12, axisY + 0.5); ctx.lineTo(x + 218, axisY + 0.5); ctx.stroke();
  // dashed forecast line at the expected height
  ctx.strokeStyle = '#9AA5B1';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.moveTo(baseX + 28, axisY - 62); ctx.lineTo(baseX + 124, axisY - 62); ctx.stroke();
  ctx.setLineDash([]);
  // big 4.0% on the right
  font(ctx, 40, 'NewsSerif', 700);
  ctx.fillStyle = NAVY;
  ctx.fillText('4.0%', x + 226, y + 74);
  font(ctx, 10, 'NewsSans', 700);
  ctx.fillStyle = GREY;
  ctx.fillText('JOBLESS RATE', x + 228, y + 92);
  font(ctx, 9, 'NewsSans', 400);
  ctx.fillText('lowest since', x + 228, y + 106);
  ctx.fillText('Jan 2025', x + 228, y + 118);
}

function drawBigCard(ctx, c, x, y, w, h, art) {
  cardFrame(ctx, x, y, w, h);
  art(ctx, x, y, w, 148);
  pin(ctx, x + 18, y + 18, c.n, 13);
  tag(ctx, x + w, y, c.tag, 12);
  const tx = x + 12, twd = w - 24;
  font(ctx, 10, 'NewsSans', 700);
  ctx.fillStyle = RED;
  ctx.fillText(c.region, tx, y + 164);
  const [hl, hlPx] = wrapFit(ctx, c.headline, twd, 23, 'NewsSerif', 700, 2);
  font(ctx, hlPx, 'NewsSerif', 700);
  ctx.fillStyle = INK;
  hl.forEach((ln, i) => ctx.fillText(ln, tx, y + 168 + (i + 1) * (hlPx + 2) - 2));
  const deckY = y + 168 + hl.length * (hlPx + 2) + 4;
  const [dl, dlPx] = wrapFit(ctx, c.deck, twd, 10.5, 'NewsSans', 400, 2);
  font(ctx, dlPx, 'NewsSans', 400);
  ctx.fillStyle = '#333333';
  dl.forEach((ln, i) => ctx.fillText(ln, tx, deckY + (i + 1) * (dlPx + 3) - 2));
  // why block: headline/deck sit 4px higher than before and the gap below the
  // deck is 11px (was 8), with 12px leading — this leaves ~3.5px of clear air
  // above AND below the why lines, so a 2-line why ("mourning." / "vote.")
  // no longer crowds the source line / pill at the card bottom.
  const whyY = deckY + dl.length * (dlPx + 3) + 11;
  font(ctx, 10, 'NewsSans', 700);
  ctx.fillStyle = RED;
  const whyPre = 'WHY IT MATTERS  ';
  ctx.fillText(whyPre, tx, whyY);
  const preW = tw(ctx, whyPre);
  font(ctx, 10.5, 'NewsSans', 400, 'italic');
  // line 2 starts at tx, so cap the wrap at the pill's left edge too
  font(ctx, 9, 'NewsSans', 700);
  const whyPillW = tw(ctx, c.pillLabel) + 12;
  font(ctx, 10.5, 'NewsSans', 400, 'italic');
  const wl = wrap(ctx, c.why, Math.min(twd - preW, twd - whyPillW - 8));
  ctx.fillStyle = '#333333';
  wl.forEach((ln, i) => ctx.fillText(ln, tx + (i === 0 ? preW : 0), whyY + i * 12));
  // footer: source left, pill right
  font(ctx, 8.5, 'NewsSans', 400);
  ctx.fillStyle = GREY;
  ctx.fillText(c.source, tx, y + h - 8);
  pill(ctx, x + w - 10, y + h - 22, c.pillLabel, c.pillColor, 9);
}

// ---- small-card illustrations (flat, one distinct scene each) ----
function artHormuz(ctx, x, y, w, h) {
  ctx.fillStyle = '#BFD9E8'; ctx.fillRect(x, y, w, 26);
  ctx.fillStyle = '#2E6EA6'; ctx.fillRect(x, y + 26, w, h - 26);
  ctx.fillStyle = '#7FB3D5'; ctx.fillRect(x, y + 26, w, 3);
  // jet silhouette, banking away
  ctx.fillStyle = '#2B2B2B';
  ctx.beginPath();
  ctx.moveTo(x + 30, y + 16); ctx.lineTo(x + 78, y + 10); ctx.lineTo(x + 70, y + 20);
  ctx.lineTo(x + 44, y + 24); ctx.closePath(); ctx.fill();
  ctx.fillRect(x + 74, y + 12, 22, 3);
  // orange parachute above the sea + pilot dot
  ctx.fillStyle = '#FF6A00';
  ctx.beginPath(); ctx.arc(x + 140, y + 16, 13, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#FF6A00'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x + 128, y + 16); ctx.lineTo(x + 140, y + 34); ctx.moveTo(x + 152, y + 16); ctx.lineTo(x + 140, y + 34); ctx.stroke();
  ctx.fillStyle = '#141414'; ctx.beginPath(); ctx.arc(x + 140, y + 36, 3, 0, Math.PI * 2); ctx.fill();
  // splash
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.arc(x + 140, y + 46, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 128, y + 48, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 152, y + 48, 4, 0, Math.PI * 2); ctx.fill();
}

function artEU(ctx, x, y, w, h) {
  ctx.fillStyle = '#1F3A93'; ctx.fillRect(x, y, w, h);
  // ring of 12 gold stars
  ctx.fillStyle = '#FFD617';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath(); ctx.arc(x + 52 + Math.cos(a) * 26, y + 29 + Math.sin(a) * 20, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  // white missile diagonal
  ctx.save();
  ctx.translate(x + 128, y + 30); ctx.rotate(-0.5);
  ctx.fillStyle = '#FFFFFF'; rr(ctx, -34, -6, 62, 12, 6); ctx.fill();
  ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(28, -6); ctx.lineTo(40, 0); ctx.lineTo(28, 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#FF6A00'; ctx.beginPath(); ctx.moveTo(-34, -5); ctx.lineTo(-46, -12); ctx.lineTo(-44, 0); ctx.lineTo(-46, 12); ctx.lineTo(-34, 5); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function artFake(ctx, x, y, w, h) {
  ctx.fillStyle = '#F3EAD8'; ctx.fillRect(x, y, w, h);
  // two handsets facing each other
  ctx.fillStyle = NAVY;
  rr(ctx, x + 26, y + 10, 34, 38, 8); ctx.fill();
  rr(ctx, x + 132, y + 10, 34, 38, 8); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x + 32, y + 18, 22, 4); ctx.fillRect(x + 32, y + 26, 22, 4);
  ctx.fillRect(x + 138, y + 18, 22, 4); ctx.fillRect(x + 138, y + 26, 22, 4);
  // speech bubbles
  ctx.fillStyle = '#FFFFFF';
  rr(ctx, x + 66, y + 6, 60, 16, 8); ctx.fill();
  font(ctx, 10, 'NewsSans', 700); ctx.fillStyle = INK;
  ctx.fillText('... ?', x + 84, y + 18);
  // red X between the phones
  ctx.strokeStyle = RED; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + 84, y + 30); ctx.lineTo(x + 108, y + 52); ctx.moveTo(x + 108, y + 30); ctx.lineTo(x + 84, y + 52); ctx.stroke();
}

function artPapua(ctx, x, y, w, h) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#E8A34C'); g.addColorStop(1, '#C96A2B');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#5A3A28';
  ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x + 48, y + 12); ctx.lineTo(x + 96, y + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7A4A30';
  ctx.beginPath(); ctx.moveTo(x + 70, y + h); ctx.lineTo(x + 130, y + 6); ctx.lineTo(x + 192, y + h); ctx.closePath(); ctx.fill();
  // tents
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.moveTo(x + 20, y + 52); ctx.lineTo(x + 36, y + 38); ctx.lineTo(x + 52, y + 52); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 140, y + 54); ctx.lineTo(x + 156, y + 40); ctx.lineTo(x + 172, y + 54); ctx.closePath(); ctx.fill();
  // crowd dots
  ctx.fillStyle = '#2B1A10';
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(x + 66 + i * 8, y + 52, 2.4, 0, Math.PI * 2); ctx.fill(); }
}

function artBolton(ctx, x, y, w, h) {
  ctx.fillStyle = '#D7DEE6'; ctx.fillRect(x, y, w, h);
  // shoulders / suit
  ctx.fillStyle = NAVY;
  ctx.beginPath(); ctx.moveTo(x + 66, y + h); ctx.lineTo(x + 76, y + 34); ctx.lineTo(x + 116, y + 34); ctx.lineTo(x + 126, y + h); ctx.closePath(); ctx.fill();
  // shirt + red tie
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.moveTo(x + 88, y + 34); ctx.lineTo(x + 96, y + 46); ctx.lineTo(x + 104, y + 34); ctx.closePath(); ctx.fill();
  ctx.fillStyle = RED; ctx.fillRect(x + 94, y + 40, 4, 18);
  // head + grey hair
  ctx.fillStyle = '#E8BE9A';
  ctx.beginPath(); ctx.arc(x + 96, y + 20, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#C0C0C0';
  ctx.beginPath(); ctx.arc(x + 96, y + 16, 13, Math.PI, 0); ctx.fill();
  ctx.fillStyle = NAVY; ctx.fillRect(x, y + h - 12, w, 12);
  font(ctx, 9, 'NewsSans', 700); ctx.fillStyle = '#FFFFFF';
  ctx.fillText('BOLTON', x + 8, y + h - 3);
}

function artGaza(ctx, x, y, w, h) {
  ctx.fillStyle = '#E8D9B0'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.moveTo(x + 16, y + 48); ctx.lineTo(x + 38, y + 26); ctx.lineTo(x + 60, y + 48); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#D8C49A';
  ctx.beginPath(); ctx.moveTo(x + 66, y + 50); ctx.lineTo(x + 88, y + 28); ctx.lineTo(x + 110, y + 50); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.moveTo(x + 116, y + 50); ctx.lineTo(x + 138, y + 30); ctx.lineTo(x + 160, y + 50); ctx.closePath(); ctx.fill();
  // UN-blue flag on a pole
  ctx.fillStyle = '#5B7A99'; ctx.fillRect(x + 172, y + 8, 3, 44);
  ctx.fillStyle = '#009EDB'; ctx.fillRect(x + 175, y + 8, 16, 11);
}

function artMarkets(ctx, x, y, w, h) {
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#E4E0D4'; ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x, y + i * 14); ctx.lineTo(x + w, y + i * 14); ctx.stroke(); }
  // red bars falling
  ctx.fillStyle = '#E8A0A8';
  const bars = [34, 28, 22, 14];
  bars.forEach((bh, i) => ctx.fillRect(x + 18 + i * 22, y + 44 - bh, 14, bh));
  // red down-trend line + arrow
  ctx.strokeStyle = RED; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 10); ctx.lineTo(x + 60, y + 18); ctx.lineTo(x + 104, y + 26); ctx.lineTo(x + 150, y + 44); ctx.lineTo(x + 182, y + 52);
  ctx.stroke();
  ctx.fillStyle = RED;
  ctx.beginPath(); ctx.moveTo(x + 182, y + 52); ctx.lineTo(x + 168, y + 46); ctx.lineTo(x + 172, y + 56); ctx.closePath(); ctx.fill();
}

function artVenezuela(ctx, x, y, w, h) {
  ctx.fillStyle = '#A8C8E8'; ctx.fillRect(x, y, w, h);
  // Venezuelan flag stripes
  ctx.fillStyle = '#FCD116'; ctx.fillRect(x + 18, y + 30, 76, 8);
  ctx.fillStyle = '#003893'; ctx.fillRect(x + 18, y + 38, 76, 8);
  ctx.fillStyle = '#CE1126'; ctx.fillRect(x + 18, y + 46, 76, 8);
  // landing plane, white
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.ellipse(x + 140, y + 22, 30, 7, -0.25, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 118, y + 26); ctx.lineTo(x + 128, y + 38); ctx.lineTo(x + 136, y + 28); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 160, y + 16); ctx.lineTo(x + 172, y + 8); ctx.lineTo(x + 170, y + 20); ctx.closePath(); ctx.fill();
}

function artIndia(ctx, x, y, w, h) {
  ctx.fillStyle = CREAM; ctx.fillRect(x, y, w, h);
  // RBI-style building: pediment + columns
  ctx.fillStyle = NAVY;
  ctx.beginPath(); ctx.moveTo(x + 16, y + 22); ctx.lineTo(x + 66, y + 8); ctx.lineTo(x + 116, y + 22); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 4; i++) ctx.fillRect(x + 22 + i * 26, y + 24, 8, 28);
  ctx.fillRect(x + 14, y + 52, 104, 4);
  // green up arrow
  ctx.strokeStyle = '#1E7A34'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + 148, y + 46); ctx.lineTo(x + 168, y + 16); ctx.lineTo(x + 178, y + 28); ctx.moveTo(x + 168, y + 16); ctx.lineTo(x + 158, y + 28); ctx.stroke();
}

function artFrance(ctx, x, y, w, h) {
  ctx.fillStyle = '#BFD0E0'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#7FB3D5'; ctx.fillRect(x, y + 40, w, h - 40);
  // ship silhouette + crate
  ctx.fillStyle = '#2B2B2B';
  ctx.beginPath(); ctx.moveTo(x + 40, y + 40); ctx.lineTo(x + 150, y + 40); ctx.lineTo(x + 138, y + 52); ctx.lineTo(x + 52, y + 52); ctx.closePath(); ctx.fill();
  ctx.fillRect(x + 92, y + 12, 4, 28);
  ctx.fillStyle = '#8A6D3B'; ctx.fillRect(x + 66, y + 26, 26, 14);
  ctx.strokeStyle = '#8A6D3B'; ctx.lineWidth = 2; ctx.strokeRect(x + 66.5, y + 26.5, 26, 14);
  // small French flag on the mast
  ctx.fillStyle = '#002654'; ctx.fillRect(x + 96, y + 12, 5, 7);
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x + 101, y + 12, 5, 7);
  ctx.fillStyle = '#ED2939'; ctx.fillRect(x + 106, y + 12, 5, 7);
}

const SMALL_ARTS = [artHormuz, artEU, artFake, artPapua, artBolton, artGaza, artMarkets, artVenezuela, artIndia, artFrance];

function drawSmallCard(ctx, c, x, y, w, h, art) {
  cardFrame(ctx, x, y, w, h);
  art(ctx, x, y, w, 58);
  pin(ctx, x + 12, y + 12, c.n, 10);
  tag(ctx, x + w, y, c.tag, 9);
  const tx = x + 8, twd = w - 16;
  font(ctx, 8.5, 'NewsSans', 700);
  ctx.fillStyle = RED;
  ctx.fillText(c.region, tx, y + 70);
  const [hl, hlPx] = wrapFit(ctx, c.headline, twd, 14, 'NewsSerif', 700, 2);
  font(ctx, hlPx, 'NewsSerif', 700);
  ctx.fillStyle = INK;
  hl.forEach((ln, i) => ctx.fillText(ln, tx, y + 84 + i * 15));
  // deck: at most 2 lines; line 2 must stop before the pill (bottom-right).
  // deckLines shrinks 9 -> 8px until it fits; a null return means the deck
  // is too long even at 8px — fail loudly, never truncate with "…".
  // (pillW is measured at 8px because the pill itself is drawn at 8px.)
  font(ctx, 8, 'NewsSans', 700);
  const pillW = tw(ctx, c.pillLabel) + 12;
  const deck = deckLines(ctx, c.deck, twd, twd - pillW - 8);
  if (!deck) {
    overflowErrors.push(`card ${c.n} deck overflows even at 8px: "${c.deck}"`);
  }
  const [dl1, dl2, dlPx] = deck || [c.deck, '', 9];
  font(ctx, dlPx, 'NewsSans', 400);
  ctx.fillStyle = '#333333';
  ctx.fillText(dl1, tx, y + 111);
  if (dl2) ctx.fillText(dl2, tx, y + 122);
  // footer: source left (shrunk so it never runs under the pill), pill right.
  // A source that still does not fit at 7px fails the build loudly, same rule.
  let srcPx = 8;
  font(ctx, srcPx, 'NewsSans', 400);
  while (srcPx > 7 && tw(ctx, c.source) > twd - pillW - 8) { srcPx -= 0.5; font(ctx, srcPx, 'NewsSans', 400); }
  if (tw(ctx, c.source) > twd - pillW - 8) {
    overflowErrors.push(`card ${c.n} source overflows even at 7px: "${c.source}"`);
  }
  font(ctx, srcPx, 'NewsSans', 400);
  ctx.fillStyle = GREY;
  ctx.fillText(c.source, tx, y + 130);
  pill(ctx, x + w - 8, y + h - 16, c.pillLabel, c.pillColor, 8);
}

// ---- map + ALSO ----
const CONTINENTS = [
  [[10, 20], [34, 8], [64, 10], [80, 22], [72, 36], [60, 44], [46, 54], [32, 50], [16, 40]], // N America
  [[80, 6], [94, 4], [98, 12], [86, 16]], // Greenland
  [[60, 62], [80, 58], [94, 70], [88, 96], [72, 112], [62, 92], [56, 74]], // S America
  [[160, 16], [180, 12], [192, 20], [186, 32], [170, 36], [158, 28]], // Europe
  [[160, 44], [184, 42], [198, 52], [194, 76], [178, 96], [166, 78], [158, 58]], // Africa
  [[192, 14], [262, 8], [322, 16], [332, 34], [314, 52], [282, 60], [252, 66], [232, 52], [214, 40], [198, 28]], // Asia
  [[288, 88], [320, 84], [330, 96], [314, 108], [292, 102]], // Australia
];
// pins 1-13: [trueX, trueY, badgeDx, badgeDy] (absolute page coords).
// Where badges would collide (Europe cluster 1/2/5/6/9/13, US east coast
// 3/8/10), the numbered badge is offset from the true spot and joined by a
// thin leader line; the true spot keeps a small r=3 dot. Offset (0,0) =
// badge sits on the true spot, as before.
const PINS = [
  [194, 818, 10, -24], [224, 800, 16, -6], [54, 816, -14, -12],
  [238, 836, 0, 0], [180, 806, 0, -16], [158, 800, -22, -10],
  [334, 866, 0, 0], [58, 834, -16, 10], [216, 832, -4, 20],
  [74, 822, 16, -4], [86, 856, 0, 0], [254, 840, 14, 12], [164, 816, -24, 8],
];

function drawMapAndAlso(ctx) {
  // section headers
  font(ctx, 11, 'NewsSans', 700);
  ctx.fillStyle = NAVY;
  ctx.fillText('THE DAY ON THE MAP', M, 772);
  ctx.fillText('ALSO ON FRIDAY 4 DECEMBER', 372, 772);
  font(ctx, 9, 'NewsSans', 700);
  ctx.fillStyle = GREY;
  ctx.fillText('PINS 1–13', 356 - tw(ctx, 'PINS 1–13'), 772);
  ctx.fillStyle = RED;
  font(ctx, 11, 'NewsSans', 700);
  ctx.fillText('18 MORE', 1012 - tw(ctx, '18 MORE'), 772);
  // map panel
  const px = M, py = 782, pw = 344, ph = 166;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(px, py, pw, ph);
  ctx.lineWidth = 1; ctx.strokeStyle = LINE;
  ctx.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1);
  ctx.fillStyle = '#DCE8F0';
  ctx.fillRect(px + 4, py + 4, pw - 8, 116);
  const ox = px + 4, oy = py + 4;
  ctx.fillStyle = '#E3D6B8';
  ctx.strokeStyle = '#B59F6E';
  ctx.lineWidth = 1;
  for (const poly of CONTINENTS) {
    ctx.beginPath();
    poly.forEach(([dx, dy], i) => i === 0 ? ctx.moveTo(ox + dx, oy + dy) : ctx.lineTo(ox + dx, oy + dy));
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // SE Asia islands
  ctx.beginPath(); ctx.ellipse(ox + 272, oy + 74, 7, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(ox + 284, oy + 82, 5, 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // pins (offset badges joined by leader lines where the cluster is tight)
  for (let i = 0; i < 13; i++) {
    const [pinX, pinY, dx, dy] = PINS[i];
    const bx = pinX + dx, by = pinY + dy;
    if (dx || dy) {
      ctx.strokeStyle = 'rgba(200,16,46,0.9)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pinX, pinY); ctx.lineTo(bx, by); ctx.stroke();
      ctx.beginPath(); ctx.arc(pinX, pinY, 3, 0, Math.PI * 2);
      ctx.fillStyle = RED; ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI * 2);
    ctx.fillStyle = RED; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
    font(ctx, 8, 'NewsSans', 700);
    ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), bx, by + 0.5);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  }
  font(ctx, 8, 'NewsSans', 700);
  ctx.fillStyle = GREY;
  ctx.fillText('KYIV', 202, 822);
  ctx.fillText('PAPUA', 296, 870);
  // tally (must add to 31)
  font(ctx, 9.5, 'NewsSans', 400);
  ctx.fillStyle = INK;
  ctx.fillText('EUROPE 10 · AMERICAS 9 · ASIA-PACIFIC 5', px + 8, py + 138);
  const pre = 'MIDDLE EAST 3 · AFRICA 2 · GLOBAL 2 = ';
  ctx.fillText(pre, px + 8, py + 152);
  font(ctx, 9.5, 'NewsSans', 700);
  const preW = tw(ctx, pre);
  ctx.fillStyle = RED;
  ctx.fillText('31', px + 8 + preW, py + 152);
  font(ctx, 9.5, 'NewsSans', 400);
  ctx.fillStyle = INK;
  ctx.fillText(' STORIES', px + 8 + preW + tw(ctx, '31'), py + 152);
  // ALSO: 2 columns x 9 rows; status word appears ONLY on cards, never here (NI-F4)
  for (let i = 0; i < 18; i++) {
    const col = i < 9 ? 0 : 1;
    const row = i % 9;
    const ax = 372 + col * 324;
    const ay = 782 + row * 18.4;
    drawAlsoItem(ctx, ax, ay, 316, ALSO[i][0], ALSO[i][1], ALSO[i][2]);
  }
}

function drawAlsoItem(ctx, x, rowY, w, topic, story, source) {
  for (let px = 9; px >= 8; px -= 0.5) {
    font(ctx, px, 'NewsSans', 700);
    const topicW = tw(ctx, topic + ' — ');
    font(ctx, px, 'NewsSans', 400);
    const srcW = tw(ctx, source) + 4;
    const words = story.split(' ');
    const l1 = [];
    let w1 = topicW, i = 0;
    while (i < words.length) {
      const ww = tw(ctx, (l1.length ? ' ' : '') + words[i]);
      if (w1 + ww <= w - srcW - 6) { l1.push(words[i]); w1 += ww; i++; } else break;
    }
    const l2 = [];
    let w2 = 0;
    while (i < words.length) {
      const ww = tw(ctx, (l2.length ? ' ' : '') + words[i]);
      if (w2 + ww <= w - srcW - 6) { l2.push(words[i]); w2 += ww; i++; } else break;
    }
    if (i < words.length) continue; // too long at this size: shrink and retry
    font(ctx, px, 'NewsSans', 700);
    ctx.fillStyle = RED;
    ctx.fillText(topic + ' — ', x, rowY + 8);
    font(ctx, px, 'NewsSans', 400);
    ctx.fillStyle = INK;
    ctx.fillText(l1.join(' '), x + topicW, rowY + 8);
    const sy = l2.length ? rowY + 17 : rowY + 8;
    if (l2.length) ctx.fillText(l2.join(' '), x, rowY + 17);
    font(ctx, 8.5, 'NewsSans', 700);
    ctx.fillStyle = GREY;
    ctx.fillText(source, x + w - tw(ctx, source), sy);
    return;
  }
}

// ---- footer: DATE CHECK opens with a positive affirmation (NI-F6) ----
function drawFooter(ctx) {
  ctx.fillStyle = RED;
  ctx.fillRect(0, 952, W, 2);
  ctx.fillStyle = '#F3EFE6';
  ctx.fillRect(0, 954, W, H - 954);
  // line 1: DATE CHECK
  font(ctx, 10.5, 'NewsSans', 700);
  ctx.fillStyle = RED;
  ctx.fillText('DATE CHECK — ', M, 970);
  const dcW = tw(ctx, 'DATE CHECK — ');
  font(ctx, 10.5, 'NewsSans', 700);
  ctx.fillStyle = INK;
  ctx.fillText('Every story on this page happened, or was first reported, on Friday 4 December 2026.', M + dcW, 970);
  // lines 2-3: LEFT OUT (9 items, all other days' news)
  const leftOut = 'LEFT OUT AS OTHER DAYS’ NEWS: Kyiv mall strike, 4 killed (3 Dec) · Houthi strike kills Syria navy chief (3 Dec) · Nobel panel chief ousted — decided 2 Dec, Trump cheered 3 Dec · Kim’s China visit ended (3 Dec) · El Niño strongest on record — WMO (3 Dec) · EU faults Meta on scam ads (3 Dec) · Huang Senate grilling (3 Dec) · US jobless claims 181,000 (3 Dec) · Gukesh–Sindarov Game 8 drawn (3 Dec).';
  font(ctx, 9, 'NewsSans', 700);
  ctx.fillStyle = RED;
  const loPre = 'LEFT OUT AS OTHER DAYS’ NEWS: ';
  font(ctx, 9, 'NewsSans', 400);
  const loLines = wrap(ctx, leftOut.slice(loPre.length), CW - tw(ctx, loPre));
  font(ctx, 9, 'NewsSans', 700);
  ctx.fillStyle = RED;
  ctx.fillText(loPre, M, 984);
  font(ctx, 9, 'NewsSans', 400);
  ctx.fillStyle = INK;
  ctx.fillText(loLines[0], M + tw(ctx, loPre), 984);
  if (loLines[1]) ctx.fillText(loLines[1], M, 996);
  // line 4: NOT YET
  font(ctx, 9.5, 'NewsSans', 700);
  ctx.fillStyle = RED;
  ctx.fillText('NOT YET: ', M, 1008);
  const nyW = tw(ctx, 'NOT YET: ');
  font(ctx, 9.5, 'NewsSans', 400);
  ctx.fillStyle = INK;
  ctx.fillText('Fed votes on rates Dec 9 · Nobel Peace Prize awarded Dec 10 · Gaza force deploys within 60 days.', M + nyW, 1008);
  // line 5: legend (status words live here and on the cards — nowhere else)
  const legend = [
    ['CONFIRMED 2+ outlets', GREEN],
    ['OFFICIAL agency/data', NAVY],
    ['REPORTED aid/local tally', ORANGE],
    ['CLAIM unverified', '#B3261E'],
  ];
  let lx = M;
  font(ctx, 9, 'NewsSans', 700);
  for (const [label, color] of legend) {
    ctx.fillStyle = color;
    ctx.fillRect(lx, 1013, 9, 9);
    lx += 13;
    ctx.fillStyle = INK;
    ctx.fillText(label, lx, 1021);
    lx += tw(ctx, label) + 18;
    if (label !== 'CLAIM unverified') {
      ctx.fillStyle = GREY;
      ctx.fillText('·', lx - 12, 1021);
    }
  }
}

// ---- main ----
async function main() {
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);
  drawMasthead(ctx);
  drawStrip(ctx);
  const bigArts = [artKyiv, artSarov, artJobs];
  const bigX = [M, 348, 684];
  for (let i = 0; i < 3; i++) drawBigCard(ctx, BIG[i], bigX[i], 180, 326, 292, bigArts[i]);
  const smallX = [M, 214, 416, 618, 820];
  for (let i = 0; i < 10; i++) {
    const row = Math.floor(i / 5), col = i % 5;
    drawSmallCard(ctx, SMALL[i], smallX[col], 480 + row * 142, 192, 134, SMALL_ARTS[i]);
  }
  drawMapAndAlso(ctx);
  drawFooter(ctx);
  const out = process.argv[2] || '/output/entry.png';
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, await canvas.encode('png'));
  console.log('wrote ' + out);
  if (overflowErrors.length) {
    for (const e of overflowErrors) console.error('OVERFLOW: ' + e);
    console.error('Build FAILED: text overflow — shorten the flagged strings, do not truncate.');
    process.exitCode = 1;
  }
}

main();
