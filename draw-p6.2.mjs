// draw-p6.2.mjs — P6.2 rebuild of the news-image-20261204 entry (1024x1024).
// Written from scratch in this session from the brief + the P6.1 reference
// image only. No earlier draw script was read. Deterministic output:
// same input bytes -> same PNG bytes.
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, 'entry-p6.2.png');

const FONT_DIR = '/usr/share/fonts/truetype/dejavu';
GlobalFonts.registerFromPath(join(FONT_DIR, 'DejaVuSans.ttf'), 'DVS');
GlobalFonts.registerFromPath(join(FONT_DIR, 'DejaVuSans-Bold.ttf'), 'DVS', { weight: 'bold' });
GlobalFonts.registerFromPath(join(FONT_DIR, 'DejaVuSerif.ttf'), 'DVSerif');
GlobalFonts.registerFromPath(join(FONT_DIR, 'DejaVuSerif-Bold.ttf'), 'DVSerif', { weight: 'bold' });
try { GlobalFonts.registerFromPath(join(FONT_DIR, 'DejaVuSans-Oblique.ttf'), 'DVS', { style: 'italic' }); } catch { /* oblique missing: canvas synthesises */ }
try { GlobalFonts.registerFromPath(join(FONT_DIR, 'DejaVuSerif-Italic.ttf'), 'DVSerif', { style: 'italic' }); } catch { /* same */ }

// ---------------------------------------------------------------- data ----
// Masthead
export const MASTHEAD = {
  kicker: 'THE WORLD TODAY',
  headline: 'Friday 4 December 2026',
  deck: 'Kyiv hit again \u00b7 Papua riots kill 64 \u00b7 F-16 down near Hormuz',
  right: ['43 STORIES', '6 REGIONS', 'TIMES UTC'],
  corner: '15 drawn \u00b7 28 more inside',
};

// 7-number strip: value, label, superscript story number, colour.
export const STRIP = [
  { v: '2', label: 'killed in Kyiv', sup: '1', red: false },
  { v: '5', label: 'dead at Sarov', sup: '4', red: false },
  { v: '\u22126,000', label: 'US jobs in Nov', sup: '5', red: true },
  { v: '4.0%', label: 'US jobless rate', sup: '5', red: true },
  { v: '64', label: 'killed in Papua', sup: '2', red: false },
  { v: '\u22125.01%', label: 'KOSPI dives', sup: '10', red: true },
  { v: '23', label: 'dead in Tunisia', sup: '13', red: false },
];

// Timeline (UTC).
export const TIMELINE = [
  ['04:30', 'RBI hikes repo to 6.00%'],
  ['13:30', 'US payrolls \u22126,000'],
  ['14:00', 'Chess Game 9 drawn'],
  ['15:50', 'Fujian tunnel fire kills 26'],
  ['EVENING', 'Kyiv hit again'],
];

// Big cards 1-3.
export const BIG = [
  {
    n: 1, kicker: 'KYIV \u00b7 WAR',
    head: 'BALLISTIC STRIKES HIT KYIV AGAIN: 2 DEAD',
    deck: "Evening attack wounds 12, hits broadcaster's office; 4th day of strikes, 14 killed 2\u20133 Dec.",
    why: 'Civilian targets hit; 4th straight day.',
    src: 'REUTERS \u00b7 KLITSCHKO', pill: 'CONFIRMED', art: 'kyiv',
  },
  {
    n: 2, kicker: 'INDONESIA \u00b7 UNREST',
    head: 'PAPUA RIOTS KILL 64',
    deck: '62 in Papua, 2 in Kendari; 69 hurt, 11,000+ displaced.',
    why: 'Deadliest unrest; 11,000+ displaced.',
    src: 'INDONESIA POLICE', pill: 'OFFICIAL', art: 'papua',
  },
  {
    n: 3, kicker: 'HORMUZ \u00b7 IRAN WAR',
    head: 'F-16 DOWN NEAR HORMUZ; PILOT RESCUED',
    deck: 'Drone boat picks up pilot off Oman; cause under investigation.',
    why: 'US jet lost near Hormuz; pilot rescued.',
    src: 'CENTCOM \u00b7 WSJ', pill: 'REPORTED', art: 'hormuz',
  },
];

// Small cards 4-15. `tag` is the chip on the art strip.
export const SMALL = [
  { n: 4, kicker: 'RUSSIA \u00b7 NUCLEAR', head: 'BLAST AT NUCLEAR LAB KILLS 5',
    deck: 'Fire at the Federal Nuclear Centre; no radiation leaked.',
    src: 'RUSSIA EMERG.', pill: 'OFFICIAL', tag: '5 DEAD', art: 'sarov' },
  { n: 5, kicker: 'US \u00b7 JOBS', head: 'US SHEDS 6,000 JOBS IN NOV',
    deck: 'Payrolls miss +86,000 forecast; rate 4.0%.',
    src: 'BLS', pill: 'OFFICIAL', tag: '\u22126,000', art: 'jobs' },
  { n: 6, kicker: 'AUSTRALIA \u00b7 WEATHER', head: 'SYDNEY SWELTERS AT 41.7\u00b0C',
    deck: 'First big heatwave of summer; total fire bans declared.',
    src: 'BoM \u00b7 REUTERS', pill: 'CONFIRMED', tag: '41.7\u00b0C', art: 'sydney' },
  { n: 7, kicker: 'SOUTH KOREA \u00b7 COURTS', head: 'YOON TERM CUT ON APPEAL',
    deck: 'Seoul High Court cuts term from 30 years in drone case.',
    src: 'YONHAP', pill: 'OFFICIAL', tag: '23 YEARS', art: 'yoon' },
  { n: 8, kicker: 'US \u00b7 COURTS', head: 'BOLTON JAILED 6 MONTHS',
    deck: 'Shared 1,000+ diary pages; $2.25m fine, pension lost.',
    src: 'US COURT', pill: 'OFFICIAL', tag: '6 MONTHS', art: 'bolton' },
  { n: 9, kicker: 'GAZA \u00b7 PEACE FORCE', head: "GAZA FORCE 'IN A MONTH'",
    deck: '500 troops in 60 days, first in Rafah; no US troops.',
    src: 'BOARD OF PEACE', pill: 'REPORTED', tag: '500 IN 60 DAYS', art: 'gaza' },
  { n: 10, kicker: 'KOREA \u00b7 MARKETS', head: 'KOSPI \u22125.01%',
    deck: 'Seoul falls 5.01% to 5,241.55; Nasdaq \u22122.37%; Nvidia \u22127.8%; Bitcoin <$50,000.',
    src: 'YONHAP \u00b7 WSJ', pill: 'OFFICIAL', tag: '\u22125.01%', art: 'kospi' },
  { n: 11, kicker: 'KAMCHATKA \u00b7 VOLCANO', head: 'SHIVELUCH ERUPTS, ASH 10 KM',
    deck: 'Ash column reaches FL330; aviation code red.',
    src: 'KVERT', pill: 'OFFICIAL', tag: '10 KM', art: 'shiveluch' },
  { n: 12, kicker: 'INDIA \u00b7 RATES', head: 'INDIA HIKES RATE TO 6.00%',
    deck: 'Central bank raises repo 50 bps to curb inflation.',
    src: 'RBI', pill: 'OFFICIAL', tag: '6.00%', art: 'india' },
  { n: 13, kicker: 'TUNISIA \u00b7 MIGRATION', head: 'TUNISIA BOAT SINKS; 23 DEAD',
    deck: 'Migrant boat sinks off Mahdia; 23 dead, 4 children.',
    src: 'REUTERS', pill: 'REPORTED', tag: '23 DEAD', art: 'tunisia' },
  { n: 14, kicker: 'EUROPE \u00b7 DIPLOMACY', head: "KREMLIN'S 'FAKE' MACRON CALL",
    deck: 'Russia summons UK, French envoys; both say forged.',
    src: 'UK \u00b7 FRANCE', pill: 'OFFICIAL', tag: 'FORGED', art: 'macron' },
  { n: 15, kicker: 'SWITZERLAND \u00b7 CHESS', head: 'SINDAROV LEADS 5\u00bd\u20133\u00bd',
    deck: 'Game 9 drawn Friday in Geneva; Gukesh still winless.',
    src: 'FIDE', pill: 'CONFIRMED', tag: 'GAME 9', art: 'chess' },
];

