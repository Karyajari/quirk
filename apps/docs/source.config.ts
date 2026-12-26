import { createHighlights } from 'fumadocs-core/highlight/highlights';
import { defineConfig } from 'fumadocs-mdx/config';
import { remarkAutoTypeTable } from 'fumadocs-typescript';
import convert from 'npm-to-yarn';
import { propsBasePath, propsGenerator } from './src/lib/props';
import { remarkExamples } from './src/lib/remark-examples';

// The same themes as the library's CodeBlock. The default ones have low contrast.
const themes = { light: 'github-light-default', dark: 'github-dark-default' } as const;

const packageManagers = (['npm', 'pnpm', 'yarn', 'bun', 'deno'] as const).map((name) => ({ name, command: (npm: string) => (name === 'npm' ? npm : convert(npm, name)) }));

export default defineConfig({
  mdxOptions: {
    // Code blocks in the language `npm` get a tab for each of these.
    remarkNpmOptions: { packageManagers },
    // The code block component reads the text of the tokens, so they must be elements.
    rehypeCodeOptions: { themes, tokens: 'jsx' },
    remarkPlugins: [remarkExamples, [remarkAutoTypeTable, { generator: propsGenerator, highlighter: createHighlights({ themes }), options: { basePath: propsBasePath } }]],
  },
});
