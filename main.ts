// World Dispatch for Sunday 29 November 2026: a one-image summary of the day's world news.
// The page lives in page/front.html and is rendered ahead of time to entry.png by page/render.mjs.
// At run time there is no network and no browser, so this program only validates the rendered image
// against the contest's file rules and places it at /output/entry.png (or $MAKEFUN_OUTPUT_DIR/entry.png).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const MAX_BYTES = 1024 * 1024;
const MAX_SIDE = 1024;
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function validate(image: Buffer): string[] {
  const problems: string[] = [];
  if (!image.subarray(0, 8).equals(PNG_MAGIC)) problems.push('missing the PNG signature');
  if (image.length > MAX_BYTES) problems.push(`size ${image.length} exceeds ${MAX_BYTES} bytes`);
  if (image.length >= 24) {
    const width = image.readUInt32BE(16);
    const height = image.readUInt32BE(20);
    if (width > MAX_SIDE || height > MAX_SIDE) problems.push(`dimensions ${width}x${height} exceed ${MAX_SIDE}px`);
  }
  if (image.subarray(image.length - 8, image.length - 4).toString('ascii') !== 'IEND') problems.push('image does not end with IEND');
  return problems;
}

const image = readFileSync(new URL('./entry.png', import.meta.url));
const problems = validate(image);
if (problems.length > 0) {
  console.error(`entry.png is not valid: ${problems.join(', ')}`);
  process.exit(1);
}
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'entry.png'), image);
console.log(`wrote ${join(outDir, 'entry.png')} (${image.length} bytes)`);