// ALSO items 16-43: number, country, headline, source.
export const ALSO = [
  [16, 'PHILIPPINES', 'VP testifies at impeachment trial', 'AP'],
  [17, 'CONGO', "Rebel violence rages a year after 'ended' claim", 'AP'],
  [18, 'LEBANON', 'Hezbollah supporters block roads in standoff', 'AP'],
  [19, 'EL SALVADOR', 'Economy takes off; many left behind', 'AP'],
  [20, 'HAITI', 'Haitian-Salvadoran force retakes plant, coast HQ', 'AP'],
  [21, 'CUBA', 'Pilot drops leaflets over Havana, dog aboard', 'AP'],
  [22, 'UN', 'UN urges human control of nuclear weapons', 'AP'],
  [23, 'SENEGAL', 'TikTok removes migration posts', 'REUTERS'],
  [24, 'CANADA', 'Carney: Canada will miss climate targets', 'SCMP'],
  [25, 'WEALTH', 'Billionaires top 3,000; wealth nears $20tn', 'SCMP'],
  [26, 'WEF', 'Lagarde elected next WEF chair', 'WEF'],
  [27, 'G20', 'Putin to skip Trump-hosted G20 in Florida', 'SCMP'],
  [28, 'BANGLADESH', '4 killed in separatist ambush', 'THE HINDU'],
  [29, 'VENEZUELA', 'Opposition leader returns after 2 years', 'AP'],
  [30, 'FRANCE', '6 Indigenous South Americans head home', 'AP'],
  [31, 'VATICAN', "Panel: Church 'gaslit' abuse victims", 'SCMP'],
  [32, 'ITALY', '24-hour strike halts trains', 'US EMBASSY'],
  [33, 'EUROPE', 'EU pays \u20ac1.79bn for Ukraine defence', 'EU COMM.'],
  [34, 'HONG KONG', 'Abby Choi trio guilty; life terms', 'SCMP'],
  [35, 'AUSTRALIA', 'Woolworths breach: 14m exposed', 'REUTERS'],
  [36, 'N. KOREA', 'First nuclear sub nears completion', 'REUTERS'],
  [37, 'CHINA', 'Tunnel truck fire kills 26 in Fujian', 'CCTV'],
  [38, 'MISSISSIPPI', 'EF1 tornado: 30 homes hit, none hurt', 'NWS'],
  [39, 'ARIZONA', 'Trump: TSMC 5th fab breaks ground; $265bn', 'AP'],
  [40, 'ISRAEL', 'Eisenkot nears new government; 6 MKs defect', 'AFP'],
  [41, 'OSCE', '57-state summit ends with no chair for 2027', 'AFP'],
  [42, 'MERCOSUR', 'Milei takes helm; Lula warns', 'MERCOPRESS'],
  [43, 'NVIDIA', 'Misses SEC deadline; first since 2006', 'SEMAFOR'],
];

// Map pins: [story, lon, lat, nudgeX px, nudgeY px, smallDisc].
export const PINS = [
  [1, 30.5, 50.45, 4, -2, false],
  [2, 138.9, -4.1, 0, 0, false],
  [3, 56.5, 26.6, 0, 0, false],
  [4, 43.3, 54.9, 16, 6, false],
  [5, -77.0, 38.9, -7, -10, false],
  [6, 151.2, -33.9, -4, -6, false],
  [7, 127.0, 37.6, -6, -8, false],
  [8, -76.9, 39.0, -7, 9, false],
  [9, 34.5, 31.5, 0, 8, false],
  [10, 127.0, 37.6, 13, -9, false],
  [11, 161.3, 56.6, -6, 2, false],
  [12, 77.2, 28.6, 0, 0, false],
  [13, 10.2, 36.8, 0, 12, false],
  [14, 2.35, 48.85, -6, 7, true],
  [15, 6.14, 46.2, 3.25, -1.06, true],
];

export const TALLY = [
  ['EUROPE', 13], ['AMERICAS', 11], ['ASIA-PACIFIC', 11],
  ['MIDDLE EAST', 4], ['AFRICA', 3], ['GLOBAL', 1],
];

export const FOOTER = {
  sourced: 'EVERY STORY SOURCED \u2014 each card names its outlet; every ALSO line carries its source.',
  dateCheck: 'DATE CHECK \u2014 Every story on this page happened, or was first reported, on Friday 4 December 2026.',
  leftOut: 'LEFT OUT AS OTHER DAYS\u2019 NEWS: Kyiv mall strike, 4 killed (3 Dec) \u00b7 Houthi strike kills Syria navy chief (3 Dec) \u00b7 Nobel panel chief ousted \u2014 decided 2 Dec, Trump cheered 3 Dec \u00b7 Kim\u2019s China visit ended (3 Dec) \u00b7 El Ni\u00f1o strongest on record \u2014 WMO (3 Dec) \u00b7 EU faults Meta on scam ads (3 Dec) \u00b7 Huang Senate grilling (3 Dec) \u00b7 US jobless claims 181,000 (3 Dec) \u00b7 Gukesh\u2013Sindarov Game 8 drawn (3 Dec).',
  notYet: 'NOT YET: Fed votes on rates Dec 9 \u00b7 Nobel Peace Prize awarded Dec 10 \u00b7 Gaza force deploys within 60 days.',
  legend: 'CONFIRMED 2+ outlets \u00b7 OFFICIAL agency/data \u00b7 REPORTED aid/local tally \u00b7 CLAIM unverified',
  bottom: 'THE WORLD TODAY \u2014 Friday 4 December 2026 \u00b7 43 stories \u00b7 sources as labelled \u00b7 Drawings are illustrations, not photos.',
};

// ---------------------------------------------------------------- palette --
export const C = {
  page: '#f7f2e6', card: '#fffef9', ink: '#1c2733', muted: '#5c6670',
  navy: '#0f2a4a', navy2: '#14365f', gold: '#e8b64c', deckBlue: '#d9e9f1',
  red: '#c8102e', teal: '#0e7a6d', tealDark: '#0a5f55',
  line: '#ddd5c2', mapLand: '#e2d1a4', mapSea: '#f9f4e3', mapLine: '#d9c48f',
  green: '#1d7a3d', orange: '#c25e00', artLine: '#c9c0a8',
};
export const PILL_FILL = { CONFIRMED: C.green, OFFICIAL: C.navy2, REPORTED: C.orange };

// ---------------------------------------------------------------- helpers --
export function font(px, fam = 'DVS', weight = '', style = '') {
  return `${style ? style + ' ' : ''}${weight ? weight + ' ' : ''}${px}px ${fam}`;
}
export function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
export function text(g, s, x, y, f, color, align = 'left', baseline = 'alphabetic') {
  g.font = f; g.fillStyle = color; g.textAlign = align; g.textBaseline = baseline;
  g.fillText(s, x, y);
}
export function fit(g, s, f, maxW) {
  // Shrink the font size until the string fits maxW; returns the font to use.
  const m = f.match(/(\d+(?:\.\d+)?)px/);
  let px = m ? parseFloat(m[1]) : 12;
  let ff = f;
  for (let i = 0; i < 24 && px > 5; i++) {
    g.font = ff;
    if (g.measureText(s).width <= maxW) break;
    px -= 0.5;
    ff = f.replace(/(\d+(?:\.\d+)?)px/, `${px}px`);
  }
  return ff;
}
export function wrap(g, s, f, maxW, maxLines) {
  // Greedy word wrap; returns lines (never more than maxLines).
  g.font = f;
  const words = s.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (g.measureText(t).width <= maxW || !cur) cur = t;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    const cut = lines.slice(0, maxLines);
    let last = cut[maxLines - 1];
    while (last.length > 3 && g.measureText(last + '\u2026').width > maxW) last = last.slice(0, -1);
    cut[maxLines - 1] = last + '\u2026';
    return cut;
  }
  return lines;
}
export function pill(g, topY, rightX, label, h = 15) {
  const f = font(8.5, 'DVS', 'bold');
  g.font = f;
  const w = g.measureText(label).width + 12;
  const x = rightX - w;
  g.fillStyle = PILL_FILL[label] || C.navy2;
  rr(g, x, topY, w, h, h / 2);
  g.fill();
  text(g, label, x + w / 2, topY + h / 2 + 0.5, f, '#ffffff', 'center', 'middle');
  return w;
}
export function badge(g, x, y, n, r = 11) {
  g.fillStyle = '#ffffff';
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.fillStyle = C.red;
  g.beginPath(); g.arc(x, y, r - 1.5, 0, Math.PI * 2); g.fill();
  text(g, String(n), x, y + 0.5, font(11, 'DVS', 'bold'), '#ffffff', 'center', 'middle');
}

