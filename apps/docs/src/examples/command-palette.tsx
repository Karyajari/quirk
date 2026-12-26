'use client';

import { useState } from 'react';
import { Button } from '@quirk-ui/react/button';
import {
  CommandCollection,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPalette,
} from '@quirk-ui/react/command-palette';

const groups = [
  { label: 'Pages', items: ['Overview', 'Deployments', 'Settings'] },
  { label: 'Actions', items: ['Create project', 'Invite a teammate'] },
];

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <CommandPalette open={open} onOpenChange={setOpen} trigger={<Button>Open command palette</Button>} items={groups}>
      <CommandInput placeholder="Search pages and actions" />
      <CommandEmpty />
      <CommandList>
        {(group: (typeof groups)[number]) => (
          <CommandGroup key={group.label} label={group.label} items={group.items}>
            <CommandCollection>
              {(item: string) => (
                <CommandItem key={item} value={item} onClick={() => setOpen(false)}>
                  {item}
                </CommandItem>
              )}
            </CommandCollection>
          </CommandGroup>
        )}
      </CommandList>
      <CommandFooter>Press Enter to run</CommandFooter>
    </CommandPalette>
  );
}
