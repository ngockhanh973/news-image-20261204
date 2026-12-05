# P4b — pixel-surgery record

P4b repairs four defects in the P4 front page without redrawing it. The
base is P4 at commit 06fcfbe, whose picture is the file output/entry.png
in this repository. P4 itself is already submitted and stays the safety
net; P4b is only submitted if the coordinator calls for it by name.

## Why surgery

P4's draw script no longer exists as a file, so the page cannot be
re-rendered from source. Rebuilding the whole page from scratch would
risk changing pixels that were never broken. Surgery loads the P4 PNG,
repaints only the four defective regions, and writes the result out.
Every pixel outside those regions is P4's, unchanged by construction.

The surgery script is a build tool, not part of the entry, so it lives
outside this repository in the sibling work folder for this version. It
uses the canvas library with system DejaVu fonts, the same rendering
stack the P5 draw script used, and it is deterministic: it reads no
clock, no network, and no randomness, so two runs give the same bytes.

## Fix 1 — Yoon pill, card 7

The red pill on the Yoon card showed its sentence twice: once in white
inside the pill and once in gold directly underneath it. The repair
erases the gold duplicate and refills the sky behind it, row by row,
sampling the sky gradient from the clean columns just left of the pill.
The red pill, the word YEARS below it, and the gold rule under that are
all untouched. After the repair, the card shows the sentence once.

## Fix 2 — KOSPI pill, card 10

Two pills showed the same figure on the KOSPI chart: a white pill with a
red rim sitting over the chart, and a solid red pill at the top right.
The repair erases the white pill completely, including both of its side
rims, refills the chart background row by row, and repaints the short
span of trend line the white pill had covered. The solid red pill is
untouched, and the line now runs unbroken from the left edge of the
chart to the arrow at the right. A faint curve that remains near the
solid pill's left edge is in P4 itself, not something the surgery added:
a pixel-by-pixel comparison shows that region is identical in P4 and P4b.

## Fix 3 — ALSO list, renumbered and reflowed

The twenty briefs in the ALSO block had no numbers and wrapped raggedly
across two or three lines. P4b numbers them in their original order and
reflows the block in DejaVu Sans at seven points, with thirteen points
between items and seven between an item's wrapped lines. Each brief now
takes one or two lines, never three. The lead word of each brief is bold
red, the body is dark regular text, the number is bold dark, and the
outlet tag sits right-aligned on the item's last line, as in P4. The
block keeps its exact position and size: its header bar, its map-side
divider, its bottom rule, and the footer below it are all untouched.

The type is seven points rather than P4's seven and a half. Adding a
number to every brief costs width on every line, and at seven and a half
points the block would need a twelve-point item pitch that packs the
items too tightly to tell apart. At seven points the pitch opens to
thirteen and most briefs fit on a single line, which reads cleaner. The
half-point difference is not visible at judging size.

## Fix 4 — strip KOSPI figure

The strip read minus five point zero percent while the card body read
five point zero one percent. The verified figure is minus five point zero
one percent, with the index down to five thousand two hundred forty-one
point five five. The strip now carries the corrected figure in the same
serif bold face and size as the other strip numbers, and its red story
superscript moved right to clear the longer figure. No other number on
the page was touched.

## The numbering conflict

The brief asked for ALSO items sixteen through thirty-three, which is
eighteen items. P4 actually carries twenty briefs, and thirteen cards
plus twenty briefs is exactly the thirty-three stories the page tallies.
Numbering twenty items sixteen through thirty-three cannot be done
without dropping two stories, which the brief forbids. P4b therefore
numbers the twenty briefs fourteen through thirty-three and keeps every
story. This is a decision the coordinator must confirm before P4b is
submitted; it is flagged in the README as well.

## Verification

Two runs of the surgery script produce byte-identical PNGs. A pixel
diff against P4 finds zero changed pixels outside the four repair boxes,
and the header bar, the map-side divider, the bottom rule, the footer,
and the DATE CHECK line are all byte-identical to P4. The finished
picture is well under the one-megabyte cap. The strip and the card body
now agree on the KOSPI figure. Pill seven and pill ten each show their
figure exactly once, with no duplicate text or rim left behind. The ALSO
block holds twenty numbered briefs in the original order, totalling
thirty-three stories with the thirteen cards. A three-hundred-pixel
reduction reads as clearly as P4's, with the masthead, the strip
numbers, and the three large cards all legible at a glance.

## What was not changed

Nothing else was touched. The masthead, the strip, the three large
cards, the ten small cards, the beige map and its pins, the tally, and
the footer are all P4's. No story was added, removed, reordered, or
reworded, and no registry number was altered except the strip KOSPI
figure corrected above. The entry program is still the same stdlib-only
courier; it now also refuses to ship a picture that is not
one-thousand-twenty-four by one-thousand-twenty-four or that exceeds
the one-megabyte cap.
