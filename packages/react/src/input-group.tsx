'use client';

import { Input as BaseInput } from '@base-ui/react/input';
import * as stylex from '@stylexjs/stylex';
import { createContext, useContext, type ComponentProps, type ReactNode } from 'react';
import { Button, type ButtonProps } from './button.js';
import { FieldWrapper, type FieldTextProps } from './field.js';
import { controlSizes, controlStyles, type ControlSize } from './shared-styles.js';
import { styleProps, type Styled } from './style-props.js';
import { colors } from './tokens.stylex.js';

const GroupContext = createContext<{ size: ControlSize; disabled: boolean }>({ size: 'base', disabled: false });
const buttonSizes: Record<ControlSize, ControlSize> = { xs: 'xs', sm: 'xs', base: 'sm', lg: 'sm' };

const styles = stylex.create({
  root: { display: 'flex', alignItems: 'center', width: '100%', cursor: 'text' },
  addon: { display: 'inline-flex', flexShrink: 0, alignItems: 'center', color: colors['--quirk-text-subtle'], userSelect: 'none' },
  button: { marginInline: -4 },
});

export type InputGroupProps = Styled<ComponentProps<'div'>> &
  FieldTextProps & {
    size?: ControlSize;
    disabled?: boolean;
    children: ReactNode;
  };

/** One bordered control made of an input plus text, icons or buttons. */
export function InputGroup(allProps: InputGroupProps) {
  const { size = 'base', disabled = false, label, description, error, sx, className, style, ...props } = allProps;
  return (
    <FieldWrapper canFail={'error' in allProps} label={label} description={description} error={error}>
      <GroupContext value={{ size, disabled }}>
        <div
          role="group"
          data-disabled={disabled ? '' : undefined}
          data-invalid={error ? '' : undefined}
          {...props}
          onPointerDown={(event) => {
            props.onPointerDown?.(event);
            // Clicking an icon or prefix focuses the input, as if the group were one field.
            if (event.defaultPrevented || (event.target as Element).closest('input, button, a')) return;
            event.preventDefault();
            event.currentTarget.querySelector('input')?.focus();
          }}
          {...styleProps([controlStyles.surface, controlSizes[size], styles.root, sx], className, style)}
        />
      </GroupContext>
    </FieldWrapper>
  );
}

export type InputGroupInputProps = Styled<BaseInput.Props>;

export function InputGroupInput({ disabled, sx, className, style, ...props }: InputGroupInputProps) {
  const group = useContext(GroupContext);
  return <BaseInput {...props} disabled={disabled ?? group.disabled} {...styleProps([controlStyles.bare, controlStyles.placeholder, sx], className, style)} />;
}

export type InputGroupAddonProps = Styled<ComponentProps<'span'>>;

/** Text or an icon before or after the input. */
export function InputGroupAddon({ sx, className, style, ...props }: InputGroupAddonProps) {
  return <span {...props} {...styleProps([styles.addon, sx], className, style)} />;
}

export type InputGroupButtonProps = ButtonProps;

export function InputGroupButton({ variant = 'ghost', disabled, sx, ...props }: InputGroupButtonProps) {
  const group = useContext(GroupContext);
  return <Button {...(props as ButtonProps)} variant={variant} size={buttonSizes[group.size]} disabled={disabled ?? group.disabled} sx={[styles.button, sx]} />;
}
