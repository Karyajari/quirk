import type { ComponentProps } from 'react';
import { styleProps, type StyleProps } from './style-props.js';

const sizes = { sm: 16, base: 24, lg: 32 };

export interface LoaderProps extends Omit<ComponentProps<'svg'>, keyof StyleProps | 'children'>, StyleProps {
  /** Named size, or a pixel value. */
  size?: keyof typeof sizes | number;
}

export function Loader({ size = 'base', sx, className, style, 'aria-label': label = 'Loading', ...props }: LoaderProps) {
  const pixels = typeof size === 'number' ? size : sizes[size];
  return (
    <svg
      width={pixels}
      height={pixels}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      role="status"
      aria-label={label}
      {...props}
      {...styleProps(sx, className, style)}
    >
      <circle cx="12" cy="12" r="9.5">
        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="2s" repeatCount="indefinite" />
        <animate attributeName="stroke-dasharray" values="0 150;42 150;42 150" keyTimes="0;0.5;1" dur="1.5s" repeatCount="indefinite" />
        <animate attributeName="stroke-dashoffset" values="0;-16;-59" keyTimes="0;0.5;1" dur="1.5s" repeatCount="indefinite" />
      </circle>
      <circle cx="12" cy="12" r="9.5" opacity="0.1" />
    </svg>
  );
}
