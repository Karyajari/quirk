import * as stylex from '@stylexjs/stylex';

// Keys start with `--` so the CSS variable names stay stable for createTheme and plain CSS overrides.

export const colors = stylex.defineVars({
  // Text
  '--quirk-text': 'light-dark(oklch(20.5% 0 0), oklch(97% 0 0))',
  '--quirk-text-strong': 'light-dark(oklch(14.5% 0 0), oklch(98.5% 0 0))',
  '--quirk-text-subtle': 'light-dark(oklch(53% 0 0), oklch(70.8% 0 0))',
  '--quirk-text-inactive': 'light-dark(oklch(87% 0 0), oklch(43.9% 0 0))',
  '--quirk-text-placeholder': 'light-dark(oklch(55.6% 0 0), oklch(62% 0 0))',
  '--quirk-text-inverse': 'light-dark(oklch(97% 0 0), oklch(20.5% 0 0))',
  '--quirk-text-on-brand': '#ecfdf5',
  '--quirk-text-link': 'light-dark(#007956, #00bb7f)',
  '--quirk-text-info': 'light-dark(oklch(42.4% 0.199 265.638), oklch(70.7% 0.165 254.624))',
  '--quirk-text-success': 'light-dark(oklch(43.2% 0.095 166.913), oklch(90.5% 0.093 164.15))',
  '--quirk-text-warning': 'light-dark(oklch(55.5% 0.144 57.5), oklch(75% 0.183 55.934))',
  '--quirk-text-danger': 'light-dark(oklch(50.5% 0.213 27.518), oklch(70.4% 0.191 22.216))',

  // Surfaces
  '--quirk-canvas': 'light-dark(oklch(98.75% 0 0), oklch(10% 0 0))',
  '--quirk-base': 'light-dark(#fff, oklch(17% 0 0))',
  '--quirk-elevated': 'light-dark(oklch(98% 0 0), oklch(12% 0 0))',
  '--quirk-recessed': 'light-dark(oklch(96.5% 0 0), oklch(15% 0 0))',
  '--quirk-tint': 'light-dark(oklch(97% 0 0), oklch(26.9% 0 0))',
  '--quirk-contrast': 'light-dark(oklch(12% 0 0), oklch(98.5% 0 0))',
  '--quirk-control': 'light-dark(#fff, oklch(20.5% 0 0))',
  '--quirk-fill': 'light-dark(oklch(92.2% 0 0), oklch(26.9% 0 0))',
  '--quirk-interact': 'light-dark(oklch(87% 0 0), oklch(37.1% 0 0))',
  '--quirk-backdrop': 'light-dark(oklch(0% 0 0 / 0.2), oklch(0% 0 0 / 0.5))',

  // Edges
  '--quirk-line': 'light-dark(oklch(14.5% 0 0 / 0.1), oklch(32% 0 0))',
  '--quirk-hairline': 'light-dark(oklch(93.5% 0 0), oklch(26.9% 0 0))',
  '--quirk-focus': 'light-dark(oklch(15% 0 0), oklch(93.5% 0 0))',

  // Brand and status
  '--quirk-brand': '#007956',
  '--quirk-info': 'oklch(62.3% 0.214 259.815)',
  '--quirk-info-tint': 'light-dark(oklch(93.2% 0.032 255.6 / 0.45), oklch(38% 0.145 265.5 / 0.22))',
  '--quirk-success': 'light-dark(oklch(59.6% 0.145 163.225), oklch(76.5% 0.177 163.223))',
  '--quirk-success-tint': 'light-dark(oklch(96.2% 0.043 156.7 / 0.57), oklch(39.3% 0.096 152.3 / 0.2))',
  '--quirk-warning': 'light-dark(oklch(73.9% 0.177 58.2), oklch(64.5% 0.168 50))',
  '--quirk-warning-tint': 'light-dark(oklch(93.1% 0.107 94.6 / 0.2), oklch(35.3% 0.079 65 / 0.37))',
  '--quirk-danger': 'light-dark(oklch(63.7% 0.237 25.331), oklch(57.7% 0.245 27.325))',
  '--quirk-danger-tint': 'light-dark(oklch(93.6% 0.032 17.7 / 0.42), oklch(42.9% 0.176 28.7 / 0.17))',

  // Categorical
  '--quirk-red': 'light-dark(oklch(57.7% 0.245 27.325), oklch(50.5% 0.213 27.518))',
  '--quirk-orange': 'oklch(81.5% 0.197 76)',
  '--quirk-green': 'light-dark(oklch(50.8% 0.118 165.612), oklch(43.2% 0.095 166.913))',
  '--quirk-teal': 'light-dark(oklch(51.1% 0.096 186.391), oklch(43.7% 0.078 188.216))',
  '--quirk-blue': 'light-dark(oklch(54.6% 0.245 262.881), oklch(48.8% 0.243 264.376))',
  '--quirk-purple': 'light-dark(oklch(55.8% 0.288 302.321), oklch(49.6% 0.265 301.924))',
  '--quirk-neutral': 'light-dark(oklch(55.6% 0 0), oklch(43.9% 0 0))',
});

