// Prints a report to PDF with Chrome: node render.mjs report.html [report.pdf]
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { copyFileSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { basename, delimiter, dirname, extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

function fail(message) {
  console.error(message);
  process.exit(1);
}

function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const onPath = (name) => (process.env.PATH ?? '').split(delimiter).map((folder) => join(folder, name));
  const windows = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean);

  const caches = [join(homedir(), '.cache/ms-playwright'), join(homedir(), 'Library/Caches/ms-playwright'), join(process.env.LOCALAPPDATA ?? homedir(), 'ms-playwright')];
  const playwright = caches.filter(existsSync).flatMap((cache) =>
    readdirSync(cache)
      .filter((name) => /^chromium-\d+$/.test(name))
      .sort((a, b) => Number(b.slice(9)) - Number(a.slice(9)))
      .flatMap((name) =>
        readdirSync(join(cache, name))
          .filter((folder) => folder.startsWith('chrome-'))
          .flatMap((folder) =>
            ['chrome', 'chrome.exe', 'Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing', 'Chromium.app/Contents/MacOS/Chromium'].map((file) => join(cache, name, folder, file)),
          ),
      ),
  );

  return [
    ...['google-chrome', 'google-chrome-stable', 'microsoft-edge'].flatMap(onPath),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    ...windows.flatMap((folder) => [join(folder, 'Google/Chrome/Application/chrome.exe'), join(folder, 'Microsoft/Edge/Application/msedge.exe')]),
    ...playwright,
    // Last, because Ubuntu's Snap version cannot write to the temporary folder.
    ...['chromium', 'chromium-browser'].flatMap(onPath),
  ].find(existsSync);
}

const [input, output] = process.argv.slice(2);
if (!input) fail('Usage: node render.mjs report.html [report.pdf]');
const source = resolve(input);
if (!existsSync(source)) fail(`${source} does not exist.`);
const target = resolve(output ?? source.replace(/\.html?$/i, '') + '.pdf');

const asset = (name, encoding) => readFileSync(join(import.meta.dirname, 'assets', name), encoding);
const font = (family, name, range) =>
  `@font-face { font-family: ${family}; font-weight: 100 900; src: url(data:font/woff2;base64,${asset(name, 'base64')}) format("woff2"); unicode-range: ${range}; }`;

const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';

const html = readFileSync(source, 'utf8');
const title = /<title>([^<]+)<\/title>/i.exec(html)?.[1].trim();
if (!title || !/<head>/i.test(html) || !/<body[^>]*>/i.test(html)) fail('The report needs <head>, <body> and a <title>. Start from template.html.');

