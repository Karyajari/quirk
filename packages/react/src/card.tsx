'use client';

import * as stylex from '@stylexjs/stylex';
import type { ComponentProps } from 'react';
import { styleProps, type Styled } from './style-props.js';
import { colors, radius, space, type } from './tokens.stylex.js';

const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    boxSizing: 'border-box',
    width: '100%',
    gap: space['--quirk-space-1-5'],
    padding: space['--quirk-space-1-5'],
    borderRadius: radius['--quirk-radius-xl'],
    backgroundColor: colors['--quirk-elevated'],
    color: colors['--quirk-text'],
    fontSize: type['--quirk-text-base'],
    lineHeight: 1.5,
    boxShadow: `0 0 0 1px ${colors['--quirk-hairline']}`,
  },
  header: {
    display: 'flex',
    flexShrink: 0,
    alignItems: 'center',
    gap: space['--quirk-space-2'],
    paddingBlock: 2,
    paddingInline: space['--quirk-space-4'],
    fontWeight: 500,
    color: colors['--quirk-text-subtle'],
  },
  body: {
    display: 'flex',
    flexGrow: 1,
    flexDirection: 'column',
    gap: space['--quirk-space-2'],
    padding: space['--quirk-space-4'],
    borderRadius: radius['--quirk-radius-lg'],
    backgroundColor: colors['--quirk-base'],
    boxShadow: `0 0 0 1px ${colors['--quirk-fill']}`,
  },
});

export type CardProps = Styled<ComponentProps<'div'>>;

/** Layered surface: a tinted frame with an optional header around one or more raised bodies. */
export function Card({ sx, className, style, ...props }: CardProps) {
  return <div {...props} {...styleProps([styles.root, sx], className, style)} />;
}

export type CardHeaderProps = Styled<ComponentProps<'div'>>;

export function CardHeader({ sx, className, style, ...props }: CardHeaderProps) {
  return <div {...props} {...styleProps([styles.header, sx], className, style)} />;
}

export type CardBodyProps = Styled<ComponentProps<'div'>>;

export function CardBody({ sx, className, style, ...props }: CardBodyProps) {
  return <div {...props} {...styleProps([styles.body, sx], className, style)} />;
}