export const space = stylex.defineVars({
  '--quirk-space-1': '4px',
  '--quirk-space-1-5': '6px',
  '--quirk-space-2': '8px',
  '--quirk-space-3': '12px',
  '--quirk-space-4': '16px',
  '--quirk-space-6': '24px',
});

/** Shared heights for buttons, inputs and other controls. */
export const controls = stylex.defineVars({
  '--quirk-control-xs': '20px',
  '--quirk-control-sm': '26px',
  '--quirk-control-base': '36px',
  '--quirk-control-lg': '40px',
});

export const radius = stylex.defineVars({
  '--quirk-radius-sm': '4px',
  '--quirk-radius-md': '6px',
  '--quirk-radius-lg': '8px',
  '--quirk-radius-xl': '12px',
  '--quirk-radius-full': '9999px',
});

export const type = stylex.defineVars({
  '--quirk-font-mono': 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  '--quirk-text-xs': '12px',
  '--quirk-text-sm': '13px',
  '--quirk-text-base': '14px',
  '--quirk-text-lg': '16px',
  '--quirk-text-xl': '20px',
  '--quirk-text-2xl': '24px',
  '--quirk-text-3xl': '30px',
});

export const shadow = stylex.defineVars({
  '--quirk-shadow-xs': '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  '--quirk-shadow-sm': '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
  /** Makes a pressed control look pushed in. */
  '--quirk-shadow-press': 'inset 0 2px 4px 0 light-dark(rgb(0 0 0 / 0.16), rgb(0 0 0 / 0.7))',
  '--quirk-shadow-lg': '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
});

export const motion = stylex.defineVars({
  '--quirk-duration-fast': { default: '100ms', '@media (prefers-reduced-motion: reduce)': '0ms' },
  '--quirk-duration-base': { default: '200ms', '@media (prefers-reduced-motion: reduce)': '0ms' },
  '--quirk-ease': 'cubic-bezier(0.2, 0, 0, 1)',
});

/**
 * Series colours in a fixed order. Neighbours stay apart for colour-blind readers in both modes,
 * so check a custom set as a whole instead of swapping single colours.
 */
export const charts = stylex.defineVars({
  '--quirk-chart-1': 'light-dark(#009767, #00a371)',
  '--quirk-chart-2': 'light-dark(#257de0, #338ced)',
  '--quirk-chart-3': 'light-dark(#f47230, #e76624)',
  '--quirk-chart-4': 'light-dark(#6a4ce2, #9887ef)',
  '--quirk-chart-5': 'light-dark(#ee7fac, #e24d8b)',
  '--quirk-chart-6': 'light-dark(#f2a600, #d28e05)',
  '--quirk-chart-7': 'light-dark(#0891b2, #0b9dc0)',
  '--quirk-chart-8': 'light-dark(#62a400, #6aa510)',
});
