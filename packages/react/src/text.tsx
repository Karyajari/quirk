'use client';

import { useRender } from '@base-ui/react/use-render';
import * as stylex from '@stylexjs/stylex';
import { styleProps, type StyleProps } from './style-props.js';
import { colors, type } from './tokens.stylex.js';

const styles = stylex.create({
  root: { margin: 0, textWrap: 'pretty' },
  bold: { fontWeight: 600 },
  truncate: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
});

const variants = stylex.create({
  heading1: { fontSize: type['--quirk-text-3xl'], lineHeight: 1.2, fontWeight: 600, color: colors['--quirk-text'] },
  heading2: { fontSize: type['--quirk-text-2xl'], lineHeight: 1.3, fontWeight: 600, color: colors['--quirk-text'] },
  heading3: { fontSize: type['--quirk-text-lg'], lineHeight: 1.4, fontWeight: 600, color: colors['--quirk-text'] },
  body: { color: colors['--quirk-text'] },
  secondary: { color: colors['--quirk-text-subtle'] },
  success: { color: colors['--quirk-text-success'] },
  error: { color: colors['--quirk-text-danger'] },
  mono: { fontFamily: type['--quirk-font-mono'], color: colors['--quirk-text'] },
  'mono-secondary': { fontFamily: type['--quirk-font-mono'], color: colors['--quirk-text-subtle'] },
});

const sizes = stylex.create({
  xs: { fontSize: type['--quirk-text-xs'], lineHeight: 1.33 },
  sm: { fontSize: type['--quirk-text-sm'], lineHeight: 1.45 },
  base: { fontSize: type['--quirk-text-base'], lineHeight: 1.5 },
  lg: { fontSize: type['--quirk-text-lg'], lineHeight: 1.5 },
});

const headingTags = { heading1: 'h1', heading2: 'h2', heading3: 'h3' } as const;

type HeadingVariant = keyof typeof headingTags;

export type TextProps = Omit<useRender.ComponentProps<'p'>, keyof StyleProps> &
  StyleProps & {
    truncate?: boolean;
  } & (
    | { variant: HeadingVariant; size?: never; bold?: never }
    | { variant?: Exclude<keyof typeof variants, HeadingVariant>; size?: keyof typeof sizes; bold?: boolean }
  );

/** Headings render `h1` to `h3`, other variants render `p`. Use `render` for another element. */
export function Text({ variant = 'body', size = 'base', bold, truncate, render, sx, className, style, ...props }: TextProps) {
  const heading = headingTags[variant as HeadingVariant] as (typeof headingTags)[HeadingVariant] | undefined;
  return useRender({
    defaultTagName: heading ?? 'p',
    render,
    props: { ...props, ...styleProps([styles.root, heading === undefined && sizes[size], variants[variant], bold && styles.bold, truncate && styles.truncate, sx], className, style) },
  });
}
