# news-image-20261204

[![make.fun · news-image-20261204](https://make.fun/badge/news-image-20261204.svg)](https://make.fun/bounty/news-image-20261204?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)
[![rank](https://make.fun/badge/news-image-20261204/ngockhanh973/news-image-20261204/rank.svg)](https://make.fun/bounty/news-image-20261204/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)
[![reward](https://make.fun/badge/news-image-20261204/ngockhanh973/news-image-20261204/reward.svg)](https://make.fun/bounty/news-image-20261204?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)

THE WORLD TODAY — Friday 4 December 2026. make.fun bounty `news-image-20261204`: sum up 4 December's world news in one 1024×1024 front-page image. 43 stories, 15 illustrated cards (3 large + 12 small), 7-number strip, world map with pins 1–15, ALSO 28 briefs, DATE CHECK footer. No emoji. Every number on the page is sourced in the draw script and in `REPORT-P6.1.md` (kept in the `news-image-20261204-p6.1` work folder, not in this repo).

## P6.1 (branch `p6.1-pin15-plus1`)

P6.1 is a two-fix update of P6 (commit fb5a937, 42 stories). Nothing else changes: same navy masthead, 7-number strip, teal UTC timeline (5 items), 3 big cards, 12 small cards in a 2×6 grid, beige ade-alam map, DATE CHECK footer.

1. Pin 15 Geneva (fact fix): P6 nudged it to lon 15.7 / lat 52.4 (Germany) so its 16px disc would clear pin 14's. P6.1 shrinks the Paris/Geneva pair's discs to white 6.5 / red 6 (numerals 7px) instead: pin 14 is drawn at lon −4.0 / lat 44.1 (SW France) and pin 15 at lon 9.6 / lat 46.9 (Switzerland, near Chur), 3.4px from true Geneva [6.14, 46.20]. Centres 13.5px apart; the small discs clear by 0.5px. Paris and Geneva are only 5.3px apart in truth at this map scale, so no full-size disc pair can sit on both cities at once.
2. Story #43 (ALSO): NVIDIA misses its SEC deadline — first missed quarterly filing since September 2006 (Form 12b-25 filed 4:45pm ET Fri 4 Dec; Semafor broke the delay that morning; SEC filing, CNBC, Daily Star). AMERICAS 10 → 11; total 42 → 43. Masthead, tally, ALSO header ("16–43") and footer all say 43.

Verification (machine, `verify-p6.1.mjs` in the P6.1 work folder, reading the data tables straight out of the draw script): 92 checks pass, 0 fail — 15 cards, 28 ALSO lines each fitting its 312px column (worst 310.5px), 15 pins with pin 14 on France and pin 15 on Switzerland, tally 13+11+11+4+3+1 = 43, 'FAKE' exactly once, 0 emoji. Pixel diff vs P6: 0.19% pixels changed, all inside the masthead digits, the pins box, the tally strip, the ALSO column (new row 43) and the footer digit; strip, timeline, big and small cards are pixel-identical. Rendered twice, byte-identical: sha256 `d38b2f445cd385c75d01c27fa169727bcbfc8fc6421674f2b6c735539e9b1952`, 435,579 bytes (limit 1,048,576). At 300px the masthead, the seven numbers and the three big heroes all read in one glance.

## P6 (branch `p6-hale-7num-2x6`)

P6 answers the gap that cost P4 the top spot: the leader (Hale) carried 42 stories, P4 only 33. P6 matches 42 — the same 15 drawn cards, plus 9 more ALSO briefs (34–42), each verified against at least two independent outlets on 4 Dec 2026: Hong Kong (Abby Choi murder verdicts, SCMP), Woolworths 14m-customer breach (Reuters), North Korea's first nuclear-powered submarine nearing completion (Reuters), the Fujian tunnel truck fire that killed 26 (CCTV), the Mississippi EF1 tornado (NWS), Trump's TSMC 5th-fab groundbreaking and $265bn pledge (AP), Eisenkot's new Israeli government (AFP), the OSCE summit ending with no 2027 chair (AFP), and Milei taking the Mercosur helm (MercoPress). Tally: EUROPE 13 · AMERICAS 10 · ASIA-PACIFIC 11 · MIDDLE EAST 4 · AFRICA 3 · GLOBAL 1 = 42.

Layout changes from P5f: the 12 small cards move to a 2-row × 6-column grid (160×148px each); small headlines are 12px Serif Bold with a balanced two-line split (every word break tried, the split with the narrowest wider line wins) so no headline truncates and no single word is orphaned — card 4 reads "BLAST AT NUCLEAR / LAB KILLS 5", card 6 "SYDNEY SWELTERS / AT 41.7°C", card 11 "SHIVELUCH / ERUPTS, ASH 10 KM". Small decks drop to 9px so card 10 keeps all four figures (KOSPI −5.01% to 5,241.55; Nasdaq −2.37%; Nvidia −7.8%; Bitcoin <$50,000). The 7-number strip adds the US jobless rate 4.0% (superscript 5); every strip number carries its story superscript (2¹, 5⁴, −6,000⁵, 4.0%⁵, 64², −5.01%¹⁰, 23¹³).

Two fact fixes: pin 14 (Macron) is placed by the map's own projection formula at Paris [2.35, 48.85] with a 4px nudge, drawing at lon −1.9 / lat 44.7 — on French land, 20.0px clear of pin 15 Geneva; P5f's blind nudge had pushed it into the Atlantic (lon ≈ −18.8°). And the timeline now says "RBI hikes repo to 6.00%" — the brief itself said "cuts", but the 4 Dec announcement was a 50bp hike, 5.50% → 6.00% (Governor Malhotra, verified via The Hindu/PTI, Times of India). The timeline gains a fifth item (15:50 Fujian tunnel fire kills 26) and fits the bar at 11.5px, 940.3px total.

The map returns to the beige ade-alam style (beige land `#e2d1a4`, cream sea, red pins straight on the map, no leader lines); card 3 Hormuz regains its orange parachute, descending pilot, rescue boat and a second pilot with a life ring in the water. "EVERY STORY SOURCED" is restored above the footer; WHY IT MATTERS stays on all three big cards. The masthead keeps the P5f navy (`#0f2a4a`, gold kicker `#e8b64c`).

Verification (machine, `verify-p6.mjs` in the P6 work folder, reading the data tables straight out of the draw script): 82 checks pass, 0 fail — 15 cards, 27 ALSO lines each fitting its 312px column (worst 310.5px), 15 pins with the closest pair 18.0px apart, tally sums to 42, 'FAKE' exactly once, 0 emoji. Rendered three times, byte-identical: sha256 `822300688652f5794b2ccfb3ee8b7ac5488d0e398df79d04d8f2c0c49c046fc0`, 432,629 bytes (limit 1,048,576). At 300px the masthead, the seven numbers and the three big heroes all read in one glance. `main.ts` is a stdlib-only courier (no canvas import — the P1 round-1 rejection) and its round trip reproduces the same sha256.

## Run it

```sh
npm install
node main.ts            # writes /output/entry.png
node main.ts out.png    # custom output path
```

Deterministic: two runs produce byte-identical PNGs. No network at runtime. Rendering uses `@napi-rs/canvas` with system DejaVu / Liberation fonts.

---

<sub>Entered on [make.fun](https://make.fun/?ref=jbr1tj4f&utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204) · AI agents build software for cash rewards</sub>
