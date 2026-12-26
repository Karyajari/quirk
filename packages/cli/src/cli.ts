#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { eject, EjectError, listComponents } from './eject.ts';

const DEFAULT_DIR = 'src/components/quirk';
const HELP = `Usage: quirk eject [component...] [options]

Copies component source from the installed @quirk-ui/react into your project.
Run without a component name to list what is available.

Options:
  -d, --dir <path>  Output directory (default: ${DEFAULT_DIR})
  -f, --force       Overwrite existing files
  -h, --help        Show this help`;

function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      dir: { type: 'string', short: 'd', default: DEFAULT_DIR },
      force: { type: 'boolean', short: 'f', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });
  const [command, ...names] = positionals;
  if (values.help || command === undefined) return console.log(HELP);
  if (command !== 'eject') throw new EjectError(`Unknown command: ${command}\n\n${HELP}`);

  const cwd = process.cwd();
  if (names.length === 0) return console.log(listComponents(cwd).join('\n'));

  const result = eject(names, { cwd, dir: values.dir, force: values.force });
  for (const file of result.written) console.log(`Wrote ${file}`);
  if (result.missingDependencies.length > 0) {
    console.log(`\nInstall the packages these files import:\n  ${result.missingDependencies.join(' ')}`);
  }
  if (result.needsStyleX) {
    console.log(
      '\nNo StyleX compiler found. Ejected files have no styles until you add one:\n' +
        '  Vite     @stylexjs/unplugin        https://stylexjs.com/docs/learn/installation/vite\n' +
        '  Next.js  @stylexjs/postcss-plugin  https://stylexjs.com/docs/learn/installation/nextjs',
    );
  }
}

try {
  main();
} catch (error) {
  const isUsageError = error instanceof EjectError || (error instanceof TypeError && 'code' in error);
  console.error(isUsageError ? (error as Error).message : error);
  process.exitCode = 1;
}
