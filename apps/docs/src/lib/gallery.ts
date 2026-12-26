import type { NavigationGroup } from './navigation';

/** Every example with the page it belongs to, in the order of the navigation: `date-picker-range` is on the page `date-picker`. */
export function galleryItems(groups: NavigationGroup[], examples: string[]) {
  const pages = groups.flatMap((group) => group.pages).map((page) => ({ ...page, slug: page.url.split('/').at(-1)! }));
  const pageOf = (example: string) =>
    pages.filter(({ slug }) => example === slug || example.startsWith(`${slug}-`)).sort((a, b) => b.slug.length - a.slug.length)[0];
  return pages.flatMap((page) =>
    examples
      .filter((example) => pageOf(example) === page)
      .sort()
      .map((example) => ({ example, url: page.url, title: page.title, variant: example.slice(page.slug.length + 1) })),
  );
}
