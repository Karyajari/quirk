'use client';

import { Autocomplete as BaseAutocomplete } from '@base-ui/react/autocomplete';
import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import * as stylex from '@stylexjs/stylex';
import type { ComponentProps, ReactNode } from 'react';
import { ArrowRightIcon, SearchIcon } from './icons.js';
import { usePortalContainer } from './portal-container.js';
import { controlStyles, textStyles } from './shared-styles.js';
import { styleProps, type StyleProps, type Styled } from './style-props.js';
import { colors, motion, radius, shadow, space, type } from './tokens.stylex.js';

const styles = stylex.create({
  backdrop: {
    position: 'fixed',
    inset: 0,
    zIndex: 50,
    backgroundColor: colors['--quirk-backdrop'],
    transitionProperty: 'opacity',
    transitionDuration: motion['--quirk-duration-fast'],
    opacity: { default: 1, ':is([data-starting-style], [data-ending-style])': 0 },
  },
  popup: {
    position: 'fixed',
    zIndex: 50,
    top: '10vh',
    insetInline: 16,
    marginInline: 'auto',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    maxWidth: 672,
    maxHeight: '60vh',
    overflow: 'hidden',
    borderRadius: radius['--quirk-radius-lg'],
    backgroundColor: colors['--quirk-elevated'],
    color: colors['--quirk-text'],
    fontSize: type['--quirk-text-base'],
    lineHeight: 1.5,
    outline: 'none',
    boxShadow: `0 0 0 1px ${colors['--quirk-line']}, ${shadow['--quirk-shadow-lg']}`,
    transitionProperty: 'scale, opacity',
    transitionDuration: motion['--quirk-duration-fast'],
    transitionTimingFunction: motion['--quirk-ease'],
    opacity: { default: 1, ':is([data-starting-style], [data-ending-style])': 0 },
    scale: { default: '1', ':is([data-starting-style], [data-ending-style])': '0.95' },
  },
  header: {
    display: 'flex',
    flexShrink: 0,
    alignItems: 'center',
    gap: space['--quirk-space-3'],
    paddingBlock: space['--quirk-space-3'],
    paddingInline: space['--quirk-space-4'],
    color: colors['--quirk-text-subtle'],
    backgroundColor: colors['--quirk-base'],
  },
  input: { color: colors['--quirk-text'] },
  list: {
    flexGrow: 1,
    minHeight: 0,
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    scrollPaddingBlock: 8,
    padding: { default: space['--quirk-space-2'], ':empty': 0 },
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: colors['--quirk-hairline'],
    backgroundColor: colors['--quirk-base'],
    outline: 'none',
  },
  group: { marginBlockStart: { default: 0, ':not(:first-child)': space['--quirk-space-3'] } },
  groupLabel: { paddingInline: space['--quirk-space-2'], paddingBlock: space['--quirk-space-1'], fontSize: type['--quirk-text-xs'], fontWeight: 600, color: colors['--quirk-text-subtle'] },
  item: {
    display: 'flex',
    alignItems: 'center',
    gap: space['--quirk-space-3'],
    paddingBlock: space['--quirk-space-1-5'],
    paddingInline: space['--quirk-space-2'],
    borderRadius: radius['--quirk-radius-lg'],
    outline: 'none',
    userSelect: 'none',
    cursor: { default: 'pointer', ':is([data-disabled])': 'not-allowed' },
    opacity: { default: 1, ':is([data-disabled])': 0.5 },
    backgroundColor: { default: 'transparent', ':is([data-highlighted])': colors['--quirk-fill'] },
  },
  icon: { display: 'inline-flex', flexShrink: 0, color: colors['--quirk-text-subtle'] },
  text: { display: 'flex', flexGrow: 1, minWidth: 0, alignItems: 'baseline', gap: space['--quirk-space-2'] },
  description: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: type['--quirk-text-sm'], color: colors['--quirk-text-subtle'] },
  highlighted: { color: 'inherit' },
  empty: { padding: { default: 32, ':empty': 0 }, textAlign: 'center', color: colors['--quirk-text-subtle'], backgroundColor: colors['--quirk-base'] },
  footer: {
    display: 'flex',
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space['--quirk-space-4'],
    paddingBlock: space['--quirk-space-3'],
    paddingInline: space['--quirk-space-4'],
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: colors['--quirk-hairline'],
    fontSize: type['--quirk-text-xs'],
    color: colors['--quirk-text-subtle'],
  },
});

type DialogState = Pick<BaseDialog.Root.Props, 'open' | 'defaultOpen' | 'onOpenChange'>;
type SearchOptions<Item> = Pick<BaseAutocomplete.Root.Props<Item>, 'filter' | 'filteredItems' | 'itemToStringValue' | 'value' | 'defaultValue' | 'onValueChange'>;

