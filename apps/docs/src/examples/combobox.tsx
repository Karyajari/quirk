'use client';

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@quirk-ui/react/combobox';

const regions = [
  { value: 'cgk', label: 'Jakarta' },
  { value: 'sin', label: 'Singapore' },
  { value: 'nrt', label: 'Tokyo' },
  { value: 'fra', label: 'Frankfurt' },
];

export default function Example() {
  return (
    <Combobox label="Region" items={regions}>
      <ComboboxInput placeholder="Search regions" />
      <ComboboxContent>
        <ComboboxEmpty />
        <ComboboxList>
          {(region: (typeof regions)[number]) => (
            <ComboboxItem key={region.value} value={region}>
              {region.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
