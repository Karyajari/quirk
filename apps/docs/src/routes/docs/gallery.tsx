import { Text } from '@quirk-ui/react/text';
import { colors, space, type } from '@quirk-ui/react/tokens.stylex';
import * as stylex from '@stylexjs/stylex';
import { createFileRoute } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { staticFunctionMiddleware } from '@tanstack/start-static-server-functions';
import { useEffect, useRef, type ComponentType, type MouseEvent } from 'react';
import { PageLink } from '@/components/page-link';
import { Preview } from '@/components/preview';
import { galleryItems } from '@/lib/gallery';
import { stackItems } from '@/lib/masonry';
import { navigationSections } from '@/lib/navigation';
import { socialMeta } from '@/lib/social';
import { source } from '@/lib/source';

const examples = Object.fromEntries(
  Object.entries(import.meta.glob<ComponentType>('../../examples/*.tsx', { eager: true, import: 'default' })).map(([path, Example]) => [path.split('/').at(-1)!.replace('.tsx', ''), Example]),
);

const styles = stylex.create({
  page: { boxSizing: 'border-box', maxWidth: 1920, marginInline: 'auto', paddingBlock: 32, paddingInline: { default: 20, '@media (min-width: 768px)': 32 } },
  title: { marginBlockEnd: space['--quirk-space-2'] },
  lead: { marginBlockEnd: 32 },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))',
    alignItems: 'start',
    columnGap: 16,
    // `stackItems` sets the attribute. Without scripts, this stays an ordinary grid.
    rowGap: { default: 16, ':is([data-columns])': 0 },
    gridAutoRows: { default: 'auto', ':is([data-columns])': '1px' },
    gridAutoFlow: { default: 'row', ':is([data-columns])': 'dense' },
  },
  item: { margin: 0, minWidth: 0 },
  caption: { paddingBlock: space['--quirk-space-2'], paddingInline: space['--quirk-space-1'], fontSize: type['--quirk-text-base'], lineHeight: '20px', color: colors['--quirk-text-subtle'] },
  link: { color: { default: colors['--quirk-text'], ':hover': colors['--quirk-text-link'] }, textDecoration: 'none', outlineColor: colors['--quirk-brand'] },
});

const getItems = createServerFn()
  .validator((names: string[]) => names)
  .middleware([staticFunctionMiddleware])
  .handler(({ data }) =>
    galleryItems(
      navigationSections(source.getPageTree().children).flatMap(({ label, groups }) => (label === 'Components' ? groups : [])),
      data,
    ),
  );

export const Route = createFileRoute('/docs/gallery')({
  loader: () => getItems({ data: Object.keys(examples) }),
  staleTime: Infinity,
  head: () => ({ meta: socialMeta({ title: 'Gallery | Quirk UI', description: 'Every Quirk UI component, live on one page.' }) }),
  component: Gallery,
});

/** Placeholder links in the examples would scroll the page back to the top. */
const ignorePlaceholderLinks = (event: MouseEvent) => {
  if ((event.target as Element).closest('a[href="#"]')) event.preventDefault();
};

function Gallery() {
  const items = Route.useLoaderData();
  const grid = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = grid.current!;
    const observer = new ResizeObserver(() => stackItems(element));
    for (const target of [element, ...element.children]) observer.observe(target);
    return () => observer.disconnect();
  }, []);
  return (
    <div {...stylex.props(styles.page)}>
      <Text variant="heading1" sx={styles.title}>
        Gallery
      </Text>
      <Text variant="secondary" size="lg" sx={styles.lead}>
        Every component, live. Select a name to read its docs.
      </Text>
      <div ref={grid} role="presentation" onClickCapture={ignorePlaceholderLinks} suppressHydrationWarning {...stylex.props(styles.grid)}>
        {items.map(({ example, url, title, variant }) => {
          const Example = examples[example]!;
          return (
            <figure key={example} suppressHydrationWarning {...stylex.props(styles.item)}>
              <Preview name={example} page={example === 'sidebar'}>
                <Example />
              </Preview>
              <figcaption {...stylex.props(styles.caption)}>
                <PageLink href={url} {...stylex.props(styles.link)}>
                  {title}
                </PageLink>
                {variant && ` ${variant}`}
              </figcaption>
            </figure>
          );
        })}
      </div>
      {/* Stacks the items before the first paint. Browsers only run it from the page they load, and React complains about scripts it renders later. */}
      <script type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `(${stackItems.toString()})(document.currentScript.previousElementSibling)` }} />
    </div>
  );
}
