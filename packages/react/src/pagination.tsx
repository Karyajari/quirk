'use client';

import * as stylex from '@stylexjs/stylex';
import { useState, type ComponentProps } from 'react';
import { Button } from './button.js';
import { ButtonGroup } from './button-group.js';
import { ChevronLeftIcon, ChevronRightIcon, ChevronsLeftIcon, ChevronsRightIcon } from './icons.js';
import { Select } from './select.js';
import { controlSizes, controlStyles } from './shared-styles.js';
import { styleProps, type Styled } from './style-props.js';
import { colors, space, type } from './tokens.stylex.js';

const styles = stylex.create({
  root: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: space['--quirk-space-4'], width: '100%', fontSize: type['--quirk-text-sm'], lineHeight: 1.45, color: colors['--quirk-text-subtle'] },
  info: { margin: 0, fontVariantNumeric: 'tabular-nums' },
  controls: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: space['--quirk-space-4'] },
  pageSize: { display: 'flex', alignItems: 'center', gap: space['--quirk-space-2'] },
  pageSizeSelect: { width: 76 },
  input: { width: 50, marginInlineStart: 1, borderRadius: 0, textAlign: 'center', fontVariantNumeric: 'tabular-nums', zIndex: { default: null, ':focus': 1 } },
  chevrons: { display: 'inline-flex', scale: { default: null, ':dir(rtl)': '-1 1' } },
});

export interface PaginationLabels {
  first: string;
  previous: string;
  next: string;
  last: string;
  page: string;
  pageSize: string;
  range: (from: number, to: number, total: number) => string;
}

const defaultLabels: PaginationLabels = {
  first: 'First page',
  previous: 'Previous page',
  next: 'Next page',
  last: 'Last page',
  page: 'Page number',
  pageSize: 'Per page',
  range: (from, to, total) => `Showing ${from}-${to} of ${total}`,
};

export type PaginationProps = Styled<Omit<ComponentProps<'nav'>, 'children'>> & {
  /** Current page, starting at 1. */
  page: number;
  pageSize: number;
  /** Number of items over all pages. */
  total: number;
  onPageChange: (page: number) => void;
  /** Shows a page size menu when set together with `pageSizeOptions`. */
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeOptions?: readonly number[];
  /** `simple` only has previous and next buttons. */
  controls?: 'full' | 'simple';
  labels?: Partial<PaginationLabels>;
};

export function Pagination({ page, pageSize, total, onPageChange, onPageSizeChange, pageSizeOptions, controls = 'full', labels, sx, className, style, ...props }: PaginationProps) {
  const text = { ...defaultLabels, ...labels };
  const lastPage = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const isFull = controls === 'full';
  const icon = (Icon: typeof ChevronLeftIcon) => (
    <span {...stylex.props(styles.chevrons)}>
      <Icon />
    </span>
  );
  return (
    <nav aria-label="Pagination" {...props} {...styleProps([styles.root, sx], className, style)}>
      <p aria-live="polite" {...stylex.props(styles.info)}>
        {text.range(from, Math.min(page * pageSize, total), total)}
      </p>
      <div {...stylex.props(styles.controls)}>
        {onPageSizeChange && pageSizeOptions && (
          <div {...stylex.props(styles.pageSize)}>
            <span aria-hidden="true">{text.pageSize}</span>
            <Select
              aria-label={text.pageSize}
              items={pageSizeOptions.map((value) => ({ value, label: String(value) }))}
              value={pageSize}
              onValueChange={(value) => value !== null && onPageSizeChange(value)}
              sx={styles.pageSizeSelect}
            />
          </div>
        )}
        <ButtonGroup role={undefined}>
          {isFull && <Button shape="square" aria-label={text.first} disabled={page <= 1} onClick={() => onPageChange(1)} icon={icon(ChevronsLeftIcon)} />}
          <Button shape="square" aria-label={text.previous} disabled={page <= 1} onClick={() => onPageChange(page - 1)} icon={icon(ChevronLeftIcon)} />
          {isFull && <PageInput key={page} label={text.page} page={page} lastPage={lastPage} onPageChange={onPageChange} />}
          <Button shape="square" aria-label={text.next} disabled={page >= lastPage} onClick={() => onPageChange(page + 1)} icon={icon(ChevronRightIcon)} />
          {isFull && <Button shape="square" aria-label={text.last} disabled={page >= lastPage} onClick={() => onPageChange(lastPage)} icon={icon(ChevronsRightIcon)} />}
        </ButtonGroup>
      </div>
    </nav>
  );
}

function PageInput({ label, page, lastPage, onPageChange }: { label: string; page: number; lastPage: number; onPageChange: (page: number) => void }) {
  const [draft, setDraft] = useState(String(page));
  const commit = () => {
    const parsed = Number.parseInt(draft, 10);
    const next = Number.isNaN(parsed) ? page : Math.min(Math.max(parsed, 1), lastPage);
    setDraft(String(next));
    if (next !== page) onPageChange(next);
  };
  return (
    <input
      aria-label={label}
      inputMode="numeric"
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => event.key === 'Enter' && commit()}
      {...stylex.props(controlStyles.surface, controlSizes.base, styles.input)}
    />
  );
}
