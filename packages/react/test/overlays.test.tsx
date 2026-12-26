import {
  AlertDialog,
  Button,
  CommandCollection,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPalette,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuLinkItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubTrigger,
  MenuTrigger,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  PortalProvider,
  ToastProvider,
  Tooltip,
  createToastManager,
  useToast,
} from '@quirk-ui/react';
import { useState } from 'react';
import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { expectAccessible } from './axe.js';

test('Dialog traps focus, closes on Escape and returns focus', async () => {
  const screen = await render(
    <Dialog>
      <DialogTrigger render={<Button />}>Edit</DialogTrigger>
      <DialogContent title="Edit profile" description="Shown to everyone" footer={<DialogClose render={<Button />}>Done</DialogClose>}>
        <input aria-label="Name" />
      </DialogContent>
    </Dialog>,
  );
  const trigger = screen.getByRole('button', { name: 'Edit' });
  await trigger.click();
  const dialog = screen.getByRole('dialog', { name: 'Edit profile' });
  await expect.element(dialog).toHaveAccessibleDescription('Shown to everyone');
  await expect.element(dialog).toHaveStyle({ opacity: '1' });
  await expectAccessible(document.body);
  for (let press = 0; press < 5; press++) await userEvent.tab();
  expect(dialog.element().contains(document.activeElement)).toBe(true);
  await userEvent.keyboard('{Escape}');
  await expect.element(dialog).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
});

test('AlertDialog ignores clicks outside', async () => {
  const screen = await render(
    <AlertDialog defaultOpen>
      <DialogContent title="Delete it?" closeLabel={null} footer={<DialogClose render={<Button />}>Cancel</DialogClose>} />
    </AlertDialog>,
  );
  const dialog = screen.getByRole('alertdialog', { name: 'Delete it?' });
  await expect.element(dialog).toBeVisible();
  await userEvent.click(document.body, { position: { x: 3, y: 3 }, force: true });
  await expect.element(dialog).toBeVisible();
  await screen.getByRole('button', { name: 'Cancel' }).click();
  await expect.element(dialog).not.toBeInTheDocument();
});

test('Popover opens, is named by its title and closes', async () => {
  const screen = await render(
    <Popover>
      <PopoverTrigger render={<Button />}>Info</PopoverTrigger>
      <PopoverContent title="Usage" description="Resets daily">
        <PopoverClose render={<Button />}>Got it</PopoverClose>
      </PopoverContent>
    </Popover>,
  );
  await screen.getByRole('button', { name: 'Info' }).click();
  const popover = screen.getByRole('dialog', { name: 'Usage' });
  await expect.element(popover).toHaveStyle({ opacity: '1' });
  await expectAccessible(document.body);
  await screen.getByRole('button', { name: 'Got it' }).click();
  await expect.element(popover).not.toBeInTheDocument();
});

test('Tooltip shows on keyboard focus and hides on Escape', async () => {
  const screen = await render(
    <Tooltip content="Copies the link">
      <Button>Copy</Button>
    </Tooltip>,
  );
  await userEvent.tab();
  await expect.element(screen.getByText('Copies the link')).toBeVisible();
  await userEvent.keyboard('{Escape}');
  await expect.element(screen.getByText('Copies the link')).not.toBeInTheDocument();
});

test('Menu runs actions, toggles choices and opens a submenu by keyboard', async () => {
  const onRename = vi.fn();
  const onArchive = vi.fn();
  const screen = await render(
    <Menu>
      <MenuTrigger render={<Button />}>Actions</MenuTrigger>
      <MenuContent>
        <MenuItem shortcut="R" onClick={onRename}>Rename</MenuItem>
        <MenuLinkItem href="#docs">Docs</MenuLinkItem>
        <MenuSub>
          <MenuSubTrigger>Move</MenuSubTrigger>
          <MenuContent>
            <MenuItem onClick={onArchive}>Archive</MenuItem>
          </MenuContent>
        </MenuSub>
        <MenuSeparator />
        <MenuCheckboxItem defaultChecked>Pinned</MenuCheckboxItem>
        <MenuGroup label="Sort">
          <MenuRadioGroup defaultValue="name">
            <MenuRadioItem value="name">Name</MenuRadioItem>
            <MenuRadioItem value="date">Date</MenuRadioItem>
          </MenuRadioGroup>
        </MenuGroup>
        <MenuItem variant="danger">Delete</MenuItem>
      </MenuContent>
    </Menu>,
  );
  const trigger = screen.getByRole('button', { name: 'Actions' });
  await trigger.click();
  await expect.element(screen.getByRole('menu')).toHaveStyle({ opacity: '1' });
  await expectAccessible(document.body);
  await expect.element(screen.getByRole('menuitemcheckbox', { name: 'Pinned' })).toBeChecked();
  await screen.getByRole('menuitemradio', { name: 'Date' }).click();
  await expect.element(screen.getByRole('menuitemradio', { name: 'Date' })).toBeChecked();
  await userEvent.keyboard('{Home}{ArrowDown}{ArrowDown}{ArrowRight}');
  await expect.element(screen.getByRole('menuitem', { name: 'Archive' })).toBeVisible();
  const [menu, submenu] = screen.getByRole('menu').elements();
  await expect.poll(() => Math.round(submenu!.getBoundingClientRect().left - menu!.getBoundingClientRect().right), { message: 'gap between the menus' }).toBe(4);
  await userEvent.keyboard('{Enter}');
  expect(onArchive).toHaveBeenCalledOnce();
  await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
  await trigger.click();
  await screen.getByRole('menuitem', { name: /Rename/ }).click();
  expect(onRename).toHaveBeenCalledOnce();
});

