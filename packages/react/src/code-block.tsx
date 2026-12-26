'use client';

import * as stylex from '@stylexjs/stylex';
import { useEffect, useState, type ComponentProps, type ReactNode } from 'react';
import type { BundledLanguage } from 'shiki';
import { Button } from './button.js';
import { CopyStatusIcon } from './icons.js';
import { textStyles } from './shared-styles.js';
import { styleProps, type Styled } from './style-props.js';
import { colors, radius, space, type } from './tokens.stylex.js';
import { useCopy } from './use-copy.js';

const styles = stylex.create({
  root: { position: 'relative', boxSizing: 'border-box', minWidth: 0, borderRadius: radius['--quirk-radius-md'], backgroundColor: colors['--quirk-base'], color: colors['--quirk-text'], boxShadow: `0 0 0 1px ${colors['--quirk-fill']}` },
  header: { paddingBlock: space['--quirk-space-2'], paddingInline: 10, borderBottomWidth: 1, borderBottomStyle: 'solid', borderBottomColor: colors['--quirk-fill'], fontSize: type['--quirk-text-sm'], lineHeight: '20px', color: colors['--quirk-text-subtle'] },
  pre: {
    margin: 0,
    padding: 10,
    overflowX: 'auto',
    outline: 'none',
    fontFamily: type['--quirk-font-mono'],
    fontSize: type['--quirk-text-sm'],
    lineHeight: '20px',
    tabSize: 2,
    borderRadius: radius['--quirk-radius-md'],
    boxShadow: { default: 'none', ':focus-visible': `0 0 0 2px ${colors['--quirk-brand']}` },
  },
  code: { fontFamily: 'inherit', fontSize: 'inherit' },
  copy: { position: 'absolute', top: 6, insetInlineEnd: 6 },
});

export type CodeBlockProps = Styled<Omit<ComponentProps<'div'>, 'title' | 'children'>> & {
  /** Plain code, used for copying. */
  code: string;
  /** The same code highlighted ahead of time, for example on the server. Shiki is not loaded then. */
  children?: ReactNode;
  language?: BundledLanguage | 'text';
  title?: ReactNode;
  copyable?: boolean;
  labels?: { code?: string; copy?: string; copied?: string; failed?: string };
};

/** Highlighted code. Needs the optional `shiki` package, loaded on first use. */
export function CodeBlock({ code, language = 'text', title, copyable = true, labels, children, sx, className, style, ...props }: CodeBlockProps) {
  const [highlighted, setHighlighted] = useState<{ code: string; language: string; html: string }>();
  const [status, copy] = useCopy();
  const { code: codeLabel = 'Code', copy: copyLabel = 'Copy code', copied = 'Copied', failed = 'Could not copy' } = labels ?? {};

  const isHighlighted = children != null;
  useEffect(() => {
    if (isHighlighted) return;
    let isCurrent = true;
    import('shiki')
      .then(({ codeToHtml }) =>
        codeToHtml(code, { lang: language, structure: 'inline', themes: { light: 'github-light-default', dark: 'github-dark-default' }, defaultColor: 'light-dark()' }),
      )
      .then((html) => isCurrent && setHighlighted({ code, language, html }))
      // The plain code stays readable, so a failed highlight is only worth a log entry.
      .catch((error: unknown) => console.error('CodeBlock could not highlight the code.', error));
    return () => {
      isCurrent = false;
    };
  }, [code, language, isHighlighted]);

  const isFresh = !isHighlighted && highlighted?.code === code && highlighted.language === language;
  return (
    <div {...props} {...styleProps([styles.root, sx], className, style)}>
      {title != null && <div {...stylex.props(styles.header)}>{title}</div>}
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- keyboard users need focus to scroll long lines. */}
      <pre tabIndex={0} role="group" aria-label={codeLabel} {...stylex.props(styles.pre)}>
        {/* Shiki escapes the code before adding its own markup. */}
        {isFresh ? <code {...stylex.props(styles.code)} dangerouslySetInnerHTML={{ __html: highlighted.html }} /> : <code {...stylex.props(styles.code)}>{children ?? code}</code>}
      </pre>
      {copyable && <Button variant="secondary" size="sm" shape="square" aria-label={copyLabel} icon={<CopyStatusIcon status={status} />} onClick={() => copy(code)} sx={styles.copy} />}
      <span aria-live="polite" {...stylex.props(textStyles.srOnly)}>
        {status === 'copied' && copied}
        {status === 'failed' && failed}
      </span>
    </div>
  );
}