// The title is HTML text, so decode the entities that a CSS string would print literally.
const entities = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&nbsp;': '\u00a0' };
const footer = title.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (entity) => entities[entity]).replace(/[\\"<\n\r]/g, (char) => `\\${char.codePointAt(0).toString(16)} `);

const styles = [
  font('Geist', 'geist-latin-ext-wght-normal.woff2', 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'),
  font('Geist', 'geist-latin-wght-normal.woff2', LATIN),
  font('"Geist Mono"', 'geist-mono-latin-wght-normal.woff2', LATIN),
  asset('report.css', 'utf8'),
  `@page { @bottom-left { content: "${footer}"; font: 400 11px Geist, system-ui, sans-serif; color: oklch(53% 0 0); } }`,
].join('\n');

const policy = "script-src 'none'";
const page = html.replace(/<head>/i, (tag) => `${tag}\n<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="${policy}">\n<style>\n${styles}\n</style>`).replace(/<body[^>]*>/i, (tag) => `${tag}\n${asset('icons.svg', 'utf8')}`);

// Chrome prints a gap for a missing icon or image and reports nothing.
const markup = page.replace(/<!--[\s\S]*?-->/g, '').replace(/<(style|script|pre)\b[\s\S]*?<\/\1>/gi, '');
const ids = new Set(Array.from(markup.matchAll(/\sid="([^"]+)"/g), (match) => match[1]));
const missing = [
  ...Array.from(markup.matchAll(/\shref="#([^"]+)"/g), (match) => match[1])
    .filter((id) => !ids.has(id))
    .map((id) => `#${id}`),
  ...Array.from(markup.matchAll(/<img\b[^>]*?\ssrc="([^"]+)"/gi), (match) => match[1]).filter((src) => !/^[a-z]+:/i.test(src) && !existsSync(resolve(dirname(source), decodeURI(src)))),
];
if (missing.length > 0) fail(`Not found: ${[...new Set(missing)].join(', ')}`);

/** Pixels between the page margins of report.css. */
function printedArea() {
  const size = /@page[^{}]*\{[^}]*\bsize:\s*([^;}]+)/i.exec(html)?.[1].toLowerCase() ?? 'a4';
  const [short, long] = size.includes('letter') ? [215.9, 279.4] : [210, 297];
  const [width, height] = size.includes('landscape') ? [long, short] : [short, long];
  const pixels = (millimetres) => (millimetres * 96) / 25.4;
  return { width: pixels(width - 32), height: pixels(height - 32) };
}

/** Sentences of the template that a finished report should not contain. */
function samples() {
  const template = readFileSync(join(import.meta.dirname, 'template.html'), 'utf8');
  return Array.from(template.matchAll(/<(p|li|td|h1)\b[^>]*>([\s\S]*?)<\/\1>/g), (match) => match[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()).filter((text) => text.length >= 12);
}

const chrome = findChrome();
if (!chrome) fail('No Chrome, Edge or Chromium found. Install one, or set CHROME_PATH to its program file.');

const temporary = mkdtempSync(join(tmpdir(), 'quirk-pdf-'));
// Next to the report, so its relative image paths keep working.
const printed = join(dirname(source), `.${basename(source, extname(source))}.${process.pid}.html`);
try {
  const pdf = join(temporary, 'report.pdf');
  const run = (...args) => {
    const start = (...extra) => {
      try {
        return execFileSync(
          chrome,
          ['--headless', '--disable-gpu', '--no-first-run', `--user-data-dir=${join(temporary, 'profile')}`, ...extra, ...args, pathToFileURL(printed).href],
          { encoding: 'utf8', stdio: 'pipe', timeout: 60_000, maxBuffer: 256 * 1024 * 1024 },
        );
      } catch (error) {
        return `${error.message}\n${error.stderr ?? ''}`;
      }
    };
    const log = start();
    // Containers and Playwright's Chromium on Ubuntu have no sandbox. The report runs no scripts of its own, see the policy above.
    return /No usable sandbox|without --no-sandbox/.test(log) ? start('--no-sandbox') : log;
  };

  writeFileSync(printed, page);
  const log = run('--no-pdf-header-footer', '--generate-pdf-document-outline', `--print-to-pdf=${pdf}`);
  // Chrome can exit with 0 and still print nothing.
  if (!existsSync(pdf)) throw new Error(`${chrome} made no PDF.\n${log}`);
  copyFileSync(pdf, target);
  console.log(target);

  // The nonce lets only this script run.
  const nonce = randomUUID();
  const check = `const page = ${JSON.stringify(printedArea())};\nconst samples = ${JSON.stringify(samples())};\n${asset('check.js', 'utf8')}`;
  writeFileSync(
    printed,
    page.replace(policy, `script-src 'nonce-${nonce}'`).replace(/<\/body>(?![\s\S]*<\/body>)|$/i, () => `<script type="module" nonce="${nonce}">\n${check}</script>\n</body>`),
  );
  const found = /data-problems="([^"]*)"/.exec(run('--virtual-time-budget=5000', '--dump-dom'));
  if (!found) console.log('The layout check did not run, so look at the pages with extra care.');
  else {
    const problems = JSON.parse(decodeURIComponent(found[1]));
    console.log(problems.length > 0 ? `Problems to fix (${problems.length}):\n${problems.map((problem) => `- ${problem}`).join('\n')}` : 'The layout check found no problems.');
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  rmSync(printed, { force: true });
  rmSync(temporary, { recursive: true, force: true, maxRetries: 5 });
}
