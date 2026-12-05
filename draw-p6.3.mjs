// draw-p6.3.mjs — P6.3 news-image-20261204 (hand-written, from the P6.3 brief only).
// Renders the full 1024x1024 page with @napi-rs/canvas: masthead, 7-number strip,
// timeline, 3 big hero cards (art ~140px), 12 small cards (2 rows x 6), world map
// with 15 pins, ALSO 16-43, tally and footer. Deterministic: no Date, no random,
// no network, no external images — every scene is flat vector drawn in code.
// Usage: node draw-p6.3.mjs  -> writes entry.png + entry-300px.png next to this file.
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const FONT_DIR = '/usr/share/fonts/truetype/dejavu';
GlobalFonts.registerFromPath(join(FONT_DIR, 'DejaVuSans.ttf'), 'DVS');
GlobalFonts.registerFromPath(join(FONT_DIR, 'DejaVuSans-Bold.ttf'), 'DVSB');
GlobalFonts.registerFromPath(join(FONT_DIR, 'DejaVuSerif.ttf'), 'DVSerif');
GlobalFonts.registerFromPath(join(FONT_DIR, 'DejaVuSerif-Bold.ttf'), 'DVSerifB');

// ---------- palette ----------
export const C = {
  page: '#f7f2e6', card: '#fffef9', ink: '#1c2733', muted: '#5c6670',
  navy: '#0f2a4a', gold: '#e8b64c', red: '#c8102e', teal: '#0e7a6d',
  line: '#ddd5c2', mapLand: '#e2d1a4', mapSea: '#f9f4e3', mapEdge: '#b8a67e',
  pillGreen: '#1d7a3d', pillNavy: '#14365f', pillOrange: '#c25e00',
};
export const PILL_FILL = { CONFIRMED: C.pillGreen, OFFICIAL: C.pillNavy, REPORTED: C.pillOrange };

// ---------- page data (exact wording from the brief) ----------
export const MASTHEAD = {
  kicker: 'THE WORLD TODAY',
  headline: 'Friday 4 December 2026',
  deck: "Kyiv hit again \u00b7 Papua riots kill 64 \u00b7 F-16 down near Hormuz",
  right: ['43 STORIES', '6 REGIONS', 'TIMES UTC'],
  corner: '15 drawn \u00b7 28 more inside',
};

export const STRIP = [
  { v: '2', label: 'killed in Kyiv', red: false },
  { v: '64', label: 'killed in Papua', red: false },
  { v: '5', label: 'dead at Sarov', red: false },
  { v: '\u22126,000', label: 'US jobs in Nov', red: true },
  { v: '4.0%', label: 'US jobless rate', red: false },
  { v: '\u22125.01%', label: 'KOSPI dives', red: true },
  { v: '23', label: 'dead in Tunisia', red: false },
];

export const TIMELINE = [
  ['04:30', 'RBI hikes repo to 6.00%'],
  ['13:30', 'US payrolls \u22126,000'],
  ['14:00', 'Chess Game 9 drawn'],
  ['15:50', 'Fujian tunnel fire kills 26'],
  ['EVENING', 'Kyiv hit again'],
];

export const BIG = [
  {
    n: 1, kick: 'KYIV \u00b7 WAR',
    head: 'BALLISTIC STRIKES HIT KYIV AGAIN: 2 DEAD',
    deck: "Evening attack wounds 12, hits broadcaster's office; 4th day of strikes, 14 killed 2\u20133 Dec.",
    why: 'Civilian targets hit; 4th straight day.',
    src: 'REUTERS \u00b7 KLITSCHKO', pill: 'CONFIRMED', art: 'kyiv',
  },
  {
    n: 2, kick: 'INDONESIA \u00b7 UNREST',
    head: 'PAPUA RIOTS KILL 64',
    deck: '62 in Papua, 2 in Kendari; 69 hurt, 11,000+ displaced.',
    why: 'Deadliest unrest; 11,000+ displaced.',
    src: 'INDONESIA POLICE', pill: 'OFFICIAL', art: 'papua',
  },
  {
    n: 3, kick: 'HORMUZ \u00b7 IRAN WAR',
    head: 'F-16 DOWN NEAR HORMUZ; PILOT RESCUED',
    deck: 'Drone boat picks up pilot off Oman; cause under investigation.',
    why: 'US jet lost near Hormuz; pilot rescued.',
    src: 'CENTCOM \u00b7 WSJ', pill: 'REPORTED', art: 'hormuz',
  },
];

export const SMALL = [
  { n: 4, kick: 'RUSSIA \u00b7 NUCLEAR', head: 'BLAST AT NUCLEAR LAB KILLS 5',
    deck: 'Fire at the Federal Nuclear Centre; no radiation leaked.',
    src: 'RUSSIA EMERG.', pill: 'OFFICIAL', tag: '5 DEAD', art: 'sarov' },
  { n: 5, kick: 'US \u00b7 JOBS', head: 'US SHEDS 6,000 JOBS IN NOV',
    deck: 'Payrolls miss +86,000 forecast; rate 4.0%.',
    src: 'BLS', pill: 'OFFICIAL', tag: '\u22126,000', art: 'jobs' },
  { n: 6, kick: 'AUSTRALIA \u00b7 WEATHER', head: 'SYDNEY SWELTERS AT 41.7\u00b0C',
    deck: 'First big heatwave of summer; total fire bans declared.',
    src: 'BoM \u00b7 REUTERS', pill: 'CONFIRMED', tag: '41.7\u00b0C', art: 'sydney' },
  { n: 7, kick: 'SOUTH KOREA \u00b7 COURTS', head: 'YOON TERM CUT TO 23 YEARS',
    deck: 'Seoul High Court cuts term from 30 years in drone case.',
    src: 'YONHAP', pill: 'OFFICIAL', tag: '23 YEARS', art: 'seoul' },
  { n: 8, kick: 'US \u00b7 COURTS', head: 'BOLTON JAILED 6 MONTHS',
    deck: 'Shared 1,000+ diary pages; $2.25m fine, pension lost.',
    src: 'US COURT', pill: 'OFFICIAL', tag: '6 MONTHS', art: 'court' },
  { n: 9, kick: 'GAZA \u00b7 PEACE FORCE', head: "GAZA FORCE 'IN A MONTH'",
    deck: '500 troops in 60 days, first in Rafah; no US troops.',
    src: 'BOARD OF PEACE', pill: 'REPORTED', tag: '500 IN 60 DAYS', art: 'gaza' },
  { n: 10, kick: 'KOREA \u00b7 MARKETS', head: 'KOSPI \u22125.01%',
    deck: 'Seoul falls 5.01% to 5,241.55; Nasdaq \u22122.37%; Nvidia \u22127.8%; Bitcoin <$50,000.',
    src: 'YONHAP \u00b7 WSJ', pill: 'OFFICIAL', tag: '\u22125.01%', art: 'kospi' },
  { n: 11, kick: 'KAMCHATKA \u00b7 VOLCANO', head: 'SHIVELUCH ERUPTS, ASH 10 KM',
    deck: 'Ash column reaches FL330; aviation code red.',
    src: 'KVERT', pill: 'OFFICIAL', tag: '10 KM', art: 'volcano' },
  { n: 12, kick: 'INDIA \u00b7 RATES', head: 'INDIA HIKES RATE TO 6.00%',
    deck: 'Central bank raises repo 50 bps to curb inflation.',
    src: 'RBI', pill: 'OFFICIAL', tag: '5.50%\u21926.00%', art: 'rbi' },
  { n: 13, kick: 'TUNISIA \u00b7 MIGRATION', head: 'TUNISIA BOAT SINKS; 23 DEAD',
    deck: 'Migrant boat sinks off Mahdia; 23 dead, 4 children.',
    src: 'REUTERS', pill: 'REPORTED', tag: '23 DEAD', art: 'tunisia' },
  { n: 14, kick: 'EUROPE \u00b7 DIPLOMACY', head: "KREMLIN'S 'FAKE' MACRON CALL",
    deck: 'Russia summons UK, French envoys; both say forged.',
    src: 'UK \u00b7 FRANCE', pill: 'OFFICIAL', tag: 'OFFICIAL', art: 'macron' },
  { n: 15, kick: 'SWITZERLAND \u00b7 CHESS', head: 'SINDAROV LEADS 5\u00bd\u20133\u00bd',
    deck: 'Game 9 drawn Friday in Geneva; Gukesh still winless.',
    src: 'FIDE', pill: 'CONFIRMED', tag: 'CONFIRMED', art: 'chess' },
];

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

