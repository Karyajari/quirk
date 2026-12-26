'use client';

import { Collapsible as BaseCollapsible } from '@base-ui/react/collapsible';
import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { useRender } from '@base-ui/react/use-render';
import * as stylex from '@stylexjs/stylex';
import { createContext, useContext, useState, type ComponentProps, type ReactNode } from 'react';
import { Button } from './button.js';
import { ChevronDownIcon, PanelIcon } from './icons.js';
import { usePortalContainer } from './portal-container.js';
import { textStyles } from './shared-styles.js';
import { styleProps, type StyleProps, type Styled } from './style-props.js';
import { Tooltip, TooltipProvider } from './tooltip.js';
import { colors, radius, shadow, space, type } from './tokens.stylex.js';
import { useMediaQuery } from './use-media-query.js';

const MOBILE = '@media (max-width: 767px)';
const REDUCED = '@media (prefers-reduced-motion: reduce)';
const WIDTH = 260;
const WIDTH_ICON = 57;
const EASE = 'cubic-bezier(0.77, 0, 0.175, 1)';

const styles = stylex.create({
  provider: { position: 'relative', isolation: 'isolate', display: 'flex', width: '100%', minHeight: '100svh', color: colors['--quirk-text'], backgroundColor: colors['--quirk-canvas'] },
  desktop: {
    // The server cannot know the screen size, so CSS hides this copy on phones until the page is interactive.
    display: { default: 'flex', [MOBILE]: 'none' },
    position: 'sticky',
    top: 0,
    flexShrink: 0,
    height: '100svh',
    overflow: 'hidden',
    // Hidden only after the width has shrunk.
    transitionProperty: 'width, visibility',
    transitionDuration: { default: '250ms', [REDUCED]: '0ms' },
    transitionTimingFunction: EASE,
  },
  hidden: { visibility: 'hidden', borderInlineStartWidth: 0, borderInlineEndWidth: 0 },
  surface: { boxSizing: 'border-box', flexDirection: 'column', color: colors['--quirk-text'], backgroundColor: colors['--quirk-base'], fontSize: type['--quirk-text-base'], lineHeight: 1.5, whiteSpace: 'nowrap' },
  start: { order: 0, borderInlineEndWidth: 1, borderInlineEndStyle: 'solid', borderInlineEndColor: colors['--quirk-line'] },
  end: { order: 1, borderInlineStartWidth: 1, borderInlineStartStyle: 'solid', borderInlineStartColor: colors['--quirk-line'] },
  floating: { top: 8, height: 'calc(100svh - 16px)', margin: 8, borderWidth: 1, borderStyle: 'solid', borderColor: colors['--quirk-line'], borderRadius: radius['--quirk-radius-lg'], boxShadow: shadow['--quirk-shadow-lg'] },
  backdrop: { position: 'fixed', inset: 0, zIndex: 40, backgroundColor: colors['--quirk-recessed'], transitionProperty: 'opacity', transitionDuration: '250ms', opacity: { default: 0.8, ':is([data-starting-style], [data-ending-style])': 0 } },
  sheet: { position: 'fixed', insetBlock: 0, zIndex: 50, display: 'flex', width: `min(${WIDTH}px, 85vw)`, outline: 'none', transitionProperty: 'translate', transitionDuration: { default: '250ms', [REDUCED]: '0ms' }, transitionTimingFunction: EASE },
  sheetStart: {
    insetInlineStart: 0,
    translate: { default: '0', ':is([data-starting-style], [data-ending-style]):dir(ltr)': '-100%', ':is([data-starting-style], [data-ending-style]):dir(rtl)': '100%' },
  },
  sheetEnd: {
    insetInlineEnd: 0,
    translate: { default: '0', ':is([data-starting-style], [data-ending-style]):dir(ltr)': '100%', ':is([data-starting-style], [data-ending-style]):dir(rtl)': '-100%' },
  },
  inset: { flexGrow: 1, order: 0, minWidth: 0 },
  header: { display: 'flex', flexShrink: 0, alignItems: 'center', gap: space['--quirk-space-1'], boxSizing: 'border-box', height: 58, paddingInline: 12, overflow: 'hidden', borderBottomWidth: 1, borderBottomStyle: 'solid', borderBottomColor: colors['--quirk-line'] },
  content: { flexGrow: 1, minHeight: 0, overflowX: 'hidden', overflowY: 'auto', scrollbarWidth: 'thin', paddingBlock: 12, paddingInline: 14, transitionProperty: 'padding', transitionDuration: { default: '250ms', [REDUCED]: '0ms' }, transitionTimingFunction: EASE },
  contentCollapsed: { paddingInline: 11, scrollbarWidth: 'none' },
  footer: { display: 'flex', flexShrink: 0, alignItems: 'center', gap: space['--quirk-space-4'], boxSizing: 'border-box', height: 48, paddingInline: 11, overflow: 'hidden', borderTopWidth: 1, borderTopStyle: 'solid', borderTopColor: colors['--quirk-line'] },
  group: { display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 },
  groupLabel: {
    position: 'relative',
    display: 'flex',
    marginBlockStart: 16, marginBlockEnd: 5, paddingInline: 12, fontSize: type['--quirk-text-sm'], lineHeight: '20px', fontWeight: 500,
    color: colors['--quirk-text-subtle'],
    // The line that replaces the text in the icon strip. The height stays, so the rows below do not jump.
    '::before': { content: '""', position: 'absolute', insetInline: 0, top: '50%', height: 1, backgroundColor: colors['--quirk-line'], opacity: 0, transitionProperty: 'opacity', transitionDuration: '150ms' },
  },
  groupLabelCollapsed: { '::before': { opacity: 1 } },
  separator: { height: 1, marginBlock: 12, marginInline: 0, borderWidth: 0, backgroundColor: colors['--quirk-line'] },
  menu: { display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0, margin: 0, padding: 0, listStyleType: 'none' },
  submenu: { position: 'relative', marginBlockStart: 4, paddingInlineStart: 28, '::before': { content: '""', position: 'absolute', insetBlock: 1, insetInlineStart: 19, width: 1, backgroundColor: colors['--quirk-line'] } },
  submenuPanel: {
    height: { default: 'var(--collapsible-panel-height)', ':is([data-starting-style], [data-ending-style])': 0 },
    overflow: 'hidden',
    transitionProperty: 'height',
    transitionDuration: { default: '250ms', [REDUCED]: '0ms' },
    transitionTimingFunction: EASE,
  },
  button: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    boxSizing: 'border-box',
    width: '100%',
    minWidth: 0,
    minHeight: 34,
    margin: 0,
    paddingBlock: 0,
    paddingInline: 12,
    borderWidth: 0,
    borderRadius: radius['--quirk-radius-lg'],
    fontFamily: 'inherit',
    fontSize: type['--quirk-text-sm'],
    fontWeight: 500,
    textAlign: 'start',
    textDecoration: 'none',
    color: colors['--quirk-text'],
    outline: 'none',
    cursor: 'pointer',
    backgroundColor: { default: 'transparent', ':hover': colors['--quirk-tint'], ':focus-visible': colors['--quirk-tint'] },
    boxShadow: { default: 'none', ':focus-visible': `inset 0 0 0 2px ${colors['--quirk-brand']}` },
    transitionProperty: 'padding',
    transitionDuration: { default: '250ms', [REDUCED]: '0ms' },
    transitionTimingFunction: EASE,
  },
  buttonCollapsed: { paddingInline: 9 },
  active: { backgroundColor: colors['--quirk-tint'] },
  icon: { display: 'inline-flex', flexShrink: 0, alignItems: 'center', justifyContent: 'center', width: 16, color: colors['--quirk-text-subtle'] },
  label: { flexGrow: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' },
  // Text returns once the sidebar is wide enough for it, and leaves at once.
  fade: { transitionProperty: 'opacity, visibility', transitionDuration: '150ms', transitionDelay: '100ms' },
  // The name must stay readable for assistive technology.
  faded: { opacity: 0, transitionDelay: '0ms' },
  gone: { opacity: 0, visibility: 'hidden', transitionDelay: '0ms' },
  chevron: { flexShrink: 0, opacity: 0.5, transitionProperty: 'rotate, opacity, visibility', transitionDuration: '200ms' },
  chevronOpen: { rotate: '180deg' },
  badge: { flexShrink: 0, paddingBlock: 2, paddingInline: 6, borderWidth: 1, borderStyle: 'dashed', borderColor: colors['--quirk-line'], borderRadius: radius['--quirk-radius-full'], fontSize: 11, lineHeight: 1, fontWeight: 500 },
});

