import {
  BreadcrumbCurrent,
  BreadcrumbLink,
  Breadcrumbs,
  Button,
  ButtonGroup,
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
  Pagination,
  ReadingProgress,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSubmenu,
  SidebarTrigger,
  Tab,
  TableOfContents,
  TableOfContentsItem,
  Tabs,
  TabsList,
  TabsPanel,
  Toolbar,
  ToolbarButton,
  ToolbarInput,
  ToolbarSeparator,
} from '@quirk-ui/react';
import { useState } from 'react';
import { beforeEach, expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { expectAccessible } from './axe.js';

beforeEach(() => page.viewport(1024, 700));

test.each(['segmented', 'underline'] as const)('Tabs (%s) switch panels with arrow keys', async (variant) => {
  const screen = await render(
    <Tabs variant={variant} defaultValue="a">
      <TabsList aria-label="Views" activateOnFocus>
        <Tab value="a">First</Tab>
        <Tab value="b">Second</Tab>
      </TabsList>
      <TabsPanel value="a">One</TabsPanel>
      <TabsPanel value="b">Two</TabsPanel>
    </Tabs>,
  );
  await userEvent.tab();
  await userEvent.keyboard('{ArrowRight}');
  await expect.element(screen.getByRole('tabpanel', { name: 'Second' })).toHaveTextContent('Two');
  await expectAccessible(screen.container);
});

test('Toolbar has one tab stop and moves with arrow keys', async () => {
  const onBold = vi.fn();
  const screen = await render(
    <Toolbar aria-label="Format">
      <ToolbarButton onClick={onBold}>Bold</ToolbarButton>
      <ToolbarButton>Italic</ToolbarButton>
      <ToolbarSeparator />
      <ToolbarInput aria-label="Size" defaultValue="12" />
    </Toolbar>,
  );
  await userEvent.tab();
  await userEvent.keyboard('{Enter}{ArrowRight}');
  expect(onBold).toHaveBeenCalledOnce();
  await expect.element(screen.getByRole('button', { name: 'Italic' })).toHaveFocus();
  await expectAccessible(screen.container);
});

test('ButtonGroup squares the inner corners', async () => {
  const screen = await render(
    <ButtonGroup aria-label="Zoom">
      <Button>Out</Button>
      <Button>Reset</Button>
      <Button>In</Button>
    </ButtonGroup>,
  );
  await expect.element(screen.getByRole('button', { name: 'Out' })).toHaveStyle({ borderRadius: '8px 0px 0px 8px' });
  await expect.element(screen.getByRole('button', { name: 'Reset' })).toHaveStyle({ borderRadius: '0px' });
  await expect.element(screen.getByRole('button', { name: 'In' })).toHaveStyle({ borderRadius: '0px 8px 8px 0px' });
  await expectAccessible(screen.container);
});

test('Breadcrumbs mark the current page', async () => {
  const screen = await render(
    <Breadcrumbs>
      <BreadcrumbLink href="#home">Home</BreadcrumbLink>
      <BreadcrumbCurrent>Settings</BreadcrumbCurrent>
    </Breadcrumbs>,
  );
  await expect.element(screen.getByText('Settings')).toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('listitem').elements()).toHaveLength(2);
  await expectAccessible(screen.container);
});

