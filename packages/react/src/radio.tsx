'use client';

import { Field as BaseField } from '@base-ui/react/field';
import { Fieldset } from '@base-ui/react/fieldset';
import { Radio as BaseRadio } from '@base-ui/react/radio';
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group';
import * as stylex from '@stylexjs/stylex';
import { createContext, useContext, useId, type ReactNode } from 'react';
import { choiceStyles, textStyles } from './shared-styles.js';
import { styleProps, type StyleProps, type Styled } from './style-props.js';
import { colors, radius, shadow, type } from './tokens.stylex.js';

export type RadioAppearance = 'default' | 'card' | 'segmented';
const AppearanceContext = createContext<RadioAppearance>('default');

const styles = stylex.create({
  control: { borderRadius: radius['--quirk-radius-full'] },
  indicator: { display: { default: 'block', ':is([data-unchecked])': 'none' }, width: 8, height: 8, borderRadius: '50%', backgroundColor: colors['--quirk-text-on-brand'] },
  segments: {
    display: 'inline-flex',
    alignSelf: 'flex-start',
    borderRadius: radius['--quirk-radius-lg'],
    backgroundColor: colors['--quirk-control'],
    boxShadow: `0 0 0 1px ${colors['--quirk-line']}, ${shadow['--quirk-shadow-xs']}`,
  },
  segment: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    height: 34,
    margin: 0,
    paddingInline: 12,
    fontSize: type['--quirk-text-sm'],
    fontWeight: 500,
    whiteSpace: 'nowrap',
    userSelect: 'none',
    borderStartStartRadius: { default: 0, ':first-child': radius['--quirk-radius-lg'] },
    borderEndStartRadius: { default: 0, ':first-child': radius['--quirk-radius-lg'] },
    borderStartEndRadius: { default: 0, ':last-child': radius['--quirk-radius-lg'] },
    borderEndEndRadius: { default: 0, ':last-child': radius['--quirk-radius-lg'] },
    borderInlineStartWidth: { default: 1, ':first-child': 0 },
    borderInlineStartStyle: 'solid',
    borderInlineStartColor: colors['--quirk-hairline'],
    cursor: { default: 'pointer', ':has([data-disabled])': 'not-allowed' },
    opacity: { default: 1, ':has([data-disabled])': 0.5 },
    color: { default: colors['--quirk-text'], ':has([data-checked])': colors['--quirk-text-on-brand'] },
    backgroundColor: {
      default: 'transparent',
      ':has([data-checked])': colors['--quirk-brand'],
      ':hover:not(:has([data-checked], [data-disabled]))': `color-mix(in oklch, ${colors['--quirk-contrast']} 7%, transparent)`,
    },
    outlineStyle: { default: 'none', ':has(:focus-visible)': 'solid' },
    outlineWidth: 2,
    outlineOffset: 2,
    outlineColor: colors['--quirk-brand'],
    zIndex: { default: null, ':has(:focus-visible)': 1 },
  },
});

export type RadioProps<Value = string> = Styled<Omit<BaseRadio.Root.Props<Value>, 'value'>> & {
  value: Value;
  label: ReactNode;
  /** Not shown in the `segmented` appearance. */
  description?: ReactNode;
};

/** One option. Must be inside a {@link RadioGroup}. */
export function Radio<Value = string>({ label, description, sx, className, style, ...props }: RadioProps<Value>) {
  // Points at the label text only, so the description is not read as part of the name.
  const labelId = useId();
  const appearance = useContext(AppearanceContext);
  if (appearance === 'segmented') {
    return (
      <BaseField.Item render={<BaseField.Label />} {...styleProps([styles.segment, sx], className, style)}>
        <BaseRadio.Root {...props} {...stylex.props(textStyles.srOnly)} />
        {label}
      </BaseField.Item>
    );
  }
  const isCard = appearance === 'card';
  return (
    <BaseField.Item render={<BaseField.Label />} {...styleProps([choiceStyles.row, isCard && choiceStyles.card, sx], className, style)}>
      <BaseRadio.Root aria-labelledby={labelId} {...props} {...stylex.props(choiceStyles.control, styles.control)}>
        <BaseRadio.Indicator keepMounted {...stylex.props(styles.indicator)} />
      </BaseRadio.Root>
      <span {...stylex.props(choiceStyles.text)}>
        <span id={labelId} {...stylex.props(isCard && choiceStyles.strong)}>{label}</span>
        {description != null && <BaseField.Description render={<span />} {...stylex.props(choiceStyles.description)}>{description}</BaseField.Description>}
      </span>
    </BaseField.Item>
  );
}

export interface RadioGroupProps<Value = string> extends Omit<BaseRadioGroup.Props<Value>, keyof StyleProps>, StyleProps {
  legend: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  orientation?: 'vertical' | 'horizontal';
  appearance?: RadioAppearance;
}

export function RadioGroup<Value = string>({ legend, description, error, orientation = 'vertical', appearance = 'default', sx, className, style, children, ...props }: RadioGroupProps<Value>) {
  return (
    <AppearanceContext value={appearance}>
      <BaseField.Root
        name={props.name}
        invalid={Boolean(error) || undefined}
        render={<Fieldset.Root render={<BaseRadioGroup<Value> {...props} />} />}
        {...styleProps([choiceStyles.group, sx], className, style)}
      >
        <Fieldset.Legend {...stylex.props(textStyles.label)}>{legend}</Fieldset.Legend>
        <div {...stylex.props(appearance === 'segmented' ? styles.segments : [choiceStyles.items, choiceStyles[orientation]])}>{children}</div>
        {error ? (
          <BaseField.Error match {...stylex.props(textStyles.error)}>
            {error}
          </BaseField.Error>
        ) : (
          description != null && <BaseField.Description {...stylex.props(textStyles.description)}>{description}</BaseField.Description>
        )}
      </BaseField.Root>
    </AppearanceContext>
  );
}