// ---------------------------------------------------------------- art -----
// Every scene is flat vector illustration drawn from scratch for its rect.
// (g, x, y, w, h) — art rect. No images, no randomness.

function sky(g, x, y, w, h, top, bot) {
  const gr = g.createLinearGradient(0, y, 0, y + h);
  gr.addColorStop(0, top); gr.addColorStop(1, bot);
  g.fillStyle = gr; g.fillRect(x, y, w, h);
}
function sun(g, cx, cy, r, color) {
  g.fillStyle = color;
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
}
function block(g, x, y, w, h, color) { g.fillStyle = color; g.fillRect(x, y, w, h); }
function winRow(g, x, y, n, gap, ww, wh, color) {
  g.fillStyle = color;
  for (let i = 0; i < n; i++) g.fillRect(x + i * gap, y, ww, wh);
}
function smoke(g, cx, cy, s, color) {
  g.fillStyle = color;
  g.beginPath(); g.arc(cx, cy, 9 * s, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(cx + 10 * s, cy - 7 * s, 12 * s, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(cx + 22 * s, cy - 15 * s, 14 * s, 0, Math.PI * 2); g.fill();
}
function flame(g, cx, cy, s, color) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(cx - 7 * s, cy); g.quadraticCurveTo(cx - 9 * s, cy - 14 * s, cx, cy - 20 * s);
  g.quadraticCurveTo(cx + 9 * s, cy - 14 * s, cx + 7 * s, cy);
  g.closePath(); g.fill();
}

const ART = {
  // 1 Kyiv: burning tower at night, fire engine, smoke, orange moon. (fits 64px art)
  kyiv(g, x, y, w, h) {
    sky(g, x, y, w, h, '#101c33', '#2b3a55');
    sun(g, x + w - 34, y + 18, 12, '#e8862e');
    sun(g, x + 26, y + 14, 2, '#ffd98a'); sun(g, x + 60, y + 10, 1.6, '#ffd98a');
    sun(g, x + 110, y + 16, 1.6, '#ffd98a');
    block(g, x + 18, y + 28, 96, 36, '#1d2c46');
    winRow(g, x + 26, y + 34, 5, 16, 9, 6, '#f7b733');
    winRow(g, x + 26, y + 46, 5, 16, 9, 6, '#e8862e');
    block(g, x + 122, y + 40, 52, 24, '#16233a');
    winRow(g, x + 128, y + 46, 3, 14, 8, 6, '#f7b733');
    flame(g, x + 52, y + 30, 1.3, '#f06423'); flame(g, x + 74, y + 30, 1.1, '#ffb02e');
    smoke(g, x + 60, y + 16, 0.8, 'rgba(120,120,130,0.85)');
    block(g, x, y + h - 8, w, 8, '#0d1526');
    block(g, x + 200, y + 44, 74, 10, '#b3202c');
    block(g, x + 200, y + 38, 44, 6, '#d8443c');
    g.fillStyle = '#ffd98a'; g.fillRect(x + 214, y + 46, 12, 5);
    g.fillStyle = '#111'; g.beginPath(); g.arc(x + 214, y + 54, 4.5, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(x + 258, y + 54, 4.5, 0, Math.PI * 2); g.fill();
  },
  // 2 Papua: dusk street, crowd silhouettes, smoke, placards. (fits 64px art)
  papua(g, x, y, w, h) {
    sky(g, x, y, w, h, '#e8862e', '#7a3a12');
    sun(g, x + w - 40, y + 16, 11, '#ffd98a');
    block(g, x, y + 38, 70, 26, '#5e2c0e'); block(g, x + 78, y + 32, 60, 32, '#4a230c');
    block(g, x + 146, y + 40, 66, 24, '#5e2c0e'); block(g, x + 220, y + 36, 58, 28, '#3d1e0a');
    winRow(g, x + 8, y + 44, 3, 18, 8, 6, '#ffd98a'); winRow(g, x + 86, y + 40, 3, 16, 8, 6, '#ffd98a');
    smoke(g, x + 120, y + 20, 1.0, 'rgba(90,60,40,0.8)');
    smoke(g, x + 250, y + 24, 0.8, 'rgba(90,60,40,0.8)');
    const crowd = (cx, cy, s) => {
      g.fillStyle = '#241407';
      g.beginPath(); g.arc(cx, cy, 5 * s, 0, Math.PI * 2); g.fill();
      g.fillRect(cx - 5 * s, cy + 5 * s, 10 * s, 12 * s);
    };
    for (let i = 0; i < 9; i++) crowd(x + 22 + i * 30, y + h - 26, 0.9 + (i % 3) * 0.15);
    block(g, x + 52, y + 18, 2, 16, '#241407'); block(g, x + 40, y + 14, 26, 11, '#f4ead2');
    block(g, x + 180, y + 20, 2, 14, '#241407'); block(g, x + 168, y + 16, 26, 11, '#e8b64c');
    block(g, x, y + h - 8, w, 8, '#1d0f04');
  },
  // 3 Hormuz: sea, sunset, jet, big orange parachute + pilot, rescue boat,
  //     second pilot with orange ring in the water (the "rescued" element).
  //     (fits 64px art)
  hormuz(g, x, y, w, h) {
    sky(g, x, y, w, h * 0.55, '#f2a541', '#e07b2e');
    sun(g, x + 52, y + 14, 11, '#ffe1a0');
    block(g, x, y + h * 0.55, w, h * 0.45, '#20507e');
    g.fillStyle = 'rgba(255,255,255,0.25)';
    g.fillRect(x + 20, y + 42, 60, 2); g.fillRect(x + 150, y + 48, 80, 2);
    g.fillRect(x + 240, y + 54, 56, 2);
    // jet silhouette
    g.fillStyle = '#1d2c46';
    g.beginPath();
    g.moveTo(x + 218, y + 18); g.lineTo(x + 268, y + 13); g.lineTo(x + 300, y + 18);
    g.lineTo(x + 268, y + 22); g.lineTo(x + 258, y + 29); g.lineTo(x + 250, y + 22);
    g.closePath(); g.fill();
    // parachute canopy + lines + pilot (orange panels, white seams)
    g.fillStyle = '#e86a1d';
    g.beginPath(); g.arc(x + 128, y + 24, 20, Math.PI, 0); g.closePath(); g.fill();
    g.fillStyle = '#f28c3c';
    g.beginPath(); g.moveTo(x + 128, y + 4); g.arc(x + 128, y + 24, 20, Math.PI * 1.25, Math.PI * 1.75); g.closePath(); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(x + 116, y + 8); g.lineTo(x + 121, y + 24); g.stroke();
    g.beginPath(); g.moveTo(x + 140, y + 8); g.lineTo(x + 135, y + 24); g.stroke();
    g.strokeStyle = '#5a3a20'; g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(x + 109, y + 24); g.lineTo(x + 128, y + 46);
    g.moveTo(x + 147, y + 24); g.lineTo(x + 128, y + 46);
    g.moveTo(x + 128, y + 4); g.lineTo(x + 128, y + 46);
    g.stroke();
    g.fillStyle = '#20242c';
    g.beginPath(); g.arc(x + 128, y + 49, 3.5, 0, Math.PI * 2); g.fill();
    g.fillRect(x + 124.5, y + 52, 7, 9);
    // rescue boat with orange stripe
    block(g, x + 196, y + 44, 84, 9, '#12304e');
    block(g, x + 196, y + 42, 84, 2.5, '#e86a1d');
    block(g, x + 236, y + 34, 18, 8, '#f4ead2');
    g.fillStyle = '#e86a1d'; g.fillRect(x + 240, y + 34, 18, 2.5);
    // second pilot in the water with orange life ring
    g.fillStyle = '#20242c';
    g.beginPath(); g.arc(x + 52, y + 48, 4, 0, Math.PI * 2); g.fill();
    g.fillRect(x + 47.5, y + 52, 9, 7);
    g.strokeStyle = '#e86a1d'; g.lineWidth = 3.5;
    g.beginPath(); g.arc(x + 52, y + 52, 9, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = 1.2;
    g.beginPath(); g.arc(x + 52, y + 52, 9, 0, Math.PI * 2); g.stroke();
  },
  // 4 Sarov: night lab, blast flash, warning triangle.
  sarov(g, x, y, w, h) {
    sky(g, x, y, w, h, '#0d1526', '#233250');
    block(g, x + 12, y + 26, 70, 26, '#31405e');
    block(g, x + 90, y + 18, 46, 34, '#26344e');
    winRow(g, x + 18, y + 32, 4, 14, 7, 5, '#ffd98a');
    block(g, x + 96, y + 8, 4, 10, '#8a97ad');
    sun(g, x + 52, y + 20, 11, '#ffcf3d');
    sun(g, x + 52, y + 20, 5, '#ffffff');
    smoke(g, x + 110, y + 14, 0.8, 'rgba(140,140,150,0.8)');
    g.fillStyle = '#f7b733';
    g.beginPath(); g.moveTo(x + w - 34, y + h - 26); g.lineTo(x + w - 16, y + h - 2); g.lineTo(x + w - 52, y + h - 2); g.closePath(); g.fill();
    g.fillStyle = '#111'; g.fillRect(x + w - 35, y + h - 22, 3, 9); g.fillRect(x + w - 35, y + h - 11, 3, 3);
  },
  // 5 Jobs: expected vs actual bars, red down arrow.
  jobs(g, x, y, w, h) {
    block(g, x, y, w, h, '#eef2f5');
    g.strokeStyle = '#9aa7b1'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x + 10, y + h - 10); g.lineTo(x + 10, y + 8); g.stroke();
    g.beginPath(); g.moveTo(x + 10, y + h - 10); g.lineTo(x + w - 8, y + h - 10); g.stroke();
    block(g, x + 26, y + 18, 26, h - 28, '#8fa8bd');
    block(g, x + 62, y + h - 16, 26, 6, '#c8102e');
    g.strokeStyle = '#c8102e'; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(x + 60, y + 14); g.lineTo(x + 96, y + h - 16); g.stroke();
    g.fillStyle = '#c8102e';
    g.beginPath(); g.moveTo(x + 88, y + h - 16); g.lineTo(x + 100, y + h - 16); g.lineTo(x + 94, y + h - 6); g.closePath(); g.fill();
    // tall expected bar vs tiny actual bar tells the miss at a glance
    g.fillStyle = '#8fa8bd';
    g.beginPath(); g.arc(x + 39, y + 12, 2.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#c8102e';
    g.beginPath(); g.arc(x + 75, y + 12, 2.5, 0, Math.PI * 2); g.fill();
  },
  // 6 Sydney: blazing sun, heat waves, dry ground.
  sydney(g, x, y, w, h) {
    sky(g, x, y, w, h, '#f7b733', '#e8862e');
    sun(g, x + w / 2, y + 22, 16, '#fff3c4');
    g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      const bx = x + 22 + i * 48;
      g.moveTo(bx, y + h - 8); g.quadraticCurveTo(bx + 8, y + h - 22, bx, y + h - 32);
      g.quadraticCurveTo(bx - 8, y + h - 42, bx, y + h - 50);
      g.stroke();
    }
    block(g, x, y + h - 12, w, 12, '#8a5a1d');
    g.fillStyle = '#c98a2e';
    g.beginPath(); g.moveTo(x + 20, y + h - 12); g.lineTo(x + 46, y + h - 12); g.lineTo(x + 33, y + h - 26); g.closePath(); g.fill();
  },
  // 7 Yoon: courthouse columns, gavel.
  yoon(g, x, y, w, h) {
    sky(g, x, y, w, h, '#dfe8ef', '#b9c9d6');
    block(g, x + 14, y + 14, w - 28, 6, '#7d94a8');
    block(g, x + 22, y + 20, w - 44, 4, '#5c7286');
    for (let i = 0; i < 4; i++) block(g, x + 26 + i * 32, y + 24, 8, h - 32, '#eef2f5');
    block(g, x + 14, y + h - 10, w - 28, 6, '#7d94a8');
    g.fillStyle = '#31405e';
    g.fillRect(x + w - 34, y + h - 22, 22, 4);
    g.fillRect(x + w - 26, y + h - 30, 6, 8);
  },
  // 8 Bolton: diary pages, red stamp.
  bolton(g, x, y, w, h) {
    block(g, x, y, w, h, '#e9e2cf');
    block(g, x + 18, y + 8, 52, h - 16, '#fffef9');
    block(g, x + 26, y + 14, 52, h - 16, '#f4ead2');
    g.strokeStyle = '#9aa7b1'; g.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      g.beginPath(); g.moveTo(x + 32, y + 20 + i * 8); g.lineTo(x + 70, y + 20 + i * 8); g.stroke();
    }
    g.strokeStyle = '#c8102e'; g.lineWidth = 2;
    g.strokeRect(x + w - 52, y + 26, 40, 16);
    g.fillStyle = '#c8102e'; g.font = font(8, 'DVS', 'bold'); g.textAlign = 'center';
    g.fillText('SEALED', x + w - 32, y + 37);
  },
  // 9 Gaza: tents, flags, dusk.
  gaza(g, x, y, w, h) {
    sky(g, x, y, w, h, '#e8a54c', '#c97e2e');
    block(g, x, y + h - 12, w, 12, '#7a5a2e');
    const tent = (cx, base, s, col) => {
      g.fillStyle = col;
      g.beginPath(); g.moveTo(cx - 16 * s, base); g.lineTo(cx, base - 18 * s); g.lineTo(cx + 16 * s, base); g.closePath(); g.fill();
    };
    tent(x + 34, y + h - 12, 1, '#f4ead2'); tent(x + 84, y + h - 12, 1.2, '#e8d9b0'); tent(x + 134, y + h - 12, 0.9, '#fffef9');
    g.strokeStyle = '#5a3a20'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(x + 34, y + 10); g.lineTo(x + 34, y + 30); g.stroke();
    g.fillStyle = '#2e6b34'; g.fillRect(x + 34, y + 10, 16, 9);
    g.fillStyle = '#ffffff'; g.fillRect(x + 34, y + 10, 16, 3);
  },
  // 10 KOSPI: falling red line on grid.
  kospi(g, x, y, w, h) {
    block(g, x, y, w, h, '#fdf3f3');
    g.strokeStyle = '#e3c8c8'; g.lineWidth = 1;
    for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(x, y + i * h / 4); g.lineTo(x + w, y + i * h / 4); g.stroke(); }
    g.strokeStyle = '#c8102e'; g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(x + 8, y + 10); g.lineTo(x + 44, y + 16); g.lineTo(x + 78, y + 14);
    g.lineTo(x + 112, y + 30); g.lineTo(x + w - 10, y + h - 12);
    g.stroke();
    g.fillStyle = '#c8102e';
    g.beginPath(); g.moveTo(x + w - 22, y + h - 12); g.lineTo(x + w - 8, y + h - 12); g.lineTo(x + w - 12, y + h - 2); g.closePath(); g.fill();
  },
  // 11 Shiveluch: volcano at night, lava, ash plume.
  shiveluch(g, x, y, w, h) {
    sky(g, x, y, w, h, '#1a1230', '#4a2a55');
    sun(g, x + 26, y + 14, 7, '#e8e4f2');
    smoke(g, x + w / 2, y + 12, 1.1, 'rgba(120,110,140,0.9)');
    g.fillStyle = '#2c2140';
    g.beginPath();
    g.moveTo(x + 10, y + h); g.lineTo(x + w / 2 - 8, y + 18); g.lineTo(x + w / 2 + 8, y + 18);
    g.lineTo(x + w - 10, y + h); g.closePath(); g.fill();
    g.fillStyle = '#f06423';
    g.beginPath();
    g.moveTo(x + w / 2 - 8, y + 18); g.lineTo(x + w / 2 + 8, y + 18);
    g.lineTo(x + w / 2 + 3, y + 30); g.lineTo(x + w / 2, y + 26); g.lineTo(x + w / 2 - 3, y + 30);
    g.closePath(); g.fill();
    g.fillStyle = '#ffb02e';
    g.beginPath(); g.moveTo(x + w / 2, y + 30); g.lineTo(x + w / 2 - 4, y + h - 6); g.lineTo(x + w / 2 + 4, y + h - 6); g.closePath(); g.fill();
  },
  // 12 India: green rising arrow, coin stack, rupee.
  india(g, x, y, w, h) {
    block(g, x, y, w, h, '#eaf5ec');
    g.fillStyle = '#e8b64c';
    for (let i = 0; i < 3; i++) g.fillRect(x + 16 + i * 26, y + h - 12 - (i + 1) * 7, 20, (i + 1) * 7);
    g.strokeStyle = '#1d7a3d'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x + 14, y + h - 18); g.lineTo(x + 62, y + 26); g.lineTo(x + 92, y + 18); g.lineTo(x + w - 16, y + 8); g.stroke();
    g.fillStyle = '#1d7a3d';
    g.beginPath(); g.moveTo(x + w - 26, y + 8); g.lineTo(x + w - 12, y + 8); g.lineTo(x + w - 16, y + 18); g.closePath(); g.fill();
    g.fillStyle = '#1d7a3d'; g.beginPath(); g.arc(x + w - 24, y + h - 22, 10, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff'; g.font = font(11, 'DVS', 'bold'); g.textAlign = 'center';
    g.fillText('\u20b9', x + w - 24, y + h - 18);
  },
  // 13 Tunisia: boat on waves, orange life ring.
  tunisia(g, x, y, w, h) {
    sky(g, x, y, w, h * 0.5, '#bcd8e8', '#7fa8c4');
    block(g, x, y + h * 0.5, w, h * 0.5, '#20507e');
    g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x + 10, y + h * 0.62); g.quadraticCurveTo(x + 40, y + h * 0.56, x + 70, y + h * 0.62); g.stroke();
    g.beginPath(); g.moveTo(x + 90, y + h * 0.8); g.quadraticCurveTo(x + 120, y + h * 0.74, x + 150, y + h * 0.8); g.stroke();
    g.fillStyle = '#5a3a20';
    g.beginPath(); g.moveTo(x + 44, y + h * 0.58); g.lineTo(x + 116, y + h * 0.58); g.lineTo(x + 104, y + h * 0.72); g.lineTo(x + 56, y + h * 0.72); g.closePath(); g.fill();
    g.fillStyle = '#8a6a3a'; g.fillRect(x + 76, y + h * 0.44, 4, 8);
    g.strokeStyle = '#e86a1d'; g.lineWidth = 4;
    g.beginPath(); g.arc(x + w - 28, y + h * 0.66, 9, 0, Math.PI * 2); g.stroke();
  },
  // 14 Macron: two flags + phone handset.
  macron(g, x, y, w, h) {
    block(g, x, y, w, h, '#eef2f5');
    const flag = (fx, cols) => {
      for (let i = 0; i < 3; i++) { g.fillStyle = cols[i]; g.fillRect(fx + i * 12, y + 10, 12, 22); }
    };
    flag(x + 16, ['#1d3a6e', '#ffffff', '#c8102e']);
    flag(x + 62, ['#012169', '#ffffff', '#c8102e']);
    g.strokeStyle = '#5c6670'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(x + 34, y + 32); g.lineTo(x + 34, y + h - 8); g.stroke();
    g.beginPath(); g.moveTo(x + 80, y + 32); g.lineTo(x + 80, y + h - 8); g.stroke();
    g.fillStyle = '#1c2733';
    rr(g, x + 116, y + 24, 30, h - 32, 5); g.fill();
    g.fillStyle = '#9fd8c8'; g.fillRect(x + 121, y + 29, 20, h - 42);
    g.fillStyle = '#1c2733'; g.beginPath(); g.arc(x + 131, y + h - 12, 2.5, 0, Math.PI * 2); g.fill();
  },
  // 15 Chess: board + pieces.
  chess(g, x, y, w, h) {
    block(g, x, y, w, h, '#e9e2cf');
    const s = 11, ox = x + 10, oy = y + 4;
    for (let r = 0; r < 4; r++) for (let cI = 0; cI < 4; cI++) {
      g.fillStyle = (r + cI) % 2 ? '#1c2733' : '#f4ead2';
      g.fillRect(ox + cI * s, oy + r * s, s, s);
    }
    g.fillStyle = '#1c2733';
    g.beginPath(); g.arc(ox + 6, oy - 2, 5, 0, Math.PI * 2); g.fill();
    g.fillRect(ox + 1, oy + 2, 10, 4);
    g.fillStyle = '#f4ead2';
    g.beginPath(); g.arc(ox + 39, oy + 40, 5, 0, Math.PI * 2); g.fill();
    g.fillRect(ox + 34, oy + 44, 10, 4);
    g.fillStyle = '#c8102e';
    g.beginPath(); g.arc(x + w - 22, y + h - 14, 7, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff'; g.font = font(8, 'DVS', 'bold'); g.textAlign = 'center';
    g.fillText('9', x + w - 22, y + h - 11);
  },
};

