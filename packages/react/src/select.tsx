'use client';

import { Select as BaseSelect } from '@base-ui/react/select';
import * as stylex from '@stylexjs/stylex';
import type { ReactNode } from 'react';
import { FieldWrapper, type FieldTextProps } from './field.js';
import { CheckIcon, ChevronsUpDownIcon } from './icons.js';
import { usePortalContainer } from './portal-container.js';
import { controlIconSizes, controlSizes, controlStyles, popupStyles, textStyles, type ControlSize } from './shared-styles.js';
import { styleProps, type StyleProps, type Styled } from './style-props.js';
import { space } from './tokens.stylex.js';

const styles = stylex.create({
  field: { display: 'flex', flexDirection: 'column', gap: space['--quirk-space-2'], minWidth: 0 },
});

export interface SelectOption<Value> {
  value: Value;
  label: ReactNode;
  disabled?: boolean;
}

export type SelectProps<Value, Multiple extends boolean | undefined = false> = Omit<BaseSelect.Root.Props<Value, Multiple>, 'items' | 'children'> &
  FieldTextProps &
  StyleProps & {
    /** Options to render. Also used to show the selected label before the list opens. */
    items: readonly SelectOption<Value>[];
    /** Custom list content, such as groups. Defaults to one `SelectItem` per item. */
    children?: ReactNode;
    placeholder?: string;
    size?: ControlSize;
    side?: BaseSelect.Positioner.Props['side'];
    align?: BaseSelect.Positioner.Props['align'];
    'aria-label'?: string;
    'aria-labelledby'?: string;
  };

export function Select<Value, Multiple extends boolean | undefined = false>(allProps: SelectProps<Value, Multiple>) {
  const {
    items,
    children,
    placeholder,
    size = 'base',
    side = 'bottom',
    align = 'start',
    label,
    description,
    error,
    sx,
    className,
    style,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    ...props
  } = allProps;
  const container = usePortalContainer();
  return (
    <FieldWrapper canFail={'error' in allProps} hasOwnLabel={label != null} description={description} error={error}>
      <BaseSelect.Root {...props} items={items}>
        <div {...stylex.props(styles.field)}>
          {label != null && <BaseSelect.Label {...stylex.props(textStyles.label)}>{label}</BaseSelect.Label>}
          <BaseSelect.Trigger
            aria-label={ariaLabel}
            {...(ariaLabelledby && { 'aria-labelledby': ariaLabelledby })}
            {...styleProps([controlStyles.surface, controlSizes[size], controlStyles.trigger, sx], className, style)}
          >
            <BaseSelect.Value placeholder={placeholder} {...stylex.props(controlStyles.value, controlStyles.isPlaceholder)} />
            <BaseSelect.Icon {...stylex.props(controlStyles.icon)}>
              <ChevronsUpDownIcon size={controlIconSizes[size]} />
            </BaseSelect.Icon>
          </BaseSelect.Trigger>
        </div>
        <BaseSelect.Portal container={container}>
          <BaseSelect.Positioner side={side} align={align} sideOffset={4} alignItemWithTrigger={false} {...stylex.props(popupStyles.positioner)}>
            <BaseSelect.Popup {...stylex.props(popupStyles.surface, popupStyles.motion, popupStyles.list)}>
              <BaseSelect.List {...stylex.props(popupStyles.scroll)}>
                {children ??
                  items.map((item, index) => (
                    <SelectItem key={typeof item.value === 'string' || typeof item.value === 'number' ? item.value : index} value={item.value} disabled={item.disabled}>
                      {item.label}
                    </SelectItem>
                  ))}
              </BaseSelect.List>
            </BaseSelect.Popup>
          </BaseSelect.Positioner>
        </BaseSelect.Portal>
      </BaseSelect.Root>
    </FieldWrapper>
  );
}

export type SelectItemProps = Styled<BaseSelect.Item.Props>;

export function SelectItem({ children, sx, className, style, ...props }: SelectItemProps) {
  return (
    <BaseSelect.Item {...props} {...styleProps([popupStyles.item, sx], className, style)}>
      <BaseSelect.ItemText {...stylex.props(popupStyles.itemText)}>{children}</BaseSelect.ItemText>
      <BaseSelect.ItemIndicator {...stylex.props(popupStyles.indicator)}>
        <CheckIcon />
      </BaseSelect.ItemIndicator>
    </BaseSelect.Item>
  );
}

export type SelectGroupProps = Styled<BaseSelect.Group.Props> & { label: ReactNode };

export function SelectGroup({ label, children, sx, className, style, ...props }: SelectGroupProps) {
  return (
    <BaseSelect.Group {...props} {...styleProps(sx, className, style)}>
      <BaseSelect.GroupLabel {...stylex.props(popupStyles.groupLabel)}>{label}</BaseSelect.GroupLabel>
      {children}
    </BaseSelect.Group>
  );
}

export type SelectSeparatorProps = Styled<BaseSelect.Separator.Props>;

export function SelectSeparator({ sx, className, style, ...props }: SelectSeparatorProps) {
  return <BaseSelect.Separator {...props} {...styleProps([popupStyles.separator, sx], className, style)} />;
}
