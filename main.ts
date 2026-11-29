// Sunday 29 November 2026 in one image. The front page is drawn in page/front.html and rendered to entry.png
// (node page/render.mjs); this program checks that file against the gate's limits and copies it to /output/entry.png.
// Locally, MAKEFUN_OUTPUT_DIR stands in for /output:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const png = readFileSync(new URL('./entry.png', import.meta.url));

const faults: string[] = [];
if (png.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') faults.push('not a PNG');
if (png.length > 1_048_576) faults.push(`${png.length} bytes, over 1 MiB`);
if (png.length > 24) {
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20);
  if (w > 1024 || h > 1024) faults.push(`${w}x${h}, larger than 1024x1024`);
}
if (png.subarray(-8, -4).toString('latin1') !== 'IEND') faults.push('no IEND chunk at the end');
if (faults.length) throw new Error(`entry.png rejected: ${faults.join('; ')}`);

writeFileSync(join(process.env.MAKEFUN_OUTPUT_DIR ?? '/output', 'entry.png'), png);
