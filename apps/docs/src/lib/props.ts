import path from 'node:path';
import { createGenerator, type Generator } from 'fumadocs-typescript';

const library = path.resolve(process.cwd(), '../../packages/react');
const generator = createGenerator({ tsconfigPath: path.join(library, 'tsconfig.json') });

export const propsBasePath = path.join(library, 'src');

/** Leaves out the hundreds of attributes every HTML element accepts. The page text mentions them once. */
export const propsGenerator: Generator = {
  ...generator,
  async generateTypeTable(props, options) {
    const inherited = new Set<string>();
    const docs = await generator.generateTypeTable(props, {
      ...options,
      transform(entry, _type, symbol) {
        const files = symbol.declarations?.map((declaration) => String(declaration.path)) ?? [];
        // Children matter for composition, and their declaration is always React's.
        if (files.length > 0 && entry.name !== 'children' && files.every((file) => file.includes('/@types/react/'))) inherited.add(entry.name);
      },
    });
    if (docs.length === 0) throw new Error(`No props found for ${props.name} in ${props.path}.`);
    // The page has a heading for each table, so the Markdown output needs no second one.
    return docs.map((doc) => ({ ...doc, name: '', entries: doc.entries.filter((entry) => !inherited.has(entry.name)) }));
  },
};
