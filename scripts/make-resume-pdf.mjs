// Makes public/Fareez-Daniel-Resume.pdf from the site's own /resume/ page (public info only).
// Needs the dev server running (npx astro dev --background) and Edge or Chrome installed.
// Run: node scripts/make-resume-pdf.mjs [url]
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const url = process.argv[2] ?? 'http://localhost:4321/resume/';
const out = fileURLToPath(new URL('../public/Fareez-Daniel-Resume.pdf', import.meta.url));
const browsers = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
];
const exe = browsers.find((b) => existsSync(b));
if (!exe) throw new Error('No Edge or Chrome found.');

execFileSync(exe, [
  '--headless=new',
  '--disable-gpu',
  '--no-first-run',
  `--user-data-dir=${mkdtempSync(join(tmpdir(), 'resume-pdf-'))}`,
  '--no-pdf-header-footer',
  '--run-all-compositor-stages-before-draw',
  '--virtual-time-budget=4000',
  `--print-to-pdf=${out}`,
  url,
], { stdio: 'inherit' });

console.log(`wrote ${out} (${statSync(out).size} bytes)`);