const widths = stylex.create({ expanded: { width: WIDTH }, icon: { width: WIDTH_ICON }, offcanvas: { width: 0 } });

interface SidebarState {
  /** Desktop state: `false` means collapsed. */
  open: boolean;
  setOpen: (open: boolean) => void;
  isMobile: boolean;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  /** Toggles whichever sidebar the current screen shows. */
  toggle: () => void;
}

const SidebarContext = createContext<SidebarState | null>(null);
/** True while the sidebar only shows icons. */
const CollapsedContext = createContext(false);

export function useSidebar(): SidebarState {
  const context = useContext(SidebarContext);
  if (context === null) throw new Error('useSidebar must be used inside a SidebarProvider.');
  return context;
}

export type SidebarProviderProps = Styled<ComponentProps<'div'>> & {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

/** Page layout that holds a `Sidebar` and a `SidebarInset`. */
export function SidebarProvider({ open: controlledOpen, defaultOpen = true, onOpenChange, sx, className, style, ...props }: SidebarProviderProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [mobileOpen, setMobileOpen] = useState(false);
  const isMobile = useMediaQuery('(max-width: 767px)');
  const open = controlledOpen ?? internalOpen;
  const setOpen = (next: boolean) => {
    setInternalOpen(next);
    onOpenChange?.(next);
  };
  const toggle = () => (isMobile ? setMobileOpen(!mobileOpen) : setOpen(!open));
  return (
    <SidebarContext value={{ open, setOpen, isMobile, mobileOpen, setMobileOpen, toggle }}>
      <div {...props} {...styleProps([styles.provider, sx], className, style)} />
    </SidebarContext>
  );
}

export type SidebarProps = Styled<ComponentProps<'aside'>> & {
  side?: 'start' | 'end';
  variant?: 'default' | 'floating';
  /** What remains when collapsed: a strip of icons, nothing, or `none` to never collapse. */
  collapsible?: 'icon' | 'offcanvas' | 'none';
  'aria-label'?: string;
};

/** Shows a modal sheet instead on screens narrower than 768px. */
export function Sidebar({ side = 'start', variant = 'default', collapsible = 'icon', 'aria-label': label = 'Sidebar', children, sx, className, style, ...props }: SidebarProps) {
  const { open, isMobile, mobileOpen, setMobileOpen } = useSidebar();
  const container = usePortalContainer();
  if (isMobile) {
    return (
      <BaseDialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
        <BaseDialog.Portal container={container}>
          <BaseDialog.Backdrop {...stylex.props(styles.backdrop)} />
          <BaseDialog.Popup {...styleProps([styles.surface, styles.sheet, side === 'start' ? styles.sheetStart : styles.sheetEnd, sx], className, style)}>
            <BaseDialog.Title {...stylex.props(textStyles.srOnly)}>{label}</BaseDialog.Title>
            {children}
          </BaseDialog.Popup>
        </BaseDialog.Portal>
      </BaseDialog.Root>
    );
  }
  const isCollapsed = !open && collapsible !== 'none';
  const isHidden = isCollapsed && collapsible === 'offcanvas';
  return (
    <CollapsedContext value={isCollapsed && collapsible === 'icon'}>
      <aside
        aria-label={label}
        data-state={isCollapsed ? 'collapsed' : 'expanded'}
        inert={isHidden}
        {...props}
        {...styleProps(
          [styles.desktop, styles.surface, styles[side], variant === 'floating' && styles.floating, widths[isCollapsed ? collapsible : 'expanded'], isHidden && styles.hidden, sx],
          className,
          style,
        )}
      >
        {/* Moving along the icons shows the next name at once. */}
        <TooltipProvider>{children}</TooltipProvider>
      </aside>
    </CollapsedContext>
  );
}

export type SidebarInsetProps = Styled<ComponentProps<'main'>>;

/** Main content next to the sidebar. */
export function SidebarInset({ sx, className, style, ...props }: SidebarInsetProps) {
  return <main {...props} {...styleProps([styles.inset, sx], className, style)} />;
}

export type SidebarTriggerProps = Styled<Omit<ComponentProps<typeof Button>, 'shape' | 'children'>>;

/** Collapses the sidebar, or opens the sheet on small screens. */
export function SidebarTrigger({ onClick, ...props }: SidebarTriggerProps) {
  const { open, isMobile, mobileOpen, toggle } = useSidebar();
  return (
    <Button
      variant="ghost"
      icon={<PanelIcon />}
      aria-label="Toggle sidebar"
      aria-expanded={isMobile ? mobileOpen : open}
      {...props}
      shape="square"
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) toggle();
      }}
    />
  );
}

