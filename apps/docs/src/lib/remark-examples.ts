import { readFileSync } from 'node:fs';
import path from 'node:path';
import { replaceSource } from 'fumadocs-core/mdx-plugins/stringifier';

type File = Parameters<typeof replaceSource>[0];
type Nodes = Parameters<typeof replaceSource>[1];
type Root = Extract<Nodes, { type: 'root' }>;
type Code = Extract<Nodes, { type: 'code' }>;
type RootContent = Root['children'][number];
type Esm = Extract<Nodes, { type: 'mdxjsEsm' }>;

const code = (lang: string, ...file: string[]): Code => ({ type: 'code', lang, value: readFileSync(path.join(process.cwd(), ...file), 'utf8').trimEnd() });

const importDefault = (name: string, from: string): Esm => ({
  type: 'mdxjsEsm',
  value: '',
  data: {
    estree: {
      type: 'Program',
      sourceType: 'module',
      body: [{ type: 'ImportDeclaration', specifiers: [{ type: 'ImportDefaultSpecifier', local: { type: 'Identifier', name } }], source: { type: 'Literal', value: from }, attributes: [] }],
    },
  },
});

/**
 * Renders the example inside `<Preview name="button" />`, adds its source below, and replaces `<TokenSource />` with the
 * token file, so the page, the search index and the Markdown for agents all contain the real code.
 */
export function remarkExamples() {
  return (tree: Root, file: File) => {
    // The Markdown output is made from the authored text, so it needs the code separately.
    const show = (node: RootContent, block: Code) => {
      replaceSource(file, node, `\`\`\`${block.lang}\n${block.value}\n\`\`\``, 'markdown');
      return block;
    };
    const imports: Esm[] = [];
    const content = tree.children.flatMap((node): RootContent[] => {
      if (node.type !== 'mdxJsxFlowElement') return [node];
      if (node.name === 'TokenSource') return [show(node, code('ts', '../../packages/react/src/tokens.stylex.ts'))];
      if (node.name !== 'Preview') return [node];
      const name = node.attributes.find((attribute) => attribute.type === 'mdxJsxAttribute' && attribute.name === 'name')?.value;
      if (typeof name !== 'string') throw new Error('Preview needs a name.');
      // A copy, because the replacement above is dropped for nodes that stay in the tree.
      const block = show(node, code('tsx', 'src/examples', `${name}.tsx`));
      const component = `Example${imports.length}`;
      imports.push(importDefault(component, `@/examples/${name}`));
      return [{ ...node, position: undefined, children: [{ type: 'mdxJsxFlowElement', name: component, attributes: [], children: [] }] }, block];
    });
    tree.children = [...imports, ...content];
  };
}
