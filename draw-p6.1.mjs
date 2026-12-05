// draw-p6.1.mjs — renders the P6.1 front page for news-image-20261204.
//
// P6.1 changes over P6 (commit fb5a937): 43 stories (42 + 1 new), pin 15
// back on Geneva with a measured nudge, pins 14/15 on smaller discs so
// the two stay readable without pushing either off its city.
//   1. Pin 15 Geneva: P6 nudged it (+9,-9) to lon 15.7 / lat 52.4
//      (Germany) to clear pin 14's 16px disc. P6.1 keeps both pins near
//      truth — Paris true proj (174.8, 720.2), Geneva true (178.4, 724.1),
//      only 5.3px apart — by shrinking the pair's discs to white 6.5 /
//      red 6: pin 14 at nudge (-6,+7) = (168.8, 727.2), lon -4.0 /
//      lat 44.1 (SW France); pin 15 at nudge (+3.25,-1.06) = (181.6,
//      723.0), lon 9.6 / lat 46.9 (Switzerland, near Chur, 3.4px from
//      true Geneva). Centres 13.5px apart; small discs clear by 0.5px.
//   2. Story #43 (ALSO): NVIDIA misses its SEC 10-Q deadline on Fri 4
//      Dec — Form 12b-25 filed 4:45pm ET, first missed quarterly
//      deadline since Sept 2006; Semafor broke the delay that morning.
//      AMERICAS 10 -> 11; total 42 -> 43. Masthead, tally, ALSO header
//      ("16–43") and footer all say 43.
// Layout unchanged: navy masthead, 7-number strip, teal UTC timeline
// (5 items), 3 big cards, 12 small cards 2 rows x 6 cols, map + 28-line
// ALSO rail, DATE CHECK footer. Deterministic: no dates, no randomness.
//
// SOURCES for story #43, checked in 2+ outlets:
//  43 NVIDIA — 10-Q late notice (Form 12b-25) filed Fri 4 Dec 2026,
//       4:45pm ET; first missed quarterly deadline since Sept 2006;
//       board probe + material weaknesses; shares -7.8% on the day:
//       Semafor (first report), SEC filing, CNBC, Daily Star, Gizmodo.
//  (Stories 34-42 sources as in P6; see REPORT-P6.md.)
//
// Considered and EXCLUDED (wrong day — left out of the 43, not forgotten):
//  Ethiopia adopts presidential system (parliament voted Thu 3 Dec, TRT
//  Afrika/AP); India Rajya Sabha passes Lok Sabha 550 -> 850 delimitation
//  bill (Thu 3 Dec, Bar & Bench/Economic Times/News18); Trump 63 pardons
//  (signed Thu 3 Dec, AP); Nepal flood toll 5,366 (declared Thu 3 Dec,
//  NDRRMA); Guterres famine warning (spoke Wed 2 Dec); Sudan Blue Nile
//  drone strike, 7 killed (struck Wed 2 Dec evening); California 5.0
//  quake (Sat 28 Nov).
//  Also verified 4 Dec but NOT used: OECD lifts 2026 global growth
//  forecast to 3.2% (from 2.9%; OECD/Reuters, published 4 Dec 10:00 UTC)
//  — kept as spare; NVIDIA chosen for #43 because it drives card 10's
//  selloff (KOSPI/Nasdaq/Nvidia -7.8%).
//
// Run: node draw-p6.1.mjs -> writes output/entry.png in the repo.

import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const { createCanvas, GlobalFonts } = require(
  "/home/hatch/workspace/makefun/news-image-20261204/node_modules/@napi-rs/canvas",
);

const OUT = "/home/hatch/workspace/makefun/news-image-20261204/output/entry.png";

const FONT_DIR = "/usr/share/fonts/truetype/dejavu";
GlobalFonts.registerFromPath(`${FONT_DIR}/DejaVuSerif-Bold.ttf`, "Serif", { weight: 700, style: "normal" });
GlobalFonts.registerFromPath(`${FONT_DIR}/DejaVuSerif.ttf`, "Serif", { weight: 400, style: "normal" });
GlobalFonts.registerFromPath(`${FONT_DIR}/DejaVuSerif-Italic.ttf`, "Serif", { weight: 400, style: "italic" });
GlobalFonts.registerFromPath(`${FONT_DIR}/DejaVuSans-Bold.ttf`, "Sans", { weight: 700, style: "normal" });
GlobalFonts.registerFromPath(`${FONT_DIR}/DejaVuSans.ttf`, "Sans", { weight: 400, style: "normal" });

const W = 1024;
const H = 1024;
const MX = 12; // outer margin; content spans MX .. W-MX (1000 wide)
const CW = W - MX * 2;

const INK = "#1c2430";
const NAVY = "#0f2a4a";
const RED = "#c8102e";
const GOLD = "#a67c00";
const TEAL = "#0f7a78";
const CREAM = "#f7f2e4";
const CARD_BG = "#fffdf7";
const CARD_LINE = "#d9cdae";
const GREY = "#5c6470";
const PILL = { CONFIRMED: "#1d7a3d", OFFICIAL: "#14365f", REPORTED: "#c25e00", CLAIM: "#c8102e" };

const canvas = createCanvas(W, H);
const ctx = canvas.getContext("2d");

// ---------- small drawing helpers ----------

function text(str, x, y, fill = INK, spec = "400 11px Sans", align = "left") {
  ctx.fillStyle = fill;
  ctx.font = spec;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(str, x, y);
}
function rect(x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}
function disc(cx, cy, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}
function poly(points, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  points.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.closePath();
  ctx.fill();
}
function vgrad(x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [o, c] of stops) g.addColorStop(o, c);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Greedy word wrap; returns at most maxLines lines.
function wrapLines(str, spec, maxW, maxLines = 3) {
  ctx.font = spec;
  const words = str.split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = "";
  for (const word of words) {
    const trial = cur ? `${cur} ${word}` : word;
    if (ctx.measureText(trial).width <= maxW || cur === "") {
      cur = trial;
    } else {
      lines.push(cur);
      cur = word;
      if (lines.length === maxLines) {
        while (cur && ctx.measureText(`${lines[maxLines - 1]} ${cur}`).width > maxW) {
          cur = cur.slice(0, -1);
        }
        if (cur) lines[maxLines - 1] = `${lines[maxLines - 1]} ${cur}`;
        return lines;
      }
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, maxLines);
}

// Balanced 2-line split: tries every word break and picks the split whose
// wider line is narrowest (both lines must fit maxW). A greedy wrap orphans
// single words ("BOLTON JAILED 6 / MONTHS") and truncates long second
// lines ("NUCLEAR LAB KIL"); this keeps both lines balanced and whole.
// Returns [l1, l2] or null when no split fits.
function balanced2(str, spec, maxW) {
  const words = str.split(/\s+/).filter(Boolean);
  let best = null;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(" ");
    const b = words.slice(i).join(" ");
    ctx.font = spec;
    const wa = ctx.measureText(a).width;
    const wb = ctx.measureText(b).width;
    if (wa > maxW || wb > maxW) continue;
    const score = Math.max(wa, wb);
    if (!best || score < best.score) best = { score, lines: [a, b] };
  }
  return best ? best.lines : null;
}

// Rich wrap: runs are {t, spec, fill}; words keep their run's style.
function richWrap(runs, maxW, maxLines = 2) {
  const words = [];
  for (const run of runs) {
    ctx.font = run.spec;
    for (const w of run.t.split(/\s+/).filter(Boolean)) {
      words.push({ t: w, spec: run.spec, fill: run.fill, w: ctx.measureText(w).width });
    }
  }
  const spaceW = (spec) => {
    ctx.font = spec;
    return ctx.measureText(" ").width;
  };
  const lines = [];
  let line = [];
  let lineW = 0;
  for (const word of words) {
    const gap = line.length ? spaceW(line[line.length - 1].spec) : 0;
    if (line.length && lineW + gap + word.w > maxW) {
      lines.push(line);
      line = [word];
      lineW = word.w;
      if (lines.length === maxLines) return lines;
    } else {
      line.push(word);
      lineW += gap + word.w;
    }
  }
  if (line.length) lines.push(line);
  return lines.slice(0, maxLines);
}

function drawRich(lines, x, y, lh) {
  lines.forEach((line, li) => {
    let cx = x;
    for (const seg of line) {
      ctx.fillStyle = seg.fill;
      ctx.font = seg.spec;
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.fillText(seg.t, cx, y + li * lh);
      cx += seg.w + ctx.measureText(" ").width;
    }
  });
}

