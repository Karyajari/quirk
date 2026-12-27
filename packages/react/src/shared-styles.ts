import * as stylex from '@stylexjs/stylex';
import { colors, controls, motion, radius, shadow, space, type } from './tokens.stylex.js';

/** Height, padding and type scale shared by buttons, inputs and triggers. */
export const controlSizes = stylex.create({
  xs: {
    height: controls['--quirk-control-xs'],
    gap: space['--quirk-space-1'],
    paddingInline: space['--quirk-space-1-5'],
    borderRadius: radius['--quirk-radius-sm'],
    fontSize: type['--quirk-text-xs'],
    lineHeight: '16px',
  },
  sm: {
    height: controls['--quirk-control-sm'],
    gap: space['--quirk-space-1'],
    paddingInline: space['--quirk-space-2'],
    borderRadius: radius['--quirk-radius-md'],
    fontSize: type['--quirk-text-xs'],
    lineHeight: '16px',
  },
  base: {
    height: controls['--quirk-control-base'],
    gap: space['--quirk-space-1-5'],
    paddingInline: space['--quirk-space-3'],
    borderRadius: radius['--quirk-radius-lg'],
    fontSize: type['--quirk-text-base'],
    lineHeight: '20px',
  },
  lg: {
    height: controls['--quirk-control-lg'],
    gap: space['--quirk-space-2'],
    paddingInline: space['--quirk-space-4'],
    borderRadius: radius['--quirk-radius-lg'],
    fontSize: type['--quirk-text-base'],
    lineHeight: '20px',
  },
});

export type ControlSize = keyof typeof controlSizes;

/** Icon size in pixels that suits each control size. */
export const controlIconSizes: Record<ControlSize, number> = { xs: 12, sm: 14, base: 16, lg: 18 };

const focusHalf = `color-mix(in oklch, ${colors['--quirk-focus']} 50%, transparent)`;
const dangerHalf = `color-mix(in oklch, ${colors['--quirk-danger']} 50%, transparent)`;

export const controlStyles = stylex.create({
  /** Bordered surface of a text-like control. */
  surface: {
    margin: 0,
    borderWidth: 0,
    boxSizing: 'border-box',
    minWidth: 0,
    fontFamily: 'inherit',
    fontWeight: 400,
    textAlign: 'start',
    outline: 'none',
    color: colors['--quirk-text'],
    backgroundColor: colors['--quirk-control'],
    boxShadow: {
      default: `0 0 0 1px ${colors['--quirk-line']}`,
      ':is([data-invalid], :has([data-invalid]))': `0 0 0 1px ${colors['--quirk-danger']}`,
      ':focus-within': {
        default: `0 0 0 1.5px ${focusHalf}`,
        ':is([data-invalid], :has([data-invalid]))': `0 0 0 1.5px ${dangerHalf}`,
      },
    },
    opacity: { default: 1, ':is([data-disabled])': 0.5 },
    cursor: { default: null, ':is([data-disabled])': 'not-allowed' },
  },
  placeholder: {
    '::placeholder': { color: colors['--quirk-text-placeholder'], opacity: 1 },
  },
  /** Input that sits inside another bordered surface. */
  bare: {
    margin: 0,
    padding: 0,
    borderWidth: 0,
    minWidth: 0,
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: '0%',
    fontFamily: 'inherit',
    fontSize: 'inherit',
    lineHeight: 'inherit',
    color: 'inherit',
    backgroundColor: 'transparent',
    outline: 'none',
  },
  trigger: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', cursor: 'pointer', userSelect: 'none' },
  icon: { display: 'inline-flex', flexShrink: 0, color: colors['--quirk-text-subtle'] },
  value: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  isPlaceholder: { color: { default: null, ':is([data-placeholder])': colors['--quirk-text-placeholder'] } },
  iconButton: {
    display: 'inline-flex',
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 0,
    padding: 2,
    borderWidth: 0,
    borderRadius: radius['--quirk-radius-sm'],
    backgroundColor: 'transparent',
    color: { default: colors['--quirk-text-subtle'], ':hover': colors['--quirk-text'] },
    cursor: 'pointer',
    outline: 'none',
    boxShadow: { default: 'none', ':focus-visible': `0 0 0 2px ${colors['--quirk-brand']}` },
  },
});