test('Pagination moves, clamps typed pages and disables the ends', async () => {
  const onPageChange = vi.fn();
  function Example() {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    return (
      <Pagination
        page={page}
        pageSize={pageSize}
        total={95}
        onPageChange={(next) => { onPageChange(next); setPage(next); }}
        onPageSizeChange={setPageSize}
        pageSizeOptions={[10, 25]}
      />
    );
  }
  const screen = await render(<Example />);
  await expect.element(screen.getByText('Showing 1-10 of 95')).toBeVisible();
  await expect.element(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
  await screen.getByRole('button', { name: 'Next page' }).click();
  await expect.element(screen.getByText('Showing 11-20 of 95')).toBeVisible();
  await screen.getByRole('textbox', { name: 'Page number' }).fill('99');
  await userEvent.keyboard('{Enter}');
  expect(onPageChange).toHaveBeenLastCalledWith(10);
  await expect.element(screen.getByText('Showing 91-95 of 95')).toBeVisible();
  await expect.element(screen.getByRole('textbox', { name: 'Page number' })).toHaveValue('10');
  await expect.element(screen.getByRole('button', { name: 'Last page' })).toBeDisabled();
  await screen.getByRole('textbox', { name: 'Page number' }).fill('abc');
  await userEvent.keyboard('{Enter}');
  await expect.element(screen.getByRole('textbox', { name: 'Page number' })).toHaveValue('10');
  await expectAccessible(screen.container);
});

test('Collapsible opens by keyboard', async () => {
  const screen = await render(
    <Collapsible>
      <CollapsibleTrigger>Details</CollapsibleTrigger>
      <CollapsiblePanel>Hidden text</CollapsiblePanel>
    </Collapsible>,
  );
  await userEvent.tab();
  await userEvent.keyboard('{Enter}');
  await expect.element(screen.getByText('Hidden text')).toBeVisible();
  await expect.element(screen.getByRole('button', { name: 'Details' })).toHaveAttribute('aria-expanded', 'true');
  await expectAccessible(screen.container);
});

test('TableOfContents marks the active section', async () => {
  const screen = await render(
    <TableOfContents title="On this page">
      <TableOfContentsItem href="#a" active>Install</TableOfContentsItem>
      <TableOfContentsItem href="#b" depth={2}>With pnpm</TableOfContentsItem>
    </TableOfContents>,
  );
  await expect.element(screen.getByRole('link', { name: 'Install' })).toHaveAttribute('aria-current', 'location');
  await expectAccessible(screen.container);
});

test('TableOfContents slides one marker to the active section', async () => {
  const list = (active: string, hidden = false) => (
    <div style={{ display: hidden ? 'none' : 'block' }}>
      <TableOfContents>
        <TableOfContentsItem href="#a" active={active === 'a'}>Install</TableOfContentsItem>
        <TableOfContentsItem href="#b" active={active === 'b'}>Theming</TableOfContentsItem>
      </TableOfContents>
    </div>
  );
  const screen = await render(list('a', true));
  const marker = () => screen.container.querySelector('li[aria-hidden]');
  const isOn = (name: string) => () => {
    const link = screen.getByRole('link', { name }).element().getBoundingClientRect();
    const box = marker()?.getBoundingClientRect();
    expect([box?.top, box?.height]).toEqual([link.top, link.height]);
  };
  await screen.rerender(list('a'));
  await vi.waitFor(isOn('Install'));
  const first = marker();
  await screen.rerender(list('b'));
  // The same element, or there would be nothing to animate.
  expect(marker()).toBe(first);
  await vi.waitFor(isOn('Theming'));
  await screen.rerender(list('none'));
  expect(marker()).toBeNull();
});

function SidebarExample({ collapsible }: { collapsible?: 'icon' | 'offcanvas' }) {
  return (
    <SidebarProvider>
      <Sidebar aria-label="Main" collapsible={collapsible}>
        <SidebarHeader>Quirk</SidebarHeader>
        <SidebarContent>
          <SidebarGroup label="Workspace">
            <SidebarMenu>
              <SidebarMenuItem href="#home" icon="H" active>Home</SidebarMenuItem>
              <SidebarMenuItem icon="I" badge="3">Inbox</SidebarMenuItem>
              <SidebarSubmenu label="Projects" icon="P">
                <SidebarMenuItem href="#one">Alpha</SidebarMenuItem>
              </SidebarSubmenu>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>Settings</SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <SidebarTrigger />
      </SidebarInset>
    </SidebarProvider>
  );
}

test('Sidebar collapses to icons and expands from a submenu', async () => {
  const screen = await render(<SidebarExample />);
  const sidebar = screen.getByRole('complementary', { name: 'Main' });
  await expect.element(sidebar).toHaveStyle({ width: '260px' });
  await expect.element(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
  await expectAccessible(screen.container);
  const toggle = screen.getByRole('button', { name: 'Toggle sidebar' });
  await toggle.click();
  await expect.element(sidebar).toHaveStyle({ width: '57px' });
  await expect.element(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect.element(screen.getByRole('link', { name: 'Home' })).toBeVisible();
  await expect.element(screen.getByText('3')).not.toBeVisible();
  await expectAccessible(screen.container);
  await screen.getByRole('button', { name: 'Projects' }).click();
  await expect.element(sidebar).toHaveStyle({ width: '260px' });
  await expect.element(screen.getByRole('link', { name: 'Alpha' })).toBeVisible();
});

test('Sidebar can slide away completely, out of the tab order', async () => {
  const screen = await render(<SidebarExample collapsible="offcanvas" />);
  const text = screen.getByText('Home');
  await screen.getByRole('button', { name: 'Toggle sidebar' }).click();
  expect(getComputedStyle(text.element()).visibility, 'still shown while it slides away').toBe('visible');
  await expect.element(text).not.toBeVisible();
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
  expect(screen.container.querySelector('aside')!.contains(document.activeElement)).toBe(false);
});

test('Sidebar becomes a modal sheet on small screens', async () => {
  await page.viewport(390, 700);
  const screen = await render(<SidebarExample />);
  expect(screen.getByRole('link', { name: 'Home' }).elements()).toHaveLength(0);
  await screen.getByRole('button', { name: 'Toggle sidebar' }).click();
  await expect.element(screen.getByRole('dialog', { name: 'Main' })).toBeVisible();
  await expect.element(screen.getByRole('link', { name: 'Home' })).toBeVisible();
  await userEvent.keyboard('{Escape}');
  await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
});

test.each(['ltr', 'rtl'] as const)('ReadingProgress (%s) follows the container that scrolls', async (dir) => {
  const screen = await render(
    <div dir={dir} data-testid="box" style={{ width: 200, height: 100, overflowY: 'auto', scrollbarWidth: 'none' }}>
      <div style={{ position: 'sticky', top: 0, height: 20 }}>
        <ReadingProgress data-testid="progress" />
      </div>
      <div data-testid="content" style={{ height: 480 }} />
    </div>,
  );
  const box = screen.getByTestId('box').element();
  const progress = screen.getByTestId('progress').element();
  const covered = () => {
    const clip = progress.getBoundingClientRect();
    const line = progress.firstElementChild!.getBoundingClientRect();
    return Math.round(Math.max(0, Math.min(line.right, clip.right) - Math.max(line.left, clip.left)));
  };
  await expect.poll(covered).toBe(0);
  box.scrollTop = 180;
  await expect.poll(covered).toBe(100);
  box.scrollTop = 360;
  await expect.poll(covered).toBe(200);
  box.scrollTop = 400;
  await expect.poll(covered).toBe(0);
  (screen.getByTestId('content').element() as HTMLElement).style.height = '10px';
  await expect.poll(covered).toBe(0);
});

test('Collapsed sidebar shows the next name at once', async () => {
  const screen = await render(
    <SidebarProvider open={false}>
      <Sidebar>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem icon="h">Home</SidebarMenuItem>
            <SidebarMenuItem icon="s">Settings</SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>,
  );
  const popup = () => document.querySelector('[data-open][data-side=right] [data-open]');
  await userEvent.hover(screen.getByRole('button', { name: 'Home' }));
  await expect.poll(() => popup()?.textContent).toBe('Home');
  expect(popup()).not.toHaveAttribute('data-instant');
  await userEvent.hover(screen.getByRole('button', { name: 'Settings' }));
  await expect.poll(() => popup()?.textContent, { timeout: 300 }).toBe('Settings');
  expect(popup()).toHaveAttribute('data-instant', 'delay');
});
