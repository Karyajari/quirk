import { CommandCollection, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandPalette } from '@quirk-ui/react/command-palette';
import { SearchIcon } from '@quirk-ui/react/icons';
import { SidebarMenuItem } from '@quirk-ui/react/sidebar';
import { Text } from '@quirk-ui/react/text';
import { colors, space, type } from '@quirk-ui/react/tokens.stylex';
import * as stylex from '@stylexjs/stylex';
import { useRouter } from '@tanstack/react-router';
import type { SortedResult } from 'fumadocs-core/search';
import { useStaticSearch } from 'fumadocs-core/search/client';
import { useEffect, useSyncExternalStore, type Dispatch, type SetStateAction } from 'react';
import { groupResults } from '@/lib/search-results';

const styles = stylex.create({
  button: { outline: `1px solid ${colors['--quirk-line']}`, outlineOffset: -1 },
  row: { display: 'flex', justifyContent: 'space-between', gap: space['--quirk-space-3'] },
  shortcut: { fontFamily: 'inherit', fontSize: type['--quirk-text-xs'], color: colors['--quirk-text-subtle'] },
});

const noSubscription = () => () => {};
const shortcutText = () => (navigator.platform.startsWith('Mac') ? '⌘K' : 'Ctrl K');

/** Row of the sidebar that opens the search. */
export function SearchButton({ onClick }: { onClick: () => void }) {
  const shortcut = useSyncExternalStore(noSubscription, shortcutText, () => 'Ctrl K');
  return (
    <SidebarMenuItem icon={<SearchIcon />} aria-haspopup="dialog" onClick={onClick} sx={styles.button}>
      <span {...stylex.props(styles.row)}>
        Search <kbd {...stylex.props(styles.shortcut)}>{shortcut}</kbd>
      </span>
    </SidebarMenuItem>
  );
}

export function Search({ open, setOpen }: { open: boolean; setOpen: Dispatch<SetStateAction<boolean>> }) {
  const router = useRouter();
  const { search, onSearchChange, isLoading, data, error } = useStaticSearch();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      setOpen((isOpen) => !isOpen);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setOpen]);

  const groups = groupResults(search && data ? data.items.flatMap((item): SortedResult[] => (item.type === 'table' ? item.rows : [item])) : []);
  const message = error ? 'Search failed. Try again.' : search === '' ? 'Type to search the docs.' : isLoading || data?.query !== search ? 'Searching…' : 'No results found.';
  return (
    <CommandPalette
      title="Search the docs"
      open={open}
      onOpenChange={setOpen}
      items={groups}
      // The server already filtered the results.
      filter={null}
      value={search}
      onValueChange={onSearchChange}
    >
      <CommandInput placeholder="Search the docs" />
      <CommandEmpty>{message}</CommandEmpty>
      <CommandList>
        {(group: (typeof groups)[number]) => (
          <CommandGroup key={group.id} label={group.label} items={group.items}>
            <CommandCollection>
              {(item: (typeof group.items)[number]) => (
                <CommandItem
                  key={item.id}
                  value={item}
                  description={item.description}
                  onClick={() => {
                    setOpen(false);
                    void router.navigate({ href: item.url });
                  }}
                >
                  <Text truncate render={<span />}>
                    {item.title}
                  </Text>
                </CommandItem>
              )}
            </CommandCollection>
          </CommandGroup>
        )}
      </CommandList>
    </CommandPalette>
  );
}