test('Toast shows, runs its action, follows a promise and closes', async () => {
  const onUndo = vi.fn();
  const manager = createToastManager();
  function Trigger() {
    const toast = useToast();
    return <Button onClick={() => toast.add({ type: 'success', title: 'Saved', description: 'All good', actionProps: { children: 'Undo', onClick: onUndo } })}>Save</Button>;
  }
  const screen = await render(
    <ToastProvider toastManager={manager}>
      <Trigger />
    </ToastProvider>,
  );
  await screen.getByRole('button', { name: 'Save' }).click();
  await expect.element(screen.getByText('All good')).toBeVisible();
  await expect.element(screen.getByRole('dialog', { name: 'Saved' })).toHaveStyle({ opacity: '1' });
  // Base UI hides the close button from assistive technology until the toast has focus, when it becomes readable.
  await expectAccessible(document.body, ['aria-hidden-focus']);
  await screen.getByRole('button', { name: 'Undo' }).click();
  expect(onUndo).toHaveBeenCalledOnce();
  manager.close();
  await expect.element(screen.getByText('All good')).not.toBeInTheDocument();

  let resolve!: (name: string) => void;
  const promise = new Promise<string>((done) => {
    resolve = done;
  });
  const spinner = () => document.querySelector('[role=dialog] animateTransform');
  void manager.promise(promise, { loading: { title: 'Working', description: 'One moment' }, success: (name) => ({ title: `Made ${name}` }), error: 'Failed' });
  await expect.element(screen.getByText('One moment')).toBeVisible();
  expect(spinner()).not.toBeNull();
  resolve('app');
  await expect.element(screen.getByText('Made app')).toBeVisible();
  await expect.element(screen.getByText('One moment')).not.toBeInTheDocument();
  expect(spinner()).toBeNull();
  await userEvent.hover(screen.getByText('Made app'));
  await screen.getByRole('button', { name: 'Close' }).click();
  await expect.element(screen.getByText('Made app')).not.toBeInTheDocument();

  await manager.promise(Promise.reject(new Error('No space')), { loading: 'Working', success: 'Done', error: (error) => (error as Error).message }).catch(() => {});
  await expect.element(screen.getByRole('dialog', { name: 'No space' })).toBeVisible();
  await expect.element(screen.getByText('Working')).not.toBeInTheDocument();
});

test('Toast stacks behind the newest and expands on hover', async () => {
  const manager = createToastManager();
  const screen = await render(<ToastProvider toastManager={manager} timeout={0}><i /></ToastProvider>);
  manager.add({ title: 'First' });
  manager.add({ title: 'Second' });
  const root = (title: string) => screen.getByText(title).element().closest<HTMLElement>('[role=dialog]')!;
  await expect.element(screen.getByText('Second')).toBeVisible();
  const settle = () => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => {})));
  await settle();
  expect(root('First').getBoundingClientRect().width).toBeLessThan(root('Second').getBoundingClientRect().width);
  await userEvent.hover(root('Second'));
  await expect.element(root('First')).toHaveAttribute('data-expanded');
  await settle();
  expect(root('First').getBoundingClientRect().bottom).toBeLessThan(root('Second').getBoundingClientRect().top);
});

test('CommandPalette filters groups and runs the highlighted command', async () => {
  const onRun = vi.fn();
  const groups = [
    { label: 'Pages', items: ['Home', 'Settings'] },
    { label: 'Actions', items: ['New file'] },
  ];
  function Example() {
    const [open, setOpen] = useState(false);
    return (
      <CommandPalette open={open} onOpenChange={setOpen} trigger={<Button>Search</Button>} items={groups}>
        <CommandInput placeholder="Type a command" />
        <CommandEmpty />
        <CommandList>
          {(group: (typeof groups)[number]) => (
            <CommandGroup key={group.label} label={group.label} items={group.items}>
              <CommandCollection>
                {(item: string) => (
                  <CommandItem key={item} value={item} description="Go" onClick={() => { onRun(item); setOpen(false); }}>
                    {item}
                  </CommandItem>
                )}
              </CommandCollection>
            </CommandGroup>
          )}
        </CommandList>
        <CommandFooter>Enter to run</CommandFooter>
      </CommandPalette>
    );
  }
  const screen = await render(<Example />);
  await screen.getByRole('button', { name: 'Search' }).click();
  const input = screen.getByRole('combobox', { name: 'Type a command' });
  await expect.element(input).toHaveFocus();
  await expect.element(screen.getByRole('dialog', { name: 'Command palette' })).toHaveStyle({ opacity: '1' });
  await expectAccessible(document.body);
  await input.fill('nothing like this');
  await expect.element(screen.getByText('No results found.')).toBeVisible();
  await input.fill('new');
  await userEvent.keyboard('{Enter}');
  expect(onRun).toHaveBeenCalledExactlyOnceWith('New file');
  await expect.element(input).not.toBeInTheDocument();
});

test('PortalProvider renders popups inside a themed region', async () => {
  function Example() {
    const [region, setRegion] = useState<HTMLElement | null>(null);
    return (
      <div ref={setRegion} data-testid="region">
        <PortalProvider container={region}>
          <Popover defaultOpen>
            <PopoverTrigger>Open</PopoverTrigger>
            <PopoverContent aria-label="Inside">Hello</PopoverContent>
          </Popover>
        </PortalProvider>
      </div>
    );
  }
  const screen = await render(<Example />);
  await expect.element(screen.getByTestId('region').getByRole('dialog', { name: 'Inside' })).toBeVisible();
});

export function TypeTests() {
  const toast = createToastManager();
  // @ts-expect-error unknown toast type
  toast.add({ title: 'x', type: 'nope' });
  return (
    <>
      {/* @ts-expect-error a dialog needs a title */}
      <DialogContent>Body</DialogContent>
    </>
  );
}