// pins: [story, lon, lat, nudgeX, nudgeY, small?]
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
  'EUROPE 13 \u00b7 AMERICAS 11 \u00b7 ASIA-PACIFIC 11',
  'MIDDLE EAST 4 \u00b7 AFRICA 3 \u00b7 GLOBAL 1 = 43 STORIES',
];

export const FOOTER = {
  datecheck: 'DATE CHECK \u2014 Every story on this page happened, or was first reported, on Friday 4 December 2026.',
  leftout: "LEFT OUT AS OTHER DAYS\u2019 NEWS: Kyiv mall strike, 4 killed (3 Dec) \u00b7 Houthi strike kills Syria navy chief (3 Dec) \u00b7 Nobel panel chief ousted \u2014 decided 2 Dec \u00b7 Kim\u2019s China visit ended (3 Dec) \u00b7 Gukesh\u2013Sindarov Game 8 drawn (3 Dec).",
  legend: 'CONFIRMED 2+ outlets \u00b7 OFFICIAL agency/data \u00b7 REPORTED aid/local tally \u00b7 CLAIM unverified',
  end: 'THE WORLD TODAY \u2014 Friday 4 December 2026 \u00b7 43 stories \u00b7 sources as labelled \u00b7 Drawings are illustrations, not photos.',
};

// ---------- layout budget (sums to exactly 1024; P6.3 revised: hero art 106px) ----------
export const LAYOUT = {
  W: 1024, H: 1024, M: 8, CW: 1008,
  masthead: { y: 0, h: 96 },
  strip: { y: 98, h: 50 },
  timeline: { y: 150, h: 22 },
  big: { y: 174, h: 234, artH: 106, w: 330, gap: 9 },
  small: { y1: 416, y2: 566, h: 142, artH: 50, gap: 8 },
  bottom: { y: 714, h: 236 },
  footer: { y: 954, h: 70 },
};
export const SMALL_XS = [8, 178, 347, 516, 685, 854];
export const SMALL_WS = [162, 161, 161, 161, 161, 162];
export const BIG_XS = [8, 347, 686];

// ---------- coarse world land polygons (lon/lat), hand-drawn ----------
export const LAND = [
  // North America
  [[-168,66],[-165,60],[-158,58],[-152,60],[-140,60],[-135,58],[-130,54],[-125,49],[-124,42],[-120,34],[-114,29],[-110,24],[-105,20],[-97,16],[-94,17],[-90,14],[-86,12],[-83,9],[-79,9],[-77,7],[-80,25],[-81,31],[-76,35],[-74,40],[-70,42],[-68,45],[-65,44],[-60,47],[-55,52],[-60,55],[-65,60],[-68,58],[-75,62],[-80,66],[-85,66],[-90,68],[-95,69],[-110,68],[-125,70],[-140,70],[-155,71],[-165,68]],
  // Greenland
  [[-58,64],[-52,60],[-43,60],[-40,64],[-32,68],[-22,70],[-20,74],[-25,78],[-35,80],[-50,80],[-58,76],[-60,70]],
  // South America
  [[-79,9],[-77,4],[-80,-3],[-81,-6],[-77,-12],[-72,-18],[-70,-23],[-70,-30],[-72,-37],[-73,-44],[-74,-50],[-70,-54],[-66,-55],[-68,-50],[-65,-45],[-62,-40],[-58,-35],[-52,-32],[-48,-28],[-41,-23],[-39,-17],[-35,-9],[-35,-6],[-40,-3],[-44,-2],[-50,0],[-53,4],[-58,6],[-62,9],[-68,11],[-72,12],[-77,8]],
  // Africa (Tunisia bulge kept so pin 13 sits on land)
  [[-17,15],[-16,20],[-15,27],[-10,31],[-6,35],[-1,35],[5,37],[9.5,37.3],[10.5,37.0],[11.5,34.5],[15,33.5],[20,32],[25,31.5],[30,31],[32,31],[34,28],[37,22],[39,18],[43,12],[48,11],[51,10],[46,5],[41,0],[40,-5],[39,-10],[36,-15],[33,-20],[32,-26],[28,-33],[20,-35],[17,-32],[15,-27],[13,-18],[12,-10],[13,-5],[9,0],[9,4],[-8,4],[-13,8],[-17,12]],
  // Eurasia (Kamchatka bump + Korea + Levant kept so pins 7/9/10/11 sit on land)
  [[-10,36],[-9,43],[-2,44],[-1,46],[-4,48],[-1,50],[2,51],[5,53],[8,55],[8,57],[10,59],[5,60],[5,62],[12,65],[18,69],[25,71],[30,70],[35,68],[40,68],[45,68],[55,68],[65,69],[70,72],[75,73],[80,73],[90,75],[100,77],[110,74],[120,73],[130,72],[140,72],[150,70],[160,70],[170,67],[178,65],[178,62],[170,60],[163,60],[163,57],[158,55],[156,51],[150,59],[142,50],[140,40],[135,35],[130,33],[127,35],[122,38],[120,32],[121,28],[118,25],[110,20],[108,18],[105,9],[103,7],[100,6],[98,10],[95,16],[92,21],[89,22],[86,20],[80,15],[77,8],[75,12],[72,20],[68,22],[66,25],[61,25],[57,26],[54,27],[52,28],[50,29],[48,30],[50,26],[56,26],[58,24],[55,22],[52,18],[48,15],[43,13],[40,15],[39,21],[35,28],[34,31],[36,36],[30,36],[27,37],[23,36],[22,37],[26,40],[23,40],[19,42],[15,44],[12,44],[8,44],[3,43],[0,40],[-2,37],[-6,36],[-9,35]],
  // UK
  [[-5,50],[-3,53],[-5,56],[-3,58],[-1,57],[0,53],[1,51]],
  // Australia
  [[113,-22],[114,-30],[115,-33],[118,-35],[124,-33],[129,-32],[132,-32],[135,-35],[138,-35],[140,-38],[145,-38],[150,-37],[153,-32],[153,-27],[150,-23],[146,-19],[142,-15],[142,-11],[137,-12],[135,-15],[132,-12],[130,-13],[126,-14],[122,-17],[118,-20]],
  // New Guinea
  [[130.5,-0.5],[136,-1.5],[141,-2.5],[141,-8.5],[138,-8.5],[134,-7],[131,-4],[130,-1]],
  // Indonesia archipelago (rough band)
  [[95,5],[98,3],[101,0],[104,-2],[106,-6],[110,-7],[114,-8],[118,-9],[120,-10],[122,-8],[125,-8],[128,-4],[131,-3],[128,-2],[124,-1],[120,0],[117,0],[114,1],[110,0],[106,2],[103,4],[100,5]],
  // Japan
  [[130,31],[132,33],[135,34],[137,35],[139,37],[141,39],[141,42],[143,44],[141,45],[139,42],[136,37],[133,35],[130,33]],
];

