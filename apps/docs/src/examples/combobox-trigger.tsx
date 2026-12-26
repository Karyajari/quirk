'use client';

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxSearch,
  ComboboxTrigger,
} from '@quirk-ui/react/combobox';

const branches = ['main', 'develop', 'feature/sidebar', 'fix/contrast'];

export default function Example() {
  return (
    <Combobox items={branches} defaultValue="main">
      <ComboboxTrigger aria-label="Branch" placeholder="Choose a branch" style={{ width: 240 }} />
      <ComboboxContent>
        <ComboboxSearch aria-label="Search branches" placeholder="Search branches" />
        <ComboboxEmpty />
        <ComboboxList>
          {(branch: string) => (
            <ComboboxItem key={branch} value={branch}>
              {branch}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
