'use client';

import { Field as BaseField } from '@base-ui/react/field';
import * as stylex from '@stylexjs/stylex';
import { memo, useEffect, useId, useRef, useState, type ComponentProps, type KeyboardEvent } from 'react';
import type { BundledLanguage, GrammarState, ThemedToken } from 'shiki';
import { FieldWrapper, type FieldTextProps } from './field.js';
import { controlStyles, textStyles } from './shared-styles.js';
import { styleProps, type Styled } from './style-props.js';
import { colors, radius, space, type } from './tokens.stylex.js';
import { useFormReset } from './use-form-reset.js';

const styles = stylex.create({
  // The highlighted copy sizes the grid cell and the textarea fills it, so both scroll as one.
  root: {
    display: 'grid',
    gridTemplateColumns: 'auto minmax(max-content, 1fr)',
    width: '100%',
    overflow: 'auto',
    // A solid track would cover the rounded corners.
    scrollbarColor: `${colors['--quirk-interact']} transparent`,
    borderRadius: radius['--quirk-radius-lg'],
    fontFamily: type['--quirk-font-mono'],
    fontSize: type['--quirk-text-sm'],
    cursor: 'text',
  },
  // Keeps the cursor from scrolling below the line numbers. The rest is their padding.
  numbered: (digits: number) => ({ scrollPaddingInlineStart: `calc(${digits}ch + 32px)` }),
  layer: {
    gridRowStart: 1,
    gridColumnStart: 2,
    boxSizing: 'border-box',
    margin: 0,
    paddingBlock: space['--quirk-space-2'],
    paddingInline: space['--quirk-space-3'],
    borderWidth: 0,
    fontFamily: 'inherit',
    fontSize: 'inherit',
    lineHeight: '20px',
    letterSpacing: 'normal',
    tabSize: 2,
    whiteSpace: 'pre',
  },
  numbers: {
    position: 'sticky',
    insetInlineStart: 0,
    zIndex: 1,
    gridColumnStart: 1,
    paddingInlineEnd: space['--quirk-space-2'],
    textAlign: 'end',
    color: colors['--quirk-text-subtle'],
    backgroundColor: colors['--quirk-control'],
    userSelect: 'none',
  },
  line: { minHeight: 20 },
  hidden: { visibility: 'hidden' },
  textarea: {
    position: 'relative',
    display: 'block',
    width: 0,
    minWidth: '100%',
    resize: 'none',
    overflow: 'hidden',
    outline: 'none',
    color: 'inherit',
    caretColor: colors['--quirk-text'],
    backgroundColor: 'transparent',
    cursor: 'inherit',
    '::selection': { backgroundColor: `color-mix(in oklch, ${colors['--quirk-brand']} 25%, transparent)` },
  },
  covered: { color: 'transparent' },
});

interface Line {
  text: string;
  before: GrammarState | undefined;
  after: GrammarState | undefined;
  tokens: ThemedToken[];
}

const themes = { light: 'github-light-default', dark: 'github-dark-default' } as const;
const isSameState = (a?: GrammarState, b?: GrammarState) => a === b || (!!a && !!b && a.getInternalStack()!.equals(b.getInternalStack()!));

/** Highlights again on every keystroke, so it only reads the lines that changed or start in a different state, such as inside a comment. */
// shortcut: an edit that changes how all later lines read, such as opening a comment, takes about 65 ms in 900 lines. Move this to a worker for longer files.
async function loadHighlight(language: BundledLanguage | 'text') {
  const { getSingletonHighlighter } = await import('shiki');
  const highlighter = await getSingletonHighlighter({ langs: [language], themes: Object.values(themes) });
  let previous: Line[] = [];
  return (code: string) => {
    const texts = code.split('\n');
    const shift = previous.length - texts.length;
    const lines: Line[] = [];
    for (const [index, text] of texts.entries()) {
      const before = lines[index - 1]?.after;
      const known = [previous[index], previous[index + shift]].find((line) => line?.text === text && isSameState(line.before, before));
      if (known) {
        lines.push(known);
        continue;
      }
      const { tokens, grammarState } = highlighter.codeToTokens(text, { lang: language, themes, defaultColor: 'light-dark()', grammarState: before });
      lines.push({ text, before, after: grammarState, tokens: tokens[0] ?? [] });
    }
    previous = lines;
    return lines;
  };
}

const HighlightedLine = memo(function HighlightedLine({ tokens }: { tokens: ThemedToken[] }) {
  return (
    <div {...stylex.props(styles.line)}>
      {tokens.map(({ content, offset, htmlStyle }) => (
        <span key={offset} style={{ color: htmlStyle?.color, fontWeight: htmlStyle?.['font-weight'], fontStyle: htmlStyle?.['font-style'] }}>
          {content}
        </span>
      ))}
    </div>
  );
});

/** Replaces text the way typing does, because setting `value` would clear the undo history. */
function replaceText(textarea: HTMLTextAreaElement, from: number, to: number, text: string) {
  textarea.setSelectionRange(from, to);
  document.execCommand(text === '' ? 'delete' : 'insertText', false, text);
}

