// main.ts — courier for the news-image-20261204 P5 entry.
//
// Job: take the finished front page that the builder rendered into
// `output/entry.png` and hand an exact copy of those bytes to the grader
// at the path it asks for. Nothing is drawn here, nothing is fetched,
// nothing is transformed: the file is read, checked, written out, and
// read back so the copy can be proven byte-identical.
//
// Run: `node main.ts [destination]` — with no destination the copy goes
// to /output/entry.png. Node 22+, standard library only.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// The first eight bytes every PNG file starts with.
const PNG_MAGIC: readonly number[] = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const SOURCE_NAME = "output/entry.png";
const FALLBACK_DESTINATION = "/output/entry.png";

type Delivery = { bytes: number; sha256: string };

function sha256Hex(data: Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

function loadCommittedPage(repoRoot: string): Buffer {
  const sourcePath = resolve(repoRoot, SOURCE_NAME);
  if (!existsSync(sourcePath)) {
    throw new Error(`committed page missing: ${sourcePath} (render it first)`);
  }
  const bytes = readFileSync(sourcePath);
  const magicOk =
    bytes.length >= PNG_MAGIC.length &&
    PNG_MAGIC.every((b, i) => bytes[i] === b);
  if (!magicOk) {
    throw new Error(`${SOURCE_NAME} does not start with the PNG magic bytes`);
  }
  if (bytes.length === 0) {
    throw new Error(`${SOURCE_NAME} is empty`);
  }
  return bytes;
}

function deliverCopy(page: Buffer, destination: string): Delivery {
  writeFileSync(destination, page);
  const back = readFileSync(destination);
  if (!back.equals(page)) {
    throw new Error(`round-trip mismatch: ${destination} differs from source`);
  }
  // The copy must still be a PNG in its own right, not just equal bytes.
  const magicOk =
    back.length >= PNG_MAGIC.length &&
    PNG_MAGIC.every((b, i) => back[i] === b);
  if (!magicOk) {
    throw new Error(`delivered copy at ${destination} lost its PNG magic bytes`);
  }
  return { bytes: page.length, sha256: sha256Hex(page) };
}

function main(): void {
  const repoRoot = dirname(fileURLToPath(import.meta.url));
  const wanted = process.argv[2];
  const destination = wanted ? resolve(wanted) : FALLBACK_DESTINATION;
  const page = loadCommittedPage(repoRoot);
  const { bytes, sha256 } = deliverCopy(page, destination);
  console.log(`entry.png: ${bytes} bytes, sha256 ${sha256}`);
  console.log(`source: ${resolve(repoRoot, SOURCE_NAME)} -> ${destination}`);
}

try {
  main();
} catch (err) {
  console.error(`main.ts: ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
}
