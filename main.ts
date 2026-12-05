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
//   41.7°C Sydney .......... BoM / Reuters, first big heatwave; total fire bans in force
//   Sindarov 5½–3½ ........ FIDE, Game 9 drawn in Geneva; Gukesh still winless
//   24-hour Italy strike ... US Embassy / Transport, grassroots unions halt trains, flights, schools
//   Tally: EUROPE 12 + AMERICAS 8 + ASIA-PACIFIC 6 + MIDDLE EAST 3 + AFRICA 2 + GLOBAL 2 = 33 stories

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
// before the pill). Shrinks 9.5 -> 8px; returns [line1, line2, px], or null.
// A '\n' in the text forces the break, so a key phrase can stay whole
// (card 4: "cause under investigation" must never be cut or split).
// NEVER truncate with "…" — a null return fails the build loudly.
function deckLines(ctx, text, maxW1, maxW2) {
  const forced = text.split('\n');
  for (let px = 9.5; px >= 8; px -= 0.5) {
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
  ['ITALY', '24-hour general strike; grassroots unions halt trains, flights, schools Friday.', 'US Embassy / Transport'],
  ['AUSTRALIA', 'Sydney bakes at 41.7°C; first big heatwave; total fire bans in force.', 'BoM / Reuters'],
  ['SWITZERLAND', 'Sindarov leads 5½–3½; Game 9 drawn Friday in Geneva; Gukesh still winless.', 'FIDE'],
];

// ---- masthead ----
// Count line lives in the top-right corner, right-aligned on the kicker
// band (ade-alam style). Its old slot under the title is gone, and the
// 12px saved go to the map + ALSO region below. Deck size UNCHANGED.
function drawMasthead(ctx) {
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, W, 106);
  font(ctx, 15, 'NewsSans', 700);
  ctx.fillStyle = GOLD;
  ctx.fillText('T H E   W O R L D   T O D A Y', M, 24);
  // top-right count line, one line: 503px at 10.5px, starts x~509 — clear
  // of the kicker (ends x~249) and of the title below it.
  font(ctx, 10.5, 'NewsSans', 700);
  ctx.fillStyle = '#B9C6D6';
  ctx.textAlign = 'right';
  ctx.fillText('33 STORIES  ·  10 REGIONS  ·  EVERY STORY SOURCED  ·  TIMES UTC UNLESS MARKED', W - M, 24);
  ctx.textAlign = 'left';
  font(ctx, 46, 'NewsSerif', 700);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('Friday 4 December 2026', M, 70);
  ctx.fillStyle = RED;
  ctx.fillRect(0, 80, W, 3);
  font(ctx, 11.5, 'NewsSans', 700);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('Kyiv hit again  ·  Sarov blast kills 5  ·  US sheds 6,000 jobs  ·  F-16 down near Hormuz  ·  Papua riots kill 64', M, 101);
}

