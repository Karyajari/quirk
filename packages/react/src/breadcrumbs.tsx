'use client';

import { useRender } from '@base-ui/react/use-render';
import * as stylex from '@stylexjs/stylex';
import { Children, type ComponentProps, type ReactNode } from 'react';
import { ChevronRightIcon } from './icons.js';
import { styleProps, type StyleProps, type Styled } from './style-props.js';
import { colors, radius, space, type } from './tokens.stylex.js';

const styles = stylex.create({
  list: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: space['--quirk-space-1'], margin: 0, padding: 0, listStyleType: 'none', lineHeight: 1.5 },
  item: { display: 'inline-flex', alignItems: 'center', gap: space['--quirk-space-1'], minWidth: 0 },
  separator: { display: 'inline-flex', flexShrink: 0, color: colors['--quirk-text-inactive'], scale: { default: null, ':dir(rtl)': '-1 1' } },
  link: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space['--quirk-space-1'],
    borderRadius: radius['--quirk-radius-sm'],
    color: { default: colors['--quirk-text-subtle'], ':hover': colors['--quirk-text'] },
    textDecoration: 'none',
    outline: 'none',
    boxShadow: { default: 'none', ':focus-visible': `0 0 0 2px ${colors['--quirk-brand']}` },
  },
  current: { display: 'inline-flex', alignItems: 'center', gap: space['--quirk-space-1'], minWidth: 0, fontWeight: 500, color: colors['--quirk-text'] },
});

const sizes = stylex.create({ sm: { fontSize: type['--quirk-text-sm'] }, base: { fontSize: type['--quirk-text-base'] } });

export type BreadcrumbsProps = Styled<ComponentProps<'nav'>> & { size?: keyof typeof sizes };

/** Direct children are the steps, from the root to the current page. */
export function Breadcrumbs({ size = 'base', children, sx, className, style, 'aria-label': label = 'Breadcrumb', ...props }: BreadcrumbsProps) {
  return (
    <nav aria-label={label} {...props} {...styleProps(sx, className, style)}>
      <ol {...stylex.props(styles.list, sizes[size])}>
        {Children.toArray(children).map((child, index) => (
          <li key={index} {...stylex.props(styles.item)}>
            {index > 0 && (
              <span {...stylex.props(styles.separator)}>
                <ChevronRightIcon />
              </span>
            )}
            {child}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export type BreadcrumbLinkProps = Omit<useRender.ComponentProps<'a'>, keyof StyleProps> & StyleProps & { icon?: ReactNode };

/** Pass `render` to use a router link. */
export function BreadcrumbLink({ icon, render, children, sx, className, style, ...props }: BreadcrumbLinkProps) {
  return useRender({
    defaultTagName: 'a',
    render,
    props: {
      ...props,
      ...styleProps([styles.link, sx], className, style),
      children: (
        <>
          {icon}
          {children}
        </>
      ),
    },
  });
}

export type BreadcrumbCurrentProps = Styled<ComponentProps<'span'>> & { icon?: ReactNode };

export function BreadcrumbCurrent({ icon, children, sx, className, style, ...props }: BreadcrumbCurrentProps) {
  return (
    <span aria-current="page" {...props} {...styleProps([styles.current, sx], className, style)}>
      {icon}
      {children}
    </span>
  );
}
