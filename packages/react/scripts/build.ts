import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import babel from '@babel/core';
import stylexPlugin, { type Rule } from '@stylexjs/babel-plugin';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const require = createRequire(import.meta.url);

rmSync(dist, { recursive: true, force: true });
const tsc = path.join(path.dirname(require.resolve('typescript/package.json')), 'bin/tsc');
execFileSync(process.execPath, [tsc, '-p', 'tsconfig.build.json'], { cwd: root, stdio: 'inherit' });

// StyleX runs on dist, not src: theme identities hash the file path that consumers resolve.
const rules: Rule[] = [];
for (const file of readdirSync(dist).filter((name) => name.endsWith('.js'))) {
  const filename = path.join(dist, file);
  const result = babel.transformSync(readFileSync(filename, 'utf8'), {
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
          unstable_moduleResolution: { type: 'commonJS', rootDir: root },
        },
      ],
    ],
  });
  if (result?.code == null) throw new Error(`StyleX produced no output for ${file}`);
  writeFileSync(filename, `${result.code}\n`);
  rules.push(...((result.metadata as { stylex?: Rule[] }).stylex ?? []));
}

const base = readFileSync(path.join(root, 'src/base.css'), 'utf8');
const css = stylexPlugin.processStylexRules(rules, { useLayers: true });
writeFileSync(path.join(dist, 'styles.css'), `@layer quirk {\n${base}\n${css}\n}\n`);
// TypeScript 6+ checks side-effect imports, so the stylesheet needs a declaration.
writeFileSync(path.join(dist, 'styles.css.d.ts'), 'export {};\n');
console.log(`Built ${rules.length} style rules into dist/styles.css`);
