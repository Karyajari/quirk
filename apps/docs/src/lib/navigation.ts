import type { Folder, Node } from 'fumadocs-core/page-tree';

export interface NavigationGroup {
  label?: string;
  pages: { title: string; url: string }[];
}

export interface NavigationSection {
  label?: string;
  groups: NavigationGroup[];
}

const isSection = (node: Node) => node.type === 'folder' && node.children.some(({ type }) => type === 'separator');

function pageGroups(nodes: Node[]) {
  const groups: NavigationGroup[] = [{ pages: [] }];
  for (const node of nodes) {
    if (node.type === 'separator') groups.push({ label: String(node.name), pages: [] });
    else if (node.type === 'page') groups.at(-1)!.pages.push({ title: String(node.name), url: node.url });
    // The empty group is for the pages after the folder.
    else if (!isSection(node)) groups.push({ label: String(node.name), pages: folderGroups(node).flatMap(({ pages }) => pages) }, { pages: [] });
  }
  return groups.filter((group) => group.pages.length > 0);
}

const folderGroups = ({ index, children }: Folder) => pageGroups(index ? [index, ...children] : children);

/** The top pages, then a section for each folder with separators, which split it into groups. A folder without separators is a group between the top pages. */
export function navigationSections(nodes: Node[]): NavigationSection[] {
  const sections = nodes.filter((node) => node.type === 'folder').filter(isSection);
  return [{ groups: pageGroups(nodes) }, ...sections.map((folder) => ({ label: String(folder.name), groups: folderGroups(folder) }))];
}