// Status pill, top-left at (x, y); returns its width.
function pill(label, x, y, h = 14, spec = "700 9.5px Sans") {
  ctx.font = spec;
  const w = ctx.measureText(label).width + 13;
  ctx.fillStyle = PILL[label] || NAVY;
  rr(x, y, w, h, h / 2);
  ctx.fill();
  text(label, x + w / 2, y + h / 2 + 3.5, "#ffffff", spec, "center");
  return w;
}

// Red number disc.
function badge(n, cx, cy, r = 13, spec = "700 13px Sans") {
  disc(cx, cy, r, RED);
  text(String(n), cx, cy + 4.5, "#ffffff", spec, "center");
}

// Small white chip pinned to the top-right of an illustration.
function chip(label, rightX, y, h = 16, spec = "700 9.5px Sans") {
  ctx.font = spec;
  const w = ctx.measureText(label).width + 12;
  ctx.fillStyle = "#ffffff";
  rr(rightX - w, y, w, h, 3);
  ctx.fill();
  ctx.strokeStyle = "#d9cdae";
  ctx.lineWidth = 1;
  ctx.stroke();
  text(label, rightX - w / 2, y + h / 2 + 3.5, RED, spec, "center");
  return w;
}

// ---------- content (all numbers verified; see header SOURCES) ----------

const MASTHEAD_DECK = "Kyiv hit again · Papua riots kill 64 · F-16 down near Hormuz";

// [number, one-line label, colour, superscript story number]
const STRIP = [
  ["2", "killed in Kyiv", NAVY, "1"],
  ["5", "dead at Sarov", NAVY, "4"],
  ["−6,000", "US jobs in Nov", RED, "5"],
  ["4.0%", "US jobless rate", RED, "5"],
  ["64", "killed in Papua", NAVY, "2"],
  ["−5.01%", "KOSPI dives", RED, "10"],
  ["23", "dead in Tunisia", NAVY, "13"],
];

const TIMELINE = [
  "04:30 RBI hikes repo to 6.00%",
  "13:30 US payrolls −6,000",
  "14:00 Chess Game 9 drawn",
  "15:50 Fujian tunnel fire kills 26",
  "EVENING Kyiv hit again",
];

const BIG = [
  { n: 1, region: "KYIV · WAR", head: "BALLISTIC STRIKES HIT KYIV AGAIN: 2 DEAD",
    deck: "Evening attack wounds 12, hits broadcaster's office; 4th day of strikes, 14 killed 2–3 Dec.",
    why: "Civilian targets hit; 4th straight day.",
    src: "REUTERS · KLITSCHKO", pill: "CONFIRMED", art: "kyiv" },
  { n: 2, region: "INDONESIA · UNREST", head: "PAPUA RIOTS KILL 64",
    deck: "62 in Papua, 2 in Kendari; 69 hurt, 11,000+ displaced.",
    why: "Deadliest unrest; 11,000+ displaced.",
    src: "INDONESIA POLICE", pill: "OFFICIAL", art: "papua" },
  { n: 3, region: "HORMUZ · IRAN WAR", head: "F-16 DOWN NEAR HORMUZ; PILOT RESCUED",
    deck: "Drone boat picks up pilot off Oman; cause under investigation.",
    why: "US jet lost near Hormuz; pilot rescued.",
    src: "CENTCOM · WSJ", pill: "REPORTED", art: "hormuz" },
];

const SMALL = [
  { n: 4, region: "RUSSIA · NUCLEAR", head: "BLAST AT NUCLEAR LAB KILLS 5",
    deck: "Fire at the Federal Nuclear Centre; no radiation leaked.",
    src: "RUSSIA EMERG.", pill: "OFFICIAL", tag: "5 DEAD", art: "sarov" },
  { n: 5, region: "US · JOBS", head: "US SHEDS 6,000 JOBS IN NOV",
    deck: "Payrolls miss +86,000 forecast; rate 4.0%.",
    src: "BLS", pill: "OFFICIAL", tag: "−6,000", art: "jobs" },
  { n: 6, region: "AUSTRALIA · WEATHER", head: "SYDNEY SWELTERS AT 41.7°C",
    deck: "First big heatwave of summer; total fire bans declared.",
    src: "BoM · REUTERS", pill: "CONFIRMED", tag: "41.7°C", art: "sydney" },
  { n: 7, region: "SOUTH KOREA · COURTS", head: "YOON TERM CUT ON APPEAL",
    deck: "Seoul High Court cuts term from 30 years in drone case.",
    src: "YONHAP", pill: "OFFICIAL", tag: "23 YEARS", art: "yoon" },
  { n: 8, region: "US · COURTS", head: "BOLTON JAILED 6 MONTHS",
    deck: "Shared 1,000+ diary pages; $2.25m fine, pension lost.",
    src: "US COURT", pill: "OFFICIAL", tag: "6 MONTHS", art: "bolton" },
  { n: 9, region: "GAZA · PEACE FORCE", head: "GAZA FORCE 'IN A MONTH'",
    deck: "500 troops in 60 days, first in Rafah; no US troops.",
    src: "BOARD OF PEACE", pill: "REPORTED", tag: "500 IN 60 DAYS", art: "gaza" },
  { n: 10, region: "KOREA · MARKETS", head: "KOSPI −5.01%",
    deck: "Seoul falls 5.01% to 5,241.55; Nasdaq −2.37%; Nvidia −7.8%; Bitcoin <$50,000.",
    src: "YONHAP · WSJ", pill: "OFFICIAL", tag: "−5.01%", art: "kospi" },
  { n: 11, region: "KAMCHATKA · VOLCANO", head: "SHIVELUCH ERUPTS, ASH 10 KM",
    deck: "Ash column reaches FL330; aviation code red.",
    src: "KVERT", pill: "OFFICIAL", tag: "10 KM", art: "shiveluch" },
  { n: 12, region: "INDIA · RATES", head: "INDIA HIKES RATE TO 6.00%",
    deck: "Central bank raises repo 50 bps to curb inflation.",
    src: "RBI", pill: "OFFICIAL", tag: "6.00%", art: "india" },
  { n: 13, region: "TUNISIA · MIGRATION", head: "TUNISIA BOAT SINKS; 23 DEAD",
    deck: "Migrant boat sinks off Mahdia; 23 dead, 4 children.",
    src: "REUTERS", pill: "REPORTED", tag: "23 DEAD", art: "tunisia" },
  { n: 14, region: "EUROPE · DIPLOMACY", head: "KREMLIN'S 'FAKE' MACRON CALL",
    deck: "Russia summons UK, French envoys; both say forged.",
    src: "UK · FRANCE", pill: "OFFICIAL", tag: "FORGED", art: "macron" },
  { n: 15, region: "SWITZERLAND · CHESS", head: "SINDAROV LEADS 5½–3½",
    deck: "Game 9 drawn Friday in Geneva; Gukesh still winless.",
    src: "FIDE", pill: "CONFIRMED", tag: "GAME 9", art: "chess" },
];

// ALSO list, column-major: left column 16-29 (14), right column 30-43 (14).
const ALSO = [
  ["PHILIPPINES", "VP testifies at impeachment trial", "AP"],
  ["CONGO", "Rebel violence rages a year after 'ended' claim", "AP"],
  ["LEBANON", "Hezbollah supporters block roads in standoff", "AP"],
  ["EL SALVADOR", "Economy takes off; many left behind", "AP"],
  ["HAITI", "Haitian-Salvadoran force retakes plant, coast HQ", "AP"],
  ["CUBA", "Pilot drops leaflets over Havana, dog aboard", "AP"],
  ["UN", "UN urges human control of nuclear weapons", "AP"],
  ["SENEGAL", "TikTok removes migration posts", "REUTERS"],
  ["CANADA", "Carney: Canada will miss climate targets", "SCMP"],
  ["WEALTH", "Billionaires top 3,000; wealth nears $20tn", "SCMP"],
  ["WEF", "Lagarde elected next WEF chair", "WEF"],
  ["G20", "Putin to skip Trump-hosted G20 in Florida", "SCMP"],
  ["BANGLADESH", "4 killed in separatist ambush", "THE HINDU"],
  ["VENEZUELA", "Opposition leader returns after 2 years", "AP"],
  ["FRANCE", "6 Indigenous South Americans head home", "AP"],
  ["VATICAN", "Panel: Church 'gaslit' abuse victims", "SCMP"],
  ["ITALY", "24-hour strike halts trains", "US EMBASSY"],
  ["EUROPE", "EU pays €1.79bn for Ukraine defence", "EU COMM."],
  ["HONG KONG", "Abby Choi trio guilty; life terms", "SCMP"],
  ["AUSTRALIA", "Woolworths breach: 14m exposed", "REUTERS"],
  ["N. KOREA", "First nuclear sub nears completion", "REUTERS"],
  ["CHINA", "Tunnel truck fire kills 26 in Fujian", "CCTV"],
  ["MISSISSIPPI", "EF1 tornado: 30 homes hit, none hurt", "NWS"],
  ["ARIZONA", "Trump: TSMC 5th fab breaks ground; $265bn", "AP"],
  ["ISRAEL", "Eisenkot nears new government; 6 MKs defect", "AFP"],
  ["OSCE", "57-state summit ends with no chair for 2027", "AFP"],
  ["MERCOSUR", "Milei takes helm; Lula warns", "MERCOPRESS"],
  ["NVIDIA", "Misses SEC deadline; first since 2006", "SEMAFOR"],
];

