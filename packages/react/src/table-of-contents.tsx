'use client';

import { useRender } from '@base-ui/react/use-render';
import * as stylex from '@stylexjs/stylex';
import { createContext, useContext, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { styleProps, type StyleProps, type Styled } from './style-props.js';
import { colors, motion, space, type } from './tokens.stylex.js';

/** Where the active item is in the list, in pixels. */
type Place = { top: number; height: number };
const PlaceContext = createContext<(place: Place | undefined) => void>(() => {});

const styles = stylex.create({
  title: { margin: 0, marginBlockEnd: space['--quirk-space-3'], fontSize: type['--quirk-text-xs'], lineHeight: 1.33, fontWeight: 600, letterSpacing: '0.025em', textTransform: 'uppercase', color: colors['--quirk-text-subtle'] },
  list: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    gap: space['--quirk-space-2'],
    margin: 0,
    padding: 0,
    listStyleType: 'none',
    borderInlineStartWidth: 2,
    borderInlineStartStyle: 'solid',
    borderInlineStartColor: colors['--quirk-hairline'],
  },
  item: { marginInlineStart: -2 },
  marker: { position: 'absolute', top: 0, insetInlineStart: -2, width: 2, backgroundColor: colors['--quirk-brand'], transitionProperty: 'translate, height', transitionDuration: motion['--quirk-duration-base'], transitionTimingFunction: motion['--quirk-ease'] },
  place: (top: number, height: number) => ({ translate: `0 ${top}px`, height }),
  link: {
    display: 'block',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    paddingBlock: 2,
    borderInlineStartWidth: 2,
    borderInlineStartStyle: 'solid',
    borderInlineStartColor: { default: 'transparent', ':hover': colors['--quirk-line'] },
    fontSize: type['--quirk-text-sm'],
    lineHeight: '20px',
    textDecoration: 'none',
    outline: 'none',
    color: { default: colors['--quirk-text-subtle'], ':hover': colors['--quirk-text'] },
    transitionProperty: 'color',
    transitionDuration: motion['--quirk-duration-base'],
    transitionTimingFunction: motion['--quirk-ease'],
    boxShadow: { default: 'none', ':focus-visible': `inset 0 0 0 2px ${colors['--quirk-brand']}` },
  },
  active: { fontWeight: 500, color: colors['--quirk-text'] },
});

const depths = stylex.create({ 1: { paddingInlineStart: 16 }, 2: { paddingInlineStart: 28 }, 3: { paddingInlineStart: 40 } });

export type TableOfContentsProps = Styled<Omit<ComponentProps<'nav'>, 'title'>> & { title?: ReactNode };

/** Links to the sections of the current page. */
export function TableOfContents({ title, children, sx, className, style, 'aria-label': label = 'Table of contents', ...props }: TableOfContentsProps) {
  const [place, setPlace] = useState<Place>();
  return (
    <nav aria-label={label} {...props} {...styleProps(sx, className, style)}>
      {title != null && <p {...stylex.props(styles.title)}>{title}</p>}
      <PlaceContext value={setPlace}>
        <ul {...stylex.props(styles.list)}>
          {children}
          {place && <li aria-hidden="true" {...stylex.props(styles.marker, styles.place(place.top, place.height))} />}
        </ul>
      </PlaceContext>
    </nav>
  );
}

export type TableOfContentsItemProps = Omit<useRender.ComponentProps<'a'>, keyof StyleProps> &
  StyleProps & {
    active?: boolean;
    /** Heading level inside the page, used for indentation. */
    depth?: keyof typeof depths;
  };

export function TableOfContentsItem({ active = false, depth = 1, render, sx, className, style, ...props }: TableOfContentsItemProps) {
  const setPlace = useContext(PlaceContext);
  const itemRef = useRef<HTMLLIElement>(null);
  useLayoutEffect(() => {
    const item = itemRef.current;
    if (!active || !item?.parentElement) return;
    const measure = () => setPlace({ top: item.offsetTop, height: item.offsetHeight });
    measure();
    // Also runs when a hidden list is shown.
    const observer = new ResizeObserver(measure);
    observer.observe(item.parentElement);
    return () => {
      observer.disconnect();
      setPlace(undefined);
    };
  }, [active, setPlace]);
  const link = useRender({
    defaultTagName: 'a',
    render,
    props: { 'aria-current': active ? 'location' : undefined, ...props, ...styleProps([styles.link, depths[depth], active && styles.active, sx], className, style) },
  });
  return (
    <li ref={itemRef} {...stylex.props(styles.item)}>
      {link}
    </li>
  );
}
