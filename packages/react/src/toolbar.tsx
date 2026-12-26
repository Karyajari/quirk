'use client';

import { Toolbar as BaseToolbar } from '@base-ui/react/toolbar';
import * as stylex from '@stylexjs/stylex';
import { ButtonGroupContext } from './button-group-context.js';
import { Button, type ButtonProps } from './button.js';
import { controlSizes, controlStyles } from './shared-styles.js';
import { styleProps, type Styled } from './style-props.js';
import { colors, radius, shadow } from './tokens.stylex.js';

const styles = stylex.create({
  root: {
    display: 'inline-flex',
    alignItems: 'stretch',
    width: 'fit-content',
    borderRadius: radius['--quirk-radius-lg'],
    backgroundColor: colors['--quirk-control'],
    boxShadow: `0 0 0 1px ${colors['--quirk-line']}, ${shadow['--quirk-shadow-xs']}`,
  },
  input: { flexGrow: 1, boxShadow: { default: 'none', ':focus-visible': `0 0 0 2px ${colors['--quirk-brand']}` } },
  separator: { width: 1, flexShrink: 0, backgroundColor: colors['--quirk-line'] },
});

export type ToolbarProps = Styled<BaseToolbar.Root.Props>;

/** Row of controls with one tab stop. Arrow keys move between them. */
export function Toolbar({ sx, className, style, ...props }: ToolbarProps) {
  return (
    <ButtonGroupContext value>
      <BaseToolbar.Root {...props} {...styleProps([styles.root, sx], className, style)} />
    </ButtonGroupContext>
  );
}

export type ToolbarButtonProps = ButtonProps;

export function ToolbarButton({ variant = 'ghost', disabled, ...props }: ToolbarButtonProps) {
  return <BaseToolbar.Button disabled={disabled} render={<Button {...(props as ButtonProps)} variant={variant} />} />;
}

export type ToolbarInputProps = Omit<Styled<BaseToolbar.Input.Props>, 'size'>;

export function ToolbarInput({ sx, className, style, ...props }: ToolbarInputProps) {
  return <BaseToolbar.Input {...props} {...styleProps([controlStyles.bare, controlStyles.placeholder, controlSizes.base, styles.input, sx], className, style)} />;
}

export type ToolbarSeparatorProps = Styled<BaseToolbar.Separator.Props>;

export function ToolbarSeparator({ sx, className, style, ...props }: ToolbarSeparatorProps) {
  return <BaseToolbar.Separator {...props} {...styleProps([styles.separator, sx], className, style)} />;
}
