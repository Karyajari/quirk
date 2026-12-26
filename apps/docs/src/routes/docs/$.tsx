import { LinkButton } from '@quirk-ui/react/button';
import { Text } from '@quirk-ui/react/text';
import { space, type } from '@quirk-ui/react/tokens.stylex';
import * as stylex from '@stylexjs/stylex';
import { createFileRoute, notFound } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { staticFunctionMiddleware } from '@tanstack/start-static-server-functions';
import { getBreadcrumbItems } from 'fumadocs-core/breadcrumb';
import { findNeighbour, type Item } from 'fumadocs-core/page-tree';
import { Suspense, use } from 'react';
import { mdxComponents } from '@/components/mdx';
import { PageActions } from '@/components/page-actions';
import { PageLink } from '@/components/page-link';
import { CollapsedToc, PageToc } from '@/components/page-toc';
import { socialMeta } from '@/lib/social';
import { docsClient, source } from '@/lib/source';

const styles = stylex.create({
  page: {
    display: 'grid',
    gridTemplateColumns: { default: 'minmax(0, 1fr)', '@media (min-width: 1200px)': 'minmax(0, 1fr) 208px' },
    gap: 56,
    boxSizing: 'border-box',
    maxWidth: 1080,
    marginInline: 'auto',
    paddingBlock: 32,
    paddingInline: { default: 20, '@media (min-width: 768px)': 40 },
  },
  header: { marginBlockEnd: 32 },
  title: { marginBlockEnd: space['--quirk-space-2'] },
  body: { fontSize: type['--quirk-text-lg'], lineHeight: 1.65 },
  pager: { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: space['--quirk-space-3'], marginBlockStart: 56 },
  next: { marginInlineStart: 'auto' },
});

const getPage = createServerFn()
  .validator((slugs: string[]) => slugs)
  .middleware([staticFunctionMiddleware])
  .handler(({ data: slugs }) => {
    const page = source.getPage(slugs);
    if (!page) throw notFound();
    const tree = source.getPageTree();
    const { previous, next } = findNeighbour(tree, page.url);
    const link = (item?: Item) => item && { title: String(item.name), url: item.url };
    return {
      path: page.path,
      url: page.url,
      title: page.data.title,
      description: page.data.description,
      parents: getBreadcrumbItems(page.url, tree, { includeSeparator: true }).map((item) => String(item.name)),
      previous: link(previous),
      next: link(next),
    };
  });

export const Route = createFileRoute('/docs/$')({
  loader: async ({ params }) => {
    const page = await getPage({ data: params._splat?.split('/').filter(Boolean) ?? [] });
    await docsClient.getPage(page.path)?.preload();
    return page;
  },
  head: ({ loaderData }) => ({
    meta: loaderData && socialMeta({ title: `${loaderData.title} | Quirk UI`, description: loaderData.description, url: loaderData.url }),
  }),
  component: () => (
    <Suspense>
      <Page />
    </Suspense>
  ),
});

function Page() {
  const { path, url, title, description, previous, next } = Route.useLoaderData();
  const content = docsClient.getPage(path);
  if (!content) throw new Error(`No content for ${path}.`);
  const { toc } = use(content.load());
  const Content = content.body;
  return (
    <div {...stylex.props(styles.page)}>
      <article>
        <header {...stylex.props(styles.header)}>
          <Text variant="heading1" sx={styles.title}>
            {title}
          </Text>
          <Text variant="secondary" size="lg">
            {description}
          </Text>
          <PageActions url={url} path={path} />
          <CollapsedToc toc={toc} />
        </header>
        <div {...stylex.props(styles.body)}>
          <Content components={mdxComponents} />
        </div>
        <nav aria-label="Previous and next page" {...stylex.props(styles.pager)}>
          {previous && <LinkButton render={<PageLink href={previous.url} />}>Previous: {previous.title}</LinkButton>}
          {next && (
            <LinkButton render={<PageLink href={next.url} />} sx={styles.next}>
              Next: {next.title}
            </LinkButton>
          )}
        </nav>
      </article>
      <PageToc toc={toc} />
    </div>
  );
}