// ---- numbers strip ----
function drawStrip(ctx) {
  const y0 = 106, y1 = 168;
  // pale blue-grey band (same tone as the map sea #DCE8F0): strip reads as its
  // own band, separated from the white card area below. Kept PALE on purpose —
  // the red/navy 29px numbers and grey 9.5px labels must stay crisp.
  ctx.fillStyle = '#E8EEF4';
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
  const [hl, hlPx] = wrapFit(ctx, c.headline, twd, 23.5, 'NewsSerif', 700, 2);
  font(ctx, hlPx, 'NewsSerif', 700);
  ctx.fillStyle = INK;
  hl.forEach((ln, i) => ctx.fillText(ln, tx, y + 168 + (i + 1) * (hlPx + 2) - 2));
  const deckY = y + 168 + hl.length * (hlPx + 2) + 4;
  const [dl, dlPx] = wrapFit(ctx, c.deck, twd, 11, 'NewsSans', 400, 2);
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
  // A forged transcript, drawn so it reads at 300px: a white document sheet
  // with text lines, a black phone, and one big red FAKE stamp across the
  // sheet. (The old art — two handsets + "...?" bubbles + red X — read as
  // an abstract shape at 300px.)
  ctx.fillStyle = '#F3EAD8'; ctx.fillRect(x, y, w, h);
  // transcript sheet (white, left-centre)
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x + 12, y + 6, 100, 46);
  ctx.lineWidth = 1; ctx.strokeStyle = '#B9B2A2';
  ctx.strokeRect(x + 12.5, y + 6.5, 100, 46);
  // grey text lines on the sheet (start clear of the pin at top-left)
  ctx.fillStyle = '#9A9A9A';
  ctx.fillRect(x + 24, y + 14, 80, 3);
  ctx.fillRect(x + 24, y + 22, 80, 3);
  ctx.fillRect(x + 24, y + 30, 52, 3);
  ctx.fillRect(x + 24, y + 38, 80, 3);
  // black phone (right)
  ctx.fillStyle = NAVY;
  rr(ctx, x + 124, y + 8, 28, 42, 7); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x + 129, y + 14, 18, 24);
  ctx.fillStyle = '#9AA5B1';
  ctx.fillRect(x + 134, y + 42, 8, 2);
  // red FAKE stamp, diagonal across the sheet
  ctx.save();
  ctx.translate(x + 62, y + 29);
  ctx.rotate(-0.24);
  font(ctx, 15, 'NewsSans', 700);
  const fw = tw(ctx, 'FAKE');
  ctx.lineWidth = 2; ctx.strokeStyle = RED;
  ctx.strokeRect(-fw / 2 - 7, -11, fw + 14, 22);
  ctx.fillStyle = RED;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('FAKE', 0, 1);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.restore();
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
  const [hl, hlPx] = wrapFit(ctx, c.headline, twd, 14.5, 'NewsSerif', 700, 2);
  font(ctx, hlPx, 'NewsSerif', 700);
  ctx.fillStyle = INK;
  hl.forEach((ln, i) => ctx.fillText(ln, tx, y + 84 + i * 15));
  // deck: at most 2 lines; line 2 must stop before the pill (bottom-right).
  // deckLines shrinks 9.5 -> 8px until it fits; a null return means the deck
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
// ---- world map: continents as [lon, lat] polygons (true shapes, equirectangular)
// Panel: x = M..M+344, y = 770..944. Land area: local 336 x 140, lon -180..180,
// lat 85..-55 — so every coastline point is a real geographic coordinate and
// the shapes read as North/South America, Africa, Eurasia, Australia at a glance.
const MAP_OX = M + 4, MAP_OY = 770 + 4;
const ll = (lon, lat) => [MAP_OX + (lon + 180) / 360 * 336, MAP_OY + (85 - lat) / 140 * 140];
const NORTH_AMERICA = [
  [-168, 66], [-165, 68], [-158, 71], [-148, 70], [-140, 70],
  [-132, 69], [-125, 70], [-117, 69], [-110, 68], [-102, 68],
  [-95, 69], [-90, 68], [-86, 66], [-88, 62], [-85, 58],
  [-82, 55], [-80, 51], [-78, 55], [-76, 58], [-74, 62],
  [-68, 60], [-64, 60], [-60, 55], [-56, 52], [-59, 49],
  [-65, 48], [-68, 45], [-70, 42], [-74, 39], [-75, 36],
  [-78, 33], [-81, 30], [-81, 26], [-83, 28], [-85, 29],
  [-89, 29], [-93, 29], [-97, 26], [-97, 22], [-94, 19],
  [-90, 18], [-87, 16], [-86, 13], [-83, 10], [-80, 8],
  [-77, 7], [-79, 9], [-83, 10], [-86, 12], [-90, 13],
  [-92, 15], [-95, 16], [-98, 17], [-102, 18], [-105, 20],
  [-108, 23], [-110, 25], [-112, 28], [-114, 31], [-117, 33],
  [-120, 35], [-122, 38], [-124, 42], [-124, 48], [-126, 50],
  [-130, 54], [-134, 57], [-139, 60], [-145, 60], [-150, 61],
  [-155, 58], [-160, 56], [-162, 55], [-165, 60], [-168, 66],
];
const GREENLAND = [
  [-55, 60], [-50, 64], [-52, 68], [-55, 72], [-58, 75],
  [-55, 78], [-45, 80], [-32, 80], [-22, 76], [-22, 72],
  [-30, 68], [-40, 65], [-50, 60], [-55, 60],
];
const SOUTH_AMERICA = [
  [-77, 7], [-75, 10], [-72, 12], [-68, 11], [-62, 9],
  [-58, 6], [-52, 5], [-50, 0], [-44, -3], [-38, -6],
  [-35, -9], [-38, -15], [-40, -21], [-46, -25], [-50, -30],
  [-54, -35], [-58, -39], [-62, -41], [-65, -45], [-67, -50],
  [-69, -54], [-71, -54], [-73, -50], [-73, -44], [-72, -37],
  [-71, -30], [-70, -22], [-70, -18], [-75, -15], [-78, -9],
  [-80, -4], [-81, 0], [-80, 3], [-77, 7],
];
const AFRICA = [
  [-17, 15], [-16, 20], [-13, 27], [-10, 31], [-6, 34],
  [0, 36], [10, 37], [11, 34], [20, 32], [25, 32],
  [30, 31], [32, 31], [35, 28], [38, 22], [40, 15],
  [43, 12], [48, 11], [51, 12], [51, 10], [48, 4],
  [44, 0], [41, -4], [40, -10], [39, -15], [37, -20],
  [35, -24], [33, -27], [30, -31], [27, -33], [22, -35],
  [18, -34], [16, -29], [14, -22], [12, -17], [13, -11],
  [9, -4], [9, 0], [8, 4], [2, 6], [-4, 5],
  [-8, 4], [-12, 7], [-15, 11], [-17, 15],
];
const MADAGASCAR = [
  [44, -16], [47, -15], [50, -16], [50, -20], [47, -24],
  [45, -25], [43, -22], [43, -18], [44, -16],
];
const EURASIA = [
  [-9, 37], [-9, 43], [-2, 44], [-1, 46], [-4, 48],
  [-2, 49], [0, 51], [3, 52], [6, 54], [8, 57],
  [10, 58], [13, 56], [18, 56], [21, 59], [24, 60],
  [27, 64], [30, 68], [33, 70], [40, 68], [45, 68],
  [50, 69], [56, 69], [62, 70], [68, 71], [74, 72],
  [80, 73], [88, 74], [96, 76], [104, 77], [112, 74],
  [120, 73], [128, 71], [136, 72], [144, 72], [152, 70],
  [158, 69], [163, 66], [170, 66], [178, 65], [170, 61],
  [162, 59], [157, 53], [151, 59], [142, 54], [140, 47],
  [135, 43], [130, 42], [127, 39], [124, 40], [122, 38],
  [120, 33], [122, 30], [121, 27], [118, 24], [112, 22],
  [108, 19], [106, 11], [105, 9], [104, 3], [102, 2],
  [100, 6], [99, 10], [98, 14], [95, 16], [92, 21],
  [89, 22], [86, 20], [82, 17], [80, 14], [77, 8],
  [75, 12], [73, 19], [70, 22], [66, 25], [61, 25],
  [57, 26], [56, 24], [58, 22], [57, 19], [55, 17],
  [52, 15], [48, 14], [44, 13], [43, 12], [40, 14],
  [39, 17], [38, 21], [37, 25], [36, 28], [35, 31],
  [36, 36], [33, 36], [30, 36], [27, 37], [28, 41],
  [31, 44], [34, 45], [37, 45], [39, 44], [41, 42],
  [39, 41], [36, 41], [33, 41], [30, 41], [28, 41],
  [27, 39], [26, 39], [23, 40], [20, 40], [19, 42],
  [16, 44], [13, 45], [14, 42], [16, 41], [18, 40],
  [16, 38], [15, 40], [13, 41], [11, 43], [10, 44],
  [8, 44], [6, 43], [3, 43], [0, 40], [-2, 37],
  [-6, 36], [-9, 37],
];
const UK = [
  [-5, 50], [-3, 53], [-5, 55], [-4, 58], [-2, 57],
  [0, 53], [1, 51], [-2, 50], [-5, 50],
];
const IRELAND = [
  [-10, 52], [-8, 55], [-6, 55], [-6, 52], [-8, 51], [-10, 52],
];
const ICELAND = [
  [-22, 64], [-18, 66], [-15, 66], [-14, 64], [-18, 63], [-22, 64],
];
const JAPAN = [
  [130, 31], [133, 34], [136, 35], [139, 38], [141, 41],
  [144, 44], [142, 42], [139, 38], [136, 35], [133, 33], [130, 31],
];
const BORNEO = [
  [109, 1], [112, 4], [116, 6], [118, 3], [117, -2],
  [114, -4], [110, -2], [109, 1],
];
const SUMATRA = [
  [95, 5], [98, 2], [100, 0], [102, -2], [104, -4],
  [106, -6], [104, -5], [101, -1], [99, 2], [95, 5],
];
const JAVA = [
  [105, -6], [110, -7], [114, -8], [112, -8], [108, -7], [105, -6],
];
const NEW_GUINEA = [
  [131, -1], [136, -2], [140, -3], [145, -5], [148, -7],
  [146, -8], [141, -8], [137, -6], [133, -4], [131, -1],
];
const SULAWESI = [
  [119, 0], [121, 1], [123, 0], [121, -2], [120, -4], [119, -1], [119, 0],
];
const PHILIPPINES = [
  [120, 18], [122, 16], [122, 12], [124, 8], [122, 7],
  [121, 11], [120, 14], [120, 18],
];
const CUBA = [
  [-85, 22], [-80, 23], [-75, 21], [-74, 20], [-78, 21], [-83, 22], [-85, 22],
];
const HISPANIOLA = [
  [-74, 20], [-72, 20], [-71, 19], [-72, 18], [-74, 19], [-74, 20],
];
const AUSTRALIA = [
  [114, -22], [113, -26], [115, -31], [115, -35], [118, -35],
  [124, -33], [129, -32], [132, -32], [135, -35], [137, -35],
  [140, -38], [144, -38], [147, -39], [150, -37], [153, -32],
  [153, -27], [151, -24], [146, -19], [143, -15], [142, -11],
  [137, -12], [134, -12], [131, -12], [127, -14], [124, -15],
  [121, -17], [117, -20], [114, -22],
];
const TASMANIA = [
  [145, -41], [147, -41], [148, -42], [147, -43], [146, -43], [145, -42], [145, -41],
];
const NEW_ZEALAND = [
  [167, -45], [170, -42], [173, -40], [176, -38], [178, -37],
  [175, -40], [172, -42], [168, -45], [167, -46], [167, -45],
];
const LAND = [NORTH_AMERICA, GREENLAND, SOUTH_AMERICA, AFRICA, MADAGASCAR, EURASIA, UK, IRELAND, ICELAND, JAPAN, BORNEO, SUMATRA, JAVA, NEW_GUINEA, SULAWESI, PHILIPPINES, CUBA, HISPANIOLA, AUSTRALIA, TASMANIA, NEW_ZEALAND];
// pins 1-13: [lon, lat, dx, dy] — dx/dy is a small nudge in local map px so the
// clusters stay readable (badge r=7 needs centres >=15px apart). Europe holds
// 5 pins (1 Kyiv, 2 Sarov, 5 Brussels, 6 Paris, 13 Paris): 5 NW, 6 W, 13 SW
// of their true spots; 3/8/10 share the US east coast (3 NW, 8 S, 10 NE).
// Pins 6 and 13 both mark Paris.
const PINS_LL = [
  [30.5, 50.4, 0, 0],      // 1 Kyiv
  [43.3, 54.9, 10, -4],    // 2 Sarov
  [-77.0, 38.9, -8, -4],   // 3 US jobs (Washington)
  [57.0, 25.5, 0, 0],      // 4 F-16 / Hormuz
  [4.35, 50.85, -10, -13], // 5 EU defence (Brussels)
  [2.35, 48.85, -20, -3],  // 6 Macron (Paris)
  [138.9, -4.1, 0, 0],     // 7 Papua riots (Wamena)
  [-77.0, 38.9, -4, 14],   // 8 Bolton (Washington)
  [34.25, 31.3, 0, 0],     // 9 Gaza peace force (Rafah)
  [-74.0, 40.7, 6, -4],    // 10 Markets (New York)
  [-47.9, -15.8, 0, 0],    // 11 Brazil (Brasilia)
  [77.2, 28.6, 0, 0],      // 12 India (New Delhi)
  [2.35, 48.85, -8, 13],   // 13 France (Paris)
];
const PINS = PINS_LL.map(([lon, lat, dx, dy]) => { const [x, y] = ll(lon, lat); return [x + dx, y + dy]; });

