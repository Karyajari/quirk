'use client';

import { Field as BaseField } from '@base-ui/react/field';
import * as stylex from '@stylexjs/stylex';
import { useContext, type ComponentProps, type ReactNode } from 'react';
import { FieldScopeContext } from './form-context.js';
import { textStyles } from './shared-styles.js';
import { styleProps, type Styled } from './style-props.js';
import { space } from './tokens.stylex.js';

const styles = stylex.create({
  root: { display: 'flex', flexDirection: 'column', gap: space['--quirk-space-2'], minWidth: 0 },
  // Keeps a control without field text in the layout it was placed in.
  bare: { display: 'contents' },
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
    <FieldScopeContext value="field">
      <BaseField.Root invalid={hasError || undefined} {...props} {...styleProps([styles.root, sx], className, style)}>
        {label != null && <BaseField.Label {...stylex.props(textStyles.label)}>{label}</BaseField.Label>}
        {children}
        {/* Without an explicit error, this shows the validation message, inside a `Form` or after a blur. */}
        <BaseField.Error {...(hasError && { match: true, children: error })} {...stylex.props(textStyles.error)} />
        {description != null && !hasError && <BaseField.Description {...stylex.props(textStyles.description)}>{description}</BaseField.Description>}
      </BaseField.Root>
    </FieldScopeContext>
  );
}

export interface FieldWrapperProps extends FieldTextProps {
  /** The control can show an error later. Adding the field only then would remount it, which loses its text and focus. */
  canFail?: boolean;
  /** The control renders its label itself. */
  hasOwnLabel?: boolean;
  children: ReactNode;
}

/** Wraps a control in a {@link Field} when it has field text, or needs a field for another reason. */
export function FieldWrapper({ canFail = false, hasOwnLabel = false, children, ...text }: FieldWrapperProps) {
  const scope = useContext(FieldScopeContext);
  if (hasOwnLabel || text.label != null || text.description != null || text.error) return <Field {...text}>{children}</Field>;
  const needsField = scope === 'form' || (scope === null && canFail);
  return needsField ? <Field sx={styles.bare}>{children}</Field> : children;
}

export type LabelProps = Styled<ComponentProps<'label'>>;

/** Standalone label. Inside a `Field`, use its `label` prop instead. */
export function Label({ sx, className, style, ...props }: LabelProps) {
  // oxlint-disable-next-line jsx-a11y/label-has-associated-control -- callers pass htmlFor or nest the control.
  return <label {...props} {...styleProps([textStyles.label, sx], className, style)} />;
}
