// news-image-20261204 — P4c: P4b's front page with two regions repainted.
// The base is P4b at commit a2ee47c (already judged to beat P4 2-0, not yet
// submitted; P4 at 06fcfbe, submission 01a2473d, stays the safety net).
// P4c changes exactly two things, both by pixel surgery on the P4b PNG:
//   1. Card 10 (KOSPI): the white chart pill P4b had erased is back, in
//      P4's exact spot and outline, now reading the corrected "−5,01%"
//      (strip and body already read −5,01% / 5.01%). The red pill at the
//      card's top right is untouched, still reading "−5.0%".
//   2. Card 12 (India / RBI): the headline's second line now reads
//      "5.50%→6.00%", so the hike's starting level is on the page. The
//      rest of the card is untouched: "INDIA HIKES RATE", the body
//      ("Central bank raises repo 50 bps to curb inflation."), the
//      "6.00%" pill and the green up arrow.
// On the RBI direction itself the check came back clean: the only RBI
// mention on the page is card 12, and it already said hike all along
// (HIKES, raises, up arrow) — no "cut" wording existed anywhere on the
// page (strip, ALSO 14–33, map, footer all carry no RBI mention). The
// from-level line above is the substantive addition, not a direction fix.
// The finished picture lives in this repository at output/entry.png —
// sha256 4fc509c5663c7585cec5a6cbdae1449e6779104c02cfb74b9377a04bef27c72a
// (458,919 bytes, 1024x1024). A pixel diff against P4b finds 1,188 changed
// pixels, all inside the two repair boxes and none outside them; two runs
// of the surgery render byte-identical bytes. This program only carries
// those exact bytes to the path the grader reads.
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
