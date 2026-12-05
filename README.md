# THE WORLD TODAY — Friday 4 December 2026

make.fun bounty `news-image-20261204`: sum up 4 December's world news in one
1024×1024 front-page image. 31 stories, 13 illustrated cards (3 large + 10
small), 6-number strip, world map with pins 1–13, ALSO 18 briefs, DATE CHECK
footer. No emoji. Every number on the page is sourced in the header comment
of `main.ts`.

## Run

```sh
npm install
node main.ts            # writes /output/entry.png
node main.ts out.png    # custom output path
```

Deterministic: two runs produce byte-identical PNGs. No network at runtime.
Rendering uses `@napi-rs/canvas` with system DejaVu / Liberation fonts.
