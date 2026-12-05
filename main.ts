// news-image-20261204 — P4c-nvidia: P4c's front page plus one story.
// The base is P4c at commit 8632e28 (P4 at 06fcfbe, submission 01a2473d,
// stays the safety net; P4b at a2ee47c was judged to beat P4 2-0). P4c
// restored the KOSPI chart pill as "−5,01%" and put the RBI hike's
// from-level on card 12 ("5.50%→6.00%"); full record: P4C.md.
// P4c-nvidia changes exactly three things, plus one tally fix (item 4),
// all by pixel surgery on the P4c PNG:
//   1. ALSO gains story 34: "34. NVIDIA — Misses SEC deadline; first
//      since 2006" (SEMAFOR), P6.1's wording verbatim — NVIDIA missed its
//      SEC quarterly-filing deadline, the first since September 2006
//      (Form 12b-25 filed 4:45pm ET Fri 4 Dec; board probing CEO Huang;
//      shares −7.8%). The right column's ten items 24-33 shift up so
//      their gaps become a uniform 6 rows, freeing the column's bottom
//      for the new line; every old item's ink moves verbatim, none is
//      retyped or reworded. The left column (14-23) is untouched, so the
//      ALSO list now holds 21 briefs, 14-34.
//   2. Masthead tally "33 STORIES" -> "34 STORIES".
//   3. ALSO band "20 MORE" -> "21 MORE".
//   4. (Tally fix, 06/12) The map tally below the map was missed by the
//      three changes above: it still read "AMERICAS 7" and "= 33 STORIES"
//      (12+7+7+3+3+1=33) against the masthead's 34. Two more boxes, same
//      surgery: "7" -> "8" (erase x135..141, y910..918, DejaVu Sans Bold
//      8px, ink sampled from the "7" itself) and red "33" -> "34" (erase
//      x237..251, y924..932, DejaVu Sans Bold 9.5px, #c8102e). The
//      "ASIA-PACIFIC 7" next to it is a different count and is untouched.
// The footer states no total, so it is untouched; the strip (2 / 64 / 5 /
// −6,000 / −5,01% / 23), the 13 cards, the KOSPI pill "−5,01%", the India
// headline "5.50%→6.00%", the map and the footer text are all P4c's.
// The finished picture lives in this repository at output/entry.png —
// sha256 8543ef6a600ecf8b37e887661b6d4960843f54f8a1eb97b9b1c772e6a0393c23
// (466,233 bytes, 1024x1024). A pixel diff against P4c-nvidia (682d497)
// finds 114 changed pixels, all inside the two tally boxes above and
// none outside them; two runs of the surgery render byte-identical bytes.
// (Against P4c the diff is 18,359 pixels: the 18,245 above plus these 114.)
// This program only carries those exact bytes to the path the grader reads.
//
// Why a courier, not a renderer: drawing the page at grade time would need
// a canvas library the grading sandbox does not ship, and an earlier entry
// was rejected for exactly that — its program imported @napi-rs/canvas,
// which the repository never vendored. The rules allow this shape outright
// ("the simplest entry is a repository holding the image and a one-line
// program that copies it there").
//
// Standard library only. No network, no clock, no randomness: the same
// bytes go out on every run, and the run prints their sha256 so anyone
// can confirm the output matches the committed picture.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// The committed picture, found next to this file whatever the
// working directory is when the grader invokes the program. The
// path is one string so it stays a real relative path to the file.
const SOURCE = join(dirname(fileURLToPath(import.meta.url)), 'output/entry.png');

// Every PNG opens with these eight bytes. Anything else is not our
// picture, and the run must fail loudly instead of shipping it.
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function main() {
  const dest = process.argv[2] || '/output/entry.png';
  const bytes = readFileSync(SOURCE);
  if (bytes.length === 0 || !bytes.subarray(0, 8).equals(PNG_MAGIC)) {
    console.error('refusing to ship: ' + SOURCE + ' is not a PNG');
    process.exit(1);
  }
  // The entry must be the 1024x1024 front page and fit the 1 MiB cap.
  // The width and height live in the IHDR chunk: bytes 16..20 hold the
  // width, bytes 20..24 the height, both big-endian.
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width !== 1024 || height !== 1024) {
    console.error('refusing to ship: ' + SOURCE + ' is ' + width + 'x' + height + ', not 1024x1024');
    process.exit(1);
  }
  if (bytes.length > 1048576) {
    console.error('refusing to ship: ' + SOURCE + ' is ' + bytes.length + ' bytes, over the 1048576 cap');
    process.exit(1);
  }
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, bytes);
  const sha = createHash('sha256').update(bytes).digest('hex');
  // Read the file back and prove the bytes on disk are the bytes we
  // were given: a partial or clobbered write must fail the run, never
  // ship silently.
  const shipped = readFileSync(dest);
  const shippedSha = createHash('sha256').update(shipped).digest('hex');
  if (shippedSha !== sha) {
    console.error('verify failed: ' + dest + ' does not match ' + SOURCE);
    process.exit(1);
  }
  console.log('wrote ' + dest + ' (' + bytes.length + ' bytes, sha256 ' + sha + ')');
}

main();