const LEFT_OUT =
  "Kyiv mall strike, 4 killed (3 Dec) · Houthi strike kills Syria navy chief (3 Dec) · Nobel panel chief ousted — decided 2 Dec, Trump cheered 3 Dec · Kim's China visit ended (3 Dec) · El Niño strongest on record — WMO (3 Dec) · EU faults Meta on scam ads (3 Dec) · Huang Senate grilling (3 Dec) · US jobless claims 181,000 (3 Dec) · Gukesh–Sindarov Game 8 drawn (3 Dec).";
const NOT_YET = "Fed votes on rates Dec 9 · Nobel Peace Prize awarded Dec 10 · Gaza force deploys within 60 days.";

// ---------- flat illustrations (one colour world per card) ----------
// Each painter fills only the rect (x, y, w, h) it is given.

function paintKyiv(x, y, w, h) {
  vgrad(x, y, w, h, [[0, "#1b2340"], [1, "#3a2a4d"]]);
  for (const [sx, sy] of [[0.08, 0.2], [0.2, 0.12], [0.55, 0.15], [0.85, 0.25], [0.95, 0.1]]) {
    disc(x + sx * w, y + sy * h, 1.6, "#ffe9a8");
  }
  rect(x, y + h * 0.55, w, h * 0.45, "#141a2e");
  rect(x + w * 0.05, y + h * 0.42, w * 0.1, h * 0.58, "#1a2340");
  rect(x + w * 0.82, y + h * 0.38, w * 0.12, h * 0.62, "#1a2340");
  const bx = x + w * 0.22, bw = w * 0.52, by = y + h * 0.3, bh = h * 0.62;
  rect(bx, by, bw, bh, "#d8c9a3");
  rect(bx, by, bw, 5, "#8a7a5a");
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 5; c++) {
      const lit = (r * 5 + c) % 3 !== 0;
      rect(bx + 8 + c * (bw - 16) / 5, by + 10 + r * (bh - 16) / 3, (bw - 16) / 5 - 5, (bh - 16) / 3 - 5, lit ? "#ffd23e" : "#2a3350");
    }
  }
  disc(x + w * 0.74, y + h * 0.28, h * 0.22, "#ff7a1a");
  disc(x + w * 0.74, y + h * 0.3, h * 0.14, "#ffc21a");
  poly([[x + w * 0.7, y + h * 0.32], [x + w * 0.74, y + h * 0.08], [x + w * 0.78, y + h * 0.32]], "#ff5a00");
  disc(x + w * 0.7, y + h * 0.12, 7, "rgba(90,80,95,0.75)");
  disc(x + w * 0.64, y + h * 0.04, 9, "rgba(90,80,95,0.6)");
  disc(x + w * 0.56, y + h * 0.02, 6, "rgba(90,80,95,0.45)");
  for (const [ex, ey, er] of [[0.7, 0.16, 2], [0.78, 0.1, 1.6], [0.66, 0.2, 1.4], [0.82, 0.18, 1.8]]) {
    disc(x + ex * w, y + ey * h, er, "#ffc21a");
  }
  for (const [tx, ty] of [[0.07, 0.5], [0.12, 0.62], [0.85, 0.46], [0.9, 0.58], [0.84, 0.7]]) {
    rect(x + tx * w, y + ty * h, 7, 6, "#ffd23e");
  }
  rect(x + w * 0.6, y + h * 0.3, w * 0.3, 3, "rgba(255,150,40,0.8)");
  rect(x + w * 0.03, y + h * 0.74, w * 0.2, h * 0.16, "#d21f2b");
  rect(x + w * 0.19, y + h * 0.68, w * 0.08, h * 0.22, "#d21f2b");
  rect(x + w * 0.03, y + h * 0.82, w * 0.27, 3, "#ffd23e");
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.1, y + h * 0.72);
  ctx.lineTo(x + w * 0.3, y + h * 0.5);
  ctx.stroke();
  disc(x + w * 0.08, y + h * 0.92, 5, "#222222");
  disc(x + w * 0.22, y + h * 0.92, 5, "#222222");
}

function paintPapua(x, y, w, h) {
  vgrad(x, y, w, h, [[0, "#f2a541"], [1, "#d95f2b"]]);
  disc(x + w * 0.68, y + h * 0.26, h * 0.2, "#ffe9a8");
  rect(x + w * 0.55, y + h * 0.4, w * 0.16, h * 0.6, "#7a4a26");
  rect(x + w * 0.74, y + h * 0.5, w * 0.13, h * 0.5, "#5d3a1e");
  rect(x + w * 0.05, y + h * 0.48, w * 0.2, h * 0.52, "#8a5427");
  for (const wx of [0.58, 0.78, 0.12]) rect(x + wx * w, y + h * 0.55, 5, 5, "#ffd23e");
  rect(x, y + h * 0.82, w, h * 0.18, "#3a2415");
  for (let i = 0; i < 9; i++) {
    const px = x + w * (0.06 + i * 0.1);
    disc(px, y + h * 0.74, 4.5, "#2a1a0e");
    poly([[px - 6, y + h * 0.98], [px - 4, y + h * 0.78], [px + 4, y + h * 0.78], [px + 6, y + h * 0.98]], "#2a1a0e");
  }
  ctx.save();
  ctx.translate(x + w * 0.2, y + h * 0.52);
  ctx.rotate(-0.12);
  rect(-16, -12, 34, 22, "#ffffff");
  rect(-12, -7, 26, 3, "#c8102e");
  rect(-12, 0, 18, 3, "#333333");
  ctx.restore();
  disc(x + w * 0.88, y + h * 0.8, h * 0.16, "#ff7a1a");
  disc(x + w * 0.88, y + h * 0.82, h * 0.1, "#ffc21a");
  poly([[x + w * 0.84, y + h * 0.82], [x + w * 0.88, y + h * 0.6], [x + w * 0.92, y + h * 0.82]], "#ff5a00");
  disc(x + w * 0.82, y + h * 0.55, 7, "#6b5a4a");
  disc(x + w * 0.9, y + h * 0.45, 9, "#7a6a58");
  disc(x + w * 0.94, y + h * 0.32, 7, "#8a7a68");
  disc(x + w * 0.14, y + h * 0.82, h * 0.09, "#ff7a1a");
  disc(x + w * 0.14, y + h * 0.83, h * 0.05, "#ffc21a");
  ctx.strokeStyle = "#2a1a0e";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.42, y + h * 0.8);
  ctx.lineTo(x + w * 0.36, y + h * 0.62);
  ctx.moveTo(x + w * 0.62, y + h * 0.8);
  ctx.lineTo(x + w * 0.68, y + h * 0.62);
  ctx.stroke();
  rect(x + w * 0.05, y + h * 0.94, w * 0.5, 3, "rgba(42,26,14,0.5)");
  rect(x + w * 0.55, y + h * 0.96, w * 0.35, 3, "rgba(42,26,14,0.4)");
}

