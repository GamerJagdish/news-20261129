// Renders page/front.html to entry.png at 1024 x 1024 with headless Edge or Chromium, plus out/preview-300.png,
// the page shrunk to 300 px (the size the judge is asked to read it at). Run: node page/render.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const browser = [
  process.env.BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/chromium',
  '/usr/bin/google-chrome',
].find((p) => p && existsSync(p));
if (!browser) throw new Error('no headless Chromium or Edge found; set BROWSER');

function shoot(url, size, file) {
  // Pin the device scale factor, or Windows display scaling shrinks the captured frame.
  execFileSync(browser, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    `--window-size=${size},${size}`, '--virtual-time-budget=3000', `--screenshot=${file}`, url,
  ], { stdio: 'ignore' });
  console.log(`${file}: ${statSync(file).size} bytes`);
}

mkdirSync(join(root, 'out'), { recursive: true });
shoot(pathToFileURL(join(root, 'page', 'front.html')).href, 1024, join(root, 'entry.png'));
const small = join(root, 'out', 'small.html');
writeFileSync(small, `<!doctype html><style>html,body{margin:0;width:300px;height:300px;overflow:hidden}img{display:block;width:300px;height:300px}</style><img src="../entry.png">`);
shoot(pathToFileURL(small).href, 300, join(root, 'out', 'preview-300.png'));
