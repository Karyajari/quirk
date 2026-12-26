'use client';

import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
} from '@quirk-ui/react/autocomplete';

const tags = ['bug', 'design', 'docs', 'feature', 'performance', 'question'];

export default function Example() {
  return (
    <Autocomplete label="Tag" description="Pick a suggestion or type your own." items={tags}>
      <AutocompleteInput placeholder="e.g. design" />
      <AutocompleteContent>
        <AutocompleteEmpty>Nothing similar yet.</AutocompleteEmpty>
        <AutocompleteList>
          {(tag: string) => (
            <AutocompleteItem key={tag} value={tag}>
              {tag}
            </AutocompleteItem>
          )}
        </AutocompleteList>
      </AutocompleteContent>
    </Autocomplete>
  );
}