// Hormuz, redrawn for P6: the rescue is the picture now — a big orange
// parachute with its pilot descending, and the same pilot in the water
// beside the rescue boat, holding an orange life ring.
function paintHormuz(x, y, w, h) {
  vgrad(x, y, w, h * 0.55, [[0, "#f7b267"], [1, "#f4845f"]]);
  disc(x + w * 0.2, y + h * 0.28, h * 0.13, "#fff3c4");
  disc(x + w * 0.48, y + h * 0.1, h * 0.07, "rgba(255,240,210,0.85)");
  disc(x + w * 0.56, y + h * 0.13, h * 0.05, "rgba(255,240,210,0.7)");
  disc(x + w * 0.07, y + h * 0.07, h * 0.05, "rgba(255,240,210,0.6)");
  ctx.strokeStyle = "#5a3a2a";
  ctx.lineWidth = 1.5;
  for (const [bx, by] of [[0.05, 0.3], [0.11, 0.24], [0.15, 0.32]]) {
    ctx.beginPath();
    ctx.arc(x + bx * w - 4, y + by * h, 4, Math.PI * 1.2, Math.PI * 1.8);
    ctx.arc(x + bx * w + 4, y + by * h, 4, Math.PI * 1.2, Math.PI * 1.8);
    ctx.stroke();
  }
  // jet silhouette crossing the sky, upper left
  poly([
    [x + w * 0.3, y + h * 0.16], [x + w * 0.58, y + h * 0.11], [x + w * 0.62, y + h * 0.16],
    [x + w * 0.44, y + h * 0.21], [x + w * 0.4, y + h * 0.28], [x + w * 0.35, y + h * 0.21],
  ], "#20242e");
  ctx.strokeStyle = "#ffd23e";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.3, y + h * 0.16);
  ctx.lineTo(x + w * 0.2, y + h * 0.18);
  ctx.stroke();
  // big orange parachute, centre-right, with panel seams
  const pcx = x + w * 0.74, pcy = y + h * 0.26, pr = h * 0.26;
  ctx.fillStyle = "#ff7a1a";
  ctx.beginPath();
  ctx.arc(pcx, pcy, pr, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = "#ffc21a";
  ctx.beginPath();
  ctx.moveTo(pcx - pr * 0.45, pcy);
  ctx.arc(pcx, pcy, pr, Math.PI * 1.15, Math.PI * 1.85);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#e05e00";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pcx, pcy - pr);
  ctx.lineTo(pcx, pcy);
  ctx.stroke();
  // shroud lines down to the pilot
  ctx.strokeStyle = "#5a3a1a";
  ctx.lineWidth = 1.5;
  for (const dx of [-0.22, -0.11, 0, 0.11, 0.22]) {
    ctx.beginPath();
    ctx.moveTo(pcx + dx * pr, pcy);
    ctx.lineTo(pcx, y + h * 0.56);
    ctx.stroke();
  }
  // pilot under the canopy: helmet, torso, legs
  disc(pcx, y + h * 0.56, 4.5, "#20242e");
  rect(pcx - 4, y + h * 0.58, 8, h * 0.09, "#2f6b2f");
  poly([[pcx - 4, y + h * 0.67], [pcx - 7, y + h * 0.78], [pcx - 1, y + h * 0.78]], "#20242e");
  poly([[pcx + 4, y + h * 0.67], [pcx + 1, y + h * 0.78], [pcx + 7, y + h * 0.78]], "#20242e");
  // sea
  vgrad(x, y + h * 0.55, w, h * 0.45, [[0, "#1e6fa8"], [1, "#14486e"]]);
  ctx.strokeStyle = "rgba(255,255,255,0.75)";
  ctx.lineWidth = 2;
  for (const [wx, wy] of [[0.1, 0.64], [0.28, 0.72], [0.5, 0.66], [0.08, 0.84], [0.4, 0.86]]) {
    ctx.beginPath();
    ctx.arc(x + wx * w, y + wy * h, 9, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
  // rescue boat, bottom right, with cabin, mast and flag
  poly([[x + w * 0.6, y + h * 0.84], [x + w * 0.97, y + h * 0.84], [x + w * 0.92, y + h * 0.96], [x + w * 0.65, y + h * 0.96]], "#22262e");
  rect(x + w * 0.72, y + h * 0.74, w * 0.12, h * 0.1, "#ffffff");
  rect(x + w * 0.72, y + h * 0.74, w * 0.12, 3, "#d21f2b");
  ctx.strokeStyle = "#22262e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.78, y + h * 0.74);
  ctx.lineTo(x + w * 0.78, y + h * 0.62);
  ctx.stroke();
  poly([[x + w * 0.78, y + h * 0.62], [x + w * 0.88, y + h * 0.65], [x + w * 0.78, y + h * 0.68]], "#d21f2b");
  // wake trailing the boat
  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.58, y + h * 0.92);
  ctx.lineTo(x + w * 0.42, y + h * 0.95);
  ctx.moveTo(x + w * 0.58, y + h * 0.88);
  ctx.lineTo(x + w * 0.46, y + h * 0.9);
  ctx.stroke();
  // pilot in the water beside the boat, holding an orange life ring
  disc(x + w * 0.52, y + h * 0.88, 4.5, "#20242e");
  rect(x + w * 0.48, y + h * 0.9, 9, 6, "#ff7a1a");
  ctx.strokeStyle = "#ff7a1a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x + w * 0.56, y + h * 0.93, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x + w * 0.56, y + h * 0.93, 7, 0.6, 1.4);
  ctx.stroke();
}

function paintSarov(x, y, w, h) {
  vgrad(x, y, w, h, [[0, "#101c33"], [1, "#1d2c47"]]);
  for (const [sx, sy] of [[0.1, 0.15], [0.35, 0.1], [0.6, 0.2], [0.9, 0.12]]) disc(x + sx * w, y + sy * h, 1.5, "#cfe0ff");
  rect(x + w * 0.06, y + h * 0.5, w * 0.5, h * 0.5, "#26344f");
  rect(x + w * 0.06, y + h * 0.5, w * 0.5, 4, "#3a4a6b");
  for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) {
    rect(x + w * 0.09 + c * w * 0.095, y + h * 0.58 + r * h * 0.18, w * 0.06, h * 0.1, (r + c) % 2 ? "#ffd23e" : "#0e1626");
  }
  disc(x + w * 0.78, y + h * 0.52, h * 0.3, "#ff5a00");
  disc(x + w * 0.78, y + h * 0.52, h * 0.2, "#ff7a1a");
  disc(x + w * 0.78, y + h * 0.52, h * 0.11, "#ffc21a");
  poly([[x + w * 0.6, y + h * 0.2], [x + w * 0.72, y + h * 0.42], [x + w * 0.48, y + h * 0.42]], "#ffd23e");
  text("!", x + w * 0.6, y + h * 0.4, "#1c2430", "700 13px Sans", "center");
  rect(x, y + h * 0.92, w, h * 0.08, "#0b1424");
}

function paintJobs(x, y, w, h) {
  rect(x, y, w, h, "#fbf6e9");
  const base = y + h * 0.58;
  ctx.strokeStyle = "#9aa0a8";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.08, base);
  ctx.lineTo(x + w * 0.94, base);
  ctx.stroke();
  ctx.setLineDash([4, 3]);
  ctx.strokeStyle = "#7a828c";
  ctx.beginPath();
  ctx.moveTo(x + w * 0.08, y + h * 0.3);
  ctx.lineTo(x + w * 0.94, y + h * 0.3);
  ctx.stroke();
  ctx.setLineDash([]);
  rect(x + w * 0.2, y + h * 0.32, w * 0.22, base - (y + h * 0.32), "#8a94a0");
  rect(x + w * 0.58, base, w * 0.22, h * 0.26, "#c8102e");
  text("+86,000", x + w * 0.31, y + h * 0.24, "#5c6470", "700 9px Sans", "center");
  text("EXPECTED", x + w * 0.31, y + h * 0.98, "#5c6470", "700 7.5px Sans", "center");
  text("ACTUAL", x + w * 0.69, y + h * 0.98, "#c8102e", "700 7.5px Sans", "center");
  ctx.strokeStyle = "#c8102e";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.9, y + h * 0.3);
  ctx.lineTo(x + w * 0.9, y + h * 0.62);
  ctx.stroke();
  poly([[x + w * 0.86, y + h * 0.58], [x + w * 0.94, y + h * 0.58], [x + w * 0.9, y + h * 0.68]], "#c8102e");
}

function paintSydney(x, y, w, h) {
  vgrad(x, y, w, h, [[0, "#f6a93c"], [1, "#e2703a"]]);
  disc(x + w * 0.8, y + h * 0.32, h * 0.24, "#ffdf6b");
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 2.5;
  for (const wy of [0.24, 0.4, 0.56]) {
    ctx.beginPath();
    for (let px = 0; px <= w * 0.5; px += 8) {
      const py = y + wy * h + Math.sin(px / 14) * 3;
      px === 0 ? ctx.moveTo(x + px, py) : ctx.lineTo(x + px, py);
    }
    ctx.stroke();
  }
  rect(x + w * 0.08, y + h * 0.2, 8, h * 0.55, "#ffffff");
  rect(x + w * 0.08 + 2, y + h * 0.45, 4, h * 0.3, "#d21f2b");
  disc(x + w * 0.08 + 4, y + h * 0.78, 7, "#d21f2b");
  rect(x + w * 0.3, y + h * 0.62, w * 0.2, h * 0.38, "#8a4a22");
  rect(x + w * 0.55, y + h * 0.5, w * 0.16, h * 0.5, "#6e3a1a");
  rect(x + w * 0.75, y + h * 0.68, w * 0.2, h * 0.32, "#8a4a22");
  rect(x, y + h * 0.9, w, h * 0.1, "#5d2f16");
}

