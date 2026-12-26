'use client';

import * as stylex from '@stylexjs/stylex';
import type { ComponentProps, ReactNode } from 'react';
import { InfoIcon, WarningIcon } from './icons.js';
import { styleProps, type Styled } from './style-props.js';
import { colors, radius, space, type } from './tokens.stylex.js';

const styles = stylex.create({
  root: { display: 'flex', boxSizing: 'border-box', width: '100%' },
  icon: { display: 'inline-flex', flexShrink: 0, alignItems: 'center', height: '1.375em' },
  body: { display: 'flex', flexGrow: 1, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: space['--quirk-space-3'], minWidth: 0 },
  text: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, lineHeight: 1.375 },
  title: { margin: 0, fontWeight: 500 },
  action: { display: 'flex', flexShrink: 0, alignItems: 'center', gap: space['--quirk-space-2'] },
});

const variants = stylex.create({
  info: { color: colors['--quirk-text-info'], backgroundColor: colors['--quirk-info-tint'] },
  warning: { color: colors['--quirk-text-warning'], backgroundColor: colors['--quirk-warning-tint'] },
  error: { color: colors['--quirk-text-danger'], backgroundColor: colors['--quirk-danger-tint'] },
  neutral: { color: colors['--quirk-text'], backgroundColor: `color-mix(in oklch, ${colors['--quirk-contrast']} 5%, transparent)` },
});

const sizes = stylex.create({
  sm: { gap: space['--quirk-space-2'], paddingBlock: space['--quirk-space-2'], paddingInline: space['--quirk-space-3'], borderRadius: radius['--quirk-radius-md'], fontSize: type['--quirk-text-sm'] },
  base: { gap: space['--quirk-space-3'], paddingBlock: space['--quirk-space-3'], paddingInline: space['--quirk-space-4'], borderRadius: radius['--quirk-radius-lg'], fontSize: type['--quirk-text-base'] },
});

export type BannerProps = Styled<Omit<ComponentProps<'div'>, 'title'>> & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  title?: ReactNode;
  /** Replaces the default icon. Pass `null` for none. */
  icon?: ReactNode;
  /** Buttons or links at the end of the banner. */
  action?: ReactNode;
};

/** Message in the page flow. Add `role="alert"` when it appears in response to an action. */
export function Banner({ variant = 'info', size = 'base', title, icon, action, children, sx, className, style, ...props }: BannerProps) {
  const defaultIcon = variant === 'warning' || variant === 'error' ? <WarningIcon /> : <InfoIcon />;
  const shownIcon = icon === undefined ? defaultIcon : icon;
  return (
    <div {...props} {...styleProps([styles.root, variants[variant], sizes[size], sx], className, style)}>
      {shownIcon !== null && <span {...stylex.props(styles.icon)}>{shownIcon}</span>}
      <div {...stylex.props(styles.body)}>
        <div {...stylex.props(styles.text)}>
          {title != null && <p {...stylex.props(styles.title)}>{title}</p>}
          {children != null && <div>{children}</div>}
        </div>
        {action != null && <div {...stylex.props(styles.action)}>{action}</div>}
      </div>
    </div>
  );
}
