import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { eject, EjectError, listComponents, rewriteImports } from '../src/eject.ts';

const BUTTON = `import * as stylex from '@stylexjs/stylex';
import { Button as Base } from '@base-ui/react/button';
import { Loader } from './loader.js';
import { colors } from './tokens.stylex.js';
export const Button = [stylex, Base, Loader, colors];
`;
let cwd: string;

beforeEach(() => {
  cwd = mkdtempSync(path.join(tmpdir(), 'quirk-cli-'));
  const library = path.join(cwd, 'node_modules/@quirk-ui/react');
  mkdirSync(path.join(library, 'src'), { recursive: true });
  writeFileSync(path.join(cwd, 'package.json'), JSON.stringify({ dependencies: { '@quirk-ui/react': '1', '@stylexjs/stylex': '1' } }));
  writeFileSync(path.join(library, 'package.json'), JSON.stringify({ name: '@quirk-ui/react' }));
  writeFileSync(path.join(library, 'src/button.tsx'), BUTTON);
  writeFileSync(path.join(library, 'src/loader.tsx'), 'export const Loader = 1;');
  writeFileSync(path.join(library, 'src/tokens.stylex.ts'), 'export const colors = {};');
});
afterEach(() => rmSync(cwd, { recursive: true, force: true }));

test('lists components but not helpers', () => {
  assert.deepEqual(listComponents(cwd), ['button', 'loader']);
});

test('copies only the requested component and rewrites sibling imports', () => {
  const result = eject(['button'], { cwd, dir: 'src/ui' });
  const code = readFileSync(path.join(cwd, 'src/ui/button.tsx'), 'utf8');
  assert.match(code, /from '@quirk-ui\/react\/loader'/);
  assert.match(code, /from '@quirk-ui\/react\/tokens\.stylex'/);
  assert.match(code, /from '@base-ui\/react\/button'/);
  assert.equal(existsSync(path.join(cwd, 'src/ui/loader.tsx')), false);
  assert.deepEqual(result, { written: ['src/ui/button.tsx'], missingDependencies: ['@base-ui/react'], needsStyleX: true });
});

test('refuses to overwrite, and writes nothing when one of several files exists', () => {
  mkdirSync(path.join(cwd, 'ui'));
  writeFileSync(path.join(cwd, 'ui/button.tsx'), 'mine');
  assert.throws(() => eject(['loader', 'button'], { cwd, dir: 'ui' }), EjectError);
  assert.equal(readFileSync(path.join(cwd, 'ui/button.tsx'), 'utf8'), 'mine');
  assert.equal(existsSync(path.join(cwd, 'ui/loader.tsx')), false);
  eject(['button'], { cwd, dir: 'ui', force: true });
  assert.notEqual(readFileSync(path.join(cwd, 'ui/button.tsx'), 'utf8'), 'mine');
});

test('rejects unknown names, including path traversal', () => {
  assert.throws(() => eject(['nope'], { cwd, dir: 'ui' }), /Unknown component: nope/);
  assert.throws(() => eject(['../../../package'], { cwd, dir: 'ui' }), EjectError);
});

test('reports a missing library', () => {
  rmSync(path.join(cwd, 'node_modules'), { recursive: true });
  assert.throws(() => listComponents(cwd), /is not installed/);
});

test('rewrites type, side-effect and dynamic imports', () => {
  assert.equal(rewriteImports(`import type { A } from "./a.js"`), `import type { A } from "@quirk-ui/react/a"`);
  assert.equal(rewriteImports(`import './b.js'`), `import '@quirk-ui/react/b'`);
  assert.equal(rewriteImports(`import('./c.js')`), `import('@quirk-ui/react/c')`);
});
