'use client';

import { useState } from 'react';
import { EyeIcon, EyeOffIcon } from './icons.js';
import { InputGroup, InputGroupButton, InputGroupInput, type InputGroupInputProps } from './input-group.js';
import type { FieldTextProps } from './field.js';
import type { ControlSize } from './shared-styles.js';
import type { StyleProps } from './style-props.js';

export type SensitiveInputProps = Omit<InputGroupInputProps, 'type' | 'size' | keyof StyleProps> &
  FieldTextProps &
  StyleProps & {
    size?: ControlSize;
    showLabel?: string;
    hideLabel?: string;
  };

/** Masked input for passwords, tokens and keys, with a reveal button. */
export function SensitiveInput({ size, label, description, error, disabled, showLabel = 'Show value', hideLabel = 'Hide value', sx, className, style, ...props }: SensitiveInputProps) {
  const [visible, setVisible] = useState(false);
  return (
    <InputGroup size={size} disabled={disabled} label={label} description={description} error={error} sx={sx} className={className} style={style}>
      <InputGroupInput autoComplete="off" spellCheck={false} {...props} type={visible ? 'text' : 'password'} />
      <InputGroupButton shape="square" aria-label={visible ? hideLabel : showLabel} onClick={() => setVisible(!visible)} icon={visible ? <EyeOffIcon /> : <EyeIcon />} />
    </InputGroup>
  );
}
