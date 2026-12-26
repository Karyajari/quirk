'use client';

import * as stylex from '@stylexjs/stylex';
import type { ComponentProps } from 'react';
import { styleProps, type Styled } from './style-props.js';
import { colors, radius } from './tokens.stylex.js';

const shimmer = stylex.keyframes({ from: { backgroundPosition: '200% 0' }, to: { backgroundPosition: '-100% 0' } });

const styles = stylex.create({
  root: {
    display: 'block',
    width: '100%',
    height: 8,
    borderRadius: radius['--quirk-radius-lg'],
    backgroundColor: colors['--quirk-fill'],
    backgroundImage: `linear-gradient(to right, transparent, color-mix(in oklch, ${colors['--quirk-contrast']} 8%, transparent), transparent)`,
    backgroundSize: '50% 100%',
    backgroundRepeat: 'no-repeat',
    animationName: { default: shimmer, '@media (prefers-reduced-motion: reduce)': 'none' },
    animationDuration: '1.8s',
    animationTimingFunction: 'ease-in-out',
    animationIterationCount: 'infinite',
  },
  size: (width: number | string | undefined, height: number | string | undefined) => ({ width, height }),
});

export type SkeletonProps = Styled<Omit<ComponentProps<'span'>, 'children'>> & {
  width?: number | string;
  height?: number | string;
};

/** Placeholder shape. Hidden from assistive technology: announce loading on the region around it. */
export function Skeleton({ width = '100%', height = 8, sx, className, style, ...props }: SkeletonProps) {
  return <span aria-hidden="true" {...props} {...styleProps([styles.root, styles.size(width, height), sx], className, style)} />;
}
