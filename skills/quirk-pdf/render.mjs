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

const asset = (name) => readFileSync(join(import.meta.dirname, 'assets', name), 'utf8');

const html = readFileSync(source, 'utf8');
if (!/<title>[^<]*[^<\s][^<]*<\/title>/i.test(html) || !/<head>/i.test(html) || !/<body[^>]*>/i.test(html)) fail('The report needs <head>, <body> and a <title>. Start from template.html.');

// The nonce lets only the skill's own scripts run.
const nonce = randomUUID();
const styles = `${asset('fonts.html')}${asset('styles.html').replace('<script>', `<script nonce="${nonce}">`)}`;
const page = styles.replace('<meta charset="utf-8">', (tag) => `${tag}\n<meta http-equiv="Content-Security-Policy" content="script-src 'nonce-${nonce}'">`) + html;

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

/** Pixels between the page margins of styles.html. */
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
if (!chrome) fail('No Chrome, Edge or Chromium found. Set CHROME_PATH to its program file, or follow "Without Node or Chrome" in SKILL.md.');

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

  const check = `const page = ${JSON.stringify(printedArea())};\nconst samples = ${JSON.stringify(samples())};\n${asset('check.js')}`;
  writeFileSync(printed, `${page}\n<script type="module" nonce="${nonce}">\n${check}</script>`);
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
