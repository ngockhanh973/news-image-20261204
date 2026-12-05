# news-image-20261204 — P4b-NVIDIA

P4b-NVIDIA is P4b plus one story. P4b (commit a2ee47c) is a surgical
repair of the P4 front page (commit 06fcfbe, already submitted as
01a2473d); P4b-NVIDIA keeps every P4b pixel and adds NVIDIA as ALSO item
#34, repainting only the five regions that change. The page now carries
thirty-four stories: thirteen cards plus twenty-one ALSO briefs, 14–34.

## The P4b-NVIDIA change

NVIDIA missed its SEC 10-Q deadline — Form 12b-25 filed 4:45pm ET Friday
4 December, first missed quarterly filing since September 2006, board
investigating CEO Jensen Huang, stock −7.8% (verified against Semafor,
the SEC filing, CNBC, Daily Star and Gizmodo; same wording P6.1 used for
its story #43). It is added as ALSO #34 on the free line below item 33:
"34. NVIDIA — Misses SEC deadline; first since 2006", tag SEMAFOR.
The masthead tally goes 33→34, the ALSO header "20 MORE"→"21 MORE",
and the tally line "AMERICAS 7"→"AMERICAS 8" and "= 33 STORIES"→
"= 34 STORIES". Nothing else moves: the strip's six numbers, the thirteen
cards, the map and the DATE CHECK footer are pixel-identical to P4b.

## The four P4b fixes (preserved untouched)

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
   item's last line. No story was added, removed, or reordered. P4b-NVIDIA
   then appends item 34 (NVIDIA) below item 33, so the list runs 14–34.
4. Strip KOSPI figure: the strip read −5.0% while the card body read
   5.01%. The verified figure is −5,01% (KOSPI down to 5,241.55), so the
   strip now reads −5,01% in the same DejaVu Serif Bold 28px as before.

## Numbering note

The brief asked for ALSO items 16–33, but P4 actually carries twenty
briefs, and thirteen cards plus twenty briefs is exactly the thirty-three
stories the page tallied. Numbering twenty items 16–33 is impossible
without dropping two stories, which the brief forbids. P4b therefore
numbers them 14–33 and keeps all twenty; P4b-NVIDIA appends #34, so the
list runs 14–34 and the page tallies thirty-four. The coordinator should
confirm this reading before P4b-NVIDIA is submitted.

## How the picture was made

P4's draw script no longer exists as a file, so P4b was made by pixel
surgery: the P4 PNG was loaded, the four regions above were repainted,
and the result was written out. P4b-NVIDIA repeats the method on the P4b
PNG: five regions repainted (masthead tally, ALSO header, two tally
figures, the new item-34 line). The surgery script lives outside this
repository (it is a build tool, not part of the entry). The picture is
otherwise byte-identical to P4b: a pixel diff finds zero changed pixels
outside the five boxes.

## Verification

- Two renders are byte-identical; the sha256 is recorded in main.ts.
- The picture is 459,923 bytes, under the 1,048,576-byte limit.
- KOSPI reads −5,01% in both the strip and the card body.
- Pill 7 and pill 10 each show their figure exactly once.
- ALSO holds twenty-one numbered briefs, 14–34, totalling thirty-four stories.
- Item 34 reads "NVIDIA — Misses SEC deadline; first since 2006", tag SEMAFOR.
- The header, strip, cards, map, tally and DATE CHECK are unchanged from P4b
  except the five repainted regions listed above.
- A 300px reduction reads as clearly as P4's.

## Run it

The entry is a courier: main.ts copies output/entry.png to the path the
grader reads. Standard library only, no network, no clock, no randomness.

```sh
node main.ts   # writes /output/entry.png
node main.ts out.png   # custom output path
```