/** Indents every line the selection touches, or takes one level away. */
function shiftLines(textarea: HTMLTextAreaElement, indent: string, outdent: boolean) {
  const { value, selectionStart, selectionEnd } = textarea;
  const from = value.slice(0, selectionStart).lastIndexOf('\n') + 1;
  // A selection that ends at the start of a line does not include that line.
  const last = selectionEnd > selectionStart && value[selectionEnd - 1] === '\n' ? selectionEnd - 1 : selectionEnd;
  const to = value.indexOf('\n', last) < 0 ? value.length : value.indexOf('\n', last);
  const lines = value.slice(from, to).split('\n');
  const oneLevel = new RegExp(`^(\t| {1,${indent.length}})`);
  const shifted = lines.map((line) => (outdent ? line.replace(oneLevel, '') : line && indent + line));
  const text = shifted.join('\n');
  if (text === value.slice(from, to)) return;
  replaceText(textarea, from, to, text);
  const start = Math.max(from, selectionStart + shifted[0]!.length - lines[0]!.length);
  textarea.setSelectionRange(start, Math.max(start, selectionEnd + text.length - (to - from)));
}

export type CodeInputProps = Styled<Omit<ComponentProps<'textarea'>, 'value' | 'defaultValue' | 'children' | 'wrap' | 'cols'>> &
  FieldTextProps & {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    language?: BundledLanguage | 'text';
    lineNumbers?: boolean;
    /** What Tab inserts. */
    indent?: string;
    /** Tells screen readers how to leave the editor, because Tab indents. */
    keyboardHint?: string;
  };

/** Text area for code. Needs the optional `shiki` package, loaded on first use. */
export function CodeInput(allProps: CodeInputProps) {
  const {
    value,
    defaultValue = '',
    onValueChange,
    language = 'text',
    lineNumbers = false,
    indent = '  ',
    keyboardHint = 'Tab indents. To leave, press Escape and then Tab.',
    rows = 3,
    label,
    description,
    error,
    sx,
    className,
    style,
    'aria-describedby': describedBy,
    ...props
  } = allProps;
  const [text, setText] = useState(defaultValue);
  const [highlight, setHighlight] = useState<{ language: string; run: (code: string) => Line[] }>();
  const textarea = useRef<HTMLTextAreaElement>(null);
  const isLeaving = useRef(false);
  const hintId = useId();
  const code = value ?? text;
  const isEditable = !props.disabled && !props.readOnly;

  useEffect(() => {
    let isCurrent = true;
    loadHighlight(language)
      .then((run) => isCurrent && setHighlight({ language, run }))
      // The plain text stays usable, so a failed highlight is only worth a log entry.
      .catch((reason: unknown) => console.error('CodeInput could not highlight the code.', reason));
    return () => {
      isCurrent = false;
    };
  }, [language]);

  const syncText = () => setText(textarea.current?.value ?? '');
  // Browsers restore typed text on their own before React starts.
  useEffect(syncText, []);
  useFormReset(textarea, syncText);

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    props.onKeyDown?.(event);
    // Enter and Tab belong to the input method while it composes.
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    const { currentTarget: target, key } = event;
    const hasModifier = event.ctrlKey || event.metaKey || event.altKey;
    if (key === 'Tab' && isEditable && !hasModifier && !isLeaving.current) {
      event.preventDefault();
      const { selectionStart: start, selectionEnd: end } = target;
      if (event.shiftKey || target.value.slice(start, end).includes('\n')) shiftLines(target, indent, event.shiftKey);
      else replaceText(target, start, end, indent);
    }
    if (key === 'Enter' && isEditable && !hasModifier && !event.shiftKey) {
      const { selectionStart: start, selectionEnd: end, value: current } = target;
      const lineStart = current.slice(0, start).split('\n').at(-1)!.match(/^[ \t]*/)![0];
      if (lineStart !== '') {
        event.preventDefault();
        replaceText(target, start, end, `\n${lineStart}`);
      }
    }
    if (key !== 'Shift') isLeaving.current = key === 'Escape';
  };

  const lines = highlight?.language === language ? highlight.run(code) : undefined;
  const lineCount = code.split('\n').length;
  return (
    <FieldWrapper canFail={'error' in allProps} label={label} description={description} error={error}>
      <div data-disabled={props.disabled ? '' : undefined} data-invalid={error ? '' : undefined} {...styleProps([controlStyles.surface, styles.root, lineNumbers && styles.numbered(String(lineCount).length), sx], className, style)}>
        {lineNumbers && (
          <pre aria-hidden="true" {...stylex.props(styles.layer, styles.numbers)}>
            {Array.from({ length: lineCount }, (_, index) => index + 1).join('\n')}
          </pre>
        )}
        <pre aria-hidden="true" {...stylex.props(styles.layer, !lines && styles.hidden)}>
          {lines ? lines.map((line, index) => <HighlightedLine key={index} tokens={line.tokens} />) : `${code}\n`}
        </pre>
        <BaseField.Control
          ref={textarea}
          id={props.id}
          name={props.name}
          disabled={props.disabled}
          aria-describedby={[describedBy, isEditable && hintId].filter(Boolean).join(' ')}
          onValueChange={(next) => {
            setText(next);
            onValueChange?.(next);
          }}
          render={
            <textarea
              rows={rows}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              {...props}
              {...(value === undefined ? { defaultValue } : { value })}
              wrap="off"
              onKeyDown={onKeyDown}
              onBlur={(event) => {
                isLeaving.current = false;
                props.onBlur?.(event);
              }}
              {...stylex.props(styles.layer, controlStyles.placeholder, styles.textarea, lines && styles.covered)}
            />
          }
        />
        {isEditable && (
          <span id={hintId} {...stylex.props(textStyles.srOnly)}>
            {keyboardHint}
          </span>
        )}
      </div>
    </FieldWrapper>
  );
}
