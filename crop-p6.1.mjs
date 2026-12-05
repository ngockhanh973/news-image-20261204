// crop-p6.1.mjs — evidence crops from the rendered P6.1 entry:
//  - tight map zoom on pins 14/15 (Europe) at 8x
//  - P6-style Europe zoom at 3x (comparison)
//  - whole map
//  - ALSO right column bottom (new row #43)
//  - full page at 300px (judging size)
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const { createCanvas, loadImage } = require("/home/hatch/workspace/makefun/news-image-20261204/node_modules/@napi-rs/canvas");
const SRC = "/home/hatch/workspace/makefun/news-image-20261204/output/entry.png";
const DIR = "/home/hatch/workspace/makefun/news-image-20261204-p6.1";
const img = await loadImage(readFileSync(SRC));
function crop(sx, sy, sw, sh, scale, out) {
  const c = createCanvas(Math.round(sw * scale), Math.round(sh * scale));
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = true;
  g.drawImage(img, sx, sy, sw, sh, 0, 0, sw * scale, sh * scale);
  writeFileSync(out, Buffer.from(c.encodeSync("png")));
  console.log(out, c.width + "x" + c.height);
}
// tight zoom on pins 14/15: x 150..215, y 705..750 (pins at 168.8,727.2 / 181.6,723.0)
crop(150, 705, 65, 45, 8, `${DIR}/p61-pins-tight.png`);
// Europe cluster, P6-style: x 140..360, y 690..790
crop(140, 690, 220, 110, 3, `${DIR}/p61-map-zoom-europe.png`);
// whole map
crop(12, 676, 340, 250, 2, `${DIR}/p61-map-full.png`);
// ALSO right column bottom rows 38-43: x 690..1012, y 850..920
crop(690, 850, 322, 70, 2, `${DIR}/p61-also-43.png`);
// 300px full page
crop(0, 0, 1024, 1024, 300 / 1024, `${DIR}/p61-300px.png`);
