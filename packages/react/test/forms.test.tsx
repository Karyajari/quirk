import {
  Checkbox,
  CheckboxGroup,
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
  SensitiveInput,
  Slider,
  Switch,
  TagInput,
  Textarea,
} from '@quirk-ui/react';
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
