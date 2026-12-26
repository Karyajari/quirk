'use client';

import * as stylex from '@stylexjs/stylex';
import { createContext, useContext, type ComponentProps } from 'react';
import { styleProps, type Styled } from './style-props.js';
import { colors, space, type } from './tokens.stylex.js';

const CompactContext = createContext(false);

const styles = stylex.create({
  root: {
    isolation: 'isolate',
    width: '100%',
    borderCollapse: 'separate',
    borderSpacing: 0,
    textAlign: 'start',
    fontSize: type['--quirk-text-base'],
    lineHeight: 1.5,
    color: colors['--quirk-text'],
  },
  fixed: { tableLayout: 'fixed' },
  row: { backgroundColor: { default: colors['--quirk-base'], ':nth-child(even)': colors['--quirk-elevated'] } },
  selected: { backgroundColor: { default: colors['--quirk-tint'], ':nth-child(even)': colors['--quirk-tint'] } },
  head: {
    padding: space['--quirk-space-3'],
    textAlign: 'start',
    fontSize: type['--quirk-text-base'],
    fontWeight: 600,
    backgroundColor: colors['--quirk-base'],
    borderBottomWidth: 1,
    borderBottomStyle: 'solid',
    borderBottomColor: colors['--quirk-fill'],
  },
  compactHead: { paddingBlock: space['--quirk-space-2'], fontSize: type['--quirk-text-xs'], backgroundColor: colors['--quirk-elevated'] },
  sticky: { position: 'sticky', top: 0, zIndex: 1 },
  cell: { padding: space['--quirk-space-3'] },
});

export type TableProps = Styled<ComponentProps<'table'>> & { layout?: 'auto' | 'fixed' };

/** Wrap it in an element with `overflow-x: auto` when it can be wider than the page. */
export function Table({ layout = 'auto', sx, className, style, ...props }: TableProps) {
  return <table {...props} {...styleProps([styles.root, layout === 'fixed' && styles.fixed, sx], className, style)} />;
}

export type TableHeaderProps = ComponentProps<'thead'> & { size?: 'base' | 'compact' };

export function TableHeader({ size = 'base', ...props }: TableHeaderProps) {
  return (
    <CompactContext value={size === 'compact'}>
      <thead {...props} />
    </CompactContext>
  );
}

export type TableBodyProps = ComponentProps<'tbody'>;

export function TableBody(props: TableBodyProps) {
  return <tbody {...props} />;
}

export type TableRowProps = Styled<ComponentProps<'tr'>> & { selected?: boolean };

export function TableRow({ selected, sx, className, style, ...props }: TableRowProps) {
  return <tr aria-selected={selected} {...props} {...styleProps([styles.row, selected && styles.selected, sx], className, style)} />;
}

export type TableHeadProps = Styled<ComponentProps<'th'>> & {
  /** Keeps the header visible while its scroll container scrolls. */
  sticky?: boolean;
};

export function TableHead({ sticky, sx, className, style, ...props }: TableHeadProps) {
  const isCompact = useContext(CompactContext);
  return <th scope="col" {...props} {...styleProps([styles.head, isCompact && styles.compactHead, sticky && styles.sticky, sx], className, style)} />;
}

export type TableCellProps = Styled<ComponentProps<'td'>>;

export function TableCell({ sx, className, style, ...props }: TableCellProps) {
  return <td {...props} {...styleProps([styles.cell, sx], className, style)} />;
}
