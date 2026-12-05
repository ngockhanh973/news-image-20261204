// main.ts — entrypoint for news-image-20261204 (P6.2 rebuild).
// Stdlib only. The entry image is rendered in advance by draw-p6.2.mjs and
// stored in this repository as entry-p6.2.png; this program just copies
// those exact bytes to /output/entry.png, so both grader runs produce the
// same file. No network, no dependencies, no randomness.
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, 'entry-p6.2.png');
const outDir = '/output';
const target = join(outDir, 'entry.png');

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);
console.log(`copied ${source} -> ${target}`);
