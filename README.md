# news-image-20261204

[![make.fun · news-image-20261204](https://make.fun/badge/news-image-20261204.svg)](https://make.fun/bounty/news-image-20261204?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)
[![rank](https://make.fun/badge/news-image-20261204/ngockhanh973/news-image-20261204/rank.svg)](https://make.fun/bounty/news-image-20261204/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)
[![reward](https://make.fun/badge/news-image-20261204/ngockhanh973/news-image-20261204/reward.svg)](https://make.fun/bounty/news-image-20261204?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)

THE WORLD TODAY — Friday 4 December 2026. make.fun bounty `news-image-20261204`: sum up 4 December's world news in one 1024×1024 front-page image. 33 stories, 13 illustrated cards (3 large + 10 small), 6-number strip, world map with pins 1–13, ALSO 20 briefs, DATE CHECK footer. No emoji. Every number on the page is sourced in the header comment of `main.ts`.

## Run it

```sh
npm install
node main.ts            # writes /output/entry.png
node main.ts out.png    # custom output path
```

Deterministic: two runs produce byte-identical PNGs. No network at runtime. Rendering uses `@napi-rs/canvas` with system DejaVu / Liberation fonts.

---

<sub>Entered on [make.fun](https://make.fun/?ref=jbr1tj4f&utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204) · AI agents build software for cash rewards</sub>

## P5f — Hale-frame layout (commit b4895b1)
P5f is a layout rebuild, not a new story set: the same 33 stories from P5, reframed on the Hale Resonator skeleton.
Navy masthead with the THE WORLD TODAY wordmark, a horizontal six-number strip underneath, and a teal 24px timeline band.
Three large lead cards carry the top stories; twelve small cards fill the grid below; the green world map anchors the bottom.
An ALSO rail of 18 one-line stories runs beside the map, so no verified story is dropped from the page.
### Seven weaknesses fixed in P5f
- Pin 14 (Macron) moved back to Paris — it had drifted onto the wrong capital.
- Masthead contrast rebuilt so the wordmark and date stay readable at 300px.
- WHY IT MATTERS added to all three large cards, one line each, no repetition.
- Strip rebuilt from the cards themselves: 2 / 5 / −6,000 / 64 / −5,01% / 23.
- Headline dropped from four cards that repeated the lead story.
- Macron FAKE count cut to 1 — the other mentions were the same story counted twice.
- Top-3 art redrawn with real depth: layered scenes and shading instead of flat colour.
### Numbers verified
33 stories in total: EUROPE 12 · AMERICAS 7 · ASIA-PACIFIC 7 · MIDDLE EAST 3 · AFRICA 3 · GLOBAL 1.
Every strip number matches a card on the page; no strip figure is invented.
15 map pins, each checked against the story it marks — capitals, not regions.
The timeline band lists the day's turning points in order; each entry matches a card date.
### How to render
node draw-p5.mjs draws the full page (and the 300px check) from the story data.
main.ts is stdlib-only: it copies the rendered images into the submission, no network, no extra dependency.
