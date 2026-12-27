'use client';

import { Field as BaseField } from '@base-ui/react/field';
import { Switch as BaseSwitch } from '@base-ui/react/switch';
import * as stylex from '@stylexjs/stylex';
import { useId, type ReactNode } from 'react';
import { FieldWrapper } from './field.js';
import { choiceStyles, textStyles } from './shared-styles.js';
import { styleProps, type Styled } from './style-props.js';
import { colors, motion, radius } from './tokens.stylex.js';

const styles = stylex.create({
  track: {
    boxSizing: 'border-box',
    display: 'inline-flex',
    flexShrink: 0,
    margin: 0,
    marginBlock: 1,
    padding: 0,
    borderWidth: 0,
    borderRadius: radius['--quirk-radius-md'],
    outline: 'none',
    cursor: { default: 'pointer', ':is([data-disabled])': 'not-allowed' },
    transitionProperty: 'background-color, box-shadow',
    transitionDuration: motion['--quirk-duration-fast'],
    backgroundColor: colors['--quirk-fill'],
    boxShadow: { default: `0 0 0 1px ${colors['--quirk-interact']}`, ':focus-visible': `0 0 0 2px ${colors['--quirk-base']}, 0 0 0 4px ${colors['--quirk-brand']}` },
  },
  unlabelled: { opacity: { default: 1, ':is([data-disabled])': 0.5 } },
  thumb: {
    display: 'block',
    height: '100%',
    borderRadius: radius['--quirk-radius-md'],
    backgroundColor: '#fff',
    boxShadow: '0 0 1px 0.5px rgb(0 0 0 / 0.12), 0 1px 2px rgb(0 0 0 / 0.08)',
    transitionProperty: 'transform',
    transitionDuration: motion['--quirk-duration-fast'],
    transform: { default: 'none', ':is([data-checked]):dir(ltr)': 'translateX(100%)', ':is([data-checked]):dir(rtl)': 'translateX(-100%)' },
  },
});

const variants = stylex.create({
  brand: { backgroundColor: { default: colors['--quirk-fill'], ':is([data-checked])': colors['--quirk-brand'] } },
  neutral: { backgroundColor: { default: colors['--quirk-fill'], ':is([data-checked])': colors['--quirk-neutral'] } },
});
const tracks = stylex.create({ sm: { width: 32, height: 16 }, base: { width: 36, height: 18 }, lg: { width: 40, height: 20 } });
const thumbs = stylex.create({ sm: { width: 16 }, base: { width: 18 }, lg: { width: 20 } });

export type SwitchProps = Styled<BaseSwitch.Root.Props> & {
  /** Clickable label. Without one, pass `aria-label`. */
  label?: ReactNode;
  description?: ReactNode;
  size?: keyof typeof tracks;
  variant?: keyof typeof variants;
};

export function Switch({ label, description, size = 'base', variant = 'brand', sx, className, style, ...props }: SwitchProps) {
  // Points at the label text only, so the description is not read as part of the name.
  const labelId = useId();
  const hasText = label != null;
  const control = (
    <BaseSwitch.Root
      {...(hasText && { 'aria-labelledby': labelId })}
      {...props}
      {...styleProps([styles.track, tracks[size], variants[variant], !hasText && [styles.unlabelled, sx]], hasText ? undefined : className, hasText ? undefined : style)}
    >
      <BaseSwitch.Thumb {...stylex.props(styles.thumb, thumbs[size])} />
    </BaseSwitch.Root>
  );
  if (!hasText) return <FieldWrapper>{control}</FieldWrapper>;
  return (
    <BaseField.Root render={<BaseField.Label />} {...styleProps([choiceStyles.row, sx], className, style)}>
      {control}
      <span {...stylex.props(choiceStyles.text)}>
        <span id={labelId} {...stylex.props(choiceStyles.strong)}>{label}</span>
        {description != null && (
          <BaseField.Description render={<span />} {...stylex.props(choiceStyles.description)}>
            {description}
          </BaseField.Description>
        )}
        <BaseField.Error render={<span />} {...stylex.props(textStyles.error)} />
      </span>
    </BaseField.Root>
  );
}
