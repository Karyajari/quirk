'use client';

import { Button as BaseButton } from '@base-ui/react/button';
import { useRender } from '@base-ui/react/use-render';
import * as stylex from '@stylexjs/stylex';
import { useContext, type ReactNode } from 'react';
import { ButtonGroupContext } from './button-group-context.js';
import { Loader } from './loader.js';
import { controlSizes, type ControlSize } from './shared-styles.js';
import { styleProps, type StyleProps } from './style-props.js';
import { colors, controls, motion, radius, shadow } from './tokens.stylex.js';

const focusRing = `0 0 0 2px ${colors['--quirk-brand']}`;
const lineRing = `0 0 0 1px ${colors['--quirk-line']}, ${shadow['--quirk-shadow-xs']}`;

const pressed = `0 0 0 1px ${colors['--quirk-line']}, ${shadow['--quirk-shadow-xs']}, ${shadow['--quirk-shadow-press']}`;

const styles = stylex.create({
  root: {
    display: 'inline-flex',
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    width: 'max-content',
    margin: 0,
    borderWidth: 0,
    boxSizing: 'border-box',
    fontFamily: 'inherit',
    fontWeight: 500,
    whiteSpace: 'nowrap',
    userSelect: 'none',
    textDecoration: 'none',
    outline: 'none',
    cursor: { default: 'pointer', ':is([data-disabled])': 'not-allowed' },
    opacity: { default: 1, ':is([data-disabled])': 0.5 },
    // Goes in at once and comes back slowly, so a quick tap still shows.
    transitionProperty: 'box-shadow',
    transitionDuration: { default: motion['--quirk-duration-base'], ':active': '0ms' },
  },
  compact: { paddingInline: 0 },
  circle: { borderRadius: radius['--quirk-radius-full'] },
  grouped: {
    // The one-pixel gap lets neighbouring rings overlap into a single divider.
    marginInlineStart: { default: 0, ':not(:first-child)': 1 },
    borderStartStartRadius: { default: null, ':not(:first-child)': 0 },
    borderEndStartRadius: { default: null, ':not(:first-child)': 0 },
    borderStartEndRadius: { default: null, ':not(:last-child)': 0 },
    borderEndEndRadius: { default: null, ':not(:last-child)': 0 },
    zIndex: { default: null, ':focus-visible': 1 },
  },
});

const compactSizes = stylex.create({
  xs: { width: controls['--quirk-control-xs'] },
  sm: { width: controls['--quirk-control-sm'] },
  base: { width: controls['--quirk-control-base'] },
  lg: { width: controls['--quirk-control-lg'] },
});

