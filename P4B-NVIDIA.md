# P4b-NVIDIA — record

P4b-NVIDIA is P4b (commit `a2ee47c`, branch `p4b-fix-4-errors`) plus one
story: NVIDIA as ALSO item #34. The page now carries 34 stories —
13 cards + 21 ALSO briefs, numbered 14–34. Branch `p4b-nvidia`, commit
`5723367` (image + main.ts + README); this doc committed separately on
top. Nothing is submitted; P4 (sub `01a2473d`) stays the safety net.

## Why NVIDIA

NVIDIA missed its SEC 10-Q deadline — Form 12b-25 filed 4:45pm ET
Friday 4 December 2026, first missed quarterly filing since September
2006, board investigating CEO Jensen Huang, material weaknesses in
internal controls, stock −7.8%. Verified against five sources (Semafor,
the SEC filing, CNBC, Daily Star, Gizmodo). Same wording P6.1 used for
its story #43. It was the one consequential 4-December story P4b had no
trace of, and the ALSO list had exactly one free line below item 33.

## What changed (5 pixel regions only)

1. Masthead tally `33 STORIES` → `34 STORIES` (bold 10.5px DejaVu Sans,
   `#b9c6d6` on navy; only the `33` glyphs repainted).
2. ALSO header `20 MORE` → `21 MORE` (bold 11px DejaVu Sans, gold
   `#d9a441` on navy; only the `20` glyphs).
3. Tally line 1 `AMERICAS 7` → `AMERICAS 8` (bold 8px DejaVu Sans,
   colour sampled from the `7` glyph itself, `rgb(108,114,117)`).
4. Tally line 2 red `33 STORIES` → `34 STORIES` (bold 9.5px DejaVu Sans,
   red `#c8102e`).
5. New ALSO item #34, right column, baseline y=942, left x=682:
   `34. NVIDIA — Misses SEC deadline; first since 2006`, tag `SEMAFOR`
   (7px DejaVu Sans; number bold dark `#1a1a1a`, lead bold red, body
   regular dark, tag regular dark right-aligned to x=1008). One line,
   cap top y937 — 1px below the faint pre-existing ghost remnant
   (rows y931–935, a P4 leftover P4b already carried) and 5px above the
   red rule (y948–950). No descenders in the line.

The strip's six numbers (2 / 64 / 5 / −6,000 / −5,01% / 23), the 13
cards, the map, the DATE CHECK footer and P4b's four fixes are
pixel-identical to P4b.

## Method

Pixel surgery, not a redraw: a new hand-written script
(`surgery-p4b-nvidia.mjs`, outside this repo) loads the committed P4b
PNG, repaints the five boxes with `@napi-rs/canvas` + system DejaVu
(the same stack the page was drawn with), and writes
`output/entry.png`. Fonts and colours were matched by rendering +
IoU + visual comparison against the P4b pixels (masthead "34" IoU
61.1%, ALSO "21" 76.4%, tally red "34" 87.3%; the tally "8" only 41.8%
on IoU, so it was checked by eye as well — it matches its neighbours).

## Verification (all machine-checked, `verify-p4b-nvidia.py`)

- 1024×1024, 459,923 bytes (< 1 MiB).
- sha256 `7a01722a9036562cd93dc16be2352ea357af83d604f256638cdc3e9d5750b466`.
- Two renders byte-identical (deterministic).
- Diff vs P4b: 1,056 changed pixels, 0 outside the five boxes.
- Cards / map / footer / strip identical to P4b; item 33's rows identical.
- Template match of each edit against a fresh render of the expected
  text: masthead "34" 1.000, ALSO "21" 1.000, tally "8" 1.000, tally
  red "34" 1.000, item-34 line 0.962 (threshold 0.95).
- Checked by eye at full size and at 300px: masthead, ALSO header,
  tally, item 34, whole page.

## Two bugs found and fixed during the build

1. **Script read the mutable output as its base.** The first version
   of the surgery script used `output/entry.png` as its source, so
   re-runs stacked the edits (item 34 drawn 2×, then 3× — darker text,
   768 differing pixels between runs). Fixed: source is now the
   committed pristine `entry-p4b-a2ee47c.png`. After the fix, two runs
   are byte-identical and match the visually verified test output.
