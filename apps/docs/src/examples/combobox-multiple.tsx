'use client';

import {
  Combobox,
  ComboboxChips,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
} from '@quirk-ui/react/combobox';

const people = ['Ayu', 'Bima', 'Citra', 'Dewi', 'Eka'];

export default function Example() {
  return (
    <Combobox label="Reviewers" multiple items={people} defaultValue={['Ayu', 'Citra']}>
      <ComboboxChips itemToLabel={(person: string) => person} placeholder="Add a reviewer" style={{ width: 320, maxWidth: '100%' }} />
      <ComboboxContent>
        <ComboboxEmpty />
        <ComboboxList>
          {(person: string) => (
            <ComboboxItem key={person} value={person}>
              {person}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