export type SidebarHeaderProps = Styled<ComponentProps<'div'>>;

export function SidebarHeader({ sx, className, style, ...props }: SidebarHeaderProps) {
  return <div {...props} {...styleProps([styles.header, sx], className, style)} />;
}

export type SidebarContentProps = Styled<ComponentProps<'div'>>;

/** Scrolling area between the header and the footer. */
export function SidebarContent({ sx, className, style, ...props }: SidebarContentProps) {
  const isCollapsed = useContext(CollapsedContext);
  return <div {...props} {...styleProps([styles.content, isCollapsed && styles.contentCollapsed, sx], className, style)} />;
}

export type SidebarFooterProps = Styled<ComponentProps<'div'>>;

export function SidebarFooter({ sx, className, style, ...props }: SidebarFooterProps) {
  return <div {...props} {...styleProps([styles.footer, sx], className, style)} />;
}

export type SidebarGroupProps = Styled<ComponentProps<'div'>> & { label?: ReactNode };

export function SidebarGroup({ label, children, sx, className, style, ...props }: SidebarGroupProps) {
  const isCollapsed = useContext(CollapsedContext);
  return (
    <div {...props} {...styleProps([styles.group, sx], className, style)}>
      {label != null && (
        <div {...stylex.props(styles.groupLabel, isCollapsed && styles.groupLabelCollapsed)}>
          <span {...stylex.props(styles.label, styles.fade, isCollapsed && styles.faded)}>{label}</span>
        </div>
      )}
      {children}
    </div>
  );
}

