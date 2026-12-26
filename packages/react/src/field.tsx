'use client';

import { Field as BaseField } from '@base-ui/react/field';
import * as stylex from '@stylexjs/stylex';
import type { ComponentProps, ReactNode } from 'react';
import { textStyles } from './shared-styles.js';
import { styleProps, type Styled } from './style-props.js';
import { space } from './tokens.stylex.js';

const styles = stylex.create({
  root: { display: 'flex', flexDirection: 'column', gap: space['--quirk-space-2'], minWidth: 0 },
});

/** Field text accepted directly by inputs, selects and other controls. */
export interface FieldTextProps {
  label?: ReactNode;
  /** Help text below the control. Hidden while `error` is set. */
  description?: ReactNode;
  /** Error message. Also marks the control as invalid. */
  error?: ReactNode;
}

export type FieldProps = Styled<BaseField.Root.Props> & FieldTextProps;

/** Connects a label, help text and error message to the control inside it. */
export function Field({ label, description, error, sx, className, style, children, ...props }: FieldProps) {
  const hasError = Boolean(error);
  return (
    <BaseField.Root invalid={hasError || undefined} {...props} {...styleProps([styles.root, sx], className, style)}>
      {label != null && <BaseField.Label {...stylex.props(textStyles.label)}>{label}</BaseField.Label>}
      {children}
      {/* Without an explicit error, this shows the validation message, inside a `Form` or after a blur. */}
      <BaseField.Error {...(hasError && { match: true, children: error })} {...stylex.props(textStyles.error)} />
      {description != null && !hasError && <BaseField.Description {...stylex.props(textStyles.description)}>{description}</BaseField.Description>}
    </BaseField.Root>
  );
}

/** Wraps a control in a {@link Field} only when it has field text. */
export function FieldWrapper({ children, ...text }: FieldTextProps & { children: ReactNode }) {
  if (text.label == null && text.description == null && !text.error) return children;
  return <Field {...text}>{children}</Field>;
}

export type LabelProps = Styled<ComponentProps<'label'>>;

/** Standalone label. Inside a `Field`, use its `label` prop instead. */
export function Label({ sx, className, style, ...props }: LabelProps) {
  // oxlint-disable-next-line jsx-a11y/label-has-associated-control -- callers pass htmlFor or nest the control.
  return <label {...props} {...styleProps([textStyles.label, sx], className, style)} />;
}