function paintYoon(x, y, w, h) {
  vgrad(x, y, w, h, [[0, "#cfe3ef"], [1, "#e8eef2"]]);
  disc(x + w * 0.85, y + h * 0.22, h * 0.14, "#ffd23e");
  const cx = x + w * 0.5;
  poly([[cx - w * 0.32, y + h * 0.34], [cx + w * 0.32, y + h * 0.34], [cx, y + h * 0.14]], "#e8dcc0");
  rect(x + w * 0.18, y + h * 0.34, w * 0.64, h * 0.1, "#d8c9a3");
  for (let i = 0; i < 5; i++) rect(x + w * (0.2 + i * 0.13), y + h * 0.44, w * 0.05, h * 0.32, "#f2ead2");
  rect(x + w * 0.44, y + h * 0.5, w * 0.12, h * 0.26, "#2a3350");
  rect(x + w * 0.14, y + h * 0.76, w * 0.72, h * 0.07, "#c9b98a");
  rect(x + w * 0.1, y + h * 0.83, w * 0.8, h * 0.07, "#b3a377");
  rect(x, y + h * 0.9, w, h * 0.1, "#9a8a68");
}

function paintBolton(x, y, w, h) {
  vgrad(x, y, w, h, [[0, "#1d2c47"], [1, "#101c33"]]);
  rect(x + w * 0.1, y + h * 0.52, w * 0.8, h * 0.4, "#6e4a22");
  rect(x + w * 0.08, y + h * 0.46, w * 0.84, h * 0.08, "#8a5e2e");
  rect(x + w * 0.42, y + h * 0.52, w * 0.16, h * 0.12, "#2a3350");
  ctx.save();
  ctx.translate(x + w * 0.72, y + h * 0.3);
  ctx.rotate(0.6);
  rect(-4, -16, 8, 32, "#8a5e2e");
  rect(-12, -22, 24, 12, "#5d3a1a");
  ctx.restore();
  ctx.save();
  ctx.translate(x + w * 0.2, y + h * 0.3);
  ctx.rotate(-0.08);
  rect(-26, -10, 52, 22, "#f2ead2");
  rect(-26, -10, 52, 7, "#c8102e");
  text("CLASSIFIED", 0, -1, "#ffffff", "700 6.5px Sans", "center");
  ctx.restore();
  rect(x + w * 0.86, y + h * 0.08, w * 0.12, h * 0.2, "#ffffff");
  for (let i = 0; i < 3; i++) rect(x + w * 0.86, y + h * (0.08 + i * 0.07), w * 0.12, h * 0.03, "#c8102e");
  rect(x + w * 0.86, y + h * 0.08, w * 0.05, h * 0.1, "#14365f");
}

function paintGaza(x, y, w, h) {
  vgrad(x, y, w, h, [[0, "#f0d9a0"], [1, "#ddb978"]]);
  disc(x + w * 0.82, y + h * 0.24, h * 0.16, "#fff3c4");
  rect(x + w * 0.05, y + h * 0.55, w * 0.14, h * 0.3, "#b39a6a");
  rect(x + w * 0.82, y + h * 0.6, w * 0.12, h * 0.25, "#b39a6a");
  for (const [tx, flag] of [[0.2, true], [0.52, false]]) {
    rect(x + w * tx, y + h * 0.62, w * 0.2, h * 0.16, "#7a6a45");
    rect(x + w * (tx + 0.2), y + h * 0.66, w * 0.07, h * 0.12, "#5d4f30");
    disc(x + w * (tx + 0.05), y + h * 0.82, 4, "#222222");
    disc(x + w * (tx + 0.17), y + h * 0.82, 4, "#222222");
    if (flag) {
      ctx.strokeStyle = "#333333";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + w * (tx + 0.1), y + h * 0.62);
      ctx.lineTo(x + w * (tx + 0.1), y + h * 0.46);
      ctx.stroke();
      poly([[x + w * (tx + 0.1), y + h * 0.46], [x + w * (tx + 0.2), y + h * 0.5], [x + w * (tx + 0.1), y + h * 0.54]], "#2a7ab5");
    }
  }
  rect(x, y + h * 0.86, w, h * 0.14, "#a8895a");
}

function paintKospi(x, y, w, h) {
  rect(x, y, w, h, "#fdf8ec");
  ctx.strokeStyle = "#e3dcc8";
  ctx.lineWidth = 1;
  for (const gy of [0.3, 0.55, 0.8]) {
    ctx.beginPath();
    ctx.moveTo(x + w * 0.06, y + gy * h);
    ctx.lineTo(x + w * 0.95, y + gy * h);
    ctx.stroke();
  }
  const bars = [0.34, 0.44, 0.56, 0.68];
  bars.forEach((bh, i) => {
    rect(x + w * (0.12 + i * 0.2), y + h * (0.9 - bh), w * 0.12, h * bh, "#f2b8c0");
  });
  ctx.strokeStyle = "#c8102e";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.1, y + h * 0.22);
  ctx.lineTo(x + w * 0.35, y + h * 0.34);
  ctx.lineTo(x + w * 0.6, y + h * 0.5);
  ctx.lineTo(x + w * 0.9, y + h * 0.72);
  ctx.stroke();
  poly([[x + w * 0.9, y + h * 0.72], [x + w * 0.82, y + h * 0.66], [x + w * 0.86, y + h * 0.78]], "#c8102e");
}

function paintShiveluch(x, y, w, h) {
  vgrad(x, y, w, h, [[0, "#4a2b5c"], [1, "#2c1e3e"]]);
  for (const [sx, sy] of [[0.12, 0.15], [0.3, 0.1], [0.85, 0.18]]) disc(x + sx * w, y + sy * h, 1.5, "#ffffff");
  disc(x + w * 0.5, y + h * 0.06, 9, "#8a7a9a");
  disc(x + w * 0.5, y + h * 0.16, 12, "#6e5a7a");
  disc(x + w * 0.52, y + h * 0.28, 15, "#5a4a68");
  poly([[x + w * 0.08, y + h], [x + w * 0.5, y + h * 0.3], [x + w * 0.92, y + h]], "#241a2e");
  poly([[x + w * 0.42, y + h * 0.42], [x + w * 0.5, y + h * 0.3], [x + w * 0.58, y + h * 0.42]], "#f2ead2");
  poly([[x + w * 0.48, y + h * 0.44], [x + w * 0.5, y + h * 0.32], [x + w * 0.53, y + h * 0.46], [x + w * 0.56, y + h * 0.72], [x + w * 0.5, y + h * 0.66], [x + w * 0.44, y + h * 0.72]], "#ff7a1a");
  rect(x, y + h * 0.92, w, h * 0.08, "#1a1226");
}

function paintIndia(x, y, w, h) {
  rect(x, y, w, h, "#f6ecd4");
  disc(x + w * 0.82, y + h * 0.22, h * 0.14, "#ffd23e");
  const cx = x + w * 0.42;
  poly([[cx - w * 0.24, y + h * 0.3], [cx + w * 0.24, y + h * 0.3], [cx, y + h * 0.12]], "#14365f");
  disc(cx, y + h * 0.12, 4, "#14365f");
  rect(x + w * 0.18, y + h * 0.3, w * 0.48, h * 0.08, "#d8c9a3");
  for (let i = 0; i < 4; i++) rect(x + w * (0.2 + i * 0.12), y + h * 0.38, w * 0.05, h * 0.34, "#f2ead2");
  rect(x + w * 0.14, y + h * 0.72, w * 0.56, h * 0.07, "#c9b98a");
  rect(x + w * 0.1, y + h * 0.79, w * 0.64, h * 0.07, "#b3a377");
  // green up arrow: a hike, confirmed by the RBI governor on camera
  ctx.strokeStyle = "#1d7a3d";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.74, y + h * 0.78);
  ctx.lineTo(x + w * 0.9, y + h * 0.5);
  ctx.stroke();
  poly([[x + w * 0.9, y + h * 0.5], [x + w * 0.82, y + h * 0.52], [x + w * 0.9, y + h * 0.62]], "#1d7a3d");
}