// ---------------------------------------------------------------- sections --
function drawMasthead(g) {
  g.fillStyle = C.navy; g.fillRect(0, 0, 1024, 96);
  text(g, MASTHEAD.kicker, 12, 20, font(13, 'DVS', 'bold'), C.gold);
  text(g, MASTHEAD.headline, 12, 74, font(52, 'DVSerif', 'bold'), '#ffffff');
  MASTHEAD.right.forEach((s, i) => text(g, s, 1012, 20 + i * 16, font(11, 'DVS', 'bold'), C.gold, 'right'));
  text(g, MASTHEAD.deck, 12, 90, font(15, 'DVSerif', '', 'italic'), C.deckBlue);
  text(g, MASTHEAD.corner, 1012, 90, font(11, 'DVSerif', '', 'italic'), C.deckBlue, 'right');
  g.fillStyle = C.red; g.fillRect(0, 96, 1024, 2);
}

function drawStrip(g) {
  g.fillStyle = C.card; g.fillRect(0, 98, 1024, 50);
  const cw = 1024 / STRIP.length;
  STRIP.forEach((it, i) => {
    const cx = i * cw + cw / 2;
    if (i > 0) { g.fillStyle = C.line; g.fillRect(i * cw, 104, 1, 38); }
    const vf = fit(g, it.v, font(30, 'DVS', 'bold'), cw - 34);
    const vw = g.measureText(it.v).width;
    text(g, it.v, cx - 8, 132, vf, it.red ? C.red : C.navy, 'center');
    text(g, it.sup, cx - 8 + vw / 2 + 4, 116, font(12, 'DVS', 'bold'), C.red, 'left');
    text(g, it.label, cx, 144, font(9.5, 'DVS'), C.muted, 'center');
  });
}

