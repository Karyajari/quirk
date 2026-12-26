'use client';

import { useRender } from '@base-ui/react/use-render';
import * as stylex from '@stylexjs/stylex';
import { ExternalIcon } from './icons.js';
import { styleProps, type StyleProps } from './style-props.js';
import { colors, motion, radius } from './tokens.stylex.js';

const styles = stylex.create({
  root: {
    borderRadius: radius['--quirk-radius-sm'],
    textUnderlineOffset: '0.15em',
    textDecorationThickness: '0.0625em',
    outline: 'none',
    boxShadow: { default: 'none', ':focus-visible': `0 0 0 2px ${colors['--quirk-brand']}` },
    transitionProperty: 'color, text-decoration-color',
    transitionDuration: motion['--quirk-duration-fast'],
  },
  icon: { display: 'inline', width: '0.9em', height: '0.9em', marginInlineStart: '0.15em', verticalAlign: '-0.08em' },
});

const variants = stylex.create({
  inline: { color: colors['--quirk-text-link'], textDecorationLine: 'underline', textDecorationColor: { default: 'color-mix(in oklch, currentcolor 40%, transparent)', ':hover': 'currentcolor' } },
  current: { color: 'inherit', textDecorationLine: 'underline', textDecorationColor: { default: 'color-mix(in oklch, currentcolor 40%, transparent)', ':hover': 'currentcolor' } },
  plain: { color: { default: colors['--quirk-text-link'], ':hover': `color-mix(in oklch, ${colors['--quirk-text-link']} 70%, transparent)` }, textDecorationLine: 'none' },
});

export type LinkProps = Omit<useRender.ComponentProps<'a'>, keyof StyleProps> &
  StyleProps & {
    variant?: keyof typeof variants;
    /** Opens in a new tab and shows an icon. */
    external?: boolean;
    externalLabel?: string;
  };

/** Text link. Pass `render` to use a router link. */
export function Link({ variant = 'inline', external = false, externalLabel = 'opens in a new tab', render, children, sx, className, style, ...props }: LinkProps) {
  return useRender({
    defaultTagName: 'a',
    render,
    props: {
      ...(external && { target: '_blank', rel: 'noreferrer' }),
      ...props,
      ...styleProps([styles.root, variants[variant], sx], className, style),
      children: external ? (
        <>
          {children}
          <ExternalIcon aria-hidden={undefined} role="img" aria-label={externalLabel} {...stylex.props(styles.icon)} />
        </>
      ) : (
        children
      ),
    },
  });
}