function paintTunisia(x, y, w, h) {
  vgrad(x, y, w, h * 0.3, [[0, "#f6a93c"], [1, "#f4845f"]]);
  disc(x + w * 0.2, y + h * 0.16, h * 0.12, "#fff3c4");
  vgrad(x, y + h * 0.3, w, h * 0.7, [[0, "#2a7ab5"], [1, "#155a8a"]]);
  poly([[x + w * 0.14, y + h * 0.52], [x + w * 0.52, y + h * 0.52], [x + w * 0.46, y + h * 0.66], [x + w * 0.2, y + h * 0.66]], "#6e4a22");
  ctx.strokeStyle = "#3a2a12";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.33, y + h * 0.52);
  ctx.lineTo(x + w * 0.33, y + h * 0.34);
  ctx.stroke();
  poly([[x + w * 0.33, y + h * 0.34], [x + w * 0.44, y + h * 0.42], [x + w * 0.33, y + h * 0.48]], "#f2ead2");
  disc(x + w * 0.26, y + h * 0.46, 3.5, "#20242e");
  ctx.strokeStyle = "#ff7a1a";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(x + w * 0.84, y + h * 0.66, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2.5;
  for (const a of [0.3, 1.9, 3.5, 5.1]) {
    ctx.beginPath();
    ctx.moveTo(x + w * 0.84 + Math.cos(a) * 8, y + h * 0.66 + Math.sin(a) * 8);
    ctx.lineTo(x + w * 0.84 + Math.cos(a) * 14, y + h * 0.66 + Math.sin(a) * 14);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255,255,255,0.8)";
  ctx.lineWidth = 2;
  for (const [wx, wy] of [[0.12, 0.78], [0.5, 0.84], [0.68, 0.76]]) {
    ctx.beginPath();
    ctx.arc(x + wx * w, y + wy * h, 9, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
}

function paintMacron(x, y, w, h) {
  vgrad(x, y, w, h, [[0, "#dfe8f2"], [1, "#c9d6e4"]]);
  ctx.strokeStyle = "#14365f";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(x + w * 0.38, y + h * 0.52, h * 0.26, Math.PI * 0.9, Math.PI * 2.1);
  ctx.stroke();
  disc(x + w * 0.2, y + h * 0.3, 9, "#14365f");
  disc(x + w * 0.56, y + h * 0.3, 9, "#14365f");
  ctx.fillStyle = "#ffffff";
  rr(x + w * 0.62, y + h * 0.14, w * 0.32, h * 0.4, 8);
  ctx.fill();
  poly([[x + w * 0.68, y + h * 0.52], [x + w * 0.66, y + h * 0.68], [x + w * 0.76, y + h * 0.52]], "#ffffff");
  text("???", x + w * 0.78, y + h * 0.4, "#c8102e", "700 13px Sans", "center");
  rect(x + w * 0.08, y + h * 0.78, w * 0.2, h * 0.14, "#14365f");
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.08, y + h * 0.85);
  ctx.lineTo(x + w * 0.28, y + h * 0.85);
  ctx.moveTo(x + w * 0.18, y + h * 0.78);
  ctx.lineTo(x + w * 0.18, y + h * 0.92);
  ctx.stroke();
  ctx.strokeStyle = "#c8102e";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.08, y + h * 0.85);
  ctx.lineTo(x + w * 0.28, y + h * 0.85);
  ctx.stroke();
  rect(x + w * 0.34, y + h * 0.78, w * 0.067, h * 0.14, "#14365f");
  rect(x + w * 0.407, y + h * 0.78, w * 0.067, h * 0.14, "#ffffff");
  rect(x + w * 0.474, y + h * 0.78, w * 0.066, h * 0.14, "#c8102e");
}

function paintChess(x, y, w, h) {
  rect(x, y, w, h, "#e8e0cc");
  const bs = h * 0.19;
  const ox = x + w * 0.52, oy = y + h * 0.1;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      rect(ox + c * bs, oy + r * bs, bs, bs, (r + c) % 2 ? "#8a5e2e" : "#f2ead2");
    }
  }
  ctx.strokeStyle = "#6e4a22";
  ctx.lineWidth = 2;
  ctx.strokeRect(ox, oy, bs * 4, bs * 4);
  disc(x + w * 0.18, y + h * 0.72, h * 0.13, "#20242e");
  poly([[x + w * 0.12, y + h * 0.66], [x + w * 0.18, y + h * 0.34], [x + w * 0.26, y + h * 0.52], [x + w * 0.24, y + h * 0.66]], "#20242e");
  disc(x + w * 0.38, y + h * 0.74, h * 0.11, "#f2ead2");
  ctx.strokeStyle = "#8a7a5a";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x + w * 0.38, y + h * 0.74, h * 0.11, 0, Math.PI * 2);
  ctx.stroke();
  rect(x + w * 0.36, y + h * 0.42, 3, 14, "#f2ead2");
  rect(x + w * 0.32, y + h * 0.47, 11, 3, "#f2ead2");
}

const PAINTERS = {
  kyiv: paintKyiv, papua: paintPapua, hormuz: paintHormuz, sarov: paintSarov,
  jobs: paintJobs, sydney: paintSydney, yoon: paintYoon, bolton: paintBolton,
  gaza: paintGaza, kospi: paintKospi, shiveluch: paintShiveluch, india: paintIndia,
  tunisia: paintTunisia, macron: paintMacron, chess: paintChess,
};

// ---------- page layout ----------
// Vertical plan (1024 total): masthead 0-94, strip 95-146, timeline
// 147-170, big cards 172-354, small cards 357-505 + 513-661 (2x6),
// map + ALSO 676-918, footer 926-1024.

function drawMasthead() {
  rect(0, 0, W, 95, NAVY);
  text("THE WORLD TODAY", MX + 2, 18, "#e8b64c", "700 13px Sans");
  const rightBlock = [["43 STORIES", "#ffffff"], ["6 REGIONS", "#e8b64c"], ["TIMES UTC", "#ffffff"]];
  rightBlock.forEach(([line, color], i) => text(line, W - MX - 2, 18 + i * 13, color, "700 11px Sans", "right"));
  text("Friday 4 December 2026", MX + 2, 66, "#ffffff", "700 44px Serif");
  text(MASTHEAD_DECK, MX + 2, 88, "#d9e9f1", "italic 400 13px Serif");
  text("15 drawn · 28 more inside", W - MX - 2, 88, "#d9e9f1", "italic 400 11px Serif", "right");
  rect(MX, 93, CW, 2, RED);
}

function drawStrip() {
  rect(MX, 95, CW, 51, "#fffdf6");
  const cellW = CW / STRIP.length;
  STRIP.forEach(([num, label, color, sup], i) => {
    const cx = MX + i * cellW + cellW / 2;
    if (i > 0) {
      ctx.strokeStyle = "#e0d6bc";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(MX + i * cellW, 101);
      ctx.lineTo(MX + i * cellW, 141);
      ctx.stroke();
    }
    ctx.font = "700 24px Sans";
    const numW = ctx.measureText(num).width;
    ctx.font = "700 11px Sans";
    const supW = ctx.measureText(sup).width;
    const numX = cx - (numW + supW + 1) / 2;
    text(num, numX, 124, color, "700 24px Sans");
    text(sup, numX + numW + 1, 113, RED, "700 11px Sans");
    text(label, cx, 141, GREY, "400 8.5px Sans", "center");
  });
}

function drawTimeline() {
  rect(MX, 147, CW, 23, TEAL);
  text("TIMELINE UTC", MX + 10, 163, "#e8b64c", "700 11.5px Sans");
  ctx.font = "700 11.5px Sans";
  const labelW = ctx.measureText("TIMELINE UTC").width;
  text(TIMELINE.join(" · "), MX + 10 + labelW + 14, 163, "#ffffff", "400 11.5px Sans");
}

