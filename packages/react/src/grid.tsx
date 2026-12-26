'use client';

import * as stylex from '@stylexjs/stylex';
import type { ComponentProps } from 'react';
import { styleProps, type Styled } from './style-props.js';

const MEDIUM = '@media (min-width: 768px)';
const LARGE = '@media (min-width: 1024px)';

const styles = stylex.create({ root: { display: 'grid' } });

const columnCounts = stylex.create({
  1: { gridTemplateColumns: 'minmax(0, 1fr)' },
  2: { gridTemplateColumns: { default: 'minmax(0, 1fr)', [MEDIUM]: 'repeat(2, minmax(0, 1fr))' } },
  3: { gridTemplateColumns: { default: 'minmax(0, 1fr)', [MEDIUM]: 'repeat(2, minmax(0, 1fr))', [LARGE]: 'repeat(3, minmax(0, 1fr))' } },
  4: { gridTemplateColumns: { default: 'minmax(0, 1fr)', [MEDIUM]: 'repeat(2, minmax(0, 1fr))', [LARGE]: 'repeat(4, minmax(0, 1fr))' } },
  6: { gridTemplateColumns: { default: 'repeat(2, minmax(0, 1fr))', [MEDIUM]: 'repeat(3, minmax(0, 1fr))', [LARGE]: 'repeat(6, minmax(0, 1fr))' } },
});

const gaps = stylex.create({
  none: { gap: 0 },
  sm: { gap: 12 },
  base: { gap: { default: 8, [MEDIUM]: 24, [LARGE]: 32 } },
  lg: { gap: 32 },
});

export type GridProps = Styled<ComponentProps<'div'>> & {
  /** Columns on wide screens. Narrower screens get fewer. */
  columns?: keyof typeof columnCounts;
  gap?: keyof typeof gaps;
};

export function Grid({ columns = 2, gap = 'base', sx, className, style, ...props }: GridProps) {
  return <div {...props} {...styleProps([styles.root, columnCounts[columns], gaps[gap], sx], className, style)} />;
}
