// Turns page/front.html into the 1024x1024 entry.png with a headless Chromium-family browser (Edge on this
// machine), then makes out/preview-300.png, the same picture squeezed to 300px, which is roughly how small the
// judge looks at it. Usage: node page/render.mjs   (set BROWSER=/path/to/chrome to pick a browser)
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const candidates = [
  process.env.BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/google-chrome',
];
const browser = candidates.find((path) => path && existsSync(path));
if (!browser) {
  console.error('No Edge or Chromium found. Set BROWSER to a Chromium-based browser.');
  process.exit(1);
}

// Capture one square screenshot. The scale factor is forced to 1 so Windows display scaling
// cannot shrink the frame, and virtual time lets the page's script finish laying out.
function capture(pageUrl, side, target) {
  const args = [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    `--window-size=${side},${side}`,
    '--virtual-time-budget=3000',
    `--screenshot=${target}`,
    pageUrl,
  ];
  const run = spawnSync(browser, args, { stdio: 'ignore' });
  if (run.status !== 0 || !existsSync(target)) throw new Error(`screenshot of ${pageUrl} failed`);
  console.log(`${target}: ${statSync(target).size} bytes`);
}

const outDir = resolve(repo, 'out');
mkdirSync(outDir, { recursive: true });
capture(pathToFileURL(resolve(repo, 'page/front.html')).href, 1024, resolve(repo, 'entry.png'));

const thumbPage = resolve(outDir, 'thumb.html');
writeFileSync(thumbPage, '<!doctype html><body style="margin:0;overflow:hidden"><img src="../entry.png" style="display:block;width:300px;height:300px"></body>');
capture(pathToFileURL(thumbPage).href, 300, resolve(outDir, 'preview-300.png'));
