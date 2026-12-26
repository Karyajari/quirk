import * as stylex from '@stylexjs/stylex';
import type { StyleXArray, StyleXStyles } from '@stylexjs/stylex';
import type { CSSProperties } from 'react';

type StyleXInput = StyleXArray<StyleXStyles>;

/** Styling props accepted by every component. */
export interface StyleProps {
  /** StyleX styles merged after the component's own, so they win per property. */
  sx?: StyleXStyles;
  className?: string;
  style?: CSSProperties;
}

/** Replaces a component's own styling props with {@link StyleProps}. */
export type Styled<Props> = Omit<Props, keyof StyleProps> & StyleProps;

/** Merges StyleX styles with an optional plain `className` and `style`. */
export function styleProps(styles: StyleXInput, className?: string, style?: CSSProperties): { className: string; style: CSSProperties } {
  const compiled = stylex.props(styles);
  return {
    className: [compiled.className, className].filter(Boolean).join(' '),
    style: { ...(compiled.style as CSSProperties | undefined), ...style },
  };
}
