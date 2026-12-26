import * as stylex from '@stylexjs/stylex';
import type { ComponentProps, ReactNode } from 'react';
import { colors, motion } from './tokens.stylex.js';
import type { CopyStatus } from './use-copy.js';

export interface IconProps extends ComponentProps<'svg'> {
  /** Width and height in pixels. */
  size?: number;
}

function createIcon(paths: ReactNode) {
  return function Icon({ size = 16, ...props }: IconProps) {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props}>
        {paths}
      </svg>
    );
  };
}

export const CheckIcon = createIcon(<path d="m3.5 8.5 3 3 6-7" />);
export const MinusIcon = createIcon(<path d="M4 8h8" />);
export const CloseIcon = createIcon(<path d="m4 4 8 8m0-8-8 8" />);
export const ChevronUpIcon = createIcon(<path d="m4 10 4-4 4 4" />);
export const ChevronDownIcon = createIcon(<path d="m4 6 4 4 4-4" />);
export const ChevronLeftIcon = createIcon(<path d="M10 4 6 8l4 4" />);
export const ChevronRightIcon = createIcon(<path d="m6 4 4 4-4 4" />);
export const ChevronsLeftIcon = createIcon(<path d="M8 4 4 8l4 4m4-8L8 8l4 4" />);
export const ChevronsRightIcon = createIcon(<path d="m4 4 4 4-4 4m4-8 4 4-4 4" />);
export const ChevronsUpDownIcon = createIcon(<path d="m5 6 3-3 3 3M5 10l3 3 3-3" />);
export const SearchIcon = createIcon(
  <>
    <circle cx="7" cy="7" r="4.25" />
    <path d="m10.25 10.25 3 3" />
  </>,
);
export const CopyIcon = createIcon(
  <>
    <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
    <path d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5" />
  </>,
);
export const EyeIcon = createIcon(
  <>
    <path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z" />
    <circle cx="8" cy="8" r="2" />
  </>,
);
export const EyeOffIcon = createIcon(<path d="m2.5 2.5 11 11M6.5 3.7A6.6 6.6 0 0 1 8 3.5c4 0 6.5 4.5 6.5 4.5a12 12 0 0 1-1.7 2.2M4 4.9A12 12 0 0 0 1.5 8S4 12.5 8 12.5a6.7 6.7 0 0 0 3.3-.9M6.6 6.600a2 2 0 0 0 2.8 2.8" />);
export const InfoIcon = createIcon(
  <>
    <circle cx="8" cy="8" r="6" />
    <path d="M8 7.500v3.250M8 5.250v.01" />
  </>,
);
export const SuccessIcon = createIcon(
  <>
    <circle cx="8" cy="8" r="6" />
    <path d="m5.5 8.25 1.75 1.75 3.25-3.75" />
  </>,
);
export const WarningIcon = createIcon(<path d="M8 2.5 14.25 13H1.750L8 2.500ZM8 6.500V9.500M8 11.250v.01" />);
export const PanelIcon = createIcon(
  <>
    <rect x="2" y="3" width="12" height="10" rx="2" />
    <path d="M6 3v10" />
  </>,
);
export const ArrowRightIcon = createIcon(<path d="M3 8h10M9.5 4.5 13 8l-3.5 3.5" />);
export const ExternalIcon = createIcon(<path d="M6 4h6v6m0-6-7.5 7.5" />);

/** Pointer that connects a popover or tooltip to its trigger. */
export function PopupArrowIcon({ fill, stroke }: { fill: string; stroke: string }) {
  return (
    <svg width="20" height="10" viewBox="0 0 20 10" aria-hidden="true" focusable="false">
      <path d="M0 10h20v-1h-1.500c-1.2 0-2.4-.5-3.3-1.300l-4.2-3.800a1.5 1.5 0 0 0-2 0L4.8 7.700C3.9 8.5 2.7 9 1.5 9H0Z" fill={fill} />
      <path d="M0 9h1.500c1.2 0 2.4-.5 3.3-1.300L9 3.900a1.5 1.5 0 0 1 2 0l4.2 3.800c.9.8 2.1 1.3 3.3 1.300H20" fill="none" stroke={stroke} />
    </svg>
  );
}

const copyStyles = stylex.create({
  stack: { display: 'inline-grid' },
  icon: {
    gridRowStart: 1,
    gridColumnStart: 1,
    opacity: 0,
    scale: '0.4',
    filter: 'blur(2px)',
    transitionProperty: 'opacity, scale, filter',
    // The curve covers most of the way early, then overshoots a little so the new icon pops in.
    transitionDuration: `calc(${motion['--quirk-duration-base']} * 2)`,
    transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  },
  shown: { opacity: 1, scale: '1', filter: 'blur(0)' },
  copied: { color: colors['--quirk-text-success'] },
  failed: { color: colors['--quirk-text-danger'] },
});

/** Icon of a copy button. All states stay mounted, so they can blend into each other. */
export function CopyStatusIcon({ status }: { status: CopyStatus }) {
  return (
    <span {...stylex.props(copyStyles.stack)}>
      <CopyIcon {...stylex.props(copyStyles.icon, status === 'idle' && copyStyles.shown)} />
      <CheckIcon {...stylex.props(copyStyles.icon, copyStyles.copied, status === 'copied' && copyStyles.shown)} />
      <WarningIcon {...stylex.props(copyStyles.icon, copyStyles.failed, status === 'failed' && copyStyles.shown)} />
    </span>
  );
}
