import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import babel from '@babel/core';
import stylexPlugin, { type Rule } from '@stylexjs/babel-plugin';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const require = createRequire(import.meta.url);

// Uncompiled files stay out of dist, because a running dev server would load and keep them.
const temp = path.join(root, '.tmp');
const compiled = path.join(temp, 'dist');
rmSync(temp, { recursive: true, force: true });
mkdirSync(temp);
// Theme identities hash the package name and the path inside the package, so the copy needs the same ones as dist.
copyFileSync(path.join(root, 'package.json'), path.join(temp, 'package.json'));
const tsc = path.join(path.dirname(require.resolve('typescript/package.json')), 'bin/tsc');
execFileSync(process.execPath, [tsc, '-p', 'tsconfig.build.json', '--outDir', compiled], { cwd: root, stdio: 'inherit' });

const rules: Rule[] = [];
const output = new Map<string, string>();
for (const file of readdirSync(compiled)) {
  const filename = path.join(compiled, file);
  const code = readFileSync(filename, 'utf8');
  if (!file.endsWith('.js')) {
    output.set(file, code);
    continue;
  }
  const result = babel.transformSync(code, {
    filename,
    babelrc: false,
    configFile: false,
    plugins: [
      [
        stylexPlugin,
        {
          dev: false,
          // A distinct prefix keeps an app's atomic classes from outranking the library's state styles.
          classNamePrefix: 'q',
          unstable_moduleResolution: { type: 'commonJS', rootDir: temp },
        },
      ],
    ],
  });
  if (result?.code == null) throw new Error(`StyleX produced no output for ${file}`);
  output.set(file, `${result.code}\n`);
  rules.push(...((result.metadata as { stylex?: Rule[] }).stylex ?? []));
}

const base = readFileSync(path.join(root, 'src/base.css'), 'utf8');
const css = stylexPlugin.processStylexRules(rules, { useLayers: true });
output.set('styles.css', `@layer quirk {\n${base}\n${css}\n}\n`);
// TypeScript 6+ checks side-effect imports, so the stylesheet needs a declaration.
output.set('styles.css.d.ts', 'export {};\n');

rmSync(temp, { recursive: true });
mkdirSync(dist, { recursive: true });
for (const [file, content] of output) {
  const target = path.join(dist, file);
  if (!existsSync(target) || readFileSync(target, 'utf8') !== content) writeFileSync(target, content);
}
for (const file of readdirSync(dist)) if (!output.has(file)) rmSync(path.join(dist, file), { recursive: true });
console.log(`Built ${rules.length} style rules into dist/styles.css`);
