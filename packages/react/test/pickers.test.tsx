import {
  Autocomplete,
  AutocompleteCollection,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  Combobox,
  ComboboxChips,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxSearch,
  ComboboxTrigger,
  DatePicker,
  Select,
} from '@quirk-ui/react';
import { useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { expectAccessible } from './axe.js';

const fruits = ['Apple', 'Banana', 'Cherry'];
const options = [
  { value: 'id', label: 'Indonesia' },
  { value: 'jp', label: 'Japan' },
];

test('Select picks an option by keyboard and shows its label', async () => {
  const onValueChange = vi.fn();
  const screen = await render(<Select label="Country" placeholder="Choose" items={options} onValueChange={onValueChange} />);
  const trigger = screen.getByRole('combobox', { name: 'Country' });
  await expect.element(trigger).toHaveTextContent('Choose');
  await expectAccessible(screen.container);
  await trigger.click();
  await expect.element(screen.getByRole('option', { name: 'Japan' })).toBeVisible();
  await expectAccessible(document.body);
  await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
  expect(onValueChange.mock.calls[0]?.[0]).toBe('jp');
  await expect.element(trigger).toHaveTextContent('Japan');
});

test('Combobox filters, selects and clears', async () => {
  const screen = await render(
    <Combobox label="Fruit" items={fruits}>
      <ComboboxInput placeholder="Search" />
      <ComboboxContent>
        <ComboboxEmpty />
        <ComboboxList>
          {(fruit: string) => (
            <ComboboxItem key={fruit} value={fruit}>
              {fruit}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>,
  );
  const input = screen.getByRole('combobox', { name: 'Fruit' });
  await input.fill('ban');
  await expect.element(screen.getByRole('option', { name: 'Banana' })).toBeVisible();
  expect(screen.getByRole('option').elements()).toHaveLength(1);
  await expectAccessible(document.body);
  await userEvent.keyboard('{ArrowDown}{Enter}');
  await expect.element(input).toHaveValue('Banana');
  await screen.getByRole('button', { name: 'Clear selection' }).click();
  await expect.element(input).toHaveValue('');
  await input.fill('zzz');
  await expect.element(screen.getByText('No results found.')).toBeVisible();
});

test('Combobox trigger opens a list with its own search field', async () => {
  const screen = await render(
    <Combobox items={fruits}>
      <ComboboxTrigger aria-label="Fruit" placeholder="Pick a fruit" />
      <ComboboxContent>
        <ComboboxSearch aria-label="Search fruit" />
        <ComboboxList>{(fruit: string) => <ComboboxItem key={fruit} value={fruit}>{fruit}</ComboboxItem>}</ComboboxList>
      </ComboboxContent>
    </Combobox>,
  );
  const trigger = screen.getByRole('combobox', { name: 'Fruit' });
  await expect.element(trigger).toHaveTextContent('Pick a fruit');
  await trigger.click();
  await expect.element(screen.getByRole('combobox', { name: 'Search fruit' })).toHaveFocus();
  await expect.element(screen.getByRole('dialog', { name: 'Search fruit' })).toBeVisible();
  await expectAccessible(document.body, ['aria-hidden-focus']);
  await userEvent.keyboard('che');
  await screen.getByRole('option', { name: 'Cherry' }).click();
  await expect.element(trigger).toHaveTextContent('Cherry');
});

test('Combobox chips add and remove several values', async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <Combobox label="Fruits" multiple items={fruits} defaultValue={['Apple']} onValueChange={onValueChange}>
      <ComboboxChips itemToLabel={(fruit: string) => fruit} />
      <ComboboxContent>
        <ComboboxList>{(fruit: string) => <ComboboxItem key={fruit} value={fruit}>{fruit}</ComboboxItem>}</ComboboxList>
      </ComboboxContent>
    </Combobox>,
  );
  await screen.getByRole('combobox', { name: 'Fruits' }).fill('ban');
  await screen.getByRole('option', { name: 'Banana' }).click();
  expect(onValueChange.mock.lastCall?.[0]).toEqual(['Apple', 'Banana']);
  await userEvent.keyboard('{Escape}');
  await expect.poll(() => screen.getByRole('option').elements().length).toBe(0);
  await expectAccessible(screen.container);
  await screen.getByRole('button', { name: 'Remove Apple' }).click();
  expect(onValueChange.mock.lastCall?.[0]).toEqual(['Banana']);
});

test('Autocomplete keeps free text and supports groups', async () => {
  const groups = [
    { label: 'Fruit', items: ['Apple', 'Banana'] },
    { label: 'Root', items: ['Carrot'] },
  ];
  const screen = await render(
    <Autocomplete label="Food" items={groups}>
      <AutocompleteInput />
      <AutocompleteContent>
        <AutocompleteEmpty />
        <AutocompleteList>
          {(group: (typeof groups)[number]) => (
            <AutocompleteGroup key={group.label} label={group.label} items={group.items}>
              <AutocompleteCollection>{(item: string) => <AutocompleteItem key={item} value={item}>{item}</AutocompleteItem>}</AutocompleteCollection>
            </AutocompleteGroup>
          )}
        </AutocompleteList>
      </AutocompleteContent>
    </Autocomplete>,
  );
  const input = screen.getByRole('combobox', { name: 'Food' });
  await input.fill('car');
  await expect.element(screen.getByRole('group', { name: 'Root' })).toBeVisible();
  await expectAccessible(document.body);
  await screen.getByRole('option', { name: 'Carrot' }).click();
  await expect.element(input).toHaveValue('Carrot');
  await input.fill('anything');
  await userEvent.tab();
  await expect.element(input).toHaveValue('anything');
});

test('DatePicker selects a day by keyboard', async () => {
  const onSelect = vi.fn();
  const screen = await render(<DatePicker mode="single" defaultMonth={new Date(2026, 0)} selected={new Date(2026, 0, 14)} onSelect={onSelect} />);
  await expectAccessible(screen.container);
  screen.container.querySelector<HTMLElement>('td[data-selected] button')!.focus();
  await userEvent.keyboard('{ArrowRight}{Enter}');
  expect(onSelect.mock.calls[0]?.[0]).toEqual(new Date(2026, 0, 15));
  await screen.getByRole('button', { name: /next month/i }).click();
  await expect.element(screen.getByRole('grid', { name: 'February 2026' })).toBeVisible();
});

test('DatePicker selects a range', async () => {
  function RangeExample() {
    const [range, setRange] = useState<DateRange>();
    return (
      <>
        <DatePicker mode="range" numberOfMonths={2} defaultMonth={new Date(2026, 0)} selected={range} onSelect={setRange} />
        <output data-testid="range">{range?.from?.getDate()}-{range?.to?.getDate()}</output>
      </>
    );
  }
  const screen = await render(<RangeExample />);
  await screen.getByRole('button', { name: /January 5,/ }).click();
  await screen.getByRole('button', { name: /January 9,/ }).click();
  await expect.element(screen.getByTestId('range')).toHaveTextContent('5-9');
  await expectAccessible(screen.container);
});

export function TypeTests() {
  return (
    <>
      <Select items={options} onValueChange={(value) => value satisfies string | null} aria-label="One" />
      <Select items={options} multiple onValueChange={(value) => value satisfies string[]} aria-label="Many" />
      {/* @ts-expect-error the value must come from the items */}
      <Select items={options} value={1} aria-label="Wrong" />
      <Autocomplete items={fruits} itemToStringValue={(item) => item satisfies string} />
      <Autocomplete items={[{ items: [{ id: 1 }] }]} itemToStringValue={(item) => String(item.id satisfies number)} />
      {/* @ts-expect-error a range needs a range value */}
      <DatePicker mode="range" selected={new Date(2026, 0, 1)} />
    </>
  );
}
