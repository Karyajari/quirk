import { llms, loader } from 'fumadocs-core/source';
import { defineDocs } from 'fumadocs-mdx/macro';

const docs = defineDocs({ dir: 'content/docs' });

/** The compiled pages, for the browser. */
export const docsClient = docs.client();

export const source = loader(docs.toFumadocsSource(), { baseUrl: '/docs' });

export const docsLlms = llms(source, {
  async renderPage(page) {
    const text = await page.data.getText('processed');
    // The tables are padded for humans, which doubles the size for agents.
    const compact = text.replace(/^\|.*\|$/gm, (row) => row.replace(/ {2,}/g, ' ').replace(/-{4,}/g, '---'));
    return `# ${page.data.title} (${page.url})\n\n${page.data.description}\n\n${compact}`;
  },
});
