'use client';

import { Menu as BaseMenu } from '@base-ui/react/menu';
import * as stylex from '@stylexjs/stylex';
import { createContext, useContext, type ReactNode } from 'react';
import { CheckIcon, ChevronRightIcon } from './icons.js';
import { usePortalContainer } from './portal-container.js';
import { popupStyles } from './shared-styles.js';
import { styleProps, type Styled } from './style-props.js';
import { colors, space, type } from './tokens.stylex.js';

const styles = stylex.create({
  popup: {
    minWidth: 144,
    maxHeight: 'var(--available-height)',
    overflowY: 'auto',
    paddingBlock: space['--quirk-space-1-5'],
    backgroundColor: colors['--quirk-control'],
  },
  danger: {
    color: colors['--quirk-text-danger'],
    backgroundColor: { default: 'transparent', ':is([data-highlighted])': `color-mix(in oklch, ${colors['--quirk-danger']} 8%, transparent)` },
  },
  link: { color: 'inherit', textDecoration: 'none' },
  open: { backgroundColor: { default: 'transparent', ':is([data-highlighted], [data-popup-open])': colors['--quirk-tint'] } },
  icon: { display: 'inline-flex', flexShrink: 0, alignItems: 'center', justifyContent: 'center', width: 16 },
  shortcut: { marginInlineStart: 'auto', paddingInlineStart: space['--quirk-space-4'], fontSize: type['--quirk-text-xs'], color: colors['--quirk-text-subtle'] },
  chevron: { display: 'inline-flex', marginInlineStart: 'auto', scale: { default: null, ':dir(rtl)': '-1 1' } },
});

const SubmenuContext = createContext(false);

export type MenuProps<Payload = unknown> = BaseMenu.Root.Props<Payload>;

export function Menu<Payload>(props: MenuProps<Payload>) {
  return <BaseMenu.Root {...props} />;
}

export type MenuTriggerProps = BaseMenu.Trigger.Props;

/** Opens the menu. Style it with `render={<Button />}`. */
export function MenuTrigger(props: MenuTriggerProps) {
  return <BaseMenu.Trigger {...props} />;
}

export type MenuContentProps = Styled<BaseMenu.Popup.Props> & Pick<BaseMenu.Positioner.Props, 'side' | 'align' | 'sideOffset' | 'alignOffset' | 'anchor'>;

