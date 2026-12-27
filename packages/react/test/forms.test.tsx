import {
  Autocomplete,
  AutocompleteInput,
  Checkbox,
  CheckboxGroup,
  Combobox,
  ComboboxInput,
  Field,
  Form,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  Label,
  Radio,
  RadioGroup,
  Select,
  SensitiveInput,
  Slider,
  Switch,
  TagInput,
  Textarea,
} from '@quirk-ui/react';
import { CodeInput } from '@quirk-ui/react/code-input';
import { RichTextEditor } from '@quirk-ui/react/rich-text-editor';
import type { ReactNode } from 'react';
import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { expectAccessible } from './axe.js';

test('Input connects its label, description and error', async () => {
  const screen = await render(<Input label="Email" description="Work address" />);
  const input = screen.getByRole('textbox', { name: 'Email' });
  await expect.element(input).toHaveAccessibleDescription('Work address');
  await screen.rerender(<Input label="Email" description="Work address" error="Enter an email" />);
  await expect.element(input).toHaveAccessibleDescription('Enter an email');
  await expect.element(input).toHaveAttribute('aria-invalid', 'true');
  await expectAccessible(screen.container);
});

test('Input shows the browser validation message in a form', async () => {
  const screen = await render(
    <Form>
      <Input label="Name" required />
      <button type="submit">Send</button>
    </Form>,
  );
  const input = screen.getByRole('textbox', { name: 'Name' });
  await screen.getByRole('button', { name: 'Send' }).click();
  await expect.element(input).toHaveAttribute('aria-invalid', 'true');
  await expect.element(input).toHaveAccessibleDescription(/fill/i);
  await expect.element(input).toHaveFocus();
});

const items = [{ value: 'a', label: 'A' }];
type Shared = { name?: string; label?: string; 'aria-label'?: string; required?: boolean };

/** Every control that belongs in a form, empty or filled with `a`. */
const controls: Record<string, { render: (props: Shared, filled: boolean) => ReactNode; value: unknown; canBeRequired?: false }> = {
  Input: { render: (props, filled) => <Input {...props} defaultValue={filled ? 'a' : ''} />, value: 'a' },
  Textarea: { render: (props, filled) => <Textarea {...props} defaultValue={filled ? 'a' : ''} />, value: 'a' },
  SensitiveInput: { render: (props, filled) => <SensitiveInput {...props} defaultValue={filled ? 'a' : ''} />, value: 'a' },
  InputGroup: { render: ({ label, ...props }, filled) => <InputGroup label={label}><InputGroupInput {...props} defaultValue={filled ? 'a' : ''} /></InputGroup>, value: 'a' },
  Select: { render: (props, filled) => <Select {...props} items={items} defaultValue={filled ? 'a' : null} />, value: 'a' },
  Combobox: {
    render: ({ 'aria-label': name, ...props }, filled) => <Combobox {...props} items={['a']} defaultValue={filled ? 'a' : null}><ComboboxInput aria-label={name} /></Combobox>,
    value: 'a',
  },
  Autocomplete: {
    render: ({ 'aria-label': name, ...props }, filled) => <Autocomplete {...props} items={['a']} defaultValue={filled ? 'a' : ''}><AutocompleteInput aria-label={name} /></Autocomplete>,
    value: 'a',
  },
  CodeInput: { render: (props, filled) => <CodeInput {...props} defaultValue={filled ? 'a' : ''} />, value: 'a' },
  RichTextEditor: { render: (props, filled) => <RichTextEditor {...props} defaultValue={filled ? '<p>a</p>' : ''} />, value: '<p>a</p>' },
  TagInput: { render: (props, filled) => <TagInput {...props} defaultValue={filled ? ['a', 'b'] : []} />, value: ['a', 'b'], canBeRequired: false },
  Checkbox: { render: (props, filled) => <Checkbox {...props} defaultChecked={filled} />, value: true },
  Switch: { render: (props, filled) => <Switch {...props} defaultChecked={filled} />, value: true },
  Slider: { render: ({ 'aria-label': name, ...props }) => <Slider {...props} getThumbLabel={name === undefined ? undefined : () => name} defaultValue={4} />, value: 4, canBeRequired: false },
};
const cases = Object.entries(controls).flatMap(([name, control]) => [
  { title: `${name} with a label`, props: { name: 'field', label: 'Name' }, control },
  { title: `${name} with an aria-label`, props: { name: 'field', 'aria-label': 'Name' }, control },
]);

