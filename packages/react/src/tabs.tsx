'use client';

import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import * as stylex from '@stylexjs/stylex';
import { createContext, useContext } from 'react';
import { styleProps, type Styled } from './style-props.js';
import { colors, motion, radius, shadow, space, type } from './tokens.stylex.js';

export type TabsVariant = 'segmented' | 'underline';
export type TabsSize = 'sm' | 'base';
const LookContext = createContext<{ variant: TabsVariant; size: TabsSize }>({ variant: 'segmented', size: 'base' });

const styles = stylex.create({
  root: { display: 'flex', flexDirection: 'column', gap: space['--quirk-space-4'], minWidth: 0 },
  list: { position: 'relative', isolation: 'isolate', display: 'flex', alignSelf: 'flex-start', maxWidth: '100%', overflowX: 'auto', overflowY: 'hidden', scrollbarWidth: 'none', fontWeight: 500 },
  tab: {
    position: 'relative',
    zIndex: 1,
    display: 'inline-flex',
    flexShrink: 0,
    alignItems: 'center',
    gap: space['--quirk-space-1-5'],
    height: '100%',
    margin: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    fontFamily: 'inherit',
    fontWeight: 'inherit',
    lineHeight: 1,
    whiteSpace: 'nowrap',
    outline: 'none',
    color: { default: colors['--quirk-text-subtle'], ':hover:not([data-disabled])': colors['--quirk-text'], ':is([data-active])': colors['--quirk-text'] },
    cursor: { default: 'pointer', ':is([data-disabled])': 'not-allowed' },
    opacity: { default: 1, ':is([data-disabled])': 0.5 },
    boxShadow: { default: 'none', ':focus-visible': `inset 0 0 0 2px ${colors['--quirk-brand']}` },
  },
  indicator: { position: 'absolute', left: 0, width: 'var(--active-tab-width)', transform: 'translateX(var(--active-tab-left))', transitionProperty: 'transform, width', transitionDuration: motion['--quirk-duration-base'], transitionTimingFunction: motion['--quirk-ease'] },
  panel: { outline: 'none', borderRadius: radius['--quirk-radius-sm'], boxShadow: { default: 'none', ':focus-visible': `0 0 0 2px ${colors['--quirk-brand']}` } },
});

const lists = stylex.create({
  segmented: { boxSizing: 'border-box', padding: 3, backgroundColor: colors['--quirk-recessed'], borderRadius: radius['--quirk-radius-lg'], boxShadow: `inset 0 0 0 1px ${colors['--quirk-hairline']}` },
  underline: { alignSelf: 'stretch', boxShadow: `inset 0 -1px 0 ${colors['--quirk-hairline']}` },
});
const indicators = stylex.create({
  segmented: {
    zIndex: 0,
    top: 'var(--active-tab-top)',
    height: 'var(--active-tab-height)',
    boxSizing: 'border-box',
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: colors['--quirk-line'],
    borderRadius: radius['--quirk-radius-md'],
    backgroundColor: colors['--quirk-base'],
    backgroundClip: 'padding-box',
    boxShadow: shadow['--quirk-shadow-xs'],
  },
  underline: { bottom: 0, height: 2, backgroundColor: colors['--quirk-brand'] },
});
const tabLooks = stylex.create({ segmented: { borderRadius: radius['--quirk-radius-md'], paddingInline: 10 }, underline: { borderRadius: radius['--quirk-radius-sm'], paddingInline: space['--quirk-space-2'] } });
const listSizes = stylex.create({ sm: { height: 26, fontSize: type['--quirk-text-xs'] }, base: { height: 36, fontSize: type['--quirk-text-base'] } });
const tabSizes = stylex.create({ sm: { fontSize: type['--quirk-text-xs'] }, base: { fontSize: type['--quirk-text-base'] } });

export type TabsProps = Styled<Omit<BaseTabs.Root.Props, 'orientation'>> & { variant?: TabsVariant; size?: TabsSize };

export function Tabs({ variant = 'segmented', size = 'base', sx, className, style, ...props }: TabsProps) {
  return (
    <LookContext value={{ variant, size }}>
      <BaseTabs.Root {...props} {...styleProps([styles.root, sx], className, style)} />
    </LookContext>
  );
}

export type TabsListProps = Styled<BaseTabs.List.Props>;

export function TabsList({ children, sx, className, style, ...props }: TabsListProps) {
  const { variant, size } = useContext(LookContext);
  return (
    <BaseTabs.List {...props} {...styleProps([styles.list, lists[variant], listSizes[size], sx], className, style)}>
      {children}
      <BaseTabs.Indicator {...stylex.props(styles.indicator, indicators[variant])} />
    </BaseTabs.List>
  );
}

export type TabProps = Styled<BaseTabs.Tab.Props>;

export function Tab({ sx, className, style, ...props }: TabProps) {
  const { variant, size } = useContext(LookContext);
  return <BaseTabs.Tab {...props} {...styleProps([styles.tab, tabLooks[variant], tabSizes[size], sx], className, style)} />;
}

export type TabsPanelProps = Styled<BaseTabs.Panel.Props>;

export function TabsPanel({ sx, className, style, ...props }: TabsPanelProps) {
  return <BaseTabs.Panel {...props} {...styleProps([styles.panel, sx], className, style)} />;
}