export function pointInPoly(lon, lat, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (((yi > lat) !== (yj > lat)) && (lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi)) inside = !inside;
  }
  return inside;
}
export function onLand(lon, lat) { return LAND.some((p) => pointInPoly(lon, lat, p)); }

// ---------- canvas helpers ----------
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function fillRect(ctx, x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }
function poly(ctx, pts, color) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fillStyle = color; ctx.fill();
}
function circle(ctx, x, y, r, color) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
}
function txt(ctx, s, x, y, font, color, align = 'left') {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}
function wrap(ctx, text, maxW, font) {
  ctx.font = font;
  const words = text.split(' ');
  const lines = []; let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (ctx.measureText(t).width <= maxW || !cur) cur = t;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}
function numDisc(ctx, x, y, r, n, fs) {
  circle(ctx, x, y, r, C.red);
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
  txt(ctx, String(n), x, y + fs * 0.36, `${fs}px DVSB`, '#fff', 'center');
}
function pill(ctx, xRight, y, label) {
  const fs = 8, pad = 6, h = 13;
  ctx.font = `${fs}px DVSB`;
  const w = ctx.measureText(label).width + pad * 2;
  const x = xRight - w;
  rr(ctx, x, y, w, h, 3); ctx.fillStyle = PILL_FILL[label]; ctx.fill();
  txt(ctx, label, x + w / 2, y + h - 4, `${fs}px DVSB`, '#fff', 'center');
  return w;
}
function tagChip(ctx, xRight, y, label, fs = 8.5) {
  ctx.font = `${fs}px DVSB`;
  const w = ctx.measureText(label).width + 10;
  const h = fs + 7, x = xRight - w;
  rr(ctx, x, y, w, h, 2); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.strokeStyle = C.red; ctx.lineWidth = 1; ctx.stroke();
  txt(ctx, label, x + w / 2, y + h - 4.5, `${fs}px DVSB`, C.red, 'center');
}
function cardBase(ctx, x, y, w, h) {
  rr(ctx, x, y, w, h, 4); ctx.fillStyle = C.card; ctx.fill();
  ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.stroke();
}

// ---------- art scenes (flat vector, one per story) ----------
// Each draws into box (x, y, w, h). No randomness, no external images.
function sky(ctx, x, y, w, h, top, bot) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, top); g.addColorStop(1, bot);
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
}
function windows(ctx, x, y, w, h, cols, rows, lit) {
  const cw = w / cols, ch = h / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const on = ((r * 7 + c * 3) % 5) < 3;
    ctx.fillStyle = on ? lit : '#2a2f38';
    ctx.fillRect(x + c * cw + cw * 0.22, y + r * ch + ch * 0.25, cw * 0.56, ch * 0.5);
  }
}
function flame(ctx, x, y, s, col = '#ff8c1a') {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x - s * 0.55, y - s * 0.4, x - s * 0.35, y - s * 1.1, x, y - s * 1.5);
  ctx.bezierCurveTo(x + s * 0.35, y - s * 1.1, x + s * 0.55, y - s * 0.4, x, y);
  ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x, y - s * 0.1);
  ctx.bezierCurveTo(x - s * 0.3, y - s * 0.4, x - s * 0.18, y - s * 0.9, x, y - s * 1.05);
  ctx.bezierCurveTo(x + s * 0.18, y - s * 0.9, x + s * 0.3, y - s * 0.4, x, y - s * 0.1);
  ctx.closePath(); ctx.fillStyle = '#ffd23e'; ctx.fill();
}
function smoke(ctx, x, y, s, col = 'rgba(60,60,66,0.85)') {
  circle(ctx, x, y, s * 0.5, col);
  circle(ctx, x + s * 0.45, y - s * 0.35, s * 0.42, col);
  circle(ctx, x - s * 0.4, y - s * 0.3, s * 0.38, col);
  circle(ctx, x + s * 0.15, y - s * 0.7, s * 0.45, col);
}
function crowd(ctx, x, y, w, n, col = '#1d2126') {
  for (let i = 0; i < n; i++) {
    const px = x + ((i * 37) % Math.max(1, Math.floor(w))) + 6;
    const ph = 15 + ((i * 13) % 9);
    circle(ctx, px, y - ph - 4, 3.4, col);
    ctx.fillStyle = col;
    ctx.fillRect(px - 4, y - ph, 8, ph);
  }
}
function sea(ctx, x, y, w, h) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#2f6fb2'); g.addColorStop(1, '#123a63');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    const yy = y + h * (0.25 + i * 0.22);
    ctx.beginPath();
    for (let px = x + 4; px <= x + w - 4; px += 8) ctx.lineTo(px, yy + Math.sin(px * 0.09 + i * 2) * 2);
    ctx.stroke();
  }
}

