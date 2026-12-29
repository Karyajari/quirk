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
  const copies = Array.from(read('quirk-pdf/assets/styles.html').matchAll(/^ {2}(--quirk-[\w-]+): (.+);$/gm));
  assert.ok(copies.length > 0);
  for (const [, name, value] of copies) assert.equal(value, tokens.get(name!), name);
});

test('every token the styles use is defined', () => {
  const css = read('quirk-pdf/assets/styles.html');
  for (const [, name] of css.matchAll(/var\((--quirk-[\w-]+)/g)) assert.match(css, new RegExp(`^ {2}${name}: `, 'm'));
});

test('SKILL.md lists every icon', () => {
  const list = /^Icons: (.+?)\. /m.exec(read('quirk-pdf/SKILL.md'))![1]!;
  assert.deepEqual(
    Array.from(list.matchAll(/`([\w-]+)`/g), (match) => match[1]),
    Array.from(read('quirk-pdf/assets/styles.html').matchAll(/<symbol id="i-([\w-]+)"/g), (match) => match[1]),
  );
});

test('prints the template and leaves no other file', () => {
  const result = render(read('quirk-pdf/template.html'));
  assert.equal(result.status, 0, result.stderr);
  assert.equal(readFileSync(join(folder, 'report.pdf')).subarray(0, 5).toString(), '%PDF-');
  assert.deepEqual(readdirSync(folder).sort(), ['report.html', 'report.pdf']);
});

/** The body of the template, replaced. */
const report = (body: string) => read('quirk-pdf/template.html').replace(/<body>[\s\S]*<\/body>/, () => `<body>${body}</body>`);

test('the examples in DIAGRAMS.md have no layout problems', () => {
  const examples = Array.from(read('quirk-pdf/DIAGRAMS.md').matchAll(/```html\n([\s\S]*?)```/g), (match) => match[1]);
  assert.ok(examples.length > 0);
  assert.match(render(report(examples.join(''))).stdout, /found no problems/);
});

test('the layout check reports what a page image hides', () => {
  // A plain card instead of a figure, which is an easy mistake.
  const figure = `<div class="card"><div class="card-body"><svg viewBox="0 0 620 60">
    <rect class="box" x="1" y="1" width="60" height="50"/><text x="31" y="30">Much too long</text>
    <rect class="box" x="400" y="1" width="60" height="50"/><path class="arrow" d="M61 26 H430"/><text x="250" y="30">Crossed</text>
  </svg></div></div>`;
  const table = `<div class="card"><div class="card-body"><table>${'<tr><td>Row</td></tr>'.repeat(30)}<tr><td>${'x'.repeat(200)}</td></tr></table></div></div>`;
  const { stdout } = render(report(`<script>document.body.innerHTML = ''</script>${figure}<h2 class="new-page">Early</h2>${table}<p>${'word '.repeat(90)}</p><p>One or two sentences.</p>`));
  for (const problem of [/"Much too long" is wider/, /arrow runs through "Crossed"/, /arrow d="M61 26 H430" runs into a box/, /before "Early" is only/, /longer than half a page/, /wider than the page/, /90 words in one paragraph/, /Sample text/]) {
    assert.match(stdout, problem);
  }
});

test('names missing icons and images', () => {
  const result = render(read('quirk-pdf/template.html').replace('#i-info', '#i-nope').replace('</body>', '<img src="logo.png" alt=""></body>'));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Not found: #i-nope, logo\.png/);
});
