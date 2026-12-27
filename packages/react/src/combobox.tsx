'use client';

import { Combobox as BaseCombobox } from '@base-ui/react/combobox';
import * as stylex from '@stylexjs/stylex';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { FieldWrapper, type FieldTextProps } from './field.js';
import { CheckIcon, ChevronsUpDownIcon, CloseIcon } from './icons.js';
import { usePortalContainer } from './portal-container.js';
import { controlIconSizes, controlSizes, controlStyles, popupStyles, type ControlSize } from './shared-styles.js';
import { styleProps, type StyleProps, type Styled } from './style-props.js';
import { colors, controls, radius, space, type } from './tokens.stylex.js';

const SizeContext = createContext<ControlSize>('base');
/** Lets the search field name the popup around it, which is a dialog then. */
const PopupNameContext = createContext<((name: string | undefined) => void) | null>(null);

const styles = stylex.create({
  group: { display: 'flex', alignItems: 'center', width: '100%', cursor: 'text' },
  chips: { flexWrap: 'wrap', height: 'auto', gap: space['--quirk-space-1'], paddingBlock: 5, paddingInline: space['--quirk-space-1-5'] },
  chipsInput: { minWidth: 100, paddingInline: space['--quirk-space-1'], paddingBlock: 3 },
  chip: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space['--quirk-space-1'],
    maxWidth: '100%',
    height: 24,
    boxSizing: 'border-box',
    paddingInlineStart: space['--quirk-space-2'],
    paddingInlineEnd: 3,
    borderRadius: radius['--quirk-radius-sm'],
    fontSize: type['--quirk-text-sm'],
    outline: 'none',
    backgroundColor: { default: colors['--quirk-recessed'], ':focus-within': colors['--quirk-fill'] },
    boxShadow: `0 0 0 1px ${colors['--quirk-hairline']}`,
  },
  search: {
    flexShrink: 0,
    height: controls['--quirk-control-base'],
    marginBlockStart: -6,
    marginBlockEnd: space['--quirk-space-1-5'],
    paddingInline: 14,
    borderBottomWidth: 1,
    borderBottomStyle: 'solid',
    borderBottomColor: colors['--quirk-hairline'],
    flexGrow: 0,
    flexBasis: 'auto',
  },
});

const minHeights = stylex.create({
  xs: { minHeight: controls['--quirk-control-xs'] },
  sm: { minHeight: controls['--quirk-control-sm'] },
  base: { minHeight: controls['--quirk-control-base'] },
  lg: { minHeight: controls['--quirk-control-lg'] },
});

export type ComboboxProps<Value, Multiple extends boolean | undefined = false> = BaseCombobox.Root.Props<Value, Multiple> &
  FieldTextProps & {
    size?: ControlSize;
  };

/** Searchable select. Compose it with an input, trigger or chips, plus `ComboboxContent`. */
export function Combobox<Value, Multiple extends boolean | undefined = false>(allProps: ComboboxProps<Value, Multiple>) {
  const { size = 'base', label, description, error, ...props } = allProps;
  return (
    <SizeContext value={size}>
      <FieldWrapper canFail={'error' in allProps} label={label} description={description} error={error}>
        <BaseCombobox.Root {...props} />
      </FieldWrapper>
    </SizeContext>
  );
}

export type ComboboxInputProps = Omit<Styled<BaseCombobox.Input.Props>, 'size'> & {
  clearLabel?: string;
  triggerLabel?: string;
};

/** Text input with clear and open buttons. */
export function ComboboxInput({ clearLabel = 'Clear selection', triggerLabel = 'Show options', sx, className, style, ...props }: ComboboxInputProps) {
  const size = useContext(SizeContext);
  const iconSize = controlIconSizes[size];
  return (
    <BaseCombobox.InputGroup {...styleProps([controlStyles.surface, controlSizes[size], styles.group, sx], className, style)}>
      <BaseCombobox.Input {...props} {...stylex.props(controlStyles.bare, controlStyles.placeholder)} />
      <BaseCombobox.Clear aria-label={clearLabel} {...stylex.props(controlStyles.iconButton)}>
        <CloseIcon size={iconSize} />
      </BaseCombobox.Clear>
      <BaseCombobox.Trigger aria-label={triggerLabel} {...stylex.props(controlStyles.iconButton)}>
        <ChevronsUpDownIcon size={iconSize} />
      </BaseCombobox.Trigger>
    </BaseCombobox.InputGroup>
  );
}

export type ComboboxTriggerProps = Styled<BaseCombobox.Trigger.Props> & { placeholder?: ReactNode };

/** Button that shows the selected value. Pair it with `ComboboxSearch` inside the content. */
export function ComboboxTrigger({ placeholder, children, sx, className, style, ...props }: ComboboxTriggerProps) {
  const size = useContext(SizeContext);
  return (
    <BaseCombobox.Trigger {...props} {...styleProps([controlStyles.surface, controlSizes[size], controlStyles.trigger, controlStyles.isPlaceholder, sx], className, style)}>
      <span {...stylex.props(controlStyles.value)}>{children ?? <BaseCombobox.Value placeholder={placeholder} />}</span>
      <BaseCombobox.Icon {...stylex.props(controlStyles.icon)}>
        <ChevronsUpDownIcon size={controlIconSizes[size]} />
      </BaseCombobox.Icon>
    </BaseCombobox.Trigger>
  );
}