const ART = {
  kyiv(ctx, x, y, w, h) {
    sky(ctx, x, y, w, h, '#1b2340', '#e07b2e');
    circle(ctx, x + w * 0.82, y + h * 0.2, h * 0.11, '#f5c542');
    // back buildings
    ctx.fillStyle = '#232a3a';
    ctx.fillRect(x + w * 0.02, y + h * 0.42, w * 0.3, h * 0.58);
    ctx.fillRect(x + w * 0.68, y + h * 0.5, w * 0.3, h * 0.5);
    // burning block
    ctx.fillStyle = '#3a3f4a'; ctx.fillRect(x + w * 0.34, y + h * 0.38, w * 0.32, h * 0.62);
    windows(ctx, x + w * 0.35, y + h * 0.4, w * 0.3, h * 0.56, 4, 4, '#ffcf5c');
    flame(ctx, x + w * 0.5, y + h * 0.42, h * 0.22);
    flame(ctx, x + w * 0.42, y + h * 0.42, h * 0.15);
    smoke(ctx, x + w * 0.5, y + h * 0.16, h * 0.3);
    // fire truck
    ctx.fillStyle = '#d21f26';
    ctx.fillRect(x + w * 0.05, y + h * 0.8, w * 0.34, h * 0.13);
    ctx.fillRect(x + w * 0.3, y + h * 0.74, w * 0.09, h * 0.19);
    ctx.fillStyle = '#fff'; ctx.fillRect(x + w * 0.05, y + h * 0.84, w * 0.34, h * 0.03);
    // Fix 6: the old pale hose diagonal (#e8e8e8, cab -> burning block) read
    // as a stray white streak across the windows — removed; the truck, its
    // white stripe and the flames/smoke carry the scene, like the other cards.
    circle(ctx, x + w * 0.11, y + h * 0.94, h * 0.045, '#181818');
    circle(ctx, x + w * 0.33, y + h * 0.94, h * 0.045, '#181818');
    ctx.fillStyle = '#20242c'; ctx.fillRect(x, y + h * 0.94, w, h * 0.06);
  },
  papua(ctx, x, y, w, h) {
    sky(ctx, x, y, w, h, '#f2a541', '#7a3b1e');
    circle(ctx, x + w * 0.78, y + h * 0.18, h * 0.13, '#ffe9a8');
    ctx.fillStyle = '#4a2c1c';
    ctx.fillRect(x + w * 0.06, y + h * 0.34, w * 0.24, h * 0.66);
    ctx.fillRect(x + w * 0.7, y + h * 0.42, w * 0.24, h * 0.58);
    windows(ctx, x + w * 0.07, y + h * 0.36, w * 0.22, h * 0.6, 3, 4, '#ffd23e');
    flame(ctx, x + w * 0.5, y + h * 0.62, h * 0.2);
    flame(ctx, x + w * 0.6, y + h * 0.62, h * 0.13);
    smoke(ctx, x + w * 0.55, y + h * 0.3, h * 0.32);
    // placards
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + w * 0.18, y + h * 0.52, w * 0.16, h * 0.1);
    ctx.fillRect(x + w * 0.62, y + h * 0.56, w * 0.14, h * 0.09);
    ctx.strokeStyle = '#1d2126'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + w * 0.26, y + h * 0.62); ctx.lineTo(x + w * 0.26, y + h * 0.78); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + w * 0.69, y + h * 0.65); ctx.lineTo(x + w * 0.69, y + h * 0.78); ctx.stroke();
    crowd(ctx, x + w * 0.05, y + h * 0.98, w * 0.9, 9);
    ctx.fillStyle = '#241a12'; ctx.fillRect(x, y + h * 0.94, w, h * 0.06);
  },
  hormuz(ctx, x, y, w, h) {
    sky(ctx, x, y, w, h, '#f7b733', '#c96a1e');
    circle(ctx, x + w * 0.16, y + h * 0.2, h * 0.12, '#fff3c4');
    // jet silhouette
    ctx.fillStyle = '#20242c';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.3, y + h * 0.3); ctx.lineTo(x + w * 0.62, y + h * 0.26);
    ctx.lineTo(x + w * 0.66, y + h * 0.3); ctx.lineTo(x + w * 0.58, y + h * 0.34);
    ctx.lineTo(x + w * 0.52, y + h * 0.42); ctx.lineTo(x + w * 0.46, y + h * 0.34);
    ctx.lineTo(x + w * 0.32, y + h * 0.36); ctx.closePath(); ctx.fill();
    // parachute + pilot
    ctx.beginPath(); ctx.arc(x + w * 0.78, y + h * 0.34, h * 0.16, Math.PI, 0);
    ctx.closePath(); ctx.fillStyle = '#ff7a1a'; ctx.fill();
    ctx.strokeStyle = '#20242c'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x + w * 0.7, y + h * 0.34); ctx.lineTo(x + w * 0.78, y + h * 0.52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + w * 0.86, y + h * 0.34); ctx.lineTo(x + w * 0.78, y + h * 0.52); ctx.stroke();
    circle(ctx, x + w * 0.78, y + h * 0.55, h * 0.035, '#20242c');
    sea(ctx, x, y + h * 0.58, w, h * 0.42);
    // rescue boat
    ctx.fillStyle = '#f2f2f2';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.6, y + h * 0.72); ctx.lineTo(x + w * 0.9, y + h * 0.72);
    ctx.lineTo(x + w * 0.86, y + h * 0.84); ctx.lineTo(x + w * 0.64, y + h * 0.84); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c8102e'; ctx.fillRect(x + w * 0.6, y + h * 0.72, w * 0.3, h * 0.03);
    ctx.fillStyle = '#20242c'; ctx.fillRect(x + w * 0.72, y + h * 0.64, w * 0.06, h * 0.08);
  },
  sarov(ctx, x, y, w, h) {
    sky(ctx, x, y, w, h, '#141a26', '#3a2b4d');
    circle(ctx, x + w * 0.8, y + h * 0.2, h * 0.1, '#ffd23e');
    // reactor dome + tower
    ctx.fillStyle = '#5a6270';
    ctx.beginPath(); ctx.arc(x + w * 0.32, y + h * 0.62, w * 0.2, Math.PI, 0); ctx.fill();
    ctx.fillRect(x + w * 0.12, y + h * 0.62, w * 0.4, h * 0.36);
    ctx.fillStyle = '#454c59';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.66, y + h * 0.98); ctx.lineTo(x + w * 0.7, y + h * 0.3);
    ctx.lineTo(x + w * 0.86, y + h * 0.3); ctx.lineTo(x + w * 0.9, y + h * 0.98); ctx.closePath(); ctx.fill();
    flame(ctx, x + w * 0.32, y + h * 0.6, h * 0.16);
    smoke(ctx, x + w * 0.34, y + h * 0.3, h * 0.26);
    // warning triangle
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.78, y + h * 0.52); ctx.lineTo(x + w * 0.88, y + h * 0.7); ctx.lineTo(x + w * 0.68, y + h * 0.7);
    ctx.closePath(); ctx.fill();
    txt(ctx, '!', x + w * 0.78, y + h * 0.68, `${Math.round(h * 0.2)}px DVSB`, '#141a26', 'center');
    windows(ctx, x + w * 0.14, y + h * 0.66, w * 0.36, h * 0.28, 5, 2, '#ffd23e');
  },
  jobs(ctx, x, y, w, h) {
    ctx.fillStyle = '#f4efe2'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#c9c2ae'; ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x, y + h * i / 4); ctx.lineTo(x + w, y + h * i / 4); ctx.stroke(); }
    // expected +86,000 dashed grey, actual red plunge
    ctx.strokeStyle = '#8a8f96'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(x + w * 0.08, y + h * 0.3); ctx.lineTo(x + w * 0.55, y + h * 0.22); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = C.red; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + w * 0.08, y + h * 0.3); ctx.lineTo(x + w * 0.5, y + h * 0.34);
    ctx.lineTo(x + w * 0.88, y + h * 0.82); ctx.stroke();
    // arrow head
    poly(ctx, [[x + w * 0.88, y + h * 0.82], [x + w * 0.8, y + h * 0.74], [x + w * 0.94, y + h * 0.78]], C.red);
    txt(ctx, '+86,000', x + w * 0.1, y + h * 0.2, `${Math.round(h * 0.16)}px DVSB`, '#5c6670');
    // Fix 7: label the two series (P6.1f had EXPECTED/ACTUAL; the P6.3 rebuild lost them)
    ctx.font = `${Math.round(h * 0.16)}px DVSB`;
    const plusW = ctx.measureText('+86,000').width;
    txt(ctx, 'EXPECTED', x + w * 0.1 + plusW + w * 0.03, y + h * 0.18, `${Math.round(h * 0.13)}px DVSB`, '#5c6670');
    ctx.font = `${Math.round(h * 0.13)}px DVSB`;
    const actW = ctx.measureText('ACTUAL').width;
    txt(ctx, 'ACTUAL', x + w * 0.6 - w * 0.02 - actW, y + h * 0.98, `${Math.round(h * 0.13)}px DVSB`, C.red);
    txt(ctx, '\u22126,000', x + w * 0.6, y + h * 0.98, `${Math.round(h * 0.2)}px DVSB`, C.red);
  },
  sydney(ctx, x, y, w, h) {
    sky(ctx, x, y, w, h, '#ffb347', '#ff7a1a');
    circle(ctx, x + w * 0.76, y + h * 0.26, h * 0.2, '#fff3b0');
    ctx.fillStyle = '#5c3a1e';
    ctx.fillRect(x + w * 0.04, y + h * 0.62, w * 0.16, h * 0.38);
    ctx.fillRect(x + w * 0.24, y + h * 0.52, w * 0.18, h * 0.48);
    ctx.fillRect(x + w * 0.46, y + h * 0.66, w * 0.2, h * 0.34);
    ctx.fillRect(x + w * 0.7, y + h * 0.58, w * 0.16, h * 0.42);
    // thermometer
    ctx.fillStyle = '#fff'; ctx.fillRect(x + w * 0.1, y + h * 0.14, w * 0.05, h * 0.42);
    circle(ctx, x + w * 0.125, y + h * 0.58, h * 0.07, '#fff');
    ctx.fillStyle = C.red; ctx.fillRect(x + w * 0.115, y + h * 0.22, w * 0.02, h * 0.34);
    circle(ctx, x + w * 0.125, y + h * 0.58, h * 0.045, C.red);
    // heat waves
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      for (let px = 0; px <= w * 0.3; px += 4) ctx.lineTo(x + w * 0.55 + px, y + h * (0.3 + i * 0.14) + Math.sin(px * 0.15 + i) * 2);
      ctx.stroke();
    }
  },
  seoul(ctx, x, y, w, h) {
    sky(ctx, x, y, w, h, '#bcd6ea', '#e8eef2');
    // courthouse: columns + pediment + dome
    ctx.fillStyle = '#e8e2d2'; ctx.fillRect(x + w * 0.08, y + h * 0.42, w * 0.84, h * 0.56);
    ctx.fillStyle = '#c9bfa5';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.04, y + h * 0.44); ctx.lineTo(x + w * 0.5, y + h * 0.18); ctx.lineTo(x + w * 0.96, y + h * 0.44);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w * 0.5, y + h * 0.2, w * 0.1, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#8f8570';
    for (let i = 0; i < 5; i++) ctx.fillRect(x + w * (0.14 + i * 0.16), y + h * 0.46, w * 0.06, h * 0.5);
    ctx.fillStyle = '#3a4a5c'; ctx.fillRect(x + w * 0.44, y + h * 0.66, w * 0.12, h * 0.32);
    // scales of justice
    ctx.strokeStyle = '#8a6d1f'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + w * 0.82, y + h * 0.3); ctx.lineTo(x + w * 0.82, y + h * 0.62); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + w * 0.74, y + h * 0.32); ctx.lineTo(x + w * 0.9, y + h * 0.32); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + w * 0.74, y + h * 0.44, w * 0.045, 0, Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + w * 0.9, y + h * 0.44, w * 0.045, 0, Math.PI); ctx.stroke();
  },
  court(ctx, x, y, w, h) {
    sky(ctx, x, y, w, h, '#274058', '#7d94a8');
    ctx.fillStyle = '#4a3220'; ctx.fillRect(x + w * 0.1, y + h * 0.6, w * 0.8, h * 0.12);
    ctx.fillStyle = '#6b4a2e'; ctx.fillRect(x + w * 0.06, y + h * 0.72, w * 0.88, h * 0.26);
    // gavel
    ctx.save(); ctx.translate(x + w * 0.5, y + h * 0.42); ctx.rotate(-0.5);
    ctx.fillStyle = '#8a5a2e'; ctx.fillRect(-w * 0.16, -h * 0.07, w * 0.32, h * 0.14);
    ctx.fillRect(-w * 0.02, h * 0.05, w * 0.04, h * 0.3); ctx.restore();
    circle(ctx, x + w * 0.5, y + h * 0.58, w * 0.05, '#c9a86a');
    // flag
    ctx.fillStyle = '#b22234'; ctx.fillRect(x + w * 0.78, y + h * 0.12, w * 0.16, h * 0.3);
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 3; i++) ctx.fillRect(x + w * 0.78, y + h * (0.17 + i * 0.1), w * 0.16, h * 0.03);
    ctx.fillStyle = '#3c3b6e'; ctx.fillRect(x + w * 0.78, y + h * 0.12, w * 0.07, h * 0.14);
    // document stack
    ctx.fillStyle = '#fff'; ctx.fillRect(x + w * 0.1, y + h * 0.42, w * 0.2, h * 0.14);
    ctx.strokeStyle = '#5c6670'; ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + w * 0.13, y + h * (0.47 + i * 0.04)); ctx.lineTo(x + w * 0.27, y + h * (0.47 + i * 0.04)); ctx.stroke(); }
  },
  gaza(ctx, x, y, w, h) {
    sky(ctx, x, y, w, h, '#e8d9a8', '#c9a86a');
    ctx.fillStyle = '#b99a62'; ctx.fillRect(x, y + h * 0.66, w, h * 0.34);
    // trucks
    for (let i = 0; i < 3; i++) {
      const tx = x + w * (0.08 + i * 0.3), ty = y + h * 0.58;
      ctx.fillStyle = '#5c6b52'; ctx.fillRect(tx, ty, w * 0.2, h * 0.18);
      ctx.fillStyle = '#7d8a6e'; ctx.fillRect(tx + w * 0.2, ty + h * 0.05, w * 0.07, h * 0.13);
      circle(ctx, tx + w * 0.05, y + h * 0.8, h * 0.05, '#181818');
      circle(ctx, tx + w * 0.22, y + h * 0.8, h * 0.05, '#181818');
    }
    // flag + sun
    circle(ctx, x + w * 0.85, y + h * 0.2, h * 0.11, '#fff3b0');
    ctx.fillStyle = '#fff'; ctx.fillRect(x + w * 0.12, y + h * 0.14, w * 0.02, h * 0.3);
    ctx.fillStyle = '#1d7a3d'; ctx.fillRect(x + w * 0.14, y + h * 0.14, w * 0.16, h * 0.05);
    ctx.fillStyle = '#c8102e'; ctx.fillRect(x + w * 0.14, y + h * 0.24, w * 0.16, h * 0.05);
  },
  kospi(ctx, x, y, w, h) {
    ctx.fillStyle = '#fdf6ec'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#e0d8c2'; ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x, y + h * i / 4); ctx.lineTo(x + w, y + h * i / 4); ctx.stroke(); }
    ctx.strokeStyle = C.red; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + w * 0.06, y + h * 0.22);
    ctx.lineTo(x + w * 0.3, y + h * 0.3); ctx.lineTo(x + w * 0.52, y + h * 0.52);
    ctx.lineTo(x + w * 0.74, y + h * 0.66); ctx.lineTo(x + w * 0.94, y + h * 0.9); ctx.stroke();
    poly(ctx, [[x + w * 0.94, y + h * 0.9], [x + w * 0.86, y + h * 0.82], [x + w * 0.98, y + h * 0.84]], C.red);
    ctx.fillStyle = 'rgba(200,16,46,0.08)';
    ctx.beginPath(); ctx.moveTo(x + w * 0.06, y + h * 0.22);
    ctx.lineTo(x + w * 0.3, y + h * 0.3); ctx.lineTo(x + w * 0.52, y + h * 0.52);
    ctx.lineTo(x + w * 0.74, y + h * 0.66); ctx.lineTo(x + w * 0.94, y + h * 0.9);
    ctx.lineTo(x + w * 0.94, y + h); ctx.lineTo(x + w * 0.06, y + h); ctx.closePath(); ctx.fill();
  },
  volcano(ctx, x, y, w, h) {
    sky(ctx, x, y, w, h, '#2b1a33', '#6b3a4d');
    // ash column
    ctx.fillStyle = 'rgba(90,80,90,0.9)';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.42, y + h * 0.1); ctx.lineTo(x + w * 0.58, y + h * 0.1);
    ctx.lineTo(x + w * 0.54, y + h * 0.42); ctx.lineTo(x + w * 0.46, y + h * 0.42); ctx.closePath(); ctx.fill();
    smoke(ctx, x + w * 0.5, y + h * 0.08, h * 0.3, 'rgba(70,60,70,0.9)');
    // mountain
    ctx.fillStyle = '#3a2f38';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.05, y + h); ctx.lineTo(x + w * 0.5, y + h * 0.38); ctx.lineTo(x + w * 0.95, y + h);
    ctx.closePath(); ctx.fill();
    // lava
    ctx.fillStyle = '#ff5a1a';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.46, y + h * 0.42); ctx.lineTo(x + w * 0.54, y + h * 0.42);
    ctx.lineTo(x + w * 0.5, y + h * 0.72); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd23e'; ctx.fillRect(x + w * 0.47, y + h * 0.4, w * 0.06, h * 0.06);
    // snow cap edges
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.42, y + h * 0.5); ctx.lineTo(x + w * 0.5, y + h * 0.38); ctx.lineTo(x + w * 0.58, y + h * 0.5);
    ctx.lineTo(x + w * 0.54, y + h * 0.46); ctx.lineTo(x + w * 0.5, y + h * 0.52); ctx.lineTo(x + w * 0.46, y + h * 0.46);
    ctx.closePath(); ctx.fill();
  },
  rbi(ctx, x, y, w, h) {
    sky(ctx, x, y, w, h, '#cfe3f2', '#f2e8c9');
    ctx.fillStyle = '#d8cfae'; ctx.fillRect(x + w * 0.1, y + h * 0.46, w * 0.8, h * 0.52);
    ctx.fillStyle = '#b8a67e';
    ctx.beginPath(); ctx.arc(x + w * 0.5, y + h * 0.46, w * 0.18, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#8f8570';
    for (let i = 0; i < 4; i++) ctx.fillRect(x + w * (0.16 + i * 0.17), y + h * 0.5, w * 0.07, h * 0.46);
    // green up arrow
    ctx.strokeStyle = '#1d7a3d'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(x + w * 0.78, y + h * 0.42); ctx.lineTo(x + w * 0.9, y + h * 0.16); ctx.stroke();
    poly(ctx, [[x + w * 0.9, y + h * 0.16], [x + w * 0.83, y + h * 0.18], [x + w * 0.9, y + h * 0.26]], '#1d7a3d');
    // flag
    ctx.fillStyle = '#ff9933'; ctx.fillRect(x + w * 0.08, y + h * 0.12, w * 0.14, h * 0.05);
    ctx.fillStyle = '#fff'; ctx.fillRect(x + w * 0.08, y + h * 0.17, w * 0.14, h * 0.05);
    ctx.fillStyle = '#138808'; ctx.fillRect(x + w * 0.08, y + h * 0.22, w * 0.14, h * 0.05);
  },
  tunisia(ctx, x, y, w, h) {
    sky(ctx, x, y, w, h, '#f2d38a', '#e8a34c');
    sea(ctx, x, y + h * 0.5, w, h * 0.5);
    // small boat
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.24, y + h * 0.52); ctx.lineTo(x + w * 0.72, y + h * 0.52);
    ctx.lineTo(x + w * 0.64, y + h * 0.68); ctx.lineTo(x + w * 0.32, y + h * 0.68); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5c3615'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + w * 0.48, y + h * 0.52); ctx.lineTo(x + w * 0.48, y + h * 0.3); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath();
    ctx.moveTo(x + w * 0.48, y + h * 0.32); ctx.lineTo(x + w * 0.48, y + h * 0.5); ctx.lineTo(x + w * 0.66, y + h * 0.5);
    ctx.closePath(); ctx.fill();
    // life ring
    ctx.strokeStyle = '#ff5a1a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x + w * 0.82, y + h * 0.74, h * 0.09, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x + w * 0.82, y + h * 0.74, h * 0.09, 0, Math.PI * 2); ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]);
    circle(ctx, x + w * 0.18, y + h * 0.2, h * 0.06, '#fff3b0');
  },
  macron(ctx, x, y, w, h) {
    sky(ctx, x, y, w, h, '#dfe9f2', '#b8cce0');
    // big handset
    ctx.fillStyle = '#1c2733';
    rr(ctx, x + w * 0.36, y + h * 0.12, w * 0.28, h * 0.76, 8); ctx.fill();
    ctx.fillStyle = '#2f6fb2'; ctx.fillRect(x + w * 0.4, y + h * 0.2, w * 0.2, h * 0.3);
    ctx.fillStyle = '#fff';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) circle(ctx, x + w * (0.43 + c * 0.07), y + h * (0.58 + r * 0.09), h * 0.02, '#fff');
    // speech bubble with '?'
    ctx.fillStyle = '#fff';
    rr(ctx, x + w * 0.66, y + h * 0.1, w * 0.28, h * 0.3, 6); ctx.fill();
    poly(ctx, [[x + w * 0.7, y + h * 0.38], [x + w * 0.76, y + h * 0.38], [x + w * 0.68, y + h * 0.5]], '#fff');
    txt(ctx, '?', x + w * 0.8, y + h * 0.34, `${Math.round(h * 0.24)}px DVSB`, C.red, 'center');
    // flags: France + UK mini
    ctx.fillStyle = '#0055a4'; ctx.fillRect(x + w * 0.06, y + h * 0.14, w * 0.05, h * 0.2);
    ctx.fillStyle = '#fff'; ctx.fillRect(x + w * 0.11, y + h * 0.14, w * 0.05, h * 0.2);
    ctx.fillStyle = '#ef4135'; ctx.fillRect(x + w * 0.16, y + h * 0.14, w * 0.05, h * 0.2);
    ctx.fillStyle = '#012169'; ctx.fillRect(x + w * 0.06, y + h * 0.42, w * 0.15, h * 0.2);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + w * 0.06, y + h * 0.42); ctx.lineTo(x + w * 0.21, y + h * 0.62); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + w * 0.21, y + h * 0.42); ctx.lineTo(x + w * 0.06, y + h * 0.62); ctx.stroke();
  },
  chess(ctx, x, y, w, h) {
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(x, y, w, h);
    const bs = Math.min(w, h) * 0.94, ox = x + (w - bs) / 2, oy = y + (h - bs) / 2, sq = bs / 8;
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      ctx.fillStyle = (r + c) % 2 ? '#3a3f4a' : '#f2ead6';
      ctx.fillRect(ox + c * sq, oy + r * sq, sq, sq);
    }
    // pieces: white king + queen, black king
    const piece = (cx, cy, s, col) => {
      circle(ctx, cx, cy - s * 0.28, s * 0.22, col);
      ctx.beginPath(); ctx.moveTo(cx - s * 0.3, cy + s * 0.35); ctx.lineTo(cx - s * 0.14, cy - s * 0.1);
      ctx.lineTo(cx + s * 0.14, cy - s * 0.1); ctx.lineTo(cx + s * 0.3, cy + s * 0.35); ctx.closePath();
      ctx.fillStyle = col; ctx.fill();
    };
    piece(ox + 4.5 * sq, oy + 6.5 * sq, sq * 1.1, '#fff');
    piece(ox + 3.5 * sq, oy + 6.5 * sq, sq * 1.1, '#fff');
    piece(ox + 4.5 * sq, oy + 1.5 * sq, sq * 1.1, '#1c2733');
    piece(ox + 2.5 * sq, oy + 1.5 * sq, sq * 0.9, '#1c2733');
    // clock
    ctx.fillStyle = '#fff'; ctx.fillRect(x + w * 0.78, y + h * 0.04, w * 0.18, h * 0.16);
    ctx.strokeStyle = '#1c2733'; ctx.lineWidth = 1;
    ctx.strokeRect(x + w * 0.78, y + h * 0.04, w * 0.18, h * 0.16);
    txt(ctx, '5\u00bd', x + w * 0.87, y + h * 0.17, `${Math.round(h * 0.11)}px DVSB`, '#1c2733', 'center');
  },
};

