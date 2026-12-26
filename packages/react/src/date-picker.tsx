'use client';

import * as stylex from '@stylexjs/stylex';
import { useEffect, useRef } from 'react';
import { DayPicker, getDefaultClassNames, labelDayButton, type DayButtonProps, type DayPickerProps, type DayProps } from 'react-day-picker';
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ChevronUpIcon } from './icons.js';
import { styleProps, type StyleProps } from './style-props.js';
import { colors, radius, space, type } from './tokens.stylex.js';

const CELL = 32;
// The link colour is the brand shade that suits each mode. light-dark() here would break ejected copies in Vite.
const rangeFill = `color-mix(in oklch, ${colors['--quirk-text-link']} 12%, transparent)`;

const styles = stylex.create({
  root: {
    position: 'relative',
    width: 'fit-content',
    padding: space['--quirk-space-3'],
    borderRadius: radius['--quirk-radius-xl'],
    backgroundColor: colors['--quirk-base'],
    color: colors['--quirk-text'],
    fontSize: type['--quirk-text-base'],
    userSelect: 'none',
  },
  months: { position: 'relative', display: 'flex', flexWrap: 'wrap', gap: space['--quirk-space-4'] },
  month: { display: 'flex', flexDirection: 'column', gap: space['--quirk-space-2'] },
  nav: { position: 'absolute', insetInlineEnd: 0, top: 0, zIndex: 1, display: 'flex', gap: space['--quirk-space-1'] },
  navButton: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: CELL,
    height: CELL,
    margin: 0,
    padding: 0,
    borderWidth: 0,
    borderRadius: radius['--quirk-radius-md'],
    color: 'inherit',
    outline: 'none',
    backgroundColor: { default: 'transparent', ':hover:not([aria-disabled="true"])': colors['--quirk-tint'] },
    cursor: { default: 'pointer', ':is([aria-disabled="true"])': 'not-allowed' },
    opacity: { default: 1, ':is([aria-disabled="true"])': 0.5 },
    boxShadow: { default: 'none', ':focus-visible': `0 0 0 2px ${colors['--quirk-brand']}` },
  },
  caption: { display: 'flex', alignItems: 'center', height: CELL, paddingInline: space['--quirk-space-2'] },
  captionLabel: { display: 'inline-flex', alignItems: 'center', gap: space['--quirk-space-1'], fontWeight: 500 },
  dropdowns: { display: 'flex', gap: space['--quirk-space-1-5'] },
  dropdownRoot: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    height: 28,
    paddingInline: space['--quirk-space-2'],
    borderRadius: radius['--quirk-radius-md'],
    boxShadow: { default: `0 0 0 1px ${colors['--quirk-line']}`, ':has(:focus-visible)': `0 0 0 2px ${colors['--quirk-brand']}` },
  },
  dropdown: { position: 'absolute', inset: 0, width: '100%', opacity: 0, cursor: 'pointer' },
  grid: { borderCollapse: 'collapse', borderSpacing: 0 },
  row: { display: 'flex', marginBlockStart: space['--quirk-space-1'] },
  weekday: { display: 'flex', alignItems: 'center', justifyContent: 'center', width: CELL + 4, height: 20, padding: 0, fontSize: type['--quirk-text-xs'], fontWeight: 400, color: colors['--quirk-text-subtle'] },
  weekNumber: { display: 'flex', alignItems: 'center', justifyContent: 'center', width: CELL + 4, height: CELL, fontSize: type['--quirk-text-xs'], fontWeight: 400, color: colors['--quirk-text-subtle'] },
  footer: { paddingBlockStart: space['--quirk-space-3'], fontSize: type['--quirk-text-sm'], color: colors['--quirk-text-subtle'] },
  hidden: { visibility: 'hidden' },
  day: { display: 'flex', justifyContent: 'center', width: CELL + 4, height: CELL, padding: 0 },
  inRange: { backgroundColor: rangeFill },
  rangeStart: {
    backgroundImage: { default: `linear-gradient(to right, transparent 50%, ${rangeFill} 50%)`, ':dir(rtl)': `linear-gradient(to left, transparent 50%, ${rangeFill} 50%)` },
  },
  rangeEnd: {
    backgroundImage: { default: `linear-gradient(to left, transparent 50%, ${rangeFill} 50%)`, ':dir(rtl)': `linear-gradient(to right, transparent 50%, ${rangeFill} 50%)` },
  },
  dayButton: {
    position: 'relative',
    width: CELL,
    height: CELL,
    margin: 0,
    padding: 0,
    borderWidth: 0,
    borderRadius: radius['--quirk-radius-md'],
    fontFamily: 'inherit',
    fontSize: 'inherit',
    fontVariantNumeric: 'tabular-nums',
    color: 'inherit',
    outline: 'none',
    cursor: { default: 'pointer', ':disabled': 'not-allowed' },
    backgroundColor: { default: 'transparent', ':hover:not(:disabled)': colors['--quirk-tint'] },
    boxShadow: { default: 'none', ':focus-visible': `0 0 0 2px ${colors['--quirk-base']}, 0 0 0 4px ${colors['--quirk-brand']}` },
    zIndex: { default: null, ':focus-visible': 1 },
  },
  outside: { color: colors['--quirk-text-subtle'] },
  disabled: { color: colors['--quirk-text-subtle'], opacity: 0.6 },
  today: { fontWeight: 600, color: colors['--quirk-text-link'] },
  selected: { color: colors['--quirk-text-on-brand'], backgroundColor: colors['--quirk-brand'], opacity: 1 },
});

