import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = (file: string) => readFileSync(file, 'utf8');

// The tokens come from the built components. StyleX writes each group on one line, for the root and a class that plain HTML does not use.
const library = read(createRequire(import.meta.url).resolve('@quirk-ui/react/styles.css'));
const tokens = Array.from(library.matchAll(/^(@media .+\{)?:root, \.\w+(\{--quirk-.+\})$/gm), ([, media = '', values]) => `${media}:root${values}`);
const css = `@layer quirk {\n${tokens.join('\n')}\n${read(path.join(root, 'src/quirk.css'))}}\n`;
const missing = new Set(Array.from(css.matchAll(/var\((--quirk-[\w-]+)/g), ([, name]) => name!).filter((name) => !css.includes(`${name}:`)));
if (missing.size > 0) throw new Error(`No value for ${[...missing].join(', ')}`);

mkdirSync(path.join(root, 'dist'), { recursive: true });
writeFileSync(path.join(root, 'dist/quirk.css'), css);
console.log(`Built ${tokens.length} token groups into dist/quirk.css`);