function drawTimeline(g) {
  g.fillStyle = C.teal; g.fillRect(0, 150, 1024, 22);
  let x = 12;
  const labelF = font(11, 'DVS', 'bold');
  text(g, 'TIMELINE UTC', x, 165, labelF, C.gold);
  g.font = labelF;
  x += g.measureText('TIMELINE UTC').width + 12;
  TIMELINE.forEach(([t, s], i) => {
    const tF = font(10.5, 'DVS', 'bold'), sF = font(10.5, 'DVS');
    g.font = tF; const tw = g.measureText(t).width;
    g.font = sF; const sw = g.measureText(' ' + s).width;
    text(g, t, x, 165, tF, '#ffffff');
    text(g, ' ' + s, x + tw, 165, sF, '#eafaf6');
    x += tw + sw + 8;
    if (i < TIMELINE.length - 1) {
      text(g, '\u00b7', x, 165, font(10.5, 'DVS', 'bold'), '#8fd0c4', 'center');
      x += 10;
    }
  });
}

function drawBigCards(g) {
  const y0 = 174, h = 192, w = 326, gap = 8, artH = 64;
  BIG.forEach((c, i) => {
    const x = 10 + i * (w + gap);
    g.fillStyle = C.card; g.fillRect(x, y0, w, h);
    g.strokeStyle = C.line; g.lineWidth = 1; g.strokeRect(x + 0.5, y0 + 0.5, w - 1, h - 1);
    ART[c.art](g, x, y0, w, artH);
    badge(g, x + 16, y0 + 16, c.n);
    const tx = x + 10, tw = w - 20;
    let cy = y0 + artH + 14; // kicker baseline
    text(g, c.kicker, tx, cy, font(10, 'DVS', 'bold'), C.red);
    cy += 20;
    const head = wrap(g, c.head, font(18, 'DVSerif', 'bold'), tw, 2);
    head.forEach((ln) => { text(g, ln, tx, cy, font(18, 'DVSerif', 'bold'), C.ink); cy += 20; });
    cy += 1;
    const deck = wrap(g, c.deck, font(11, 'DVS'), tw, 2);
    deck.forEach((ln) => { text(g, ln, tx, cy, font(11, 'DVS'), '#333d47'); cy += 13; });
    // WHY pinned just above the source row, so short cards breathe like long ones.
    const whyY = y0 + h - 25;
    const lead = 'WHY IT MATTERS: ';
    g.font = font(10, 'DVS', 'bold');
    const leadW = g.measureText(lead).width;
    text(g, lead, tx, whyY, font(10, 'DVS', 'bold'), C.red);
    text(g, c.why, tx + leadW, whyY, fit(g, c.why, font(10, 'DVS', '', 'italic'), tw - leadW), '#4a5560');
    // source + pill pinned to the card bottom
    text(g, c.src, tx, y0 + h - 11, font(8.5, 'DVS', 'bold'), C.muted);
    pill(g, y0 + h - 22, x + w - 10, c.pill, 13);
  });
}

