'use client';

import * as stylex from '@stylexjs/stylex';
import type { ComponentProps, ReactNode } from 'react';
import { styleProps, type Styled } from './style-props.js';
import { colors, radius, space, type } from './tokens.stylex.js';

const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    boxSizing: 'border-box',
    width: '100%',
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: colors['--quirk-fill'],
    borderRadius: radius['--quirk-radius-xl'],
    backgroundColor: colors['--quirk-control'],
    color: colors['--quirk-text'],
    fontSize: type['--quirk-text-base'],
    lineHeight: 1.5,
  },
  icon: { display: 'inline-flex', color: colors['--quirk-text-subtle'] },
  text: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 },
  title: { margin: 0, fontSize: type['--quirk-text-lg'], fontWeight: 600, textAlign: 'center' },
  description: { margin: 0, maxWidth: 560, textAlign: 'center', textWrap: 'balance', color: colors['--quirk-text-subtle'] },
  actions: { display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: space['--quirk-space-2'], maxWidth: '100%' },
});

const sizes = stylex.create({
  sm: { gap: 16, paddingBlock: 32, paddingInline: 24 },
  base: { gap: 24, paddingBlock: 64, paddingInline: 40 },
  lg: { gap: 32, paddingBlock: 80, paddingInline: 48 },
});

export type EmptyProps = Styled<Omit<ComponentProps<'div'>, 'title'>> & {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  size?: keyof typeof sizes;
};

/** Placeholder for a view without content. Children are the next steps, such as a button. */
export function Empty({ title, description, icon, size = 'base', children, sx, className, style, ...props }: EmptyProps) {
  return (
    <div {...props} {...styleProps([styles.root, sizes[size], sx], className, style)}>
      {icon != null && <span {...stylex.props(styles.icon)}>{icon}</span>}
      <div {...stylex.props(styles.text)}>
        <p {...stylex.props(styles.title)}>{title}</p>
        {description != null && <p {...stylex.props(styles.description)}>{description}</p>}
      </div>
      {children != null && <div {...stylex.props(styles.actions)}>{children}</div>}
    </div>
  );
}