const defaults = getDefaultClassNames();
const chevrons = { left: ChevronLeftIcon, right: ChevronRightIcon, up: ChevronUpIcon, down: ChevronDownIcon };

const classNames: DayPickerProps['classNames'] = {
  ...defaults,
  months: styleProps(styles.months, defaults.months).className,
  month: styleProps(styles.month, defaults.month).className,
  nav: styleProps(styles.nav, defaults.nav).className,
  button_previous: styleProps(styles.navButton, defaults.button_previous).className,
  button_next: styleProps(styles.navButton, defaults.button_next).className,
  month_caption: styleProps(styles.caption, defaults.month_caption).className,
  caption_label: styleProps(styles.captionLabel, defaults.caption_label).className,
  dropdowns: styleProps(styles.dropdowns, defaults.dropdowns).className,
  dropdown_root: styleProps(styles.dropdownRoot, defaults.dropdown_root).className,
  dropdown: styleProps(styles.dropdown, defaults.dropdown).className,
  month_grid: styleProps(styles.grid, defaults.month_grid).className,
  weekdays: styleProps(styles.row, defaults.weekdays).className,
  weekday: styleProps(styles.weekday, defaults.weekday).className,
  week: styleProps(styles.row, defaults.week).className,
  week_number: styleProps(styles.weekNumber, defaults.week_number).className,
  week_number_header: styleProps(styles.weekNumber, defaults.week_number_header).className,
  footer: styleProps(styles.footer, defaults.footer).className,
  hidden: styleProps(styles.hidden, defaults.hidden).className,
};

const labels: DayPickerProps['labels'] = {
  // Voice control matches the visible number, which "28th" would hide.
  labelDayButton: (date, modifiers, options, dateLib) => labelDayButton(date, modifiers, options, dateLib).replace(/(\d)(st|nd|rd|th)\b/, '$1'),
};

function Chevron({ orientation = 'left' }: { orientation?: keyof typeof chevrons }) {
  const Icon = chevrons[orientation];
  return <Icon />;
}

function Day({ day: _day, modifiers, className, style, ...props }: DayProps) {
  const isEdge = modifiers.range_start && modifiers.range_end;
  return (
    <td
      {...props}
      {...styleProps(
        [
          styles.day,
          modifiers.range_middle && styles.inRange,
          !isEdge && modifiers.range_start && styles.rangeStart,
          !isEdge && modifiers.range_end && styles.rangeEnd,
          modifiers.hidden && styles.hidden,
        ],
        className,
        style,
      )}
    />
  );
}

function DayButton({ day: _day, modifiers, className, style, ...props }: DayButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);
  return (
    <button
      ref={ref}
      {...props}
      {...styleProps(
        [
          styles.dayButton,
          modifiers.today && styles.today,
          modifiers.outside && styles.outside,
          modifiers.disabled && styles.disabled,
          modifiers.selected && !modifiers.range_middle && styles.selected,
        ],
        className,
        style,
      )}
    />
  );
}

export type DatePickerProps = DayPickerProps & Pick<StyleProps, 'sx'>;

/** Calendar for one date (`mode="single"`), several (`"multiple"`) or a period (`"range"`). */
export function DatePicker({ sx, className, style, components, labels: customLabels, classNames: customClassNames, ...props }: DatePickerProps) {
  return (
    <DayPicker
      showOutsideDays={(props.numberOfMonths ?? 1) === 1}
      {...props}
      classNames={{ ...classNames, ...customClassNames }}
      labels={{ ...labels, ...customLabels }}
      components={{ Chevron, Day, DayButton, ...components }}
      {...styleProps([styles.root, sx], className, style)}
    />
  );
}