function drawSmallCards(g) {
  const rows = [372, 520], h = 142, gap = 8;
  const w = (1024 - 20 - 5 * gap) / 6;
  SMALL.forEach((c, i) => {
    const r = Math.floor(i / 6), col = i % 6;
    const x = 10 + col * (w + gap), y = rows[r];
    g.fillStyle = C.card; g.fillRect(x, y, w, h);
    g.strokeStyle = C.line; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ART[c.art](g, x, y, w, 46);
    badge(g, x + 13, y + 13, c.n, 10);
    // tag chip, top-right of the art strip
    const tf = font(8, 'DVS', 'bold');
    g.font = tf;
    const twd = g.measureText(c.tag).width + 10;
    g.fillStyle = 'rgba(255,253,246,0.95)';
    rr(g, x + w - twd - 5, y + 5, twd, 14, 3); g.fill();
    g.strokeStyle = C.red; g.lineWidth = 1; g.stroke();
    text(g, c.tag, x + w - 5 - twd / 2, y + 15.5, tf, C.red, 'center', 'middle');
    const tx = x + 8, tw = w - 16;
    let cy = y + 62; // kicker baseline
    text(g, c.kicker, tx, cy, font(8.5, 'DVS', 'bold'), C.red);
    cy += 16;
    const head = wrap(g, c.head, font(11.5, 'DVS', 'bold'), tw, 3);
    head.forEach((ln) => { text(g, ln, tx, cy, font(11.5, 'DVS', 'bold'), C.ink); cy += 13.5; });
    cy += 2;
    const deck = wrap(g, c.deck, font(8.5, 'DVS'), tw, 3);
    deck.forEach((ln) => { text(g, ln, tx, cy, font(8.5, 'DVS'), '#333d47'); cy += 10.5; });
    text(g, c.src, tx, y + h - 10, font(8, 'DVS', 'bold'), C.muted);
    pill(g, y + h - 19, x + w - 8, c.pill, 12);
  });
}

// ---------------------------------------------------------------- map -----
// Equirectangular, fitted to the reference map's own scale:
//   x(lon) = 12 + (lon + 170) * 0.95,  y(lat) = 690 + (72 - lat) * 1.48
// Panel x 10..355, y 690..878. Land is a schematic simplified world;
// every pin centre (after its brief nudge) was checked to sit on land.
export const MAP = { x0: 12, lon0: -170, sx: 0.95, y0: 690, lat0: 72, sy: 1.48, px: 10, py: 690, pw: 345, ph: 188 };
export function proj(lon, lat) {
  return [MAP.x0 + (lon - MAP.lon0) * MAP.sx, MAP.y0 + (MAP.lat0 - lat) * MAP.sy];
}
export function pinXY(p) {
  const [bx, by] = proj(p[1], p[2]);
  return [bx + p[3], by + p[4]];
}

