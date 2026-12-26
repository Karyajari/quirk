'use client';

import { Collapsible as BaseCollapsible } from '@base-ui/react/collapsible';
import * as stylex from '@stylexjs/stylex';
import { ChevronDownIcon } from './icons.js';
import { styleProps, type Styled } from './style-props.js';
import { colors, motion, radius, space, type } from './tokens.stylex.js';

const styles = stylex.create({
  trigger: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space['--quirk-space-1'],
    margin: 0,
    padding: 0,
    borderWidth: 0,
    borderRadius: radius['--quirk-radius-sm'],
    backgroundColor: 'transparent',
    fontFamily: 'inherit',
    fontSize: type['--quirk-text-base'],
    lineHeight: '20px',
    fontWeight: 500,
    color: colors['--quirk-text'],
    userSelect: 'none',
    outline: 'none',
    cursor: { default: 'pointer', ':is([data-disabled])': 'not-allowed' },
    opacity: { default: 1, ':is([data-disabled])': 0.5 },
    boxShadow: { default: 'none', ':focus-visible': `0 0 0 2px ${colors['--quirk-brand']}` },
  },
  chevron: { transitionProperty: 'rotate', transitionDuration: motion['--quirk-duration-fast'] },
  chevronOpen: { rotate: '180deg' },
  panel: {
    height: { default: 'var(--collapsible-panel-height)', ':is([data-starting-style], [data-ending-style])': 0 },
    opacity: { default: 1, ':is([data-starting-style], [data-ending-style])': 0 },
    overflow: 'hidden',
    transitionProperty: 'height, opacity',
    transitionDuration: motion['--quirk-duration-fast'],
    transitionTimingFunction: 'ease-out',
  },
  content: {
    marginBlock: space['--quirk-space-2'],
    paddingBlock: space['--quirk-space-1'],
    paddingInlineStart: space['--quirk-space-4'],
    paddingInlineEnd: space['--quirk-space-1'],
    borderInlineStartWidth: 2,
    borderInlineStartStyle: 'solid',
    borderInlineStartColor: colors['--quirk-fill'],
  },
});

export type CollapsibleProps = Styled<BaseCollapsible.Root.Props>;

export function Collapsible({ sx, className, style, ...props }: CollapsibleProps) {
  return <BaseCollapsible.Root {...props} {...styleProps(sx, className, style)} />;
}

export type CollapsibleTriggerProps = Omit<Styled<BaseCollapsible.Trigger.Props>, 'render'>;

export function CollapsibleTrigger({ children, sx, className, style, ...props }: CollapsibleTriggerProps) {
  return (
    <BaseCollapsible.Trigger
      {...props}
      {...styleProps([styles.trigger, sx], className, style)}
      render={(buttonProps, state) => (
        <button {...buttonProps}>
          {children}
          <ChevronDownIcon {...stylex.props(styles.chevron, state.open && styles.chevronOpen)} />
        </button>
      )}
    />
  );
}

export type CollapsiblePanelProps = Styled<BaseCollapsible.Panel.Props>;

/** `sx`, `className` and `style` apply to the content, not to the animated wrapper. */
export function CollapsiblePanel({ children, sx, className, style, ...props }: CollapsiblePanelProps) {
  return (
    <BaseCollapsible.Panel {...props} {...stylex.props(styles.panel)}>
      <div {...styleProps([styles.content, sx], className, style)}>{children}</div>
    </BaseCollapsible.Panel>
  );
}
