'use client';

import * as stylex from '@stylexjs/stylex';
import type { ComponentProps } from 'react';
import { Button } from './button.js';
import { CopyStatusIcon } from './icons.js';
import { controlSizes, textStyles } from './shared-styles.js';
import { styleProps, type Styled } from './style-props.js';
import { colors, radius, shadow, type } from './tokens.stylex.js';
import { useCopy } from './use-copy.js';

const styles = stylex.create({
  root: {
    display: 'inline-flex',
    alignItems: 'stretch',
    boxSizing: 'border-box',
    maxWidth: '100%',
    paddingInline: 0,
    gap: 0,
    overflow: 'hidden',
    backgroundColor: colors['--quirk-base'],
    color: colors['--quirk-text'],
    fontFamily: type['--quirk-font-mono'],
    boxShadow: `0 0 0 1px ${colors['--quirk-line']}, ${shadow['--quirk-shadow-xs']}`,
  },
  text: { alignSelf: 'center', flexGrow: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingInlineStart: 16, paddingInlineEnd: 8 },
  button: {
    height: '100%',
    borderRadius: 0,
    borderInlineStartWidth: 1,
    borderInlineStartStyle: 'solid',
    borderInlineStartColor: colors['--quirk-line'],
    borderStartEndRadius: radius['--quirk-radius-md'],
    borderEndEndRadius: radius['--quirk-radius-md'],
    boxShadow: { default: 'none', ':focus-visible': `inset 0 0 0 2px ${colors['--quirk-brand']}`, ':active': shadow['--quirk-shadow-press'] },
  },
});

export type ClipboardTextProps = Styled<Omit<ComponentProps<'div'>, 'children'>> & {
  text: string;
  /** Copied instead of `text`, when what is shown is shortened. */
  value?: string;
  size?: 'sm' | 'base' | 'lg';
  labels?: { copy?: string; copied?: string; failed?: string };
};

/** One line of text with a copy button. */
export function ClipboardText({ text, value = text, size = 'base', labels, sx, className, style, ...props }: ClipboardTextProps) {
  const [status, copy] = useCopy();
  const { copy: copyLabel = 'Copy', copied = 'Copied', failed = 'Could not copy' } = labels ?? {};
  return (
    <div {...props} {...styleProps([controlSizes[size], styles.root, sx], className, style)}>
      <span {...stylex.props(styles.text)}>{text}</span>
      <Button variant="ghost" size={size} shape="square" aria-label={copyLabel} icon={<CopyStatusIcon status={status} />} onClick={() => copy(value)} sx={styles.button} />
      <span aria-live="polite" {...stylex.props(textStyles.srOnly)}>
        {status === 'copied' && copied}
        {status === 'failed' && failed}
      </span>
    </div>
  );
}
