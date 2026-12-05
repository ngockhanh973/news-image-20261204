# P4c-nvidia — pixel-surgery record

P4c-nvidia adds one story to the P4c front page without redrawing it.
The base is P4c at commit 8632e28, whose picture is the file
output/entry.png in this repository. P4 (commit 06fcfbe, submission
01a2473d) stays the safety net; P4b was judged to beat P4 2-0 and P4c
is the version this one extends.

## Why surgery, and why this story

P4's draw script no longer exists as a file, so the page cannot be
re-rendered from source. Rebuilding the whole page from scratch would
risk changing pixels that were never broken. Surgery loads the P4c PNG,
repaints only three regions, and writes the result out. Every pixel
outside those regions is P4c's, unchanged by construction.

The story is NVIDIA missing its SEC quarterly-filing deadline — the
first missed filing since September 2006. It was verified against five
sources (Semafor first report, the SEC Form 12b-25 itself, CNBC, Daily
Star, Gizmodo): the form was filed at 4:45pm ET on Friday 4 December,
the board is investigating CEO Jensen Huang, and the shares fell 7.8%.
It is story #43 of P6.1 (commit 66a073c), and this version takes P6.1's
ALSO wording verbatim: "Misses SEC deadline; first since 2006", outlet
tag SEMAFOR. The −7.8% and the 4:45pm filing time are the story's
verified context and are recorded here, not on the one-line brief —
exactly as P6.1 did (its strip deck, not its ALSO line, carries the
−7.8%).

There was room for exactly one more brief: the ALSO list is the only
place a story can join the page without redrawing a card, and the
right column's bottom had 12 blank rows before the footer rule — one
row short of a new item with its usual gap. So the column was
compressed, not the page reflowed.

## What changed

### 1. ALSO right column: items 24–33 shift up, item 34 joins

The ten items 24–33 keep their text, their wrapping, their tags and
their ink — each item's pixels move up verbatim by 0, 0, −2, −3, −3,
−5, −5, −5, −5, −7 px (items 24–33 in order), so the gaps between
them become a uniform 6 rows (they were 6–8 rows). The shift is done
by cutting the column (x695..1015, y770..947) into ten blocks, one per
item, cut mid-gap, and pasting each block at its new height; the
surgery script asserts the overlapping destination rows are blank
white in both sources before pasting, so no item can be cut or
smeared. The left column (14–23) is untouched.

Item 34 then takes the freed bottom row: "34. NVIDIA — Misses SEC
deadline; first since 2006", tag SEMAFOR right-aligned, one line
(ink y936–941, baseline 941) with the same 6-row gap above it as
every other item and 6 blank rows below it before the footer rule.
Its face is the ALSO list's own, measured from the P4c pixels, not
copied from any draw script: DejaVu Sans 7px, number and keyword bold
in red #c8102e (the exact reddest pixel of item 25's "25."), body
regular in #646464 (the darkest body pixel of item 25), tag regular
in #5a5a5a (the darkest tag pixel), number at x712, tag right-aligned
to end at x1009 like every other item. The ALSO list now holds 21
briefs, 14–34.

### 2. Masthead tally "33 STORIES" → "34 STORIES"

The tally line is DejaVu Sans Bold 10px white (pixel IoU 0.765
against P4c's "33", the best of 10–12px), at x510, baseline 24.
Only the "33" glyphs (x510..521, y16..23) are erased (navy fill over
x505..526, y14..25 — nothing else lives there) and "34" is drawn in
place. The "4" ends at x523, one pixel wider than the "3" it
replaces; "STORIES" starts at x528, so the gap is unchanged. "10
REGIONS" is untouched: NVIDIA is a US story, and the Americas region
is already counted.

### 3. ALSO band "20 MORE" → "21 MORE"

The band text is DejaVu Sans Bold 11px in gold #d9a441 (IoU 0.551,
the best of 10.5–11.5px), baseline 760. Only the "20" (x957..971)
is erased and redrawn; "MORE" (x976..1019) is never touched. The new
"21" is drawn as "2" at x957 and "1" at x966, so the "1" ends where
the "0" ended and the gap to "MORE" stays as it was.

