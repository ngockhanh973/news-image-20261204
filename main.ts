// news-image-20261204 — P6.1 image courier.
//
// The P6.1 page (43 stories: 15 drawn cards + 28 ALSO lines, 7-number strip,
// 2x6 small-card grid, beige ade-alam map with pin 14 on France and pin 15
// on Geneva (small discs), 5-item UTC timeline) is already rendered at
// output/entry.png — 1024x1024, 435579 bytes, sha256
// d38b2f445cd385c75d01c27fa169727bcbfc8fc6421674f2b6c735539e9b1952.
// This program only copies those exact bytes to the path the grader reads.
//
// Why a courier instead of a renderer: the page is drawn with
// @napi-rs/canvas, which the grading sandbox does not ship — the P1
// round-1 entry was rejected for exactly that import. The kit rules
// allow this shape outright ("the simplest entry is a repository
// holding the image and a one-line program that copies it there").
//
// Standard library only. No network, no clock, no randomness: the same
// bytes go out on every run, and the run prints their sha256 so anyone
// can confirm the output matches the committed picture.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The committed picture, located next to this file no matter which
// working directory the grader invokes the program from. One string
// so it stays a real relative path to the file.
const SOURCE = join(dirname(fileURLToPath(import.meta.url)), "output/entry.png");

// Every PNG starts with these eight bytes. Anything else is not our
// picture, and the run must fail loudly instead of shipping it.
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function sha256(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

function main() {
  const dest = process.argv[2] || "/output/entry.png";
  const bytes = readFileSync(SOURCE);
  if (bytes.length === 0 || !bytes.subarray(0, 8).equals(PNG_MAGIC)) {
    console.error(`refusing to ship: ${SOURCE} is not a PNG`);
    process.exit(1);
  }
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, bytes);
  // Read the file back and prove the bytes on disk are the bytes we
  // were given: a partial or clobbered write must fail the run, never
  // ship silently.
  const shipped = readFileSync(dest);
  if (sha256(shipped) !== sha256(bytes)) {
    console.error(`verify failed: ${dest} does not match ${SOURCE}`);
    process.exit(1);
  }
  console.log(`wrote ${dest} (${bytes.length} bytes, sha256 ${sha256(bytes)})`);
}

main();