// ---------- bottom header bands (P6.3 fix: two separate navy bands) ----------
// Same height as the old header row (16px: bottom.y..bottom.y+16), 0px added —
// map and ALSO keep their exact positions. The 8px gutter between the bands
// (x 338..346) stays page cream so the two bands read as separate.
export const BAND = {
  h: 16,
  left: { x: 8, w: 330, title: 'THE DAY ON THE MAP', sub: 'PINS 1\u201315' },
  right: { x: 346, w: 670, title: 'ALSO ON FRIDAY 4 DECEMBER', sub: '28 MORE' },
};
// ALSO pitch tightened 16 -> 15.5 so the last row (#43) clears the footer rule;
// tally pushed down 212 -> 216.5 so it ends level with the ALSO last row.
export const ALSO_PITCH = 15.5;
export const TALLY_DY = 216.5;
function renderMasthead(ctx) {
  const { y, h } = LAYOUT.masthead;
  fillRect(ctx, 0, y, 1024, h, C.navy);
  txt(ctx, MASTHEAD.kicker, 14, y + 18, '11px DVSB', C.gold);
  txt(ctx, MASTHEAD.headline, 14, y + 62, '52px DVSerifB', '#fff');
  txt(ctx, MASTHEAD.deck, 14, y + 85, '13px DVS', '#d7e0ea');
  txt(ctx, MASTHEAD.right[0], 1010, y + 21, '11px DVSB', '#fff', 'right');
  txt(ctx, MASTHEAD.right[1], 1010, y + 39, '11px DVSB', '#fff', 'right');
  txt(ctx, MASTHEAD.right[2], 1010, y + 57, '11px DVSB', '#fff', 'right');
  txt(ctx, MASTHEAD.corner, 1010, y + 85, '11px DVS', '#d7e0ea', 'right');
  fillRect(ctx, 0, y + h - 2, 1024, 2, C.red);
}

