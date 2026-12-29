import { BreadcrumbCurrent, Breadcrumbs } from '@quirk-ui/react/breadcrumbs';
import { ReadingProgress } from '@quirk-ui/react/reading-progress';
import { Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarSubmenu, SidebarTrigger, useSidebar } from '@quirk-ui/react/sidebar';
import { colors, space, type } from '@quirk-ui/react/tokens.stylex';
import * as stylex from '@stylexjs/stylex';
import { Link, useLocation, useMatch } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import type { NavigationGroup, NavigationSection } from '@/lib/navigation';
import { Logo } from './logo';
import { PageLink } from './page-link';
import { navIcons } from './nav-icons';
import { Search, SearchButton } from './search';
import { ThemeMenu } from './theme-menu';

const styles = stylex.create({
  brand: { display: 'inline-flex', alignItems: 'center', gap: space['--quirk-space-2'], paddingInline: 12, fontSize: type['--quirk-text-base'], fontWeight: 600, color: colors['--quirk-text'], textDecoration: 'none', transitionProperty: 'padding', transitionDuration: { default: '250ms', '@media (prefers-reduced-motion: reduce)': '0ms' }, transitionTimingFunction: 'cubic-bezier(0.77, 0, 0.175, 1)' },
  // Keeps the logo above the icons, which move the same way.
  brandCollapsed: { paddingInline: 6 },
  name: { transitionProperty: 'opacity', transitionDuration: '150ms', transitionDelay: '100ms' },
  nameCollapsed: { opacity: 0, transitionDelay: '0ms' },
  bar: {
    position: 'sticky',
    top: 0,
    zIndex: 10,
    display: 'flex',
    alignItems: 'center',
    gap: space['--quirk-space-2'],
    boxSizing: 'border-box',
    height: 58,
    paddingInline: space['--quirk-space-3'],
    borderBottomWidth: 1,
    borderBottomStyle: 'solid',
    borderBottomColor: colors['--quirk-line'],
    backgroundColor: colors['--quirk-canvas'],
  },
  parent: { color: colors['--quirk-text-subtle'] },
  end: { marginInlineStart: 'auto' },
  search: { flexGrow: 0, flexShrink: 0, paddingBlockEnd: 0 },
  current: { backgroundColor: colors['--quirk-tint'] },
});

function Brand() {
  const { open, isMobile } = useSidebar();
  const isCollapsed = !open && !isMobile;
  return (
    <Link to="/" {...stylex.props(styles.brand, isCollapsed && styles.brandCollapsed)}>
      <Logo /> <span {...stylex.props(styles.name, isCollapsed && styles.nameCollapsed)}>Quirk UI</span>
    </Link>
  );
}

/** The letter keeps an entry recognisable in the icon strip until it gets an icon. */
const navIcon = (title: string) => navIcons[title] ?? title[0];

function Group({ label, pages }: NavigationGroup) {
  const pathname = useLocation({ select: (location) => location.pathname });
  const { open: sidebarOpen, isMobile, setMobileOpen } = useSidebar();
  const hasCurrent = pages.some(({ url }) => url === pathname);
  const [open, setOpen] = useState(hasCurrent);
  const [hadCurrent, setHadCurrent] = useState(hasCurrent);
  const [mount, setMount] = useState(0);
  // Search and the links on a page can lead into a closed group.
  if (hasCurrent !== hadCurrent) {
    setHadCurrent(hasCurrent);
    if (hasCurrent && !open) {
      setOpen(true);
      // A new copy starts open. An opening animation would still hide the link when it scrolls into view.
      setMount(mount + 1);
    }
  }
  const items = pages.map(({ title, url }) => (
    <SidebarMenuItem
      key={url}
      icon={label === undefined ? navIcon(title) : undefined}
      active={url === pathname}
      onClick={() => setMobileOpen(false)}
      render={<PageLink href={url} />}
    >
      {title}
    </SidebarMenuItem>
  ));
  if (label === undefined) return items;
  return (
    <SidebarSubmenu key={mount} label={label} icon={navIcon(label)} sx={hasCurrent && !sidebarOpen && !isMobile && styles.current} open={open} onOpenChange={setOpen}>
      {items}
    </SidebarSubmenu>
  );
}

export function DocsSidebar({ sections }: { sections: NavigationSection[] }) {
  const pathname = useLocation({ select: (location) => location.pathname });
  const { mobileOpen, setMobileOpen } = useSidebar();
  const nav = useRef<HTMLDivElement>(null);
  useEffect(() => {
    nav.current?.querySelector('[aria-current=page]')?.scrollIntoView({ block: 'nearest' });
  }, [pathname, mobileOpen]);
  const [searchOpen, setSearchOpen] = useState(false);
  const openSearch = () => {
    setMobileOpen(false);
    setSearchOpen(true);
  };
  return (
    <>
      <Sidebar aria-label="Documentation">
        <SidebarHeader>
          <Brand />
        </SidebarHeader>
        <SidebarContent sx={styles.search}>
          <SidebarMenu>
            <SearchButton onClick={openSearch} />
          </SidebarMenu>
        </SidebarContent>
        <SidebarContent ref={nav} role="navigation" aria-label="Pages">
          {sections.map(({ label, groups }) => (
            <SidebarGroup key={label ?? ''} label={label}>
              <SidebarMenu>
                {groups.map((group) => (
                  <Group key={group.label ?? group.pages[0]!.url} {...group} />
                ))}
              </SidebarMenu>
            </SidebarGroup>
          ))}
        </SidebarContent>
      </Sidebar>
      <Search open={searchOpen} setOpen={setSearchOpen} />
    </>
  );
}

export function DocsBar() {
  const { isMobile } = useSidebar();
  const isGallery = useMatch({ from: '/docs/gallery', shouldThrow: false }) !== undefined;
  const content = useMatch({ from: '/docs/$', shouldThrow: false })?.loaderData;
  const page = isGallery ? { title: 'Gallery', parents: [] } : content;
  return (
    <div {...stylex.props(styles.bar)}>
      <SidebarTrigger />
      {page && (
        <Breadcrumbs size="sm">
          {/* A phone has no room for the whole path. */}
          {!isMobile &&
            page.parents.map((parent) => (
              <span key={parent} {...stylex.props(styles.parent)}>
                {parent}
              </span>
            ))}
          <BreadcrumbCurrent>{page.title}</BreadcrumbCurrent>
        </Breadcrumbs>
      )}
      <div {...stylex.props(styles.end)}>
        <ThemeMenu />
      </div>
      <ReadingProgress />
    </div>
  );
}
