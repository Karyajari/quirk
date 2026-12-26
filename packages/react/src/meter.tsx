'use client';

import { Meter as BaseMeter } from '@base-ui/react/meter';
import * as stylex from '@stylexjs/stylex';
import type { ReactNode } from 'react';
import { styleProps, type Styled } from './style-props.js';
import { colors, radius, space, type } from './tokens.stylex.js';

const styles = stylex.create({
  root: { display: 'flex', flexDirection: 'column', gap: space['--quirk-space-2'], width: '100%', lineHeight: 1.33 },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: space['--quirk-space-4'] },
  label: { fontSize: type['--quirk-text-xs'], color: colors['--quirk-text-subtle'] },
  value: { fontSize: type['--quirk-text-sm'], fontWeight: 500, color: colors['--quirk-text'], fontVariantNumeric: 'tabular-nums' },
  track: { height: 8, overflow: 'hidden', borderRadius: radius['--quirk-radius-full'], backgroundColor: colors['--quirk-fill'] },
  indicator: { borderRadius: radius['--quirk-radius-full'], backgroundColor: colors['--quirk-brand'], transitionProperty: 'width', transitionDuration: '300ms', transitionTimingFunction: 'ease-out' },
});

export type MeterProps = Styled<Omit<BaseMeter.Root.Props, 'children'>> & {
  label: ReactNode;
  /** Text for the value, such as "7 of 10". Defaults to the formatted value. */
  valueText?: string;
  showValue?: boolean;
};

/** A measured amount inside a known range, such as used storage. */
export function Meter({ label, valueText, showValue = true, sx, className, style, ...props }: MeterProps) {
  return (
    <BaseMeter.Root {...props} {...(valueText !== undefined && { 'aria-valuetext': valueText })} {...styleProps([styles.root, sx], className, style)}>
      <div {...stylex.props(styles.header)}>
        <BaseMeter.Label {...stylex.props(styles.label)}>{label}</BaseMeter.Label>
        {showValue && <BaseMeter.Value {...stylex.props(styles.value)}>{valueText === undefined ? undefined : () => valueText}</BaseMeter.Value>}
      </div>
      <BaseMeter.Track {...stylex.props(styles.track)}>
        <BaseMeter.Indicator {...stylex.props(styles.indicator)} />
      </BaseMeter.Track>
    </BaseMeter.Root>
  );
}