test.each(cases)('Form submits, validates and shows server errors: $title', async ({ props, control }) => {
  const onFormSubmit = vi.fn();
  const form = (key: string, children: ReactNode, errors?: Record<string, string>) => (
    <Form key={key} errors={errors} onFormSubmit={(values) => onFormSubmit(values)}>
      {children}
      <button type="submit">Send</button>
    </Form>
  );
  const screen = await render(form('filled', control.render(props, true)));
  const send = screen.getByRole('button', { name: 'Send' });
  await send.click();
  expect(onFormSubmit.mock.lastCall?.[0]).toEqual({ field: control.value });
  onFormSubmit.mockClear();

  if (control.canBeRequired !== false) {
    await screen.rerender(form('empty', control.render({ ...props, required: true }, false)));
    await send.click();
    await expect.element(screen.getByText(/^please/i)).toBeVisible();
    expect(onFormSubmit).not.toHaveBeenCalled();
    await expectAccessible(screen.container);
  }

  await screen.rerender(form('server', control.render(props, true), { field: 'Taken' }));
  await expect.element(screen.getByText('Taken')).toBeVisible();
});

test('Form gives every text control the same invalid border', async () => {
  const names = ['Input', 'Textarea', 'SensitiveInput', 'InputGroup', 'Combobox', 'Autocomplete', 'CodeInput', 'TagInput'];
  const screen = await render(
    <Form errors={Object.fromEntries(names.map((name) => [name, 'Taken']))}>{names.map((name) => <div key={name}>{controls[name]!.render({ name, label: name }, true)}</div>)}</Form>,
  );
  const border = (name: string) => {
    let element: Element | null = screen.getByLabelText(name, { exact: true }).first().element();
    while (element && getComputedStyle(element).boxShadow === 'none') element = element.parentElement;
    return element && getComputedStyle(element).boxShadow;
  };
  const invalid = border('Input');
  expect(Object.fromEntries(names.map((name) => [name, border(name)]))).toEqual(Object.fromEntries(names.map((name) => [name, invalid])));
});

test('Form uses the name of a Field around the control', async () => {
  const onFormSubmit = vi.fn();
  const screen = await render(
    <Form onFormSubmit={(values) => onFormSubmit(values)}>
      <Field name="city" label="City"><Input defaultValue="Bogor" /></Field>
      <Field name="notes" label="Notes"><Textarea defaultValue="Hi" /></Field>
      <Field name="hosts" label="Hosts"><TagInput defaultValue={['a.id']} /></Field>
      <Field name="terms"><Checkbox aria-label="Terms" defaultChecked /></Field>
      <button type="submit">Send</button>
    </Form>,
  );
  await screen.getByRole('textbox', { name: 'Hosts' }).fill('draft');
  screen.container.querySelector('form')!.requestSubmit();
  await expect.poll(() => onFormSubmit.mock.lastCall?.[0]).toEqual({ city: 'Bogor', notes: 'Hi', hosts: ['a.id'], terms: true });
  expect(new FormData(screen.container.querySelector('form')!).getAll('hosts')).toEqual(['a.id']);
});

test('Form leaves out disabled controls', async () => {
  const onFormSubmit = vi.fn();
  const screen = await render(
    <Form onFormSubmit={(values) => onFormSubmit(values)}>
      <Textarea name="notes" label="Notes" required disabled />
      <CodeInput name="code" label="Code" required disabled />
      <TagInput name="tags" label="Tags" defaultValue={['a']} disabled />
      <button type="submit">Send</button>
    </Form>,
  );
  await screen.getByRole('button', { name: 'Send' }).click();
  expect(onFormSubmit.mock.lastCall?.[0]).toEqual({});
});

test.each([
  ['CheckboxGroup', <CheckboxGroup key="group" name="field" legend="Plan"><Checkbox value="a" label="A" /></CheckboxGroup>],
  ['RadioGroup', <RadioGroup key="group" name="field" legend="Plan"><Radio value="a" label="A" /></RadioGroup>],
])('Form shows server errors in a %s', async (_, group) => {
  const screen = await render(<Form errors={{ field: 'Sold out' }}>{group}</Form>);
  await expect.element(screen.getByText('Sold out')).toBeVisible();
  await expectAccessible(screen.container);
});

test('RadioGroup shows the browser validation message in a form', async () => {
  const screen = await render(
    <Form>
      <RadioGroup name="plan" legend="Plan" required><Radio value="a" label="A" /></RadioGroup>
      <button type="submit">Send</button>
    </Form>,
  );
  await screen.getByRole('button', { name: 'Send' }).click();
  await expect.element(screen.getByText(/^please/i)).toBeVisible();
});

