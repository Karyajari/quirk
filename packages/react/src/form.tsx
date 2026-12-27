'use client';

import { Form as BaseForm } from '@base-ui/react/form';
import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';
import { FieldScopeContext, FormValuesContext } from './form-context.js';
import { styleProps, type Styled } from './style-props.js';
import { space } from './tokens.stylex.js';

const styles = stylex.create({ root: { display: 'flex', flexDirection: 'column', gap: space['--quirk-space-4'], minWidth: 0 } });

// oxlint-disable-next-line typescript/no-explicit-any -- the constraint Base UI puts on form values.
export type FormProps<Values extends Record<string, any> = Record<string, any>> = Styled<BaseForm.Props<Values>>;

/** Shows validation messages in its fields instead of browser bubbles, and server errors through `errors`. */
// oxlint-disable-next-line typescript/no-explicit-any -- see FormProps.
export function Form<Values extends Record<string, any> = Record<string, any>>({ onFormSubmit, sx, className, style, ...props }: FormProps<Values>) {
  const [ownValues] = useState(() => new Map<string, unknown>());
  return (
    <FieldScopeContext value="form">
      <FormValuesContext value={ownValues}>
        <BaseForm<Values>
          {...props}
          onFormSubmit={onFormSubmit && ((values, details) => onFormSubmit({ ...values, ...Object.fromEntries([...ownValues].filter(([name]) => name in values)) }, details))}
          {...styleProps([styles.root, sx], className, style)}
        />
      </FormValuesContext>
    </FieldScopeContext>
  );
}
