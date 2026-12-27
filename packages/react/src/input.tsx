'use client';

import { Input as BaseInput } from '@base-ui/react/input';
import * as stylex from '@stylexjs/stylex';
import { FieldWrapper, type FieldTextProps } from './field.js';
import { controlSizes, controlStyles, type ControlSize } from './shared-styles.js';
import { styleProps, type Styled } from './style-props.js';

const styles = stylex.create({ root: { width: '100%' } });

export type InputProps = Omit<Styled<BaseInput.Props>, 'size'> &
  FieldTextProps & {
    size?: ControlSize;
  };

export function Input(allProps: InputProps) {
  const { size = 'base', label, description, error, sx, className, style, ...props } = allProps;
  return (
    <FieldWrapper canFail={'error' in allProps} label={label} description={description} error={error}>
      <BaseInput
        {...props}
        {...styleProps([controlStyles.surface, controlStyles.placeholder, controlSizes[size], styles.root, sx], className, style)}
      />
    </FieldWrapper>
  );
}
