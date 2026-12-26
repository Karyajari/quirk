import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from '@quirk-ui/react/collapsible';
import { TableOfContents, TableOfContentsItem } from '@quirk-ui/react/table-of-contents';
import * as stylex from '@stylexjs/stylex';
import { AnchorProvider, useActiveAnchor, type TOCItemType } from 'fumadocs-core/toc';

const WIDE = '@media (min-width: 1200px)';

const styles = stylex.create({
  wide: { display: { default: 'none', [WIDE]: 'block' }, position: 'sticky', top: 90, alignSelf: 'start', maxHeight: 'calc(100svh - 122px)', overflowY: 'auto' },
  narrow: { display: { default: 'block', [WIDE]: 'none' }, marginBlockStart: 24 },
  // The list has its own line.
  panel: { borderInlineStartWidth: 0, paddingInlineStart: 0 },
});

function Items({ toc, title }: { toc: TOCItemType[]; title?: string }) {
  const activeId = useActiveAnchor();
  return (
    <TableOfContents title={title} aria-label="On this page">
      {toc.map((item) => (
        <TableOfContentsItem key={item.url} href={item.url} active={item.url === `#${activeId}`} depth={item.depth > 2 ? 2 : 1}>
          {item.title}
        </TableOfContentsItem>
      ))}
    </TableOfContents>
  );
}

/** Beside the page on wide screens. */
export function PageToc({ toc }: { toc: TOCItemType[] }) {
  return (
    <AnchorProvider toc={toc} single>
      <div {...stylex.props(styles.wide)}>
        <Items toc={toc} title="On this page" />
      </div>
    </AnchorProvider>
  );
}

/** Above the text on narrow screens. */
export function CollapsedToc({ toc }: { toc: TOCItemType[] }) {
  return (
    <AnchorProvider toc={toc} single>
      <Collapsible sx={styles.narrow}>
        <CollapsibleTrigger>On this page</CollapsibleTrigger>
        <CollapsiblePanel sx={styles.panel}>
          <Items toc={toc} />
        </CollapsiblePanel>
      </Collapsible>
    </AnchorProvider>
  );
}
