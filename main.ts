// news-image-20261204 — P3 revised image (replaces the P2 picture).
// This file does not draw anything. The finished 1024x1024 picture lives
// in this repository at output/entry.png — sha256
// 75f12141c608d1e49bdc86cd442bb63d441277db6406b2d1dfd61121d543cc70 (top 3
// Kyiv/Papua/Hormuz unchanged; Sydney 41.7°C now pictured card 6, replacing
// the EU €1.79bn payment, which moves to ALSO slot 19; map pin 6 moves
// Brussels -> Sydney; strip and tally unchanged; rendered once,
// checked by eye at 300px, committed byte for byte); this program only
// carries those exact bytes to the path the grader reads.
//
// Why a courier, not a renderer: drawing the page at grade time would
// need a canvas library the grading sandbox does not ship, and the
// previous entry was rejected for exactly that — its program imported
// @napi-rs/canvas, which the repository never vendored. The rules allow
// this shape outright ("the simplest entry is a repository holding the
// image and a one-line program that copies it there").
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
