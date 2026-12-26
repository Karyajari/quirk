import { Banner } from '@quirk-ui/react/banner';
import { Badge } from '@quirk-ui/react/badge';
import { Card as QuirkCard, CardBody } from '@quirk-ui/react/card';
import { CodeBlock } from '@quirk-ui/react/code-block';
import { Grid } from '@quirk-ui/react/grid';
import { Link } from '@quirk-ui/react/link';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@quirk-ui/react/table';
import { Tab, Tabs, TabsList, TabsPanel } from '@quirk-ui/react/tabs';
import { Text } from '@quirk-ui/react/text';
import { colors, radius, space, type } from '@quirk-ui/react/tokens.stylex';
import * as stylex from '@stylexjs/stylex';
import type { MDXComponents } from 'mdx/types';
import { Children, createContext, isValidElement, useContext, type ComponentProps, type ReactNode } from 'react';
import { usePackageManager } from '@/lib/package-manager';
import { PageLink } from './page-link';
import { Preview } from './preview';

const styles = stylex.create({
  // The bar at the top would cover a heading that was jumped to.
  h2: { marginBlockStart: 48, marginBlockEnd: 16, scrollMarginTop: 82 },
  h3: { marginBlockStart: 32, marginBlockEnd: 12, scrollMarginTop: 82, fontSize: type['--quirk-text-xl'] },
  anchor: { color: 'inherit', textDecorationLine: { default: 'none', ':hover': 'underline' }, textDecorationThickness: 1, textUnderlineOffset: '0.2em' },
  paragraph: { marginBlockStart: { default: 16, ':first-child': 0 }, marginBlockEnd: { default: 16, ':last-child': 0 } },
  list: { marginBlock: 16, paddingInlineStart: 24 },
  item: { marginBlock: 6 },
  code: { paddingBlock: 2, paddingInline: 5, borderRadius: radius['--quirk-radius-sm'], fontFamily: type['--quirk-font-mono'], fontSize: '0.875em', overflowWrap: 'anywhere', backgroundColor: colors['--quirk-tint'], boxShadow: `inset 0 0 0 1px ${colors['--quirk-line']}` },
  block: { marginBlock: 16 },
  // The tabs are the header of the code block, so they have the frame.
  tabs: { gap: 0, marginBlock: 16, borderRadius: radius['--quirk-radius-md'], backgroundColor: colors['--quirk-base'], boxShadow: `0 0 0 1px ${colors['--quirk-fill']}` },
  tabsList: { paddingInline: 4 },
  tab: { fontSize: type['--quirk-text-sm'] },
  tabBlock: { boxShadow: 'none' },
  frame: { marginBlock: 16, overflowX: 'auto', borderRadius: radius['--quirk-radius-lg'], boxShadow: `0 0 0 1px ${colors['--quirk-line']}`, outline: { default: 'none', ':focus-visible': `2px solid ${colors['--quirk-brand']}` } },
  props: { minWidth: 640 },
  cell: { verticalAlign: 'top' },
  name: { whiteSpace: 'nowrap' },
  type: { width: '32%' },
  row: { scrollMarginTop: 82 },
  description: { color: colors['--quirk-text-subtle'] },
  card: { display: 'block', borderRadius: radius['--quirk-radius-xl'], color: 'inherit', textDecoration: 'none', outline: { default: 'none', ':focus-visible': `2px solid ${colors['--quirk-brand']}` } },
  cardBody: { fontSize: type['--quirk-text-base'], fontWeight: 500, backgroundColor: { default: colors['--quirk-base'], ':hover': colors['--quirk-tint'] } },
  deprecated: { marginInlineStart: space['--quirk-space-2'] },
});

function Heading({ level, id, children }: { level: 2 | 3; id?: string; children?: ReactNode }) {
  return (
    <Text variant={`heading${level}`} id={id} sx={level === 2 ? styles.h2 : styles.h3}>
      <a href={`#${id}`} {...stylex.props(styles.anchor)}>
        {children}
      </a>
    </Text>
  );
}

function Anchor({ href = '', children }: ComponentProps<'a'>) {
  if (href.startsWith('/docs')) return <Link render={<PageLink href={href} />}>{children}</Link>;
  return (
    <Link external={/^https?:/.test(href)} href={href}>
      {children}
    </Link>
  );
}

const Code = ({ children }: { children?: ReactNode }) => <code {...stylex.props(styles.code)}>{children}</code>;

function textOf(node: ReactNode): string {
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return typeof node === 'string' || typeof node === 'number' ? String(node) : '';
}

const InTabsContext = createContext(false);

