'use client';

import * as stylex from '@stylexjs/stylex';
import { Field as BaseField } from '@base-ui/react/field';
import { useContext, useEffect, useState, type ClipboardEvent, type ComponentProps, type KeyboardEvent } from 'react';
import { FieldWrapper, type FieldTextProps } from './field.js';
import { FormValuesContext } from './form-context.js';
import { CloseIcon } from './icons.js';
import { controlSizes, controlStyles } from './shared-styles.js';
import { styleProps, type StyleProps } from './style-props.js';
import { colors, controls, radius, space, type } from './tokens.stylex.js';

const styles = stylex.create({
  root: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    width: '100%',
    height: 'auto',
    minHeight: controls['--quirk-control-base'],
    gap: space['--quirk-space-1'],
    paddingBlock: 5,
    paddingInline: space['--quirk-space-1-5'],
    cursor: 'text',
  },
  tag: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space['--quirk-space-1'],
    maxWidth: '100%',
    height: 24,
    boxSizing: 'border-box',
    paddingInlineStart: space['--quirk-space-2'],
    paddingInlineEnd: 3,
    borderRadius: radius['--quirk-radius-sm'],
    fontSize: type['--quirk-text-sm'],
    backgroundColor: colors['--quirk-recessed'],
    boxShadow: `0 0 0 1px ${colors['--quirk-hairline']}`,
  },
  input: { minWidth: 100, paddingInline: space['--quirk-space-1'], paddingBlock: 3 },
});

export interface TagInputProps extends FieldTextProps, StyleProps {
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (value: string[]) => void;
  /** Return an error message to reject a tag, or `undefined` to accept it. */
  validate?: (tag: string) => string | undefined;
  /** Each tag is submitted under this name. */
  name?: string;
  placeholder?: string;
  disabled?: boolean;
  removeLabel?: (tag: string) => string;
  'aria-label'?: string;
}

function SubmittedTags({ name, tags, disabled }: { name: string; tags: readonly string[]; disabled?: boolean }) {
  const formValues = useContext(FormValuesContext);
  useEffect(() => {
    formValues?.set(name, [...tags]);
    return () => {
      formValues?.delete(name);
    };
  }, [formValues, name, tags]);
  return tags.map((tag) => <input key={tag} type="hidden" name={name} value={tag} disabled={disabled} />);
}

/** Free-form list of values. Enter, comma, blur or pasting a list adds tags. */
export function TagInput(allProps: TagInputProps) {
  const {
    value,
    defaultValue = [],
    onValueChange,
    validate,
    name,
    placeholder,
    disabled = false,
    removeLabel = (tag) => `Remove ${tag}`,
    label,
    description,
    error,
    sx,
    className,
    style,
    'aria-label': ariaLabel,
  } = allProps;
  const [internal, setInternal] = useState(defaultValue);
  const [draft, setDraft] = useState('');
  const [message, setMessage] = useState<string>();
  const tags = value ?? internal;
  const shownError = error ?? message;

  const update = (next: string[]) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  /** Adds every valid entry and leaves the first rejected one in the input to fix. */
  const commit = (text: string) => {
    const entries = text.split(/[\n,]/).map((entry) => entry.trim()).filter(Boolean);
    const next = [...tags];
    let rejected: string | undefined;
    let rest = '';
    for (const [index, entry] of entries.entries()) {
      if (next.includes(entry)) continue;
      rejected = validate?.(entry);
      if (rejected !== undefined) {
        rest = entries.slice(index).join(', ');
        break;
      }
      next.push(entry);
    }
    if (next.length !== tags.length) update(next);
    setDraft(rest);
    setMessage(rejected);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // Enter confirms an IME composition first; it must not add a tag.
    if (event.nativeEvent.isComposing) return;
    if (draft === '' && event.key === 'Backspace' && tags.length > 0) update(tags.slice(0, -1));
    if (draft.trim() !== '' && (event.key === 'Enter' || event.key === ',')) {
      event.preventDefault();
      commit(draft);
    }
  };

  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const text = event.clipboardData.getData('text');
    if (!/[\n,]/.test(text)) return;
    event.preventDefault();
    commit(draft + text);
  };

  return (
    <FieldWrapper canFail={'error' in allProps || validate !== undefined} label={label} description={description} error={shownError}>
      <div
        role="presentation"
        data-disabled={disabled ? '' : undefined}
        data-invalid={shownError ? '' : undefined}
        onPointerDown={(event) => {
          if ((event.target as Element).closest('input, button')) return;
          event.preventDefault();
          event.currentTarget.querySelector<HTMLInputElement>('input:not([type="hidden"])')?.focus();
        }}
        {...styleProps([controlStyles.surface, controlSizes.base, styles.root, sx], className, style)}
      >
        {tags.map((tag) => (
          <span key={tag} {...stylex.props(styles.tag)}>
            <span {...stylex.props(controlStyles.value)}>{tag}</span>
            <button type="button" disabled={disabled} aria-label={removeLabel(tag)} onClick={() => update(tags.filter((other) => other !== tag))} {...stylex.props(controlStyles.iconButton)}>
              <CloseIcon size={12} />
            </button>
          </span>
        ))}
        <BaseField.Control
          aria-label={ariaLabel}
          name={name}
          disabled={disabled}
          placeholder={tags.length === 0 ? placeholder : undefined}
          value={draft}
          onValueChange={(next) => {
            setDraft(next);
            setMessage(undefined);
          }}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onBlur={() => draft.trim() !== '' && commit(draft)}
          {...stylex.props(controlStyles.bare, controlStyles.placeholder, styles.input)}
          // The input only holds the draft, so the tags are submitted under its name instead.
          render={(props: ComponentProps<'input'>) => {
            const { name: fieldName, ...control } = props;
            return (
              <>
                <input {...control} />
                {fieldName && <SubmittedTags name={fieldName} tags={tags} disabled={control.disabled} />}
              </>
            );
          }}
        />
      </div>
    </FieldWrapper>
  );
}