// Simplified continent outlines, [lon, lat]. My own coarse shapes.
export const LAND = [
  // North America
  [[-168, 66], [-165, 60], [-158, 58], [-152, 60], [-145, 60], [-140, 60], [-135, 58], [-130, 54], [-125, 49], [-124, 42], [-120, 34], [-114, 29], [-110, 24], [-105, 20], [-97, 16], [-92, 15], [-86, 12], [-83, 9], [-79, 9], [-77, 8], [-80, 10], [-83, 15], [-87, 16], [-88, 18], [-90, 21], [-91, 19], [-96, 19], [-97, 26], [-93, 30], [-89, 30], [-84, 30], [-81, 25], [-80, 32], [-76, 35], [-74, 40], [-70, 42], [-68, 45], [-65, 45], [-60, 47], [-55, 52], [-60, 55], [-64, 58], [-68, 58], [-72, 62], [-78, 62], [-85, 66], [-92, 66], [-95, 69], [-110, 68], [-125, 70], [-140, 70], [-155, 71], [-165, 68]],
  // Greenland
  [[-58, 64], [-52, 60], [-43, 60], [-40, 64], [-32, 68], [-22, 70], [-20, 74], [-25, 76], [-40, 80], [-58, 80], [-68, 78], [-60, 74], [-55, 70]],
  // South America
  [[-79, 9], [-77, 4], [-80, -3], [-81, -6], [-77, -12], [-72, -18], [-70, -23], [-70, -30], [-72, -37], [-73, -44], [-74, -50], [-69, -52], [-66, -55], [-68, -50], [-65, -45], [-62, -41], [-58, -34], [-52, -32], [-48, -28], [-41, -23], [-35, -8], [-35, -5], [-40, -3], [-44, -2], [-50, 0], [-53, 4], [-58, 6], [-62, 9], [-68, 11], [-72, 12], [-75, 11]],
  // Africa
  [[-17, 15], [-17, 21], [-15, 27], [-10, 31], [-5, 35], [0, 36], [10, 37], [11, 34], [20, 32], [30, 31], [32, 31], [34, 28], [37, 22], [39, 18], [43, 12], [48, 11], [51, 10], [46, 5], [41, 0], [40, -5], [40, -10], [36, -18], [33, -26], [28, -33], [20, -35], [17, -32], [15, -27], [12, -18], [13, -12], [12, -6], [9, 4], [4, 6], [-8, 5], [-13, 8], [-17, 12]],
  // Madagascar
  [[44, -16], [47, -15], [50, -16], [49, -20], [47, -24], [45, -25], [43, -22], [43, -18]],
  // Europe (Atlantic coast, Arctic coast, Black Sea, Mediterranean return)
  [[-10, 36], [-9, 38], [-9, 43], [-5, 44], [-2, 44.5], [-1, 46], [-2, 48], [-5, 48.5], [-2, 49.5], [0, 50], [2, 51], [3, 53], [5, 53], [7, 54], [8, 57], [10, 59], [12, 58], [18, 56], [21, 55], [24, 58], [22, 60], [18, 60], [12, 61], [6, 62], [5, 60], [10, 64], [13, 66], [18, 69], [25, 71], [30, 70], [32, 68], [35, 66], [40, 64], [44, 68], [48, 68], [52, 68], [55, 68], [58, 69], [60, 67], [62, 64], [60, 60], [58, 56], [55, 53], [52, 51], [50, 50], [48, 48], [46, 47], [44, 46], [42, 45], [40, 44], [38, 44], [36, 44], [34, 44], [32, 45], [30, 46], [28, 45], [26, 44], [24, 44], [23, 41], [22, 38], [23, 36], [25, 37], [27, 39], [28, 41], [30, 42], [30, 44], [28, 44], [26, 45], [23, 45], [20, 44], [18, 42], [16, 42], [14, 42], [12, 44], [10, 44], [8, 44], [6, 43], [3, 43], [0, 42], [-2, 40], [-2, 37], [-6, 36], [-9, 37]],
  // Asia
  [[40, 44], [42, 46], [44, 47], [46, 48], [48, 50], [50, 52], [53, 54], [56, 56], [58, 58], [60, 60], [62, 63], [65, 65], [68, 68], [70, 71], [75, 73], [80, 74], [85, 75], [90, 75], [95, 76], [100, 77], [105, 77], [110, 74], [115, 73], [120, 73], [125, 72], [130, 72], [135, 72], [140, 72], [145, 71], [150, 70], [155, 70], [158, 69], [160, 66], [162, 64], [163, 60], [160, 58], [158, 56], [156, 54], [154, 52], [152, 54], [150, 58], [148, 59], [146, 59], [144, 58], [142, 55], [141, 52], [140, 50], [138, 48], [136, 46], [134, 44], [132, 43], [130, 42], [128, 40], [127, 38], [126, 38], [124, 38], [122, 38], [121, 36], [120, 34], [122, 31], [121, 28], [119, 26], [117, 24], [114, 22], [111, 21], [109, 19], [107, 17], [105, 12], [104, 9], [102, 8], [100, 7], [98, 9], [97, 12], [96, 15], [94, 17], [92, 20], [90, 22], [88, 22], [86, 20], [84, 19], [82, 17], [80, 15], [80, 12], [78, 9], [77, 8], [75, 11], [74, 14], [73, 17], [71, 20], [69, 22], [67, 24], [65, 25], [63, 25], [61, 25], [59, 25], [57, 25.2], [56, 26.2], [54, 27], [52, 26], [51, 28], [50, 29], [48, 30], [47, 30], [45, 29], [44, 29], [43, 28], [42, 27], [41, 25], [40, 23], [39, 21], [40, 19], [42, 17], [44, 15], [46, 13], [48, 14], [50, 15], [52, 16], [54, 17], [56, 19], [58, 21], [59, 22], [58, 24], [56, 25], [54, 26], [52, 26], [50, 27], [49, 29], [48, 30], [46, 30], [44, 30], [42, 30], [40, 31], [39, 33], [37, 36], [36, 36], [35, 38], [34, 40], [33, 41], [32, 42], [31, 41], [30, 41], [29, 40], [28, 39], [27, 38], [26, 38], [25, 37], [24, 36], [23, 36], [22, 37], [22, 39], [23, 40], [24, 41], [26, 41], [28, 41], [30, 42], [32, 43], [34, 44], [36, 44], [38, 44], [40, 44]],
  // UK, Ireland, Iceland, Italy boot
  [[-5, 50], [-3, 53], [-5, 56], [-3, 58], [-1, 57], [0, 53], [1, 51], [-3, 50]],
  [[-10, 52], [-8, 55], [-6, 55], [-6, 52], [-8, 51]],
  [[-22, 64], [-18, 63], [-14, 64], [-15, 66], [-20, 66], [-23, 65]],
  [[7, 44], [10, 44], [12, 44], [14, 42], [16, 40], [18, 40], [16, 38], [15, 39], [13, 41], [11, 42], [8, 44]],
  // Sakhalin (drawn slightly wide so pin 10 sits on land)
  [[140, 46], [141.5, 47], [143, 49], [143.5, 52], [142, 54], [140.5, 53], [140, 50], [139.5, 48]],
  // Japan: Hokkaido + Honshu
  [[139.5, 42], [141, 42], [143, 43], [145, 44], [144, 45], [142, 45], [140, 44], [139.5, 43]],
  [[130, 31], [132, 33], [134, 34], [136, 35], [138, 35], [140, 36], [141, 38], [141, 41], [140, 42], [138, 40], [136, 38], [134, 36], [132, 34], [130, 33]],
  // Taiwan, Sri Lanka
  [[120, 22], [121, 23], [122, 25], [121, 25], [120, 23]],
  [[80, 6], [81, 7], [82, 8], [81, 9], [80, 8], [80, 6]],
  // Philippines
  [[120, 18], [122, 18], [122, 14], [121, 13], [123, 11], [122, 8], [124, 7], [126, 7], [125, 10], [123, 13], [121, 16], [120, 18]],
  // Indonesia: Sumatra, Borneo, Java, Sulawesi
  [[95, 5], [98, 3], [100, 0], [103, -3], [105, -5], [104, -6], [102, -4], [100, -1], [97, 2], [95, 5]],
  [[109, 1], [111, 2], [114, 4], [117, 6], [119, 2], [117, -2], [114, -3], [110, -3], [109, -1]],
  [[105, -6], [108, -7], [111, -7], [114, -8], [114, -9], [110, -8], [107, -8], [105, -7]],
  [[119, 0], [121, 1], [123, 0], [121, -2], [120, -3], [119, -1]],
  // New Guinea
  [[131, -1], [136, -2], [138, -4], [141, -3], [144, -4], [146, -6], [147, -8], [146, -9], [143, -8], [140, -8], [138, -7], [135, -5], [132, -3], [131, -1]],
  // Australia + Tasmania + New Zealand
  [[114, -22], [113, -26], [114, -30], [115, -33], [118, -35], [124, -33], [129, -32], [132, -32], [135, -35], [137, -38], [140, -38], [142, -39], [145, -38], [147, -39], [150, -37], [153, -32], [153, -27], [151, -24], [146, -19], [142, -15], [142, -11], [137, -12], [135, -15], [132, -12], [130, -13], [126, -14], [122, -17], [118, -20], [114, -22]],
  [[145, -41], [148, -41], [148, -43], [146, -44], [145, -42]],
  [[167, -35], [170, -37], [173, -39], [175, -40], [176, -42], [174, -42], [172, -40], [169, -37], [167, -35]],
  // Cuba
  [[-85, 22], [-80, 23], [-75, 21], [-74, 20], [-78, 21], [-83, 22], [-85, 22]],
];