function renderStrip(ctx) {
  const { y, h } = LAYOUT.strip;
  fillRect(ctx, 8, y, LAYOUT.CW, h, C.card);
  ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.strokeRect(8.5, y + 0.5, LAYOUT.CW - 1, h - 1);
  const cw = LAYOUT.CW / 7;
  STRIP.forEach((s, i) => {
    const cx = 8 + i * cw;
    if (i > 0) { ctx.strokeStyle = C.line; ctx.beginPath(); ctx.moveTo(cx, y + 6); ctx.lineTo(cx, y + h - 6); ctx.stroke(); }
    const vColor = s.red ? C.red : C.navy;
    ctx.font = '28px DVSB';
    const vw = ctx.measureText(s.v).width;
    // Fix 5: no superscripts any more — value centred in its cell (the old
    // -6 left shift only existed to leave room for the sup glyph).
    txt(ctx, s.v, cx + cw / 2 - vw / 2, y + 30, '28px DVSB', vColor, 'left');
    txt(ctx, s.label, cx + cw / 2, y + 45, '9px DVS', C.muted, 'center');
  });
}

function renderTimeline(ctx) {
  const { y, h } = LAYOUT.timeline;
  fillRect(ctx, 8, y, LAYOUT.CW, h, C.teal);
  let x = 16;
  x = drawRun(ctx, 'TIMELINE UTC', x, y + 15, '10px DVSB', '#ffe9a8') + 14;
  TIMELINE.forEach(([t, ev], i) => {
    x = drawRun(ctx, t, x, y + 15, '10px DVSB', '#fff') + 5;
    x = drawRun(ctx, ev, x, y + 15, '10px DVS', '#fff') + (i < TIMELINE.length - 1 ? 14 : 0);
    if (i < TIMELINE.length - 1) x = drawRun(ctx, '\u00b7', x, y + 15, '10px DVSB', '#ffe9a8') + 14;
  });
}
function drawRun(ctx, s, x, y, font, color) {
  txt(ctx, s, x, y, font, color, 'left');
  ctx.font = font;
  return x + ctx.measureText(s).width;
}

