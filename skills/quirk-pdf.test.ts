import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

const skill = join(import.meta.dirname, 'quirk-pdf');
const read = (path: string) => readFileSync(join(import.meta.dirname, path), 'utf8');
const folder = mkdtempSync(join(tmpdir(), 'quirk pdf '));
after(() => rmSync(folder, { recursive: true, force: true }));

function render(html: string) {
  writeFileSync(join(folder, 'report.html'), html);
  return spawnSync(process.execPath, [join(skill, 'render.mjs'), 'report.html'], { cwd: folder, encoding: 'utf8' });
}

test('the report uses the same token values as the components', () => {
  const tokens = new Map(Array.from(read('../packages/react/src/tokens.stylex.ts').matchAll(/'(--quirk-[\w-]+)': '(.+)',/g), (match) => [match[1], match[2]]));
  const copies = Array.from(read('quirk-pdf/assets/report.css').matchAll(/^ {2}(--quirk-[\w-]+): (.+);$/gm));
  assert.ok(copies.length > 0);
  for (const [, name, value] of copies) assert.equal(value, tokens.get(name!), name);
});

test('every token the styles use is defined', () => {
  const css = read('quirk-pdf/assets/report.css');
  for (const [, name] of css.matchAll(/var\((--quirk-[\w-]+)/g)) assert.match(css, new RegExp(`^ {2}${name}: `, 'm'));
});

test('SKILL.md lists every icon', () => {
  const list = /^Icons: (.+?)\. /m.exec(read('quirk-pdf/SKILL.md'))![1]!;
  assert.deepEqual(
    Array.from(list.matchAll(/`([\w-]+)`/g), (match) => match[1]),
    Array.from(read('quirk-pdf/assets/icons.svg').matchAll(/<symbol id="i-([\w-]+)"/g), (match) => match[1]),
  );
});

test('prints the template and leaves no other file', () => {
  const result = render(read('quirk-pdf/template.html'));
  assert.equal(result.status, 0, result.stderr);
  assert.equal(readFileSync(join(folder, 'report.pdf')).subarray(0, 5).toString(), '%PDF-');
  assert.deepEqual(readdirSync(folder).sort(), ['report.html', 'report.pdf']);
});

test('names missing icons and images', () => {
  const result = render(read('quirk-pdf/template.html').replace('#i-info', '#i-nope').replace('</body>', '<img src="logo.png" alt=""></body>'));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Not found: #i-nope, logo\.png/);
});