const variants = stylex.create({
  primary: {
    color: colors['--quirk-text-on-brand'],
    backgroundColor: colors['--quirk-brand'],
    backgroundImage: {
      default: `linear-gradient(to bottom, color-mix(in oklch, ${colors['--quirk-brand']}, white 8%), ${colors['--quirk-brand']})`,
      ':hover:not(:active, [data-disabled])': `linear-gradient(to bottom, color-mix(in oklch, ${colors['--quirk-brand']}, white 16%), ${colors['--quirk-brand']})`,
      ':active:not([data-disabled])': `linear-gradient(to bottom, color-mix(in oklch, ${colors['--quirk-brand']}, black 18%), ${colors['--quirk-brand']})`,
    },
    boxShadow: {
      default: `0 0 0 1px color-mix(in oklch, ${colors['--quirk-brand']}, black 10%), inset 0 1px 0 0 color-mix(in oklch, ${colors['--quirk-brand']}, white 30%)`,
      ':focus-visible': `0 0 0 2px ${colors['--quirk-base']}, 0 0 0 4px ${colors['--quirk-brand']}`,
      ':active:not([data-disabled])': `0 0 0 1px color-mix(in oklch, ${colors['--quirk-brand']}, black 20%), inset 0 2px 5px 0 color-mix(in oklch, ${colors['--quirk-brand']}, black 45%)`,
    },
  },
  secondary: {
    color: colors['--quirk-text'],
    backgroundColor: { default: colors['--quirk-base'], ':hover:not([data-disabled])': colors['--quirk-tint'] },
    boxShadow: { default: lineRing, ':focus-visible': focusRing, ':active:not([data-disabled])': pressed },
  },
  ghost: {
    color: colors['--quirk-text'],
    backgroundColor: { default: 'transparent', ':hover:not([data-disabled])': colors['--quirk-tint'] },
    boxShadow: { default: 'none', ':focus-visible': focusRing, ':active:not([data-disabled])': shadow['--quirk-shadow-press'] },
  },
  outline: {
    color: { default: colors['--quirk-text'], ':hover:not([data-disabled])': colors['--quirk-text-strong'] },
    backgroundColor: { default: 'transparent', ':active:not([data-disabled])': colors['--quirk-tint'] },
    boxShadow: {
      default: lineRing,
      ':hover:not(:active, [data-disabled])': `0 0 0 1px color-mix(in oklch, ${colors['--quirk-focus']} 25%, transparent)`,
      ':focus-visible': focusRing,
      ':active:not([data-disabled])': pressed,
    },
  },
  destructive: {
    color: '#fff',
    backgroundColor: colors['--quirk-danger'],
    backgroundImage: {
      default: `linear-gradient(to bottom, color-mix(in oklch, ${colors['--quirk-danger']}, white 15%), ${colors['--quirk-danger']})`,
      ':hover:not(:active, [data-disabled])': `linear-gradient(to bottom, color-mix(in oklch, ${colors['--quirk-danger']}, white 30%), ${colors['--quirk-danger']})`,
      ':active:not([data-disabled])': `linear-gradient(to bottom, color-mix(in oklch, ${colors['--quirk-danger']}, black 18%), ${colors['--quirk-danger']})`,
    },
    boxShadow: {
      default: `0 0 0 1px color-mix(in oklch, ${colors['--quirk-danger']}, black 10%), inset 0 1px 0 0 color-mix(in oklch, ${colors['--quirk-danger']}, white 30%)`,
      ':focus-visible': `0 0 0 2px ${colors['--quirk-base']}, 0 0 0 4px ${colors['--quirk-danger']}`,
      ':active:not([data-disabled])': `0 0 0 1px color-mix(in oklch, ${colors['--quirk-danger']}, black 20%), inset 0 2px 5px 0 color-mix(in oklch, ${colors['--quirk-danger']}, black 45%)`,
    },
  },
  'secondary-destructive': {
    color: colors['--quirk-text-danger'],
    backgroundColor: { default: colors['--quirk-base'], ':active:not([data-disabled])': colors['--quirk-tint'] },
    boxShadow: {
      default: lineRing,
      ':hover:not(:active, [data-disabled])': `0 0 0 1px color-mix(in oklch, ${colors['--quirk-danger']} 30%, transparent)`,
      ':focus-visible': focusRing,
      ':active:not([data-disabled])': pressed,
    },
  },
});

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = ControlSize;

interface ButtonLook extends StyleProps {
  /** Visual weight and intent. */
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Decorative node placed before the label. */
  icon?: ReactNode;
}

type AccessibleName = { 'aria-label': string } | { 'aria-labelledby': string };

/** Icon-only shapes must be given an accessible name. */
type ButtonShape = { shape?: 'base' } | ({ shape: 'square' | 'circle' } & AccessibleName);

export type ButtonProps = Omit<BaseButton.Props, keyof StyleProps> &
  ButtonLook &
  ButtonShape & {
    /** Shows a spinner, sets `aria-busy` and blocks activation while keeping focus. */
    loading?: boolean;
  };

function useButtonStyles({ variant = 'secondary', size = 'base', sx, className, style }: ButtonLook, shape: ButtonProps['shape']) {
  const grouped = useContext(ButtonGroupContext);
  const compact = shape === 'square' || shape === 'circle';
  return styleProps(
    [
      styles.root,
      controlSizes[size],
      variants[variant],
      compact && [styles.compact, compactSizes[size]],
      shape === 'circle' && styles.circle,
      grouped && styles.grouped,
      sx,
    ],
    className,
    style,
  );
}

export function Button({ variant, size, shape, icon, loading = false, disabled, sx, className, style, children, ...props }: ButtonProps) {
  return (
    <BaseButton
      {...props}
      disabled={disabled || loading}
      focusableWhenDisabled={loading || props.focusableWhenDisabled}
      aria-busy={loading || undefined}
      {...useButtonStyles({ variant, size, sx, className, style }, shape)}
    >
      {loading ? <Loader size={size === 'lg' ? 16 : 14} aria-hidden /> : icon}
      {children}
    </BaseButton>
  );
}

export type LinkButtonProps = Omit<useRender.ComponentProps<'a'>, keyof StyleProps> & ButtonLook & ButtonShape;

/** An anchor that looks like a button. Pass `render` to use a router link. */
export function LinkButton({ variant, size, shape, icon, sx, className, style, render, children, ...props }: LinkButtonProps) {
  return useRender({
    defaultTagName: 'a',
    render,
    props: {
      ...props,
      ...useButtonStyles({ variant, size, sx, className, style }, shape),
      children: (
        <>
          {icon}
          {children}
        </>
      ),
    },
  });
}
