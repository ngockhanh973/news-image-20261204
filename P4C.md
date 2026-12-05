# P4c — pixel-surgery record

P4c repairs two things on the P4b front page without redrawing it. The
base is P4b at commit a2ee47c, whose picture is the file output/entry.png
in this repository. P4 itself is already submitted and stays the safety
net; P4b was judged to beat P4 2-0 (0,65–0,35) and P4c is only submitted
if the coordinator calls for it by name.

## Why surgery

P4's draw script no longer exists as a file, so the page cannot be
re-rendered from source. Rebuilding the whole page from scratch would
risk changing pixels that were never broken. Surgery loads the P4b PNG,
repaints only the two defective regions, and writes the result out.
Every pixel outside those regions is P4b's, unchanged by construction.

The surgery script is a build tool, not part of the entry, so it lives
outside this repository in the sibling work folder for this version. It
uses the canvas library with system DejaVu fonts, the same rendering
stack the P5 draw script used, and it is deterministic: it reads no
clock, no network, and no randomness, so two runs give the same bytes.

## Fix 1 — KOSPI chart pill, card 10

P4b erased the white pill that sat over the KOSPI chart, leaving the
figure visible only in the solid red pill at the top right. Both proxy
judges called that removal a regression and said restoring the pill
would make P4b win more clearly. P4c draws the pill back in P4's exact
place (outer box x289..342, y614..629) with P4's exact outline (white
fill, rim bars in (213,75,97) measured row by row from the P4 pixels:
top rows y614 x292..339 and y615 x290..341, bottom rows y628 x290..341
and y629 x290..339, side bars x289..290 and x341..342 for y616..627).

Its text is the corrected figure "−5,01%", not P4's "−5.0%", so the
pill now agrees with the strip (−5,01%) and the card body ("Seoul falls
5.01% to 5,241.55"). The face is DejaVu Sans Bold 9.5px, red #c8102e —
the size whose "−5.0%" glyphs best match P4's (pixel IoU 0,46, against
0,20 at 10px) — centred in the box on baseline 624, so the cap glyphs
sit on y617..623 as in P4 and the comma dips to y624. Measured glyph
box in the finished picture: x297..335, y617..624. The opaque pill
covers the trend-line span P4b repainted under it, exactly as P4's
pill did; the line stays visible to the left of the pill and below it.

The solid red pill at the top right is untouched and still reads
"−5.0%". That leaves two figures on the same card (−5,01% in the white
pill, strip and body; −5.0% in the red pill). The mismatch predates
P4c — P4 and P4b both carried it — and fixing the red pill was out of
scope for this version. The coordinator should decide whether to align
it in a later version.

## Fix 2 — RBI from-level, card 12

The brief for this version said the page claimed the RBI "cut" 50 bps
and asked for that to be corrected to a hike. A full search of the P4b
page found no such claim anywhere: the strip, the ALSO briefs 14–33,
the map and the footer carry no RBI mention at all, and the single RBI
mention — card 12 — already said hike in every element (headline
"INDIA HIKES RATE", body "Central bank raises repo 50 bps to curb
inflation.", red "6.00%" pill, green up arrow). Card 12 is byte-identical
between P4 and P4b, so this was true of P4 as well. There was no "cut"
wording to swap.

What P4c does instead, as the brief allowed where there is room, is put
the hike's starting level on the page: the headline's second line
"6.00%" becomes "5.50%→6.00%". The body and the pill had no room for
the from-level (the body already fills both of its lines to the card's
bottom edge, and the pill fits "6.00%" only), but the second headline
line has room: the new line's ink spans x656..760, inside the card's
text width. The face and size are P4's own — DejaVu Serif Bold 14px,
ink (20,20,20), baseline 709 — chosen because that size reproduces
P4's "6.00%" ink almost exactly (46px wide against 47px, 11px tall,
same cap top), the closest of every serif on the machine, checked by
pixel IoU against P4. The first headline line, the body, the pill and
the arrow are untouched, and the arrow glyph "→" matches the "30→23"
range style already used on the Yoon card.

## What was not changed

Nothing else was touched. The masthead, the strip, the three large
cards, the ten small cards, the beige map and its pins, the tally, and
the footer are all P4b's. No story was added, removed, reordered, or
reworded, and no registry number was altered except the two regions
above. The entry program is still the same stdlib-only courier; its
header comment and recorded sha256 are updated for this picture.

## Verification

Two runs of the surgery script produce byte-identical PNGs
(458,919 bytes, sha256
4fc509c5663c7585cec5a6cbdae1449e6779104c02cfb74b9377a04bef27c72a).
A pixel diff against P4b finds 1,188 changed pixels, all inside the
two repair boxes (439 in the pill box, 749 in the headline box) and
zero outside them. Guard zones checked at zero diff: headline line 1,
card 12 body, strip, ALSO block, card 10 red pill, card 7 Yoon,
footer, map. The pill box is closer to P4 than P4b was (381 differing
pixels against P4, down from 459; the remainder is the corrected text
itself). KOSPI reads −5,01% in the strip, the card body and the
restored chart pill. The India headline reads "INDIA HIKES RATE /
5.50%→6.00%" with the body unchanged. A three-hundred-pixel reduction
reads as clearly as P4b's, with the masthead, the strip numbers, and
the three large cards all legible at a glance.
