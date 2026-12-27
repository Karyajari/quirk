'use client';

import { Autocomplete as BaseAutocomplete } from '@base-ui/react/autocomplete';
import * as stylex from '@stylexjs/stylex';
import { createContext, useContext, type ReactNode } from 'react';
import { FieldWrapper, type FieldTextProps } from './field.js';
import { usePortalContainer } from './portal-container.js';
import { controlSizes, controlStyles, popupStyles, type ControlSize } from './shared-styles.js';
import { styleProps, type StyleProps, type Styled } from './style-props.js';

const SizeContext = createContext<ControlSize>('base');

const styles = stylex.create({ input: { width: '100%' } });

export type AutocompleteProps<Item> = BaseAutocomplete.Root.Props<Item> & FieldTextProps & { size?: ControlSize };

interface ItemGroup {
  // oxlint-disable-next-line typescript/no-explicit-any -- the item type is inferred from the groups passed in.
  items: readonly any[];
}

/** Free-text input with suggestions. Use `Combobox` when the value must come from the list. */
export function Autocomplete<const Groups extends readonly ItemGroup[]>(
  props: Omit<AutocompleteProps<Groups[number]['items'][number]>, 'items'> & { items: Groups },
): ReactNode;
export function Autocomplete<Item>(props: Omit<AutocompleteProps<Item>, 'items'> & { items?: readonly Item[] }): ReactNode;
export function Autocomplete(allProps: AutocompleteProps<unknown>) {
  const { size = 'base', label, description, error, items, ...props } = allProps;
  return (
    <SizeContext value={size}>
      <FieldWrapper canFail={'error' in allProps} label={label} description={description} error={error}>
        <BaseAutocomplete.Root {...props} items={items as readonly unknown[] | undefined} />
      </FieldWrapper>
    </SizeContext>
  );
}

export type AutocompleteInputProps = Omit<Styled<BaseAutocomplete.Input.Props>, 'size'>;

export function AutocompleteInput({ sx, className, style, ...props }: AutocompleteInputProps) {
  const size = useContext(SizeContext);
  return <BaseAutocomplete.Input {...props} {...styleProps([controlStyles.surface, controlStyles.placeholder, controlSizes[size], styles.input, sx], className, style)} />;
}

export type AutocompleteContentProps = Styled<BaseAutocomplete.Popup.Props> & Pick<BaseAutocomplete.Positioner.Props, 'side' | 'align' | 'sideOffset'>;

export function AutocompleteContent({ side, align = 'start', sideOffset = 4, sx, className, style, ...props }: AutocompleteContentProps) {
  return (
    <BaseAutocomplete.Portal container={usePortalContainer()}>
      <BaseAutocomplete.Positioner side={side} align={align} sideOffset={sideOffset} {...stylex.props(popupStyles.positioner)}>
        <BaseAutocomplete.Popup {...props} {...styleProps([popupStyles.surface, popupStyles.motion, popupStyles.list, sx], className, style)} />
      </BaseAutocomplete.Positioner>
    </BaseAutocomplete.Portal>
  );
}

export type AutocompleteListProps = Styled<BaseAutocomplete.List.Props>;

export function AutocompleteList({ sx, className, style, ...props }: AutocompleteListProps) {
  return <BaseAutocomplete.List {...props} {...styleProps([popupStyles.scroll, sx], className, style)} />;
}

export type AutocompleteItemProps = Styled<BaseAutocomplete.Item.Props>;

export function AutocompleteItem({ sx, className, style, ...props }: AutocompleteItemProps) {
  return <BaseAutocomplete.Item {...props} {...styleProps([popupStyles.item, sx], className, style)} />;
}

export type AutocompleteGroupProps = Styled<BaseAutocomplete.Group.Props> & { label: ReactNode };

export function AutocompleteGroup({ label, children, sx, className, style, ...props }: AutocompleteGroupProps) {
  return (
    <BaseAutocomplete.Group {...props} {...styleProps(sx, className, style)}>
      <BaseAutocomplete.GroupLabel {...stylex.props(popupStyles.groupLabel)}>{label}</BaseAutocomplete.GroupLabel>
      {children}
    </BaseAutocomplete.Group>
  );
}

export interface AutocompleteEmptyProps extends StyleProps {
  children?: ReactNode;
}

export function AutocompleteEmpty({ children = 'No suggestions.', sx, className, style }: AutocompleteEmptyProps) {
  return <BaseAutocomplete.Empty {...styleProps([popupStyles.empty, sx], className, style)}>{children}</BaseAutocomplete.Empty>;
}

/** Renders the filtered items of the nearest `AutocompleteGroup`. */
export const AutocompleteCollection = BaseAutocomplete.Collection;