function drawCardChrome(x, y, w, h, illuH, art) {
  PAINTERS[art](x, y, w, illuH);
  rect(x, y + illuH, w, h - illuH, CARD_BG);
  ctx.strokeStyle = CARD_LINE;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

function drawBig(card, x, y) {
  const w = 328, h = 182;
  drawCardChrome(x, y, w, h, 64, card.art);
  badge(card.n, x + 18, y + 18, 13, "700 13px Sans");
  text(card.region, x + 10, y + 78, RED, "700 10.5px Sans");
  const head = wrapLines(card.head, "700 17px Serif", w - 20, 2);
  head.forEach((ln, i) => text(ln, x + 10, y + 98 + i * 20, INK, "700 17px Serif"));
  const deck = wrapLines(card.deck, "400 11px Sans", w - 20, 2);
  deck.forEach((ln, i) => text(ln, x + 10, y + 133 + i * 13, "#333333", "400 11px Sans"));
  drawRich(richWrap([
    { t: "WHY IT MATTERS: ", spec: "italic 700 10px Sans", fill: RED },
    { t: card.why, spec: "italic 400 10px Sans", fill: "#333333" },
  ], w - 20, 1), x + 10, y + 159, 12);
  ctx.font = "700 9.5px Sans";
  const pw = ctx.measureText(card.pill).width + 13;
  text(card.src, x + 10, y + 173, GREY, "400 9.5px Sans");
  pill(card.pill, x + w - 10 - pw, y + 162, 14, "700 9.5px Sans");
}

function drawSmall(card, x, y) {
  const w = 160, h = 148;
  drawCardChrome(x, y, w, h, 46, card.art);
  badge(card.n, x + 13, y + 13, 10, "700 10px Sans");
  chip(card.tag, x + w - 4, y + 4, 15, "700 8.5px Sans");
  text(card.region, x + 8, y + 58, RED, "700 9px Sans");
  const head = balanced2(card.head, "700 12px Serif", w - 16) || wrapLines(card.head, "700 12px Serif", w - 16, 2);
  head.forEach((ln, i) => text(ln, x + 8, y + 72 + i * 14, INK, "700 12px Serif"));
  const deck = wrapLines(card.deck, "400 9px Sans", w - 16, 3);
  deck.forEach((ln, i) => text(ln, x + 8, y + 99 + i * 11, "#333333", "400 9px Sans"));
  ctx.font = "700 8.5px Sans";
  const pw = ctx.measureText(card.pill).width + 13;
  text(card.src, x + 8, y + 141, GREY, "400 8.5px Sans");
  pill(card.pill, x + w - 8 - pw, y + 131, 12, "700 8.5px Sans");
}

// ---------- world map (schematic, beige land on cream — ade-alam style) ----------

const MAP_X = 12, MAP_Y = 682, MAP_W = 340, MAP_H = 190;
function proj(lon, lat) {
  return [MAP_X + ((lon + 170) / 360) * MAP_W, MAP_Y + ((75 - lat) / 130) * MAP_H];
}
function land(points) {
  ctx.fillStyle = "#e2d1a4";
  ctx.strokeStyle = "#c9b478";
  ctx.lineWidth = 1;
  ctx.beginPath();
  points.forEach(([lon, lat], i) => {
    const [px, py] = proj(lon, lat);
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

const CONTINENTS = [
  [[-168, 66], [-158, 58], [-152, 60], [-140, 60], [-135, 57], [-130, 54], [-125, 49], [-124, 42], [-120, 34], [-114, 29], [-110, 24], [-105, 20], [-97, 16], [-92, 15], [-87, 13], [-83, 9], [-79, 9], [-77, 7], [-80, 9], [-83, 10], [-79, 12], [-72, 12], [-64, 11], [-61, 9], [-55, 6], [-52, 5], [-54, 2], [-60, 8], [-62, 12], [-65, 18], [-68, 22], [-70, 20], [-74, 20], [-76, 25], [-80, 26], [-81, 31], [-76, 35], [-75, 38], [-74, 40], [-70, 42], [-66, 45], [-60, 47], [-55, 52], [-60, 55], [-65, 58], [-68, 55], [-72, 58], [-78, 62], [-85, 66], [-90, 69], [-95, 69], [-100, 68], [-110, 68], [-120, 70], [-130, 70], [-140, 70], [-150, 71], [-158, 71], [-165, 68]],
  [[-58, 64], [-52, 60], [-44, 60], [-40, 64], [-32, 68], [-22, 70], [-25, 74], [-35, 76], [-50, 75], [-58, 72], [-60, 68]],
  [[-79, 9], [-77, 4], [-80, -3], [-81, -6], [-77, -12], [-72, -18], [-70, -23], [-70, -30], [-72, -37], [-73, -44], [-70, -52], [-68, -55], [-65, -50], [-62, -42], [-58, -34], [-52, -32], [-48, -27], [-41, -22], [-38, -15], [-35, -8], [-35, -5], [-40, -3], [-44, -2], [-50, 0], [-53, 4], [-58, 6], [-62, 9], [-68, 11], [-72, 12], [-77, 10]],
  [[-17, 15], [-16, 20], [-13, 27], [-10, 31], [-6, 34], [-2, 35], [3, 37], [10, 37], [15, 32], [20, 32], [25, 32], [30, 31], [32, 30], [35, 28], [38, 22], [40, 18], [43, 12], [48, 11], [51, 11], [48, 5], [44, 0], [40, -5], [38, -12], [36, -18], [33, -25], [30, -29], [26, -34], [20, -35], [16, -32], [14, -25], [12, -18], [12, -10], [9, -2], [9, 4], [4, 6], [-2, 5], [-8, 5], [-13, 8], [-16, 12]],
  [[30, 70], [40, 70], [50, 69], [60, 70], [70, 72], [80, 73], [90, 75], [100, 77], [110, 75], [120, 73], [130, 72], [140, 72], [150, 71], [158, 69], [162, 64], [160, 60], [158, 55], [156, 52], [150, 59], [144, 59], [142, 54], [140, 48], [138, 45], [135, 43], [132, 42], [130, 39], [127, 36], [124, 33], [122, 31], [120, 28], [118, 25], [114, 22], [110, 20], [108, 15], [106, 10], [104, 9], [101, 7], [99, 9], [97, 12], [95, 16], [93, 18], [91, 22], [89, 22], [87, 21], [84, 19], [81, 16], [79, 12], [77, 8], [76, 10], [74, 14], [72, 20], [70, 22], [67, 25], [64, 25], [61, 25], [58, 26], [56, 27], [54, 27], [52, 28], [50, 29], [48, 30], [45, 30], [42, 31], [40, 33], [38, 36], [36, 36], [33, 36], [30, 36], [28, 38], [27, 40], [28, 43], [30, 46], [32, 50], [35, 55], [38, 60], [40, 65], [38, 68], [35, 70]],
  [[-9, 37], [-9, 43], [-2, 44], [-2, 48], [-4, 49], [-1, 50], [2, 51], [4, 53], [7, 54], [8, 57], [10, 58], [12, 56], [18, 56], [21, 55], [21, 58], [24, 59], [28, 60], [30, 62], [30, 65], [32, 68], [38, 68], [44, 68], [45, 66], [42, 62], [40, 58], [38, 54], [35, 52], [32, 50], [30, 46], [28, 45], [26, 42], [23, 40], [23, 37], [21, 38], [19, 40], [16, 42], [12, 44], [8, 44], [6, 43], [3, 43], [0, 40], [-2, 37], [-6, 36]],
  [[-5, 50], [-3, 53], [-5, 56], [-4, 58], [-2, 57], [0, 53], [-1, 51], [-3, 50]],
  [[113, -22], [114, -28], [115, -33], [118, -35], [124, -33], [129, -32], [132, -32], [135, -35], [138, -35], [140, -38], [145, -38], [148, -38], [150, -37], [152, -33], [153, -28], [152, -25], [150, -22], [147, -19], [144, -15], [142, -11], [140, -17], [138, -16], [136, -12], [135, -14], [132, -12], [130, -13], [127, -14], [124, -16], [121, -18], [118, -20], [115, -21]],
  [[131, -1], [134, -2], [137, -3], [141, -3], [144, -5], [147, -7], [150, -9], [147, -9], [144, -8], [141, -8], [138, -7], [135, -4], [132, -2]],
  [[130, 31], [131, 33], [133, 34], [135, 34], [137, 35], [139, 36], [140, 38], [141, 40], [142, 42], [144, 44], [142, 45], [140, 42], [138, 38], [136, 36], [133, 35], [131, 33]],
  [[109, 1], [111, 3], [114, 5], [117, 6], [119, 2], [118, -1], [116, -3], [112, -3], [110, 0]],
  [[95, 5], [98, 2], [100, 0], [103, -2], [106, -5], [104, -5], [101, -3], [98, 1], [96, 4]],
  [[44, -16], [47, -15], [50, -17], [49, -21], [47, -24], [45, -25], [43, -22], [43, -18]],
  [[167, -45], [170, -42], [173, -40], [176, -38], [178, -38], [176, -40], [173, -42], [170, -45]],
];

// [lon, lat, nudgeX, nudgeY] — nudges keep crowded pairs readable.
// Pins 14/15 are measured, not guessed. True projs are 5.3px apart:
// Paris (174.8, 720.2), Geneva (178.4, 724.1) — no 16px-disc pair can
// sit on both cities at once (all of France lies within ~11px of
// Geneva at this scale), so P6 pushed pin 15 to lon 15.7 / lat 52.4
// (Germany) to keep 16px discs clear. P6.1 instead shrinks the pair's
// discs to white 6.5 / red 6 (see drawMap): pin 14 nudge (-6, +7) ->
// (168.8, 727.2), lon -4.0 / lat 44.1, SW France; pin 15 nudge
// (+3.25, -1.06) -> (181.6, 723.0), lon 9.6 / lat 46.9, Switzerland
// (near Chur), 3.4px from true Geneva. Centres 13.5px apart; the
// 6.5px white rings clear each other by 0.5px.
const PINS = [
  [30.5, 50.45, 4, -2], [138.9, -4.1, 0, 0], [56.5, 26.6, 0, 0],
  [43.3, 54.9, 16, 6], [-77.0, 38.9, -7, -10], [151.2, -33.9, -4, -6],
  [127.0, 37.6, -6, -8], [-76.9, 39.0, -7, 9], [34.5, 31.5, 0, 8],
  [127.0, 37.6, 13, -9], [161.3, 56.6, -6, 2], [77.2, 28.6, 0, 0],
  [10.2, 36.8, 0, 12], [2.35, 48.85, -6, 7], [6.14, 46.2, 3.25, -1.06],
];

function drawMap() {
  text("WHERE IT HAPPENED", MAP_X + 2, 676, NAVY, "700 12px Sans");
  text("pins 1–15", MAP_X + 338, 676, GREY, "italic 400 11px Sans", "right");
  rect(MAP_X, MAP_Y, MAP_W, MAP_H, "#f9f4e3");
  ctx.strokeStyle = "#d8c9a3";
  ctx.lineWidth = 1;
  ctx.setLineDash([1, 4]);
  for (const lat of [30, 0, -30]) {
    const [, py] = proj(0, lat);
    ctx.beginPath();
    ctx.moveTo(MAP_X, py);
    ctx.lineTo(MAP_X + MAP_W, py);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  for (const c of CONTINENTS) land(c);
  ctx.strokeStyle = CARD_LINE;
  ctx.lineWidth = 1;
  ctx.strokeRect(MAP_X + 0.5, MAP_Y + 0.5, MAP_W - 1, MAP_H - 1);
  PINS.forEach(([lon, lat, dx, dy], i) => {
    const [px, py] = proj(lon, lat);
    const cx = px + dx, cy = py + dy;
    // Pins 14/15 (Paris/Geneva) are 5.3px apart in truth, so they share
    // smaller discs (white 6.5 / red 6, numerals 7px) instead of the
    // standard 8/7: at 13.5px apart the small discs clear each other
    // by 0.5px, while standard discs would need 16px and force pin 15
    // off Geneva.
    const small = i >= 13;
    disc(cx, cy, small ? 6.5 : 8, "#ffffff");
    disc(cx, cy, small ? 6 : 7, RED);
    text(String(i + 1), cx, cy + (small ? 2.5 : 2.8), "#ffffff", small ? "700 7px Sans" : "700 8px Sans", "center");
  });
  const [kx, ky] = proj(30.5, 50.45);
  text("KYIV", kx + 4, ky - 13, NAVY, "700 8px Sans", "center");
  const [px2, py2] = proj(138.9, -4.1);
  text("PAPUA", px2, py2 + 18, NAVY, "700 8px Sans", "center");
  // tally strip across the bottom of the map column
  rect(MAP_X, 876, MAP_W, 26, "rgba(255,253,247,0.95)");
  text("EUROPE 13 · AMERICAS 11 · ASIA-PACIFIC 11", MAP_X + 10, 887, NAVY, "700 10px Sans");
  ctx.font = "700 10px Sans";
  const pre = "MIDDLE EAST 4 · AFRICA 3 · GLOBAL 1 =  ";
  text(pre, MAP_X + 10, 898, NAVY, "700 10px Sans");
  const preW = ctx.measureText(pre).width;
  text("43 STORIES", MAP_X + 10 + preW, 898, RED, "700 10px Sans");
  // every story sourced — restored for P6
  drawRich([
    [
      { t: "EVERY STORY SOURCED — ", spec: "700 9px Sans", fill: RED, w: 0 },
      { t: "each card names its outlet; every ALSO line carries its source.", spec: "400 9px Sans", fill: "#333333", w: 0 },
    ].map((seg) => {
      ctx.font = seg.spec;
      return { ...seg, w: ctx.measureText(seg.t).width };
    }),
  ], MAP_X + 2, 918, 12);
}

function drawAlso() {
  text("ALSO ON FRIDAY 4 DECEMBER", 362, 676, NAVY, "700 12px Sans");
  text("16–43", 1012, 676, RED, "700 12px Sans", "right");
  const colX = [362, 690];
  const colW = 312;
  ALSO.forEach(([label, story, src], idx) => {
    const col = idx < 14 ? 0 : 1;
    const row = idx % 14;
    const y = 691 + row * 16.5;
    const runs = [
      { t: `${16 + idx} `, spec: "700 9px Sans", fill: NAVY },
      { t: `${label} — `, spec: "700 9px Sans", fill: RED },
      { t: story, spec: "400 9px Sans", fill: "#222222" },
      { t: `  ${src}`, spec: "700 9px Sans", fill: GREY },
    ];
    const lines = richWrap(runs, colW, 1);
    drawRich(lines, colX[col], y, 10);
  });
}

// ---------- footer ----------

function drawFooter() {
  rect(MX, 926, CW, 2, RED);
  const dc = [
    { t: "DATE CHECK —", spec: "700 11.5px Sans", fill: RED },
    { t: "Every story on this page happened, or was first reported, on Friday 4 December 2026.", spec: "700 11.5px Sans", fill: INK },
  ];
  const dcLine = dc.map((seg) => {
    ctx.font = seg.spec;
    return { ...seg, w: ctx.measureText(seg.t).width };
  });
  drawRich([dcLine], MX + 2, 946, 12);
  const lo = [
    { t: "LEFT OUT AS OTHER DAYS' NEWS: ", spec: "700 9.5px Sans", fill: RED },
    { t: LEFT_OUT, spec: "400 9.5px Sans", fill: "#333333" },
  ];
  drawRich(richWrap(lo, CW - 4, 2), MX + 2, 961, 11.5);
  const ny = [
    { t: "NOT YET: ", spec: "700 10px Sans", fill: RED },
    { t: NOT_YET, spec: "400 10px Sans", fill: "#333333" },
  ];
  drawRich(richWrap(ny, CW - 4, 1), MX + 2, 986, 12);
  const legend = [
    ["CONFIRMED 2+ outlets", PILL.CONFIRMED],
    ["OFFICIAL agency/data", PILL.OFFICIAL],
    ["REPORTED aid/local tally", PILL.REPORTED],
    ["CLAIM unverified", PILL.CLAIM],
  ];
  let lx = MX + 2;
  ctx.font = "700 9.5px Sans";
  legend.forEach(([label, color], i) => {
    rect(lx, 993, 9, 9, color);
    const w = ctx.measureText(label).width;
    text(label, lx + 13, 1001, INK, "700 9.5px Sans");
    lx += 13 + w + (i < legend.length - 1 ? 16 : 0);
    if (i < legend.length - 1) {
      text("·", lx - 8, 1001, GREY, "700 9.5px Sans", "center");
    }
  });
  text("THE WORLD TODAY — Friday 4 December 2026 · 43 stories · sources as labelled · Drawings are illustrations, not photos.",
    MX + 2, 1016, GREY, "italic 400 9.5px Serif");
}

// ---------- render ----------

rect(0, 0, W, H, CREAM);
drawMasthead();
drawStrip();
drawTimeline();
BIG.forEach((card, i) => drawBig(card, MX + i * (328 + 8), 172));
SMALL.forEach((card, i) => {
  const col = i % 6;
  const row = Math.floor(i / 6);
  drawSmall(card, MX + col * (160 + 8), 357 + row * 156);
});
drawMap();
drawAlso();
drawFooter();

const png = Buffer.from(canvas.encodeSync("png"));
writeFileSync(OUT, png);
console.log(`wrote ${OUT}: ${png.length} bytes, sha256 ${require("node:crypto").createHash("sha256").update(png).digest("hex")}`);