test.each([
  ['Input', (error?: string) => <Input aria-label="Name" error={error} />],
  ['SensitiveInput', (error?: string) => <SensitiveInput aria-label="Name" error={error} />],
  ['Textarea', (error?: string) => <Textarea aria-label="Name" error={error} />],
  ['CodeInput', (error?: string) => <CodeInput aria-label="Name" error={error} />],
  ['InputGroup', (error?: string) => <InputGroup error={error}><InputGroupInput aria-label="Name" /></InputGroup>],
  ['Combobox', (error?: string) => <Combobox items={['a']} error={error}><ComboboxInput aria-label="Name" /></Combobox>],
  ['Autocomplete', (error?: string) => <Autocomplete items={['a']} error={error}><AutocompleteInput aria-label="Name" /></Autocomplete>],
  ['TagInput', (error?: string) => <TagInput aria-label="Name" error={error} />],
])('%s without a label keeps its text and focus when an error appears', async (_, control) => {
  const screen = await render(control());
  const input = screen.getByLabelText('Name', { exact: true });
  await input.fill('typed');
  await screen.rerender(control('Not allowed'));
  await expect.element(screen.getByText('Not allowed')).toBeVisible();
  await expect.element(input).toHaveValue('typed');
  await expect.element(input).toHaveFocus();
});

test('TagInput without a label keeps focus when it rejects a tag', async () => {
  const screen = await render(<TagInput aria-label="Hosts" validate={() => 'Not a host'} />);
  const input = screen.getByRole('textbox', { name: 'Hosts' });
  await input.fill('bad');
  await userEvent.keyboard('{Enter}');
  await expect.element(screen.getByText('Not a host')).toBeVisible();
  await expect.element(input).toHaveFocus();
});

test('Clicking the label focuses a Textarea or CodeInput with its own id', async () => {
  const screen = await render(<><Textarea id="bio" label="Bio" /><CodeInput id="code" label="Code" /></>);
  await screen.getByText('Bio').click();
  await expect.element(screen.getByRole('textbox', { name: 'Bio' })).toHaveFocus();
  await screen.getByText('Code', { exact: true }).click();
  await expect.element(screen.getByRole('textbox', { name: 'Code' })).toHaveFocus();
});

test('A Field labels a control that can show an error of its own', async () => {
  const screen = await render(<Field label="City"><Input error={undefined} /></Field>);
  await expect.element(screen.getByRole('textbox', { name: 'City' })).toBeVisible();
});

test('Form does not change the layout of a control without a label', async () => {
  const row = (
    <div style={{ display: 'flex', width: 400 }}>
      <Input aria-label="Search" />
      <button type="button" style={{ width: 100, flexShrink: 0 }}>Go</button>
    </div>
  );
  const screen = await render(<Form>{row}</Form>);
  expect(screen.getByRole('textbox').element().getBoundingClientRect().width).toBe(300);
});

test('Field labels any control and Label works alone', async () => {
  const screen = await render(
    <>
      <Field label="Notes">
        <Textarea defaultValue="Hi" />
      </Field>
      <Textarea label="Bio" autosize />
      <Label htmlFor="plain">Plain</Label>
      <input id="plain" />
    </>,
  );
  await expect.element(screen.getByRole('textbox', { name: 'Notes' })).toHaveValue('Hi');
  await expect.element(screen.getByRole('textbox', { name: 'Bio' })).toBeVisible();
  await expect.element(screen.getByRole('textbox', { name: 'Plain' })).toBeVisible();
  await expectAccessible(screen.container);
});

test('InputGroup focuses its input from the addon and shares the disabled state', async () => {
  const group = (disabled: boolean) => (
    <InputGroup label="Site" disabled={disabled}>
      <InputGroupAddon>https://</InputGroupAddon>
      <InputGroupInput />
      <InputGroupButton>Check</InputGroupButton>
    </InputGroup>
  );
  const screen = await render(group(false));
  await screen.getByText('https://').click();
  await expect.element(screen.getByRole('textbox', { name: 'Site' })).toHaveFocus();
  await expectAccessible(screen.container);
  await screen.rerender(group(true));
  await expect.element(screen.getByRole('textbox')).toBeDisabled();
  await expect.element(screen.getByRole('button')).toBeDisabled();
});

test('SensitiveInput reveals and hides its value', async () => {
  const screen = await render(<SensitiveInput label="Token" defaultValue="secret" />);
  const input = screen.getByLabelText('Token');
  await expect.element(input).toHaveAttribute('type', 'password');
  await screen.getByRole('button', { name: 'Show value' }).click();
  await expect.element(input).toHaveAttribute('type', 'text');
  await screen.getByRole('button', { name: 'Hide value' }).click();
  await expect.element(input).toHaveAttribute('type', 'password');
  await expectAccessible(screen.container);
});