export type ComboboxChipsProps<Value> = Omit<Styled<BaseCombobox.Input.Props>, 'size' | 'children'> & {
  /** Text for one selected value. */
  itemToLabel: (value: Value) => string;
  removeLabel?: (label: string) => string;
};

/** Input for `multiple` comboboxes that shows each selected value as a removable chip. */
export function ComboboxChips<Value>({ itemToLabel, removeLabel = (label) => `Remove ${label}`, sx, className, style, ...props }: ComboboxChipsProps<Value>) {
  const size = useContext(SizeContext);
  return (
    <BaseCombobox.InputGroup {...styleProps([controlStyles.surface, controlSizes[size], styles.group, styles.chips, minHeights[size], sx], className, style)}>
      <BaseCombobox.Chips render={<div style={{ display: 'contents' }} />}>
        <BaseCombobox.Value>
          {(values: Value[]) => (
            <>
              {values.map((value) => {
                const text = itemToLabel(value);
                return (
                  <BaseCombobox.Chip key={text} aria-label={text} {...stylex.props(styles.chip)}>
                    <span {...stylex.props(controlStyles.value)}>{text}</span>
                    <BaseCombobox.ChipRemove aria-label={removeLabel(text)} {...stylex.props(controlStyles.iconButton)}>
                      <CloseIcon size={12} />
                    </BaseCombobox.ChipRemove>
                  </BaseCombobox.Chip>
                );
              })}
              <BaseCombobox.Input {...props} {...stylex.props(controlStyles.bare, controlStyles.placeholder, styles.chipsInput)} />
            </>
          )}
        </BaseCombobox.Value>
      </BaseCombobox.Chips>
    </BaseCombobox.InputGroup>
  );
}

export type ComboboxContentProps = Styled<BaseCombobox.Popup.Props> & Pick<BaseCombobox.Positioner.Props, 'side' | 'align' | 'sideOffset' | 'anchor'>;

export function ComboboxContent({ side, align = 'start', sideOffset = 4, anchor, sx, className, style, ...props }: ComboboxContentProps) {
  const [searchName, setSearchName] = useState<string>();
  return (
    <BaseCombobox.Portal container={usePortalContainer()}>
      <BaseCombobox.Positioner side={side} align={align} sideOffset={sideOffset} anchor={anchor} {...stylex.props(popupStyles.positioner)}>
        <PopupNameContext value={setSearchName}>
          <BaseCombobox.Popup
            aria-label={props['aria-labelledby'] === undefined ? searchName : undefined}
            {...props}
            {...styleProps([popupStyles.surface, popupStyles.motion, popupStyles.list, sx], className, style)}
          />
        </PopupNameContext>
      </BaseCombobox.Positioner>
    </BaseCombobox.Portal>
  );
}

export type ComboboxSearchProps = Omit<Styled<BaseCombobox.Input.Props>, 'size'>;

/** Search input at the top of the content. Use with `ComboboxTrigger`. */
export function ComboboxSearch({ sx, className, style, ...props }: ComboboxSearchProps) {
  const name = props['aria-label'] ?? props.placeholder;
  const setPopupName = useContext(PopupNameContext);
  useEffect(() => {
    setPopupName?.(name);
    return () => setPopupName?.(undefined);
  }, [name, setPopupName]);
  return <BaseCombobox.Input {...props} {...styleProps([controlStyles.bare, controlStyles.placeholder, styles.search, sx], className, style)} />;
}

export type ComboboxListProps = Styled<BaseCombobox.List.Props>;

export function ComboboxList({ sx, className, style, ...props }: ComboboxListProps) {
  return <BaseCombobox.List {...props} {...styleProps([popupStyles.scroll, sx], className, style)} />;
}

export type ComboboxItemProps = Styled<BaseCombobox.Item.Props>;

export function ComboboxItem({ children, sx, className, style, ...props }: ComboboxItemProps) {
  return (
    <BaseCombobox.Item {...props} {...styleProps([popupStyles.item, sx], className, style)}>
      <span {...stylex.props(popupStyles.itemText)}>{children}</span>
      <BaseCombobox.ItemIndicator {...stylex.props(popupStyles.indicator)}>
        <CheckIcon />
      </BaseCombobox.ItemIndicator>
    </BaseCombobox.Item>
  );
}

export type ComboboxGroupProps = Styled<BaseCombobox.Group.Props> & { label: ReactNode };

export function ComboboxGroup({ label, children, sx, className, style, ...props }: ComboboxGroupProps) {
  return (
    <BaseCombobox.Group {...props} {...styleProps(sx, className, style)}>
      <BaseCombobox.GroupLabel {...stylex.props(popupStyles.groupLabel)}>{label}</BaseCombobox.GroupLabel>
      {children}
    </BaseCombobox.Group>
  );
}

export interface ComboboxEmptyProps extends StyleProps {
  children?: ReactNode;
}

export function ComboboxEmpty({ children = 'No results found.', sx, className, style }: ComboboxEmptyProps) {
  return <BaseCombobox.Empty {...styleProps([popupStyles.empty, sx], className, style)}>{children}</BaseCombobox.Empty>;
}

/** Renders the filtered items of the nearest `ComboboxGroup`. */
export const ComboboxCollection = BaseCombobox.Collection;