function renderBig(ctx) {
  const { y, artH, w } = LAYOUT.big;
  BIG.forEach((c, i) => {
    const x = BIG_XS[i];
    cardBase(ctx, x, y, w, LAYOUT.big.h);
    // art (clipped to card top, rounded top corners)
    ctx.save();
    rr(ctx, x, y, w, artH + 4, 4); ctx.clip();
    ART[c.art](ctx, x, y, w, artH);
    ctx.restore();
    numDisc(ctx, x + 16, y + 16, 13, c.n, 13);
    let cy = y + artH + 12;
    txt(ctx, c.kick, x + 8, cy, '10px DVSB', C.red); cy += 22;
    const hl = wrap(ctx, c.head, w - 16, '18px DVSerifB');
    hl.slice(0, 2).forEach((ln) => { txt(ctx, ln, x + 8, cy, '18px DVSerifB', C.ink); cy += 20; });
    const dl = wrap(ctx, c.deck, w - 16, '11px DVS');
    dl.slice(0, 2).forEach((ln) => { txt(ctx, ln, x + 8, cy, '11px DVS', C.ink); cy += 13; });
    cy += 2;
    txt(ctx, 'WHY IT MATTERS', x + 8, cy, '10px DVSB', C.red);
    ctx.font = '10px DVSB';
    const ww = ctx.measureText('WHY IT MATTERS ').width;
    txt(ctx, c.why, x + 8 + ww, cy, '10px DVS', C.muted);
    txt(ctx, c.src, x + 8, y + LAYOUT.big.h - 6, '8.5px DVSB', C.muted);
    pill(ctx, x + w - 8, y + LAYOUT.big.h - 19, c.pill);
  });
}

function renderSmall(ctx) {
  SMALL.forEach((c, i) => {
    const row = i < 6 ? 0 : 1;
    const col = i % 6;
    const x = SMALL_XS[col], y = row === 0 ? LAYOUT.small.y1 : LAYOUT.small.y2;
    const w = SMALL_WS[col], h = LAYOUT.small.h, artH = LAYOUT.small.artH;
    cardBase(ctx, x, y, w, h);
    ctx.save();
    rr(ctx, x, y, w, artH + 4, 4); ctx.clip();
    ART[c.art](ctx, x, y, w, artH);
    ctx.restore();
    numDisc(ctx, x + 12, y + 12, 10, c.n, 10);
    tagChip(ctx, x + w - 4, y + 4, c.tag);
    let cy = y + artH + 10;
    txt(ctx, c.kick, x + 5, cy, '9px DVSB', C.red); cy += 14;
    const hl = wrap(ctx, c.head, w - 10, '12px DVSB');
    hl.slice(0, 3).forEach((ln) => { txt(ctx, ln, x + 5, cy, '12px DVSB', C.ink); cy += 13; });
    const deckMax = Math.max(1, Math.floor((y + h - 17 - cy) / 10.5));
    const dl = wrap(ctx, c.deck, w - 10, '8.5px DVS');
    dl.slice(0, Math.min(3, deckMax)).forEach((ln) => { txt(ctx, ln, x + 5, cy, '8.5px DVS', C.ink); cy += 10.5; });
    txt(ctx, c.src, x + 5, y + h - 5, '8px DVSB', C.muted);
    pill(ctx, x + w - 5, y + h - 17, c.pill);
  });
}

