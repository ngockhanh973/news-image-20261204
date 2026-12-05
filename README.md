# news-image-20261204 — P4b

P4b is a surgical repair of the P4 front page, not a redraw. P4 (commit
06fcfbe, already submitted as 01a2473d) carried four defects; P4b repaints
only the four defective regions and keeps every other pixel of P4 exactly.

## The four fixes

1. Yoon pill, card 7: the "30→23" sentence was printed twice, once in the
   red pill and once in gold beneath it. The gold duplicate is gone; the
   red pill now shows the sentence exactly once, with "YEARS" and the gold
   rule below it untouched.
2. KOSPI pill, card 10: two pills showed the same −5.0% figure, a white
   pill over the chart and a solid red pill at the top right. The white
   pill is removed; the solid red pill stays, and the trend line runs
   unbroken underneath where the white pill used to be.
3. ALSO list: the twenty briefs had no numbers and wrapped raggedly. They
   are now numbered 14–33 in their original order, reflowed in DejaVu Sans
   7px, one or two lines each, with the outlet tag right-aligned on each
   item's last line. No story was added, removed, or reordered.
4. Strip KOSPI figure: the strip read −5.0% while the card body read
   5.01%. The verified figure is −5,01% (KOSPI down to 5,241.55), so the
   strip now reads −5,01% in the same DejaVu Serif Bold 28px as before.

## Numbering note

The brief asked for ALSO items 16–33, but P4 actually carries twenty
briefs, and thirteen cards plus twenty briefs is exactly the thirty-three
stories the page tallies. Numbering twenty items 16–33 is impossible
without dropping two stories, which the brief forbids. P4b therefore
numbers them 14–33 and keeps all twenty. The coordinator should confirm
this reading before P4b is submitted.

## How the picture was made

P4's draw script no longer exists as a file, so P4b was made by pixel
surgery: the P4 PNG was loaded, the four regions above were repainted,
and the result was written out. The surgery script lives outside this
repository (it is a build tool, not part of the entry). The picture is
otherwise byte-identical to P4: a pixel diff finds zero changed pixels
outside the four repair boxes.

## Verification

- Two renders are byte-identical; the sha256 is recorded in main.ts.
- The picture is 457,255 bytes, under the 1,048,576-byte limit.
- KOSPI reads −5,01% in both the strip and the card body.
- Pill 7 and pill 10 each show their figure exactly once.
- ALSO holds twenty numbered briefs, 14–33, totalling thirty-three stories.
- The header, strip, cards, map, tally and DATE CHECK are unchanged.
- A 300px reduction reads as clearly as P4's.

## Run it

The entry is a courier: main.ts copies output/entry.png to the path the
grader reads. Standard library only, no network, no clock, no randomness.

```sh
node main.ts   # writes /output/entry.png
node main.ts out.png   # custom output path
```

## P4c

P4c (branch `p4c-fix-rbi-kospi`) repaints two regions of P4b and nothing
else. Card 10 gets its white chart pill back, now reading the corrected
"−5,01%" to match the strip and the body. Card 12's headline gains the
hike's starting level: its second line reads "5.50%→6.00%". The RBI
direction needed no correction — card 12 already said hike in every
element (HIKES, raises, up arrow), and no other part of the page
mentions the RBI. The picture is 458,919 bytes, sha256 recorded in
main.ts; a pixel diff against P4b finds 1,188 changed pixels, all inside
the two repair boxes. Full record: P4C.md.
