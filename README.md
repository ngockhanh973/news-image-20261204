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