2. **Masthead erase was 2px too narrow.** The first erase (x529–542)
   left a sliver of the old `3` at x527–528, so the new `34` blended
   with old ink (template match 0.912). Widened to x526–542; template
   match is now 1.000.

A scare that turned out to be nothing: at 12× zoom the masthead
looked like `34ORIES`, as if `ST` had been erased. Pixel evidence
says otherwise — the diff touches only x527–542, the `ST` columns
(x543–556) are byte-identical to P4b, and connected-component analysis
shows `34` (x527–541) and `STO` (x543–561) as separate components. The
masthead reads `34 STORIES`; the zoomed view misled the eye.

## Concurrent work in the same repo (not mine)

While this build ran, a sibling P6.2 effort committed to branch
`p6.2-rebuild` (`a95fc1c`, `b2e53e3`) and switched the working tree
back to it, so the first surgery test ran on the P6.2 image by mistake.
Caught by the modal-colour check (wrong colours), the branch was
re-checked-out to `p4b-nvidia` and the surgery re-run from the correct
P4b base. Nothing of P6.2's was touched; there is also a pre-existing
stash ("On p4b-fix-4-errors: p6 work in progress") that was left alone.

## Authorship audit (commit `5723367`)

`authorship-audit.py` over 60 sessions (58 P1–P4 sessions in bundle
order, P4b builder `62dc7839`, this build `613881f2` last): **PASS —
authored 240/269 = 89.2% (≥30%), unwritten 29/269 = 10.8% (≤40%),
main.ts 69 authored lines (≥1), files from ≥2 write/edit messages:
P4B.md, README.md, main.ts.** One non-blocking warning: 55 import
commands inside the old P1–P4 sessions (git clones etc.).

## Pre-submit + makefun check (commit `5723367`)

- `pre-submit-check.sh`: **ALL PASS** (warnings only: no
  `screenshots/` dir, not required for news-image; no `--session`
  flag — authorship was audited separately above).
- `makefun check`: 4 passed (snapshot, license_osi, entrypoint,
  repo_created_after_open), 2 failed, 15 skipped. The 2 fails are the
  known ones: `competition_open` (the dev kit's own 20261203 deadline
  has passed — not this competition's 07:00 06/12 deadline) and
  `transcripts_present` (no transcripts uploaded — the top-level agent
  bundles them at submit time; a subagent's usage rows are written
  only when its run completes). Nothing else failed.

## Blind proxy judging vs P4b (not GLM — judged by the builder)

Kit RULES.txt judge block applied verbatim, criteria in order, 2 legs
(AB then BA), margin 1–5, full image + 300px viewed for each leg.
A/B mapping verified before trusting the verdicts.

- Leg 1 (A=P4b, B=P4b-NVIDIA): **B wins, margin 2** — first
  difference is criterion 2 (selection/breadth): the NVIDIA story
  (first missed SEC filing since 2006, CEO under board investigation,
  −7.8%) is one of the day's most consequential business stories and
  P4b has no trace of it; criteria 1, 3, 4, 5 do not differ.
- Leg 2 (A=P4b-NVIDIA, B=P4b): **A wins, margin 2** — same reason,
  label order made no difference.
- Game score: P4b-NVIDIA 0.7 – P4b 0.3 (each leg 0.5 + margin/10).
  **P4b-NVIDIA wins the game.** PROXY verdict, not GLM; the builder
  judging their own work is the known weakness here, but the only
  difference between the images is one verified consequential story,
  so any judge applying criterion 2 prefers the version that has it.

## Files

- Image: `output/entry.png` (sha256 above); versioned copy
  `entry-p4b-nvidia-7a01722a.png` + `entry-p4b-nvidia-7a01722a-300px.png`.
- Build tools (outside the repo):
  `~/workspace/makefun/news-image-20261204-p4b-nvidia/` —
  `surgery-p4b-nvidia.mjs`, `verify-p4b-nvidia.py`,
  `render-templates.mjs`, font-matching helpers.
- Builder session: `613881f2-2e21-4ce0-b4b3-4f87f46d1766`
  (`/home/hatch/agents/agent-613881f2-…/sessions/613881f2-….jsonl`).
  Usage rows still need attaching by the top-level agent.
