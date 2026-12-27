'use client';

import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import { CheckboxGroup as BaseCheckboxGroup } from '@base-ui/react/checkbox-group';
import { Field as BaseField } from '@base-ui/react/field';
import { Fieldset } from '@base-ui/react/fieldset';
import * as stylex from '@stylexjs/stylex';
import { createContext, useContext, useId, type ReactNode } from 'react';
import { FieldWrapper } from './field.js';
import { CheckIcon, MinusIcon } from './icons.js';
import { choiceStyles, textStyles } from './shared-styles.js';
import { styleProps, type StyleProps, type Styled } from './style-props.js';
import { radius } from './tokens.stylex.js';

const styles = stylex.create({
  control: { borderRadius: radius['--quirk-radius-sm'] },
  indicator: { display: { default: 'flex', ':is([data-unchecked])': 'none' } },
});

export type ChoiceAppearance = 'default' | 'card';
/** Null outside a group. */
const AppearanceContext = createContext<ChoiceAppearance | null>(null);

export type CheckboxProps = Styled<BaseCheckbox.Root.Props> & {
  /** Clickable label. Without one, pass `aria-label`. */
  label?: ReactNode;
  description?: ReactNode;
  appearance?: ChoiceAppearance;
};

export function Checkbox({ label, description, appearance, sx, className, style, ...props }: CheckboxProps) {
  // Points at the label text only, so the description is not read as part of the name.
  const labelId = useId();
  const inherited = useContext(AppearanceContext);
  const isCard = (appearance ?? inherited) === 'card';
  const hasText = label != null;
  const control = (
    <BaseCheckbox.Root {...(hasText && { 'aria-labelledby': labelId })} {...props} {...styleProps([choiceStyles.control, styles.control, !hasText && sx], hasText ? undefined : className, hasText ? undefined : style)}>
      <BaseCheckbox.Indicator
        keepMounted
        {...stylex.props(styles.indicator)}
        render={(indicatorProps, state) => <span {...indicatorProps}>{state.indeterminate ? <MinusIcon size={12} strokeWidth={2} /> : <CheckIcon size={12} strokeWidth={2} />}</span>}
      />
    </BaseCheckbox.Root>
  );
  if (!hasText) return inherited === null ? <FieldWrapper>{control}</FieldWrapper> : control;
  // In a group each checkbox is one item of the group's field. Alone, it is its own field.
  const Item = inherited === null ? BaseField.Root : BaseField.Item;
  return (
    <Item render={<BaseField.Label />} {...styleProps([choiceStyles.row, isCard && choiceStyles.card, sx], className, style)}>
      {control}
      <span {...stylex.props(choiceStyles.text)}>
        <span id={labelId} {...stylex.props(isCard && choiceStyles.strong)}>{label}</span>
        {description != null && (
          <BaseField.Description render={<span />} {...stylex.props(choiceStyles.description)}>
            {description}
          </BaseField.Description>
        )}
        {inherited === null && <BaseField.Error render={<span />} {...stylex.props(textStyles.error)} />}
      </span>
    </Item>
  );
}

export interface CheckboxGroupProps extends Omit<BaseCheckboxGroup.Props, keyof StyleProps>, StyleProps {
  legend: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  /** Form field name shared by every checkbox in the group. */
  name?: string;
  orientation?: 'vertical' | 'horizontal';
  appearance?: ChoiceAppearance;
}

export function CheckboxGroup({ legend, description, error, name, orientation = 'vertical', appearance = 'default', sx, className, style, children, ...props }: CheckboxGroupProps) {
  return (
    <AppearanceContext value={appearance}>
      <BaseField.Root
        name={name}
        invalid={Boolean(error) || undefined}
        render={<Fieldset.Root render={<BaseCheckboxGroup {...props} />} />}
        {...styleProps([choiceStyles.group, sx], className, style)}
      >
        <Fieldset.Legend {...stylex.props(textStyles.label)}>{legend}</Fieldset.Legend>
        <div {...stylex.props(choiceStyles.items, choiceStyles[orientation])}>{children}</div>
        <BaseField.Error {...(error && { match: true, children: error })} {...stylex.props(textStyles.error)} />
        {description != null && !error && <BaseField.Description {...stylex.props(textStyles.description)}>{description}</BaseField.Description>}
      </BaseField.Root>
    </AppearanceContext>
  );
}
