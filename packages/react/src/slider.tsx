'use client';

import { Slider as BaseSlider } from '@base-ui/react/slider';
import * as stylex from '@stylexjs/stylex';
import type { ReactNode } from 'react';
import { FieldWrapper } from './field.js';
import { styleProps, type Styled } from './style-props.js';
import { colors, radius, shadow, space, type } from './tokens.stylex.js';
import { textStyles } from './shared-styles.js';

const styles = stylex.create({
  root: { display: 'flex', flexDirection: 'column', gap: space['--quirk-space-2'], width: '100%', opacity: { default: 1, ':is([data-disabled])': 0.5 } },
  header: { display: 'flex', justifyContent: 'space-between', gap: space['--quirk-space-4'] },
  value: { fontSize: type['--quirk-text-sm'], lineHeight: '20px', color: colors['--quirk-text-subtle'], fontVariantNumeric: 'tabular-nums' },
  frame: { boxSizing: 'border-box', padding: 3, backgroundColor: colors['--quirk-recessed'], boxShadow: `0 0 0 1px ${colors['--quirk-line']}` },
  control: { display: 'flex', height: '100%', touchAction: 'none', cursor: { default: 'pointer', ':is([data-disabled])': 'not-allowed' } },
  track: { position: 'relative', width: '100%', height: '100%' },
  indicator: { backgroundColor: colors['--quirk-control'], boxShadow: `0 0 0 1px ${colors['--quirk-line']}, ${shadow['--quirk-shadow-sm']}`, borderRadius: radius['--quirk-radius-md'] },
  thumb: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 16,
    height: '100%',
    borderRadius: radius['--quirk-radius-md'],
    backgroundColor: colors['--quirk-control'],
    cursor: { default: 'grab', ':is([data-dragging])': 'grabbing', ':is([data-disabled])': 'not-allowed' },
    boxShadow: { default: `0 0 0 1px ${colors['--quirk-line']}`, ':has(:focus-visible)': `0 0 0 2px ${colors['--quirk-brand']}` },
  },
  grip: { width: 2, height: '50%', borderRadius: 1, backgroundColor: `color-mix(in oklch, ${colors['--quirk-contrast']} 40%, transparent)` },
});

const sizes = stylex.create({
  sm: { height: 24, borderRadius: radius['--quirk-radius-md'] },
  base: { height: 32, borderRadius: radius['--quirk-radius-lg'] },
});

export type SliderProps<Value extends number | readonly number[]> = Styled<Omit<BaseSlider.Root.Props<Value>, 'children' | 'orientation'>> & {
  label?: ReactNode;
  size?: keyof typeof sizes;
  /** Accessible name for each thumb. Needed for ranges, and when there is no `label`. */
  getThumbLabel?: (index: number) => string;
};

/** Pass an array as the value for a range with several thumbs. */
export function Slider<Value extends number | readonly number[]>({ label, size = 'base', getThumbLabel, sx, className, style, ...props }: SliderProps<Value>) {
  const value = props.value ?? props.defaultValue;
  const thumbs = Array.isArray(value) ? value.length : 1;
  return (
    <FieldWrapper>
      <BaseSlider.Root thumbAlignment="edge" {...props} {...styleProps([styles.root, sx], className, style)}>
        <div {...stylex.props(styles.header)}>
          {label != null && <BaseSlider.Label {...stylex.props(textStyles.label)}>{label}</BaseSlider.Label>}
          <BaseSlider.Value {...stylex.props(styles.value)} />
        </div>
        <div {...stylex.props(styles.frame, sizes[size])}>
          <BaseSlider.Control {...stylex.props(styles.control)}>
            <BaseSlider.Track {...stylex.props(styles.track)}>
              <BaseSlider.Indicator {...stylex.props(styles.indicator)} />
              {Array.from({ length: thumbs }, (_, index) => (
                <BaseSlider.Thumb key={index} index={index} getAriaLabel={getThumbLabel} {...stylex.props(styles.thumb)}>
                  <span {...stylex.props(styles.grip)} />
                </BaseSlider.Thumb>
              ))}
            </BaseSlider.Track>
          </BaseSlider.Control>
        </div>
      </BaseSlider.Root>
    </FieldWrapper>
  );
}