/** Popups, menus and the rows inside them. */
export const popupStyles = stylex.create({
  positioner: { zIndex: 50, outline: 'none', maxWidth: 'var(--available-width)' },
  surface: {
    boxSizing: 'border-box',
    borderRadius: radius['--quirk-radius-lg'],
    backgroundColor: colors['--quirk-base'],
    color: colors['--quirk-text'],
    fontSize: type['--quirk-text-base'],
    lineHeight: 1.5,
    outline: 'none',
    boxShadow: `0 0 0 1px ${colors['--quirk-line']}, ${shadow['--quirk-shadow-lg']}`,
  },
  motion: {
    transformOrigin: 'var(--transform-origin)',
    transitionProperty: 'scale, opacity',
    transitionDuration: { default: motion['--quirk-duration-fast'], ':is([data-instant])': '0ms' },
    transitionTimingFunction: motion['--quirk-ease'],
    opacity: { default: 1, ':is([data-starting-style], [data-ending-style])': 0 },
    scale: { default: '1', ':is([data-starting-style], [data-ending-style])': '0.95' },
  },
  arrow: {
    display: 'flex',
    top: { default: null, ':is([data-side="bottom"])': -9 },
    bottom: { default: null, ':is([data-side="top"])': -9 },
    left: { default: null, ':is([data-side="right"])': -14 },
    right: { default: null, ':is([data-side="left"])': -14 },
    rotate: { default: null, ':is([data-side="top"])': '180deg', ':is([data-side="left"])': '90deg', ':is([data-side="right"])': '-90deg' },
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    maxHeight: 'min(var(--available-height), 384px)',
    minWidth: 'var(--anchor-width)',
    maxWidth: 'var(--available-width)',
    paddingBlock: space['--quirk-space-1-5'],
  },
  scroll: { minHeight: 0, flexGrow: 1, overflowY: 'auto', overscrollBehavior: 'contain', scrollPaddingBlock: 8, outline: 'none' },
  item: {
    display: 'flex',
    alignItems: 'center',
    gap: space['--quirk-space-2'],
    marginInline: space['--quirk-space-1-5'],
    paddingBlock: space['--quirk-space-1-5'],
    paddingInline: space['--quirk-space-2'],
    borderRadius: radius['--quirk-radius-md'],
    outline: 'none',
    userSelect: 'none',
    cursor: { default: 'pointer', ':is([data-disabled])': 'not-allowed' },
    opacity: { default: 1, ':is([data-disabled])': 0.5 },
    backgroundColor: { default: 'transparent', ':is([data-highlighted])': colors['--quirk-tint'] },
  },
  itemText: { flexGrow: 1, minWidth: 0 },
  indicator: { display: 'inline-flex', flexShrink: 0, marginInlineStart: 'auto' },
  groupLabel: {
    paddingBlock: space['--quirk-space-1-5'],
    paddingInline: 14,
    fontSize: type['--quirk-text-sm'],
    fontWeight: 500,
    color: colors['--quirk-text-subtle'],
  },
  separator: { height: 1, marginBlock: space['--quirk-space-1'], backgroundColor: colors['--quirk-hairline'] },
  empty: {
    // Base UI keeps the live region mounted, so it must collapse when it has no message.
    paddingBlock: { default: space['--quirk-space-2'], ':empty': 0 },
    paddingInline: { default: 14, ':empty': 0 },
    color: colors['--quirk-text-subtle'],
  },
});

/** Checkbox, radio and switch rows. */
export const choiceStyles = stylex.create({
  row: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'flex-start',
    gap: space['--quirk-space-2'],
    margin: 0,
    fontSize: type['--quirk-text-base'],
    lineHeight: '20px',
    color: colors['--quirk-text'],
    cursor: { default: 'pointer', ':has([data-disabled])': 'not-allowed' },
    opacity: { default: 1, ':has([data-disabled])': 0.5 },
  },
  card: {
    display: 'flex',
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    gap: space['--quirk-space-3'],
    padding: space['--quirk-space-3'],
    borderWidth: 1,
    borderStyle: 'solid',
    borderRadius: radius['--quirk-radius-lg'],
    borderColor: { default: colors['--quirk-hairline'], ':has([data-checked])': colors['--quirk-brand'] },
    backgroundColor: {
      default: colors['--quirk-base'],
      ':has([data-checked])': `color-mix(in oklch, ${colors['--quirk-text-link']} 8%, transparent)`,
      ':hover:not(:has([data-checked], [data-disabled]))': colors['--quirk-elevated'],
    },
  },
  control: {
    position: 'relative',
    boxSizing: 'border-box',
    display: 'inline-flex',
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    width: 16,
    height: 16,
    marginBlock: 2,
    marginInline: 0,
    padding: 0,
    borderWidth: 0,
    outline: 'none',
    color: colors['--quirk-text-on-brand'],
    backgroundColor: { default: colors['--quirk-base'], ':is([data-checked], [data-indeterminate])': colors['--quirk-brand'] },
    boxShadow: {
      default: `0 0 0 1px ${colors['--quirk-interact']}`,
      ':is([data-checked], [data-indeterminate])': `0 0 0 1px ${colors['--quirk-brand']}`,
      ':is([data-invalid])': `0 0 0 1px ${colors['--quirk-danger']}`,
      ':focus-visible': `0 0 0 2px ${colors['--quirk-base']}, 0 0 0 4px ${colors['--quirk-brand']}`,
    },
  },
  text: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 },
  strong: { fontWeight: 500 },
  description: { fontSize: type['--quirk-text-sm'], lineHeight: 1.375, color: colors['--quirk-text-subtle'] },
  group: { display: 'flex', flexDirection: 'column', gap: space['--quirk-space-3'], margin: 0, padding: 0, borderWidth: 0, minWidth: 0 },
  items: { display: 'flex', flexWrap: 'wrap', gap: space['--quirk-space-2'] },
  vertical: { flexDirection: 'column' },
  horizontal: { flexDirection: 'row', columnGap: space['--quirk-space-4'] },
});

export const textStyles = stylex.create({
  label: { margin: 0, padding: 0, fontSize: type['--quirk-text-base'], lineHeight: '20px', fontWeight: 500, color: colors['--quirk-text'] },
  description: { margin: 0, fontSize: type['--quirk-text-sm'], lineHeight: 1.375, color: colors['--quirk-text-subtle'] },
  error: { margin: 0, fontSize: type['--quirk-text-sm'], lineHeight: 1.375, color: colors['--quirk-text-danger'] },
  srOnly: { position: 'absolute', width: 1, height: 1, margin: -1, padding: 0, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap', borderWidth: 0 },
});