// map geometry: equirectangular fit of lon -180..180 / lat -60..85 into the map box
export function mapBox() {
  const bx = 8 + 4, by = LAYOUT.bottom.y + 16, bw = 322, bh = 184;
  const scale = Math.min(bw / 360, bh / 145);
  const mw = 360 * scale, mh = 145 * scale;
  return { x: bx + (bw - mw) / 2, y: by + (bh - mh) / 2, w: mw, h: mh, scale };
}
export function pinXY(lon, lat) {
  const b = mapBox();
  return { x: b.x + (lon + 180) * b.scale, y: b.y + (85 - lat) * b.scale };
}

function renderBottom(ctx) {
  const by = LAYOUT.bottom.y, bh = LAYOUT.bottom.h;
  // --- two navy header bands (left over map, right over ALSO), 8px cream gap ---
  for (const b of [BAND.left, BAND.right]) {
    fillRect(ctx, b.x, by, b.w, BAND.h, C.navy);
    txt(ctx, b.title, b.x + 8, by + 12, '10px DVSB', '#fff');
    txt(ctx, b.sub, b.x + b.w - 8, by + 12, '9px DVSB', '#fff', 'right');
  }
  // --- map panel (left, w 330) ---
  const b = mapBox();
  fillRect(ctx, b.x - 2, b.y - 2, b.w + 4, b.h + 4, C.mapSea);
  ctx.strokeStyle = C.mapEdge; ctx.lineWidth = 1;
  ctx.strokeRect(b.x - 2.5, b.y - 2.5, b.w + 5, b.h + 5);
  // land
  for (const polyPts of LAND) {
    const pts = polyPts.map(([lo, la]) => [b.x + (lo + 180) * b.scale, b.y + (85 - la) * b.scale]);
    poly(ctx, pts, C.mapLand);
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath(); ctx.strokeStyle = C.mapEdge; ctx.lineWidth = 0.75; ctx.stroke();
  }
  // pins
  for (const [n, lo, la, nx, ny, small] of PINS) {
    const p = pinXY(lo, la);
    const px = p.x + nx, py = p.y + ny;
    const r = small ? 6.5 : 8, fs = small ? 7 : 8;
    circle(ctx, px, py, r, '#fff');
    ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.strokeStyle = C.red; ctx.lineWidth = 1.5; ctx.stroke();
    txt(ctx, String(n), px, py + fs * 0.36, `${fs}px DVSB`, C.red, 'center');
  }
  txt(ctx, 'KYIV', pinXY(30.5, 50.45).x + 16, pinXY(30.5, 50.45).y - 8, '8px DVSB', C.navy);
  txt(ctx, 'PAPUA', pinXY(138.9, -4.1).x - 2, pinXY(138.9, -4.1).y + 16, '8px DVSB', C.navy);
  // tally under the map (pushed down so it ends level with the ALSO last row)
  const ty = by + TALLY_DY;
  txt(ctx, TALLY[0], 8, ty, '10px DVSB', C.ink);
  ctx.font = '10px DVSB';
  const pre = ctx.measureText('MIDDLE EAST 4 \u00b7 AFRICA 3 \u00b7 GLOBAL 1 = ').width;
  txt(ctx, 'MIDDLE EAST 4 \u00b7 AFRICA 3 \u00b7 GLOBAL 1 = ', 8, ty + 13, '10px DVSB', C.ink);
  txt(ctx, '43', 8 + pre, ty + 13, '10px DVSB', C.red);
  ctx.font = '10px DVSB';
  txt(ctx, ' STORIES', 8 + pre + ctx.measureText('43').width, ty + 13, '10px DVSB', C.ink);

  // --- ALSO panel (right, x 346 w 670) ---
  const ax = 346, aw = 670;
  // (no divider line: the navy band above is the header now)
  const pitch = ALSO_PITCH, top = by + 28;
  ALSO.forEach(([n, country, head, src], i) => {
    const col = i < 14 ? 0 : 1;
    const row = i % 14;
    const x = ax + col * 340, yy = top + row * pitch;
    ctx.font = '7px DVSB';
    const nW = ctx.measureText(String(n) + ' ').width;
    txt(ctx, String(n), x, yy, '7px DVSB', C.red);
    const cW = ctx.measureText(country + ' \u2014 ').width;
    txt(ctx, country + ' \u2014 ', x + nW, yy, '7px DVSB', C.ink);
    ctx.font = '7px DVS';
    const hW = ctx.measureText(head).width;
    txt(ctx, head, x + nW + cW, yy, '7px DVS', C.ink);
    txt(ctx, src, x + 330, yy, '7px DVSB', C.muted, 'right');
  });
}

function renderFooter(ctx) {
  const y0 = LAYOUT.footer.y;
  fillRect(ctx, 8, y0, LAYOUT.CW, 2, C.red);
  let y = y0 + 14;
  // Fix 4: footer labels bold red (#c8102e, like P4b); the rest of each line
  // keeps its old ink colour/weight. Content strings untouched — the labels
  // are split off FOOTER.datecheck / FOOTER.leftout by length.
  const DC_LABEL = 'DATE CHECK';
  const LO_LABEL = 'LEFT OUT AS OTHER DAYS\u2019 NEWS:';
  let x = drawRun(ctx, DC_LABEL, 8, y, '10px DVSB', C.red);
  drawRun(ctx, FOOTER.datecheck.slice(DC_LABEL.length), x, y, '10px DVSB', C.ink); y += 13;
  x = drawRun(ctx, LO_LABEL, 8, y, '8.5px DVSB', C.red);
  drawRun(ctx, FOOTER.leftout.slice(LO_LABEL.length), x, y, '8.5px DVS', C.ink); y += 14;
  // legend with colour chips
  const items = [
    ['CONFIRMED', C.pillGreen], ['OFFICIAL', C.pillNavy],
    ['REPORTED', C.pillOrange], ['CLAIM', C.red],
  ];
  const labels = ['2+ outlets', 'agency/data', 'aid/local tally', 'unverified'];
  let lx = 8;
  items.forEach(([name, col], i) => {
    ctx.fillStyle = col; ctx.fillRect(lx, y - 8, 9, 9);
    lx += 13;
    lx = drawRun(ctx, name, lx, y, '8.5px DVSB', C.ink) + 3;
    lx = drawRun(ctx, labels[i], lx, y, '8.5px DVS', C.muted) + (i < 3 ? 10 : 0);
    if (i < 3) lx = drawRun(ctx, '\u00b7', lx, y, '8.5px DVSB', C.muted) + 10;
  });
  y += 14;
  txt(ctx, FOOTER.end, 8, y, '8.5px DVS', C.muted);
}

export function render() {
  const canvas = createCanvas(LAYOUT.W, LAYOUT.H);
  const ctx = canvas.getContext('2d');
  fillRect(ctx, 0, 0, LAYOUT.W, LAYOUT.H, C.page);
  renderMasthead(ctx);
  renderStrip(ctx);
  renderTimeline(ctx);
  renderBig(ctx);
  renderSmall(ctx);
  renderBottom(ctx);
  renderFooter(ctx);
  return canvas;
}

async function main() {
  const canvas = render();
  const png = await canvas.encode('png');
  writeFileSync(join(HERE, 'entry.png'), png);
  // 300px preview (same render, downscaled)
  const small = createCanvas(300, 300);
  const sctx = small.getContext('2d');
  sctx.drawImage(canvas, 0, 0, 300, 300);
  const smallPng = await small.encode('png');
  writeFileSync(join(HERE, 'entry-300px.png'), smallPng);
  const hash = createHash('sha256').update(png).digest('hex');
  console.log(`entry.png ${png.length} bytes sha256 ${hash}`);
  console.log(`entry-300px.png ${smallPng.length} bytes`);
}

main();
