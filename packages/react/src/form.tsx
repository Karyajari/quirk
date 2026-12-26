'use client';

import { Form as BaseForm } from '@base-ui/react/form';
import * as stylex from '@stylexjs/stylex';
import { styleProps, type Styled } from './style-props.js';
import { space } from './tokens.stylex.js';

const styles = stylex.create({ root: { display: 'flex', flexDirection: 'column', gap: space['--quirk-space-4'], minWidth: 0 } });

// oxlint-disable-next-line typescript/no-explicit-any -- the constraint Base UI puts on form values.
export type FormProps<Values extends Record<string, any> = Record<string, any>> = Styled<BaseForm.Props<Values>>;

/** Shows validation messages in its fields instead of browser bubbles, and server errors through `errors`. */
// oxlint-disable-next-line typescript/no-explicit-any -- see FormProps.
export function Form<Values extends Record<string, any> = Record<string, any>>({ sx, className, style, ...props }: FormProps<Values>) {
  return <BaseForm<Values> {...props} {...styleProps([styles.root, sx], className, style)} />;
}
