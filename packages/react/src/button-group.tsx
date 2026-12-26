'use client';

import * as stylex from '@stylexjs/stylex';
import type { ComponentProps } from 'react';
import { ButtonGroupContext } from './button-group-context.js';
import { styleProps, type Styled } from './style-props.js';

const styles = stylex.create({ root: { position: 'relative', isolation: 'isolate', display: 'inline-flex', width: 'max-content' } });

export type ButtonGroupProps = Styled<ComponentProps<'div'>>;

/** Joins its direct `Button` children into one control. Give the group an accessible name. */
export function ButtonGroup({ sx, className, style, ...props }: ButtonGroupProps) {
  return (
    <ButtonGroupContext value>
      <div role="group" {...props} {...styleProps([styles.root, sx], className, style)} />
    </ButtonGroupContext>
  );
}