/** One command for several package managers. All of them on the site switch together. */
function PackageTabs({ children }: { children: ReactNode }) {
  const [manager, choose] = usePackageManager();
  return (
    <InTabsContext value>
      <Tabs variant="underline" value={manager} onValueChange={choose} sx={styles.tabs}>
        {children}
      </Tabs>
    </InTabsContext>
  );
}

/** Fenced code, highlighted while the page is built. */
function Pre({ title, children }: ComponentProps<'pre'>) {
  const isInTabs = useContext(InTabsContext);
  const code = Children.toArray(children).find(isValidElement<{ children?: ReactNode }>)?.props.children;
  return (
    <CodeBlock code={textOf(code)} title={title} sx={isInTabs ? styles.tabBlock : styles.block}>
      {code}
    </CodeBlock>
  );
}

function ScrollFrame({ label, children }: { label: string; children: ReactNode }) {
  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- keyboard users need focus to scroll a wide table.
    <div tabIndex={0} role="group" aria-label={label} {...stylex.props(styles.frame)}>
      {children}
    </div>
  );
}

interface PropNode {
  description?: ReactNode;
  typeDescription?: ReactNode;
  default?: ReactNode;
  required?: boolean;
  deprecated?: boolean;
}

/** Rendered for `<auto-type-table>`. Search results link to the row ids. */
function TypeTable({ id, type: props }: { id: string; type: Record<string, PropNode> }) {
  return (
    <ScrollFrame label="Props">
      <Table sx={styles.props}>
        <TableHeader size="compact">
          <TableRow>
            <TableHead>Prop</TableHead>
            <TableHead sx={styles.type}>Type</TableHead>
            <TableHead>Description</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Object.entries(props).map(([name, prop]) => (
            <TableRow key={name} id={`${id}-${name}`} sx={styles.row}>
              <TableCell sx={[styles.cell, styles.name]}>
                <Code>{prop.required ? name : `${name}?`}</Code>
                {prop.deprecated && (
                  <Badge variant="warning" sx={styles.deprecated}>
                    Deprecated
                  </Badge>
                )}
              </TableCell>
              <TableCell sx={styles.cell}>{prop.typeDescription}</TableCell>
              <TableCell sx={[styles.cell, styles.description]}>
                {prop.description}
                {prop.default && <div>Default: {prop.default}</div>}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ScrollFrame>
  );
}

export const mdxComponents: MDXComponents = {
  h2: (props) => <Heading level={2} {...props} />,
  h3: (props) => <Heading level={3} {...props} />,
  p: ({ children }) => <p {...stylex.props(styles.paragraph)}>{children}</p>,
  ul: ({ children }) => <ul {...stylex.props(styles.list)}>{children}</ul>,
  ol: ({ children }) => <ol {...stylex.props(styles.list)}>{children}</ol>,
  li: ({ children }) => <li {...stylex.props(styles.item)}>{children}</li>,
  a: Anchor,
  code: Code,
  pre: Pre,
  CodeBlockTabs: PackageTabs,
  CodeBlockTabsList: ({ children }: { children: ReactNode }) => (
    <TabsList aria-label="Package manager" sx={styles.tabsList}>
      {children}
    </TabsList>
  ),
  CodeBlockTabsTrigger: ({ value, children }: { value: string; children: ReactNode }) => (
    <Tab value={value} sx={styles.tab}>
      {children}
    </Tab>
  ),
  CodeBlockTab: ({ value, children }: { value: string; children: ReactNode }) => <TabsPanel value={value}>{children}</TabsPanel>,
  table: ({ children }) => (
    <ScrollFrame label="Table">
      <Table>{children}</Table>
    </ScrollFrame>
  ),
  thead: ({ children }) => <TableHeader size="compact">{children}</TableHeader>,
  tbody: ({ children }) => <TableBody>{children}</TableBody>,
  tr: ({ children }) => <TableRow>{children}</TableRow>,
  th: ({ children }) => <TableHead>{children}</TableHead>,
  td: ({ children }) => <TableCell>{children}</TableCell>,
  Callout: ({ type: tone, children }: { type?: 'warn'; children: ReactNode }) => (
    <Banner variant={tone === 'warn' ? 'warning' : 'info'} sx={styles.block}>
      {children}
    </Banner>
  ),
  Cards: ({ children }: { children: ReactNode }) => (
    <Grid columns={2} gap="sm" sx={styles.block}>
      {children}
    </Grid>
  ),
  Card: ({ title, href }: { title: string; href: string }) => (
    <PageLink href={href} {...stylex.props(styles.card)}>
      <QuirkCard>
        <CardBody sx={styles.cardBody}>{title}</CardBody>
      </QuirkCard>
    </PageLink>
  ),
  TypeTable,
  Preview,
};
