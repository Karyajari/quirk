'use client';

import { Field as BaseField } from '@base-ui/react/field';
import * as stylex from '@stylexjs/stylex';
import type { ComponentProps } from 'react';
import { FieldWrapper, type FieldTextProps } from './field.js';
import { controlSizes, controlStyles, type ControlSize } from './shared-styles.js';
import { styleProps, type Styled } from './style-props.js';
import { space } from './tokens.stylex.js';

const styles = stylex.create({
  root: { display: 'block', width: '100%', height: 'auto', paddingBlock: space['--quirk-space-2'] },
  autosize: { resize: 'none', fieldSizing: 'content' },
});

export type TextareaProps = Styled<ComponentProps<'textarea'>> &
  FieldTextProps & {
    size?: ControlSize;
    /** Grows with its content instead of showing a resize handle. */
    autosize?: boolean;
    onValueChange?: (value: string) => void;
  };

export function Textarea(allProps: TextareaProps) {
  const { size = 'base', rows = 3, autosize = false, label, description, error, onValueChange, sx, className, style, ...props } = allProps;
  return (
    <FieldWrapper canFail={'error' in allProps} label={label} description={description} error={error}>
      <BaseField.Control
        id={props.id}
        name={props.name}
        disabled={props.disabled}
        onValueChange={onValueChange}
        render={
          <textarea
            rows={rows}
            {...props}
            {...styleProps([controlStyles.surface, controlStyles.placeholder, controlSizes[size], styles.root, autosize && styles.autosize, sx], className, style)}
          />
        }
      />
    </FieldWrapper>
  );
}