## What was not changed

Nothing else was touched. The footer states no story total — its four
lines (DATE CHECK, LEFT OUT AS OTHER DAYS' NEWS, NOT YET, and the
legend) carry no count — so it is byte-identical, as are the strip
(2 / 64 / 5 / −6,000 / −5,01% / 23), the three large cards, the ten
small cards, the KOSPI chart pill "−5,01%", the India headline
"5.50%→6.00%", the beige map and its pins, and the left ALSO column.
No story was removed, reordered or reworded, and no registry number
was altered. No map pin was added for NVIDIA: P6.1 added none either,
and the page's pins mark the drawn cards only. Note the footer already
mentions a different Huang item — "Huang Senate grilling (3 Dec)" in
LEFT OUT AS OTHER DAYS' NEWS — a 3 December event, distinct from this
4 December SEC-deadline story; the two do not contradict each other.
The entry program is still the same stdlib-only courier; its header
comment and recorded sha256 are updated for this picture.

## Verification

Two runs of the surgery script produce byte-identical PNGs (466,117
bytes, sha256
ab2a2683d475d8234dcdd92171965dd5caf8dbc601924f1182ad4db7d38a4319).
A pixel diff against P4c finds 18,245 changed pixels, all inside the
three boxes (18,052 in the right ALSO column, 103 in the masthead
tally box, 90 in the ALSO band box) and zero outside them. Guard zones
checked at zero diff: strip, cards, left ALSO column, footer, map,
masthead minus the tally box, ALSO band minus the "20" box. Each of
items 24–33 was checked ink-for-ink: its pixel set in the new picture
is exactly its P4c pixel set translated by its shift (0 missing, 0
extra, for all ten items). The right column now shows 11 ink groups
(items 24–34); the left column still shows 10 (items 14–23). Item 34's
red "34. NVIDIA" ink spans x713..753, y936..940, and its SEMAFOR tag
ends at x1009, like every other tag. The masthead reads "34 STORIES",
the ALSO band reads "21 MORE". A three-hundred-pixel reduction reads
as clearly as P4c's, with the masthead, the strip numbers, and the
three large cards all legible at a glance.

## Tally fix (06/12, after the 682d497 commit)

The three changes above fixed the masthead ("34 STORIES") and the ALSO
band ("21 MORE") but missed the tally printed under the map: it still
read "AMERICAS 7" and "= 33 STORIES" (12+7+7+3+3+1=33), contradicting
the masthead's 34 — the one defect a blind judging round caught
(0.40–0.60 loss vs P4c on that alone). Fixed by the same pixel surgery,
on the 682d497 picture only: box 1 erases x135..141, y910..918 and draws
"8" in DejaVu Sans Bold 8px (ink rgb(65,68,70), sampled from the "7"
itself, background rgb(220,232,240)); box 2 erases x237..251, y924..932
and draws "34" in DejaVu Sans Bold 9.5px, red #c8102e (14 core pixels
exactly (200,16,46), the rest on the red-to-background AA ramp, as the
old "33" was). The neighbouring "ASIA-PACIFIC 7" is a different count
and is untouched. The tally now reads "AMERICAS 8 · ASIA-PACIFIC 7"
and "= 34 STORIES", matching the masthead and the 21 ALSO briefs.

Verification: two surgery runs byte-identical (466,233 bytes, sha256
8543ef6a600ecf8b37e887661b6d4960843f54f8a1eb97b9b1c772e6a0393c23). A pixel
diff against 682d497 finds 114 changed pixels — 39 in the "8" box, 75
in the "34" box — and 0 outside them. Both new glyphs match a fresh
reference render of the same font/size/baseline at IoU 1.000, and no
old-glyph ink survives in either box. Guard zones at zero diff:
masthead tally box, ALSO band "21" box, ALSO list, footer, map above
the tally, strip + cards. `main.ts` still runs and ships exactly these
bytes (courier unchanged, only its recorded sha256 and comment).
