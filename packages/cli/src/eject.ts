import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const LIBRARY = '@quirk-ui/react';
const STYLEX_COMPILERS = ['@stylexjs/postcss-plugin', '@stylexjs/unplugin', '@stylexjs/babel-plugin', '@stylexjs/rollup-plugin', '@stylexjs/webpack-plugin', '@stylexjs/cli'];

export class EjectError extends Error {}

export interface EjectResult {
  /** Files written, relative to the project root. */
  written: string[];
  /** Packages the ejected files import that the project does not list. */
  missingDependencies: string[];
  /** True when no StyleX compiler is listed, so the ejected styles would never be generated. */
  needsStyleX: boolean;
}

function librarySource(cwd: string): string {
  try {
    const manifest = createRequire(path.join(cwd, 'package.json')).resolve(`${LIBRARY}/package.json`);
    return path.join(path.dirname(manifest), 'src');
  } catch {
    throw new EjectError(`${LIBRARY} is not installed in ${cwd}. Install it first, then run this again.`);
  }
}

export function listComponents(cwd: string): string[] {
  return readdirSync(librarySource(cwd))
    .filter((file) => file.endsWith('.tsx'))
    .map((file) => file.slice(0, -'.tsx'.length))
    .sort();
}

/** Points sibling imports at the installed package, so only the requested file is copied. */
export function rewriteImports(source: string): string {
  return source.replace(/((?:from|import)\s*\(?\s*)(['"])\.\/([^'"]+?)\.js\2/g, `$1$2${LIBRARY}/$3$2`);
}

function importedPackages(source: string): string[] {
  const specifiers = [...source.matchAll(/(?:from|import)\s*\(?\s*['"]([^'".][^'"]*)['"]/g)].map((match) => match[1] ?? '');
  return specifiers.map((specifier) => specifier.split('/').slice(0, specifier.startsWith('@') ? 2 : 1).join('/'));
}

export function eject(names: string[], options: { cwd: string; dir: string; force?: boolean }): EjectResult {
  const { cwd, dir, force = false } = options;
  const source = librarySource(cwd);
  const available = listComponents(cwd);

  const unknown = names.filter((name) => !available.includes(name));
  if (unknown.length > 0) {
    throw new EjectError(`Unknown component: ${unknown.join(', ')}.\nAvailable: ${available.join(', ')}`);
  }

  const files = names.map((name) => ({ name, target: path.resolve(cwd, dir, `${name}.tsx`) }));
  const existing = files.filter(({ target }) => existsSync(target)).map(({ target }) => path.relative(cwd, target));
  if (existing.length > 0 && !force) {
    throw new EjectError(`Already exists: ${existing.join(', ')}.\nNothing was written. Pass --force to overwrite.`);
  }

  const packages = new Set<string>();
  for (const { name, target } of files) {
    const code = rewriteImports(readFileSync(path.join(source, `${name}.tsx`), 'utf8'));
    for (const dependency of importedPackages(code)) packages.add(dependency);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, code);
  }

  const manifest = JSON.parse(readFileSync(path.join(cwd, 'package.json'), 'utf8')) as Record<string, Record<string, string> | undefined>;
  const installed = { ...manifest.dependencies, ...manifest.devDependencies, ...manifest.peerDependencies };

  return {
    written: files.map(({ target }) => path.relative(cwd, target)),
    missingDependencies: [...packages].filter((dependency) => !(dependency in installed)).sort(),
    needsStyleX: !STYLEX_COMPILERS.some((compiler) => compiler in installed),
  };
}