export function MenuContent({ side, align = 'start', sideOffset, alignOffset, anchor, sx, className, style, ...props }: MenuContentProps) {
  // A submenu is anchored to a row, which ends 6px before the edge of its menu.
  const defaultOffset = useContext(SubmenuContext) ? 10 : 6;
  return (
    <BaseMenu.Portal container={usePortalContainer()}>
      <BaseMenu.Positioner side={side} align={align} sideOffset={sideOffset ?? defaultOffset} alignOffset={alignOffset} anchor={anchor} {...stylex.props(popupStyles.positioner)}>
        <BaseMenu.Popup {...props} {...styleProps([popupStyles.surface, popupStyles.motion, styles.popup, sx], className, style)} />
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
}

interface MenuRowProps {
  icon?: ReactNode;
  /** Shown at the end of the row. Display only: it does not register a key. */
  shortcut?: ReactNode;
  variant?: 'default' | 'danger';
}

function MenuRow({ icon, shortcut, children }: Pick<MenuRowProps, 'icon' | 'shortcut'> & { children: ReactNode }) {
  return (
    <>
      {icon != null && <span aria-hidden="true" {...stylex.props(styles.icon)}>{icon}</span>}
      {children}
      {shortcut != null && <span {...stylex.props(styles.shortcut)}>{shortcut}</span>}
    </>
  );
}

export type MenuItemProps = Styled<BaseMenu.Item.Props> & MenuRowProps;

export function MenuItem({ icon, shortcut, variant = 'default', children, sx, className, style, ...props }: MenuItemProps) {
  return (
    <BaseMenu.Item {...props} {...styleProps([popupStyles.item, variant === 'danger' && styles.danger, sx], className, style)}>
      <MenuRow icon={icon} shortcut={shortcut}>
        {children}
      </MenuRow>
    </BaseMenu.Item>
  );
}

export type MenuLinkItemProps = Styled<BaseMenu.LinkItem.Props> & MenuRowProps;

/** Navigates instead of running an action. Pass `render` to use a router link. */
export function MenuLinkItem({ icon, shortcut, variant = 'default', children, sx, className, style, ...props }: MenuLinkItemProps) {
  return (
    <BaseMenu.LinkItem {...props} {...styleProps([popupStyles.item, styles.link, variant === 'danger' && styles.danger, sx], className, style)}>
      <MenuRow icon={icon} shortcut={shortcut}>
        {children}
      </MenuRow>
    </BaseMenu.LinkItem>
  );
}

export type MenuCheckboxItemProps = Styled<BaseMenu.CheckboxItem.Props>;

export function MenuCheckboxItem({ children, sx, className, style, ...props }: MenuCheckboxItemProps) {
  return (
    <BaseMenu.CheckboxItem {...props} {...styleProps([popupStyles.item, sx], className, style)}>
      <span {...stylex.props(styles.icon)}>
        <BaseMenu.CheckboxItemIndicator>
          <CheckIcon />
        </BaseMenu.CheckboxItemIndicator>
      </span>
      {children}
    </BaseMenu.CheckboxItem>
  );
}

export type MenuRadioGroupProps = Styled<BaseMenu.RadioGroup.Props>;

export function MenuRadioGroup({ sx, className, style, ...props }: MenuRadioGroupProps) {
  return <BaseMenu.RadioGroup {...props} {...styleProps(sx, className, style)} />;
}

export type MenuRadioItemProps = Styled<BaseMenu.RadioItem.Props>;

export function MenuRadioItem({ children, sx, className, style, ...props }: MenuRadioItemProps) {
  return (
    <BaseMenu.RadioItem {...props} {...styleProps([popupStyles.item, sx], className, style)}>
      <span {...stylex.props(styles.icon)}>
        <BaseMenu.RadioItemIndicator>
          <CheckIcon />
        </BaseMenu.RadioItemIndicator>
      </span>
      {children}
    </BaseMenu.RadioItem>
  );
}

export type MenuGroupProps = Styled<BaseMenu.Group.Props> & { label: ReactNode };

export function MenuGroup({ label, children, sx, className, style, ...props }: MenuGroupProps) {
  return (
    <BaseMenu.Group {...props} {...styleProps(sx, className, style)}>
      <BaseMenu.GroupLabel {...stylex.props(popupStyles.groupLabel)}>{label}</BaseMenu.GroupLabel>
      {children}
    </BaseMenu.Group>
  );
}

export type MenuSeparatorProps = Styled<BaseMenu.Separator.Props>;

export function MenuSeparator({ sx, className, style, ...props }: MenuSeparatorProps) {
  return <BaseMenu.Separator {...props} {...styleProps([popupStyles.separator, sx], className, style)} />;
}

export type MenuSubProps = BaseMenu.SubmenuRoot.Props;

/** Nested menu. Contains a `MenuSubTrigger` and its own `MenuContent`. */
export function MenuSub(props: MenuSubProps) {
  return (
    <SubmenuContext value>
      <BaseMenu.SubmenuRoot {...props} />
    </SubmenuContext>
  );
}

export type MenuSubTriggerProps = Styled<BaseMenu.SubmenuTrigger.Props> & Pick<MenuRowProps, 'icon'>;

export function MenuSubTrigger({ icon, children, sx, className, style, ...props }: MenuSubTriggerProps) {
  return (
    <BaseMenu.SubmenuTrigger {...props} {...styleProps([popupStyles.item, styles.open, sx], className, style)}>
      <MenuRow icon={icon}>{children}</MenuRow>
      <span {...stylex.props(styles.chevron)}>
        <ChevronRightIcon />
      </span>
    </BaseMenu.SubmenuTrigger>
  );
}
