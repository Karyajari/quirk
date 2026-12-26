import type { SortedResult } from 'fumadocs-core/search';

export interface SearchEntry {
  id: string;
  url: string;
  title: string;
  description?: string;
}

const plain = (markdown: string) => markdown.replaceAll('\\|', '|').replaceAll('`', '').trim();

/** Rows of a prop table arrive as a Markdown table: name, type, description. */
function entry({ id, url, content }: SortedResult): SearchEntry {
  if (!content.startsWith('|')) return { id, url, title: plain(content) };
  const [, name = '', , description = ''] = content.split('\n', 1)[0]!.split(/(?<!\\)\|/).map(plain);
  return { id, url, title: name, description };
}

/** The API lists each page followed by its matches. */
export function groupResults(results: SortedResult[]) {
  const groups: { id: string; label: string; items: SearchEntry[] }[] = [];
  for (const result of results) {
    if (result.type === 'page' || groups.length === 0) {
      // The first breadcrumb is the name of the whole site.
      groups.push({ id: result.id, label: result.breadcrumbs?.slice(1).join(' / ') || 'Guides', items: [] });
    }
    groups.at(-1)!.items.push(entry(result));
  }
  return groups;
}