export type SidebarSeparatorProps = Styled<ComponentProps<'hr'>>;

export function SidebarSeparator({ sx, className, style, ...props }: SidebarSeparatorProps) {
  return <hr {...props} {...styleProps([styles.separator, sx], className, style)} />;
}

export type SidebarMenuProps = Styled<ComponentProps<'ul'>>;

/** List of `SidebarMenuItem` and `SidebarSubmenu`. */
export function SidebarMenu({ sx, className, style, ...props }: SidebarMenuProps) {
  return <ul {...props} {...styleProps([styles.menu, sx], className, style)} />;
}

export type SidebarMenuItemProps = Omit<useRender.ComponentProps<'a'>, keyof StyleProps> &
  StyleProps & {
    icon?: ReactNode;
    /** Marks the current page. */
    active?: boolean;
    /** Shown at the end of the row, and hidden while collapsed. */
    badge?: ReactNode;
  };

/** Link when it has an `href`, button otherwise. Pass `render` to use a router link. */
export function SidebarMenuItem({ icon, active = false, badge, render, children, sx, className, style, ...props }: SidebarMenuItemProps) {
  const isCollapsed = useContext(CollapsedContext);
  const isLink = props.href !== undefined || render !== undefined;
  const row = useRender({
    defaultTagName: 'a',
    render: render ?? (isLink ? undefined : <button type="button" />),
    props: {
      'aria-current': active ? 'page' : undefined,
      ...props,
      ...styleProps([styles.button, isCollapsed && styles.buttonCollapsed, active && styles.active, sx], className, style),
      children: (
        <>
          {icon != null && <span aria-hidden="true" {...stylex.props(styles.icon)}>{icon}</span>}
          <span {...stylex.props(styles.label, styles.fade, isCollapsed && styles.faded)}>{children}</span>
          {badge != null && <span {...stylex.props(styles.badge, styles.fade, isCollapsed && styles.gone)}>{badge}</span>}
        </>
      ),
    },
  });
  return (
    <li>
      <Tooltip content={children} side="right" disabled={!isCollapsed}>
        {row}
      </Tooltip>
    </li>
  );
}

export interface SidebarSubmenuProps extends StyleProps {
  label: ReactNode;
  icon?: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** `SidebarMenuItem` elements. */
  children: ReactNode;
}

/** Collapsible list of nested items. In the icon strip, clicking it expands the sidebar first. */
export function SidebarSubmenu({ label, icon, defaultOpen = false, open: controlledOpen, onOpenChange, children, sx, className, style }: SidebarSubmenuProps) {
  const { setOpen: setSidebarOpen } = useSidebar();
  const isCollapsed = useContext(CollapsedContext);
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const open = controlledOpen ?? internalOpen;
  const change = (next: boolean) => {
    if (isCollapsed) setSidebarOpen(true);
    // Expanding from the icon strip always shows the nested items.
    const value = isCollapsed || next;
    setInternalOpen(value);
    onOpenChange?.(value);
  };
  return (
    <BaseCollapsible.Root open={open && !isCollapsed} onOpenChange={change} render={<li />}>
      <Tooltip content={label} side="right" disabled={!isCollapsed}>
        <BaseCollapsible.Trigger {...styleProps([styles.button, isCollapsed && styles.buttonCollapsed, sx], className, style)}>
          {icon != null && <span aria-hidden="true" {...stylex.props(styles.icon)}>{icon}</span>}
          <span {...stylex.props(styles.label, styles.fade, isCollapsed && styles.faded)}>{label}</span>
          <ChevronDownIcon {...stylex.props(styles.chevron, open && styles.chevronOpen, isCollapsed && styles.gone)} />
        </BaseCollapsible.Trigger>
      </Tooltip>
      <BaseCollapsible.Panel {...stylex.props(styles.submenuPanel)}>
        <ul {...stylex.props(styles.menu, styles.submenu)}>{children}</ul>
      </BaseCollapsible.Panel>
    </BaseCollapsible.Root>
  );
}