test('Checkbox toggles from its label and by keyboard', async () => {
  const onCheckedChange = vi.fn();
  const screen = await render(<Checkbox label="Updates" description="Weekly" onCheckedChange={onCheckedChange} />);
  const checkbox = screen.getByRole('checkbox', { name: 'Updates' });
  await expect.element(checkbox).toHaveAccessibleDescription('Weekly');
  await screen.getByText('Updates').click();
  await expect.element(checkbox).toBeChecked();
  await userEvent.keyboard(' ');
  await expect.element(checkbox).not.toBeChecked();
  expect(onCheckedChange).toHaveBeenCalledTimes(2);
  await expectAccessible(screen.container);
});

test('CheckboxGroup collects values and shows an error', async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <CheckboxGroup legend="Topics" appearance="card" error="Pick one" onValueChange={onValueChange}>
      <Checkbox label="News" value="news" />
      <Checkbox label="Events" value="events" />
    </CheckboxGroup>,
  );
  await expect.element(screen.getByRole('checkbox', { name: 'News' })).toBeVisible();
  await screen.getByRole('checkbox', { name: 'Events' }).click();
  expect(onValueChange.mock.calls[0]?.[0]).toEqual(['events']);
  await expect.element(screen.getByRole('group', { name: 'Topics' })).toBeVisible();
  await expect.element(screen.getByText('Pick one')).toBeVisible();
  await expectAccessible(screen.container);
});

test.each(['default', 'card', 'segmented'] as const)('RadioGroup (%s) moves with arrow keys', async (appearance) => {
  const screen = await render(
    <RadioGroup legend="Plan" appearance={appearance} defaultValue="free">
      <Radio value="free" label="Free" />
      <Radio value="pro" label="Pro" />
    </RadioGroup>,
  );
  await userEvent.tab();
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(screen.getByRole('radio', { name: 'Pro' })).toBeChecked();
  await expect.element(screen.getByRole('radiogroup', { name: 'Plan' })).toBeVisible();
  await expectAccessible(screen.container);
});

test('Switch toggles and submits with its form name', async () => {
  const screen = await render(
    <form>
      <Switch label="Alerts" name="alerts" />
      <Switch aria-label="Bare" />
    </form>,
  );
  await screen.getByText('Alerts').click();
  await expect.element(screen.getByRole('switch', { name: 'Alerts' })).toBeChecked();
  expect(new FormData(screen.container.querySelector('form')!).get('alerts')).toBe('on');
  await expectAccessible(screen.container);
});

test('TagInput adds, validates, pastes and removes tags', async () => {
  const onValueChange = vi.fn();
  const screen = await render(<TagInput label="Hosts" name="hosts" onValueChange={onValueChange} validate={(tag) => (tag.includes(' ') ? 'No spaces' : undefined)} />);
  const input = screen.getByRole('textbox', { name: 'Hosts' });
  await input.fill('one');
  await userEvent.keyboard('{Enter}');
  expect(onValueChange).toHaveBeenLastCalledWith(['one']);

  await input.fill('two, bad tag, three');
  await userEvent.keyboard('{Enter}');
  expect(onValueChange).toHaveBeenLastCalledWith(['one', 'two']);
  await expect.element(input).toHaveValue('bad tag, three');
  await expect.element(screen.getByText('No spaces')).toBeVisible();

  await input.clear();
  const data = new DataTransfer();
  data.setData('text', 'four\nfive\ntwo');
  input.element().dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
  await expect.poll(() => onValueChange.mock.lastCall?.[0]).toEqual(['one', 'two', 'four', 'five']);

  await screen.getByRole('button', { name: 'Remove two' }).click();
  expect(onValueChange).toHaveBeenLastCalledWith(['one', 'four', 'five']);
  await input.click();
  await userEvent.keyboard('{Backspace}');
  expect(onValueChange).toHaveBeenLastCalledWith(['one', 'four']);
  expect([...screen.container.querySelectorAll<HTMLInputElement>('input[type=hidden]')].map((element) => element.value)).toEqual(['one', 'four']);
  await expectAccessible(screen.container);
});

test('Slider moves by keyboard and supports ranges', async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <>
      <Slider label="Volume" defaultValue={50} onValueChange={onValueChange} />
      <Slider label="Price" defaultValue={[20, 80]} getThumbLabel={(index) => (index === 0 ? 'Lowest' : 'Highest')} />
    </>,
  );
  await userEvent.tab();
  await userEvent.keyboard('{ArrowRight}');
  expect(onValueChange.mock.calls[0]?.[0]).toBe(51);
  await expect.element(screen.getByRole('slider', { name: 'Lowest' })).toHaveValue('20');
  await expect.element(screen.getByRole('slider', { name: 'Highest' })).toHaveValue('80');
  await expectAccessible(screen.container);
});