export type CommandPaletteProps<Item> = DialogState &
  SearchOptions<Item> &
  StyleProps & {
    /** Accessible name of the dialog. */
    title?: string;
    /** Element that opens the palette, if it is not opened from code. */
    trigger?: ComponentProps<typeof BaseDialog.Trigger>['render'];
    /** `CommandInput`, `CommandList`, `CommandEmpty` and `CommandFooter`. */
    children: ReactNode;
    items: readonly Item[] | readonly CommandItemGroup<Item>[];
  };

export interface CommandItemGroup<Item> {
  items: readonly Item[];
}

/** Searchable list of actions in a dialog. Items can be flat or grouped. */
export function CommandPalette<const Groups extends readonly CommandItemGroup<unknown>[]>(props: Omit<CommandPaletteProps<Groups[number]['items'][number]>, 'items'> & { items: Groups }): ReactNode;
export function CommandPalette<Item>(props: Omit<CommandPaletteProps<Item>, 'items'> & { items: readonly Item[] }): ReactNode;
export function CommandPalette({ open, defaultOpen, onOpenChange, title = 'Command palette', trigger, items, children, sx, className, style, ...search }: CommandPaletteProps<unknown>) {
  return (
    <BaseDialog.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger && <BaseDialog.Trigger render={trigger} />}
      <BaseDialog.Portal container={usePortalContainer()}>
        <BaseDialog.Backdrop {...stylex.props(styles.backdrop)} />
        <BaseDialog.Popup {...styleProps([styles.popup, sx], className, style)}>
          <BaseDialog.Title {...stylex.props(textStyles.srOnly)}>{title}</BaseDialog.Title>
          <BaseAutocomplete.Root {...search} items={items as readonly unknown[]} open inline autoHighlight="always" keepHighlight>
            {children}
          </BaseAutocomplete.Root>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

export type CommandInputProps = Omit<Styled<BaseAutocomplete.Input.Props>, 'size'>;

export function CommandInput({ placeholder = 'Search…', sx, className, style, ...props }: CommandInputProps) {
  return (
    <div {...stylex.props(styles.header)}>
      <SearchIcon />
      <BaseAutocomplete.Input aria-label={placeholder} placeholder={placeholder} {...props} {...styleProps([controlStyles.bare, controlStyles.placeholder, styles.input, sx], className, style)} />
    </div>
  );
}

export type CommandListProps = Styled<BaseAutocomplete.List.Props>;

export function CommandList({ sx, className, style, ...props }: CommandListProps) {
  return <BaseAutocomplete.List {...props} {...styleProps([styles.list, sx], className, style)} />;
}

export type CommandGroupProps = Styled<BaseAutocomplete.Group.Props> & { label: ReactNode };

export function CommandGroup({ label, children, sx, className, style, ...props }: CommandGroupProps) {
  return (
    <BaseAutocomplete.Group {...props} {...styleProps([styles.group, sx], className, style)}>
      <BaseAutocomplete.GroupLabel {...stylex.props(styles.groupLabel)}>{label}</BaseAutocomplete.GroupLabel>
      {children}
    </BaseAutocomplete.Group>
  );
}

export type CommandItemProps = Styled<BaseAutocomplete.Item.Props> & {
  icon?: ReactNode;
  description?: ReactNode;
};

/** Runs `onClick` when clicked or when Enter is pressed. */
export function CommandItem({ icon, description, children, sx, className, style, ...props }: CommandItemProps) {
  return (
    <BaseAutocomplete.Item
      {...props}
      {...styleProps([styles.item, sx], className, style)}
      render={(itemProps, state) => (
        <div {...itemProps}>
          {icon != null && <span aria-hidden="true" {...stylex.props(styles.icon)}>{icon}</span>}
          <span {...stylex.props(styles.text)}>
            {children}
            {description != null && <span {...stylex.props(styles.description, state.highlighted && styles.highlighted)}>{description}</span>}
          </span>
          {state.highlighted && (
            <span {...stylex.props(styles.icon)}>
              <ArrowRightIcon />
            </span>
          )}
        </div>
      )}
    />
  );
}

export interface CommandEmptyProps extends StyleProps {
  children?: ReactNode;
}

export function CommandEmpty({ children = 'No results found.', sx, className, style }: CommandEmptyProps) {
  return <BaseAutocomplete.Empty {...styleProps([styles.empty, sx], className, style)}>{children}</BaseAutocomplete.Empty>;
}

export type CommandFooterProps = Styled<ComponentProps<'div'>>;

export function CommandFooter({ sx, className, style, ...props }: CommandFooterProps) {
  return <div {...props} {...styleProps([styles.footer, sx], className, style)} />;
}

/** Renders the filtered items of the nearest `CommandGroup`. */
export const CommandCollection = BaseAutocomplete.Collection;