export function pointInPoly(lon, lat, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
export function onLand(lon, lat) {
  return LAND.some((p) => pointInPoly(lon, lat, p));
}

function drawMap(g) {
  const { px, py, pw, ph } = MAP;
  g.fillStyle = C.mapSea; g.fillRect(px, py, pw, ph);
  g.save();
  g.beginPath(); g.rect(px, py, pw, ph); g.clip();
  // dotted graticule
  g.fillStyle = C.mapLine;
  for (let lat = 60; lat >= -30; lat -= 30) {
    const [, yy] = proj(0, lat);
    for (let xx = px + 4; xx < px + pw - 2; xx += 9) { g.beginPath(); g.arc(xx, yy, 0.9, 0, Math.PI * 2); g.fill(); }
  }
  for (let lon = -150; lon <= 150; lon += 30) {
    const [xx] = proj(lon, 0);
    for (let yy = py + 4; yy < py + ph - 2; yy += 9) { g.beginPath(); g.arc(xx, yy, 0.9, 0, Math.PI * 2); g.fill(); }
  }
  // land
  g.fillStyle = C.mapLand;
  for (const poly of LAND) {
    g.beginPath();
    poly.forEach(([lo, la], i) => {
      const [xx, yy] = proj(lo, la);
      if (i === 0) g.moveTo(xx, yy); else g.lineTo(xx, yy);
    });
    g.closePath(); g.fill();
  }
  g.restore();
  g.strokeStyle = '#b8a67e'; g.lineWidth = 1; g.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1);
  // pins
  for (const p of PINS) {
    const [cx, cy] = pinXY(p);
    const small = p[5];
    const rW = small ? 6.5 : 8, rR = small ? 6 : 7;
    g.fillStyle = '#ffffff';
    g.beginPath(); g.arc(cx, cy, rW, 0, Math.PI * 2); g.fill();
    g.fillStyle = C.red;
    g.beginPath(); g.arc(cx, cy, rR, 0, Math.PI * 2); g.fill();
    text(g, String(p[0]), cx, cy + 0.5, font(small ? 7 : 8, 'DVS', 'bold'), '#ffffff', 'center', 'middle');
  }
  const [k1x, k1y] = pinXY(PINS[0]);
  text(g, 'KYIV', k1x + 11, k1y - 8, font(9, 'DVS', 'bold'), C.navy);
  const [k2x, k2y] = pinXY(PINS[1]);
  text(g, 'PAPUA', k2x - 2, k2y + 20, font(9, 'DVS', 'bold'), C.navy, 'center');
}

// ---------------------------------------------------------------- bottom ---
function drawAlso(g) {
  const cols = [
    { x: 363, w: 319, items: ALSO.slice(0, 14) },
    { x: 690, w: 324, items: ALSO.slice(14) },
  ];
  // One shared size so both columns match: shrink until the longest line fits.
  let px = 8;
  const probe = (size) => {
    g.font = font(size, 'DVS');
    let worst = 0;
    for (const [n, co, hd, so] of ALSO) {
      const s = `${n} ${co} \u2014 ${hd} ${so}`;
      worst = Math.max(worst, g.measureText(s).width);
    }
    return worst;
  };
  while (px > 6.5 && probe(px) > 315) px -= 0.25;
  for (const col of cols) {
    let y = 700;
    for (const [n, co, hd, so] of col.items) {
      const num = `${n} `;
      const place = `${co} \u2014 `;
      const tail = `${hd} `;
      g.font = font(px, 'DVS', 'bold');
      const numW = g.measureText(num).width;
      text(g, num, col.x, y, font(px, 'DVS', 'bold'), C.navy);
      const placeW = g.measureText(place).width;
      text(g, place, col.x + numW, y, font(px, 'DVS', 'bold'), C.red);
      g.font = font(px, 'DVS');
      const tailW = g.measureText(tail).width;
      text(g, tail, col.x + numW + placeW, y, font(px, 'DVS'), '#3a4550');
      text(g, so, col.x + numW + placeW + tailW, y, font(px, 'DVS', 'bold'), '#5c6670');
      y += 16;
    }
  }
  return px;
}

function drawBottom(g) {
  // section headers
  text(g, 'WHERE IT HAPPENED', 12, 682, font(12, 'DVS', 'bold'), C.navy);
  text(g, 'pins 1\u201315', 350, 682, font(10, 'DVS', '', 'italic'), C.muted, 'right');
  text(g, 'ALSO ON FRIDAY 4 DECEMBER', 363, 682, font(12, 'DVS', 'bold'), C.navy);
  text(g, '16\u201343', 1012, 682, font(10, 'DVS', 'bold'), C.navy, 'right');
  drawMap(g);
  const alsoPx = drawAlso(g);
  void alsoPx;
  // tally under the map
  const t1 = 'EUROPE 13 \u00b7 AMERICAS 11 \u00b7 ASIA-PACIFIC 11';
  const t2a = 'MIDDLE EAST 4 \u00b7 AFRICA 3 \u00b7 GLOBAL 1 = ';
  const t2b = '43 STORIES';
  text(g, t1, 12, 894, font(11, 'DVS', 'bold'), C.navy);
  text(g, t2a, 12, 908, font(11, 'DVS', 'bold'), C.navy);
  text(g, t2b, 12 + g.measureText(t2a).width, 908, font(11, 'DVS', 'bold'), C.red);
  // footer
  const lead = 'EVERY STORY SOURCED \u2014 ';
  g.font = font(10, 'DVS', 'bold');
  const leadW = g.measureText(lead).width;
  text(g, lead, 12, 922, font(10, 'DVS', 'bold'), C.red);
  text(g, FOOTER.sourced.slice(lead.length), 12 + leadW, 922, font(10, 'DVS'), '#3a4550');
  g.fillStyle = C.red; g.fillRect(10, 930, 1004, 2);
  const dcLead = 'DATE CHECK \u2014 ';
  g.font = font(11, 'DVS', 'bold');
  const dcW = g.measureText(dcLead).width;
  text(g, dcLead, 12, 946, font(11, 'DVS', 'bold'), C.red);
  text(g, FOOTER.dateCheck.slice(dcLead.length), 12 + dcW, 946, font(11, 'DVS'), C.ink);
  const loLines = wrap(g, FOOTER.leftOut, font(8.5, 'DVS'), 1000, 2);
  loLines.forEach((ln, i) => {
    if (i === 0) {
      const loLead = 'LEFT OUT AS OTHER DAYS\u2019 NEWS: ';
      g.font = font(8.5, 'DVS', 'bold');
      const lw = g.measureText(loLead).width;
      text(g, loLead, 12, 960, font(8.5, 'DVS', 'bold'), C.red);
      text(g, ln.slice(loLead.length), 12 + lw, 960, font(8.5, 'DVS'), C.ink);
    } else text(g, ln, 12, 972, font(8.5, 'DVS'), C.ink);
  });
  const nyLead = 'NOT YET: ';
  g.font = font(9, 'DVS', 'bold');
  const nyW = g.measureText(nyLead).width;
  text(g, nyLead, 12, 986, font(9, 'DVS', 'bold'), C.red);
  text(g, FOOTER.notYet.slice(nyLead.length), 12 + nyW, 986, font(9, 'DVS'), C.ink);
  // legend
  let lx = 12;
  const legParts = [
    ['CONFIRMED', C.green, '2+ outlets'], ['OFFICIAL', C.navy2, 'agency/data'],
    ['REPORTED', C.orange, 'aid/local tally'], ['CLAIM', C.red, 'unverified'],
  ];
  for (const [word, col, rest] of legParts) {
    g.fillStyle = col; g.fillRect(lx, 993, 8, 8);
    lx += 12;
    text(g, word, lx, 1001, font(8.5, 'DVS', 'bold'), C.ink);
    lx += g.measureText(word).width + 4;
    text(g, rest, lx, 1001, font(8.5, 'DVS'), C.muted);
    lx += g.measureText(rest).width + 16;
  }
  text(g, FOOTER.bottom, 12, 1017, font(9, 'DVSerif', '', 'italic'), C.muted);
}

// ---------------------------------------------------------------- render ---
export function render() {
  const canvas = createCanvas(1024, 1024);
  const g = canvas.getContext('2d');
  g.fillStyle = C.page; g.fillRect(0, 0, 1024, 1024);
  drawMasthead(g);
  drawStrip(g);
  drawTimeline(g);
  drawBigCards(g);
  drawSmallCards(g);
  drawBottom(g);
  return canvas;
}

const isMain = process.argv[1] && process.argv[1].endsWith('draw-p6.2.mjs');
if (isMain) {
  const canvas = render();
  const png = await canvas.encode('png');
  writeFileSync(OUT, png);
  console.log(`wrote ${OUT} (${png.length} bytes)`);
}
