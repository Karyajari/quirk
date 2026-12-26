import type { Node } from 'fumadocs-core/page-tree';

export interface NavigationGroup {
  label?: string;
  pages: { title: string; url: string }[];
}

export interface NavigationSection {
  label?: string;
  groups: NavigationGroup[];
}

// shortcut: a folder inside a folder is left out, nest the submenus when one appears.
function pageGroups(nodes: Node[]) {
  const groups: NavigationGroup[] = [{ pages: [] }];
  for (const node of nodes) {
    if (node.type === 'separator') groups.push({ label: String(node.name), pages: [] });
    else if (node.type === 'page') groups.at(-1)!.pages.push({ title: String(node.name), url: node.url });
  }
  return groups.filter((group) => group.pages.length > 0);
}

/** The top pages, then a section for each folder. Separators split a section into groups. */
export function navigationSections(nodes: Node[]): NavigationSection[] {
  const folders = nodes.filter((node) => node.type === 'folder');
  return [{ groups: pageGroups(nodes) }, ...folders.map(({ name, index, children }) => ({ label: String(name), groups: pageGroups(index ? [index, ...children] : children) }))];
}