function drawMapAndAlso(ctx) {
  // section headers — two separate navy bars (ade-alam top-1 style):
  // bar 1 over the map panel (x 12..356), bar 2 over the ALSO column
  // (x 372..1012); 16px white gap (x 356..372) matches the gap between
  // the map panel and the ALSO column below. Text sits on the bars.
  // Bars y 748..768: clear of the map panel (py 770) and of the cards above.
  ctx.fillStyle = NAVY;
  ctx.fillRect(M, 748, 344, 20);
  ctx.fillRect(372, 748, W - M - 372, 20);
  font(ctx, 11, 'NewsSans', 700);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('THE DAY ON THE MAP', M, 760);
  ctx.fillText('ALSO ON FRIDAY 4 DECEMBER', 372, 760);
  font(ctx, 9, 'NewsSans', 700);
  ctx.fillStyle = '#B9C6D6';
  ctx.fillText('PINS 1–13', 356 - tw(ctx, 'PINS 1–13'), 760);
  ctx.fillStyle = GOLD;
  font(ctx, 11, 'NewsSans', 700);
  ctx.fillText('20 MORE', 1012 - tw(ctx, '20 MORE'), 760);
  // map panel: pale-blue sea (reference map), beige continents, true shapes
  const px = M, py = 770, pw = 344, ph = 174;
  ctx.fillStyle = '#DCE8F0';
  ctx.fillRect(px, py, pw, ph);
  ctx.lineWidth = 1; ctx.strokeStyle = LINE;
  ctx.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1);
  // faint dotted graticule: tropics + equator (reference map)
  ctx.strokeStyle = 'rgba(110, 140, 170, 0.5)';
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 4]);
  for (const lat of [23.5, 0, -23.5]) {
    const gy = ll(0, lat)[1];
    ctx.beginPath(); ctx.moveTo(px + 1, gy); ctx.lineTo(px + pw - 1, gy); ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.fillStyle = '#E3D6B8';
  ctx.strokeStyle = '#B59F6E';
  ctx.lineWidth = 1;
  for (const poly of LAND) {
    ctx.beginPath();
    poly.forEach(([lon, lat], i) => { const [x, y] = ll(lon, lat); i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // pins: red dots with white numbers, placed directly on the map
  for (let i = 0; i < 13; i++) {
    const [bx, by] = PINS[i];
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
  ctx.textAlign = 'right';
  ctx.fillText('KYIV', 204, 813);
  ctx.fillText('PAPUA', 305, 868);
  ctx.textAlign = 'left';
  // tally (must add to 33) — STAYS under the map (user correction 05/12);
  // caption removed 05/12 (user: tiny text, unreadable at 300px) — tally
  // moved up 8px to sit right under the land, no gap left behind.
  font(ctx, 9.5, 'NewsSans', 400);
  ctx.fillStyle = INK;
  ctx.fillText('EUROPE 12 · AMERICAS 8 · ASIA-PACIFIC 6', px + 8, py + 148);
  const pre = 'MIDDLE EAST 3 · AFRICA 2 · GLOBAL 2 = ';
  ctx.fillText(pre, px + 8, py + 162);
  font(ctx, 9.5, 'NewsSans', 700);
  const preW = tw(ctx, pre);
  ctx.fillStyle = RED;
  ctx.fillText('33', px + 8 + preW, py + 162);
  font(ctx, 9.5, 'NewsSans', 400);
  ctx.fillStyle = INK;
  ctx.fillText(' STORIES', px + 8 + preW + tw(ctx, '33'), py + 162);
  // ALSO: 2 columns (10 + 10 rows); status word appears ONLY on cards, never here (NI-F4)
  // Rows are 17.4px apart so 20 items fit the 770..944 panel; the
  // item font is 7.5px with the two lines at +6.5/+14 — still readable
  // at full size. A story needing a third line fails the build.
  for (let i = 0; i < 20; i++) {
    const col = i < 10 ? 0 : 1;
    const row = i % 10;
    const ax = 372 + col * 324;
    const ay = 770 + row * 17.4;
    drawAlsoItem(ctx, ax, ay, 316, ALSO[i][0], ALSO[i][1], ALSO[i][2]);
  }
}

function drawAlsoItem(ctx, x, rowY, w, topic, story, source) {
  // The source is drawn at 8.5px bold, so reserve its drawn width — a long
  // source like "US Embassy / Transport" must not be under-run by line 1.
  font(ctx, 8.5, 'NewsSans', 700);
  const srcW = tw(ctx, source) + 4;
  // 20 items share the 770..944 panel (10 rows at 17.4px). Two lines of 8px
  // text need 16px+ per row, so the item font is 7.5px with lines at
  // +6.5/+14 — still readable at full size, with ~1.4px of air between rows.
  // A story needing a third line even at 7.5px fails the build loudly.
  const px = 7.5;
  font(ctx, px, 'NewsSans', 700);
  const topicW = tw(ctx, topic + ' — ');
  font(ctx, px, 'NewsSans', 400);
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
  if (i < words.length) {
    overflowErrors.push(`ALSO "${topic}" overflows even at 7.5px: "${story}"`);
    return;
  }
  font(ctx, px, 'NewsSans', 700);
  ctx.fillStyle = RED;
  ctx.fillText(topic + ' — ', x, rowY + 6.5);
  font(ctx, px, 'NewsSans', 400);
  ctx.fillStyle = INK;
  ctx.fillText(l1.join(' '), x + topicW, rowY + 6.5);
  const sy = l2.length ? rowY + 14 : rowY + 6.5;
  if (l2.length) ctx.fillText(l2.join(' '), x, rowY + 14);
  font(ctx, 8.5, 'NewsSans', 700);
  ctx.fillStyle = GREY;
  ctx.fillText(source, x + w - tw(ctx, source), sy);
}

// ---- footer: DATE CHECK opens with a positive affirmation (NI-F6) ----
// Leading loosened (05/12): LEFT OUT no longer crowds NOT YET / legend.
function drawFooter(ctx) {
  ctx.fillStyle = RED;
  ctx.fillRect(0, 948, W, 2);
  ctx.fillStyle = '#F3EFE6';
  ctx.fillRect(0, 950, W, H - 950);
  // line 1: DATE CHECK
  font(ctx, 10.5, 'NewsSans', 700);
  ctx.fillStyle = RED;
  ctx.fillText('DATE CHECK — ', M, 964);
  const dcW = tw(ctx, 'DATE CHECK — ');
  font(ctx, 10.5, 'NewsSans', 700);
  ctx.fillStyle = INK;
  ctx.fillText('Every story on this page happened, or was first reported, on Friday 4 December 2026.', M + dcW, 964);
  // lines 2-3: LEFT OUT (9 items, all other days' news) — 8.5px: at 9px the
  // text needs 3 lines once the bold label is measured honestly (see below).
  const leftOut = 'LEFT OUT AS OTHER DAYS’ NEWS: Kyiv mall strike, 4 killed (3 Dec) · Houthi strike kills Syria navy chief (3 Dec) · Nobel panel chief ousted — decided 2 Dec, Trump cheered 3 Dec · Kim’s China visit ended (3 Dec) · El Niño strongest on record — WMO (3 Dec) · EU faults Meta on scam ads (3 Dec) · Huang Senate grilling (3 Dec) · US jobless claims 181,000 (3 Dec) · Gukesh–Sindarov Game 8 drawn (3 Dec).';
  font(ctx, 8.5, 'NewsSans', 700);
  ctx.fillStyle = RED;
  const loPre = 'LEFT OUT AS OTHER DAYS’ NEWS: ';
  // Measure the label in BOLD — the weight it is drawn in. (Was measured
  // after switching to regular, so the bold label overran its slot and the
  // body text started on top of "NEWS:".)
  const loPreW = tw(ctx, loPre);
  font(ctx, 8.5, 'NewsSans', 400);
  const loLines = wrap(ctx, leftOut.slice(loPre.length), CW - loPreW);
  if (loLines.length > 2) overflowErrors.push(`LEFT OUT wraps to ${loLines.length} lines (footer fits 2): "${leftOut.slice(0, 60)}..."`);
  font(ctx, 8.5, 'NewsSans', 700);
  ctx.fillStyle = RED;
  ctx.fillText(loPre, M, 979);
  font(ctx, 8.5, 'NewsSans', 400);
  ctx.fillStyle = INK;
  ctx.fillText(loLines[0], M + loPreW, 979);
  if (loLines[1]) ctx.fillText(loLines[1], M, 992);
  // line 4: NOT YET
  font(ctx, 9.5, 'NewsSans', 700);
  ctx.fillStyle = RED;
  ctx.fillText('NOT YET: ', M, 1007);
  const nyW = tw(ctx, 'NOT YET: ');
  font(ctx, 9.5, 'NewsSans', 400);
  ctx.fillStyle = INK;
  ctx.fillText('Fed votes on rates Dec 9 · Nobel Peace Prize awarded Dec 10 · Gaza force deploys within 60 days.', M + nyW, 1007);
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
  for (let i = 0; i < 3; i++) drawBigCard(ctx, BIG[i], bigX[i], 168, 326, 292, bigArts[i]);
  const smallX = [M, 214, 416, 618, 820];
  for (let i = 0; i < 10; i++) {
    const row = Math.floor(i / 5), col = i % 5;
    drawSmallCard(ctx, SMALL[i], smallX[col], 468 + row * 142, 192, 134, SMALL_ARTS[i]);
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
