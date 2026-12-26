'use client';

import * as stylex from '@stylexjs/stylex';
import type { ComponentProps } from 'react';
import { styleProps, type Styled } from './style-props.js';
import { colors, radius, space, type } from './tokens.stylex.js';

const styles = stylex.create({
  root: {
    display: 'inline-flex',
    flexShrink: 0,
    alignItems: 'center',
    gap: space['--quirk-space-1'],
    width: 'fit-content',
    boxSizing: 'border-box',
    paddingBlock: 2,
    paddingInline: space['--quirk-space-2'],
    borderRadius: radius['--quirk-radius-full'],
    fontSize: type['--quirk-text-xs'],
    lineHeight: '16px',
    fontWeight: 500,
    whiteSpace: 'nowrap',
  },
  withDot: { gap: space['--quirk-space-1-5'], color: colors['--quirk-text'], backgroundColor: 'transparent', boxShadow: `inset 0 0 0 1px ${colors['--quirk-hairline']}` },
  dot: { width: 6, height: 6, borderRadius: '50%', backgroundColor: 'currentcolor' },
});

const variants = stylex.create({
  primary: { color: colors['--quirk-text-inverse'], backgroundColor: colors['--quirk-contrast'] },
  secondary: { color: colors['--quirk-text'], backgroundColor: colors['--quirk-fill'] },
  outline: { color: colors['--quirk-text'], backgroundColor: colors['--quirk-base'], boxShadow: `inset 0 0 0 1px ${colors['--quirk-fill']}` },
  info: { color: colors['--quirk-text-info'], backgroundColor: colors['--quirk-info-tint'] },
  success: { color: colors['--quirk-text-success'], backgroundColor: colors['--quirk-success-tint'] },
  warning: { color: colors['--quirk-text-warning'], backgroundColor: colors['--quirk-warning-tint'] },
  error: { color: colors['--quirk-text-danger'], backgroundColor: colors['--quirk-danger-tint'] },
  beta: { paddingBlock: 1, color: colors['--quirk-text-link'], borderWidth: 1, borderStyle: 'dashed', borderColor: colors['--quirk-brand'] },
  red: { color: '#fff', backgroundColor: colors['--quirk-red'] },
  orange: { color: '#000', backgroundColor: colors['--quirk-orange'] },
  green: { color: '#fff', backgroundColor: colors['--quirk-green'] },
  teal: { color: '#fff', backgroundColor: colors['--quirk-teal'] },
  blue: { color: '#fff', backgroundColor: colors['--quirk-blue'] },
  purple: { color: '#fff', backgroundColor: colors['--quirk-purple'] },
  neutral: { color: '#fff', backgroundColor: colors['--quirk-neutral'] },
});

const dots = stylex.create({
  info: { color: colors['--quirk-info'] },
  success: { color: colors['--quirk-success'] },
  warning: { color: colors['--quirk-warning'] },
  error: { color: colors['--quirk-danger'] },
  neutral: { color: colors['--quirk-neutral'] },
});

export type BadgeProps = Styled<ComponentProps<'span'>> &
  (
    | { variant?: keyof typeof variants; dot?: false }
    /** Neutral badge with a coloured status dot. */
    | { variant: keyof typeof dots; dot: true }
  );

export function Badge({ variant = 'primary', dot = false, children, sx, className, style, ...props }: BadgeProps) {
  return (
    <span {...props} {...styleProps([styles.root, dot ? styles.withDot : variants[variant], sx], className, style)}>
      {dot && <span {...stylex.props(styles.dot, dots[variant as keyof typeof dots])} />}
      {children}
    </span>
  );
}
