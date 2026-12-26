import { Form } from '@quirk-ui/react';
import { CodeInput } from '@quirk-ui/react/code-input';
import { RichTextEditor } from '@quirk-ui/react/rich-text-editor';
import { useState } from 'react';
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { expectAccessible } from './axe.js';

afterEach(() => {
  delete document.documentElement.dataset.mode;
});

const layer = (container: Element) => container.querySelector('pre')!;
const colorsIn = (container: Element) => [...layer(container).querySelectorAll('span')].map((span) => `${span.textContent} ${getComputedStyle(span).color}`);
const isHighlighted = (container: Element) => expect.poll(() => new Set([...layer(container).querySelectorAll('span')].map((span) => getComputedStyle(span).color)).size).toBeGreaterThan(1);

test('CodeInput highlights what is typed, exactly like code that was there from the start', async () => {
  const onValueChange = vi.fn();
  const screen = await render(<CodeInput label="Script" description="Runs daily" language="ts" defaultValue={'const a = 1;\nconst b = "<b>";\nconst c = 3;'} onValueChange={onValueChange} />);
  const input = screen.getByRole('textbox', { name: 'Script' });
  await expect.element(input).toHaveAccessibleDescription(/Runs daily/);
  await expect.element(input).toHaveAccessibleDescription(/Escape/);
  await isHighlighted(screen.container);
  expect(layer(screen.container).querySelector('b')).toBeNull();

  const textarea = input.element() as HTMLTextAreaElement;
  await input.click();
  // An open comment changes every line below it, and closing it changes them back.
  textarea.setSelectionRange(0, 0);
  await userEvent.keyboard('/* x{Enter}');
  const commented = textarea.value;
  const whole = await render(<CodeInput aria-label="Whole" language="ts" defaultValue={commented} />);
  await expect.poll(() => colorsIn(whole.container).length).toBeGreaterThan(0);
  expect(colorsIn(screen.container)).toEqual(colorsIn(whole.container));
  textarea.setSelectionRange(4, 4);
  await userEvent.keyboard(' */');
  expect(onValueChange).toHaveBeenLastCalledWith(textarea.value);
  const closed = await render(<CodeInput aria-label="Closed" language="ts" defaultValue={textarea.value} />);
  await isHighlighted(closed.container);
  expect(colorsIn(screen.container)).toEqual(colorsIn(closed.container));
  await expectAccessible(screen.container);
});

test('CodeInput keeps the colours exactly under the text', async () => {
  const screen = await render(<CodeInput aria-label="Code" language="ts" defaultValue={`const long = "${'x'.repeat(300)}";\n\n\tconst b = 2;\n`} style={{ width: 300, maxHeight: 60 }} />);
  await isHighlighted(screen.container);
  const textarea = screen.getByRole('textbox').element() as HTMLTextAreaElement;
  const [text, colors] = [textarea.getBoundingClientRect(), layer(screen.container).getBoundingClientRect()];
  expect([text.x, text.y, text.width, text.height]).toEqual([colors.x, colors.y, colors.width, colors.height]);
  expect([textarea.scrollWidth, textarea.scrollHeight]).toEqual([textarea.clientWidth, textarea.clientHeight]);
  // Typing at the end of the long line has to bring the cursor into view.
  textarea.focus();
  textarea.setSelectionRange(315, 315);
  await userEvent.keyboard('y');
  await expect.poll(() => textarea.parentElement!.scrollLeft).toBeGreaterThan(500);
});

test('CodeInput numbers its lines and never hides the cursor below the numbers', async () => {
  const screen = await render(<CodeInput aria-label="Code" lineNumbers defaultValue={`${'x'.repeat(300)}\n${'\n'.repeat(8)}`} style={{ width: 300 }} />);
  const textarea = screen.getByRole('textbox').element() as HTMLTextAreaElement;
  const root = textarea.parentElement!;
  const numbers = layer(screen.container);
  expect(numbers.textContent!.split('\n')).toHaveLength(10);
  textarea.focus();
  textarea.setSelectionRange(300, 300);
  await userEvent.keyboard('{Enter}');
  await expect.poll(() => numbers.textContent!.split('\n').length).toBe(11);
  await userEvent.keyboard('{ArrowUp}{End}y');
  await expect.poll(() => root.scrollLeft).toBeGreaterThan(500);
  expect(numbers.getBoundingClientRect().left).toBe(root.getBoundingClientRect().left);
  // Going left until the view moves puts the cursor at the left edge, which has to be beside the numbers.
  const column = () => textarea.getBoundingClientRect().left + 12 + textarea.selectionStart * characterWidth;
  const characterWidth = (textarea.scrollWidth - 24) / 301;
  for (let step = 0; step < 60; step++) await userEvent.keyboard('{ArrowLeft}');
  await expect.poll(column).toBeGreaterThanOrEqual(numbers.getBoundingClientRect().right - 1);
  await expectAccessible(screen.container);
});

test('CodeInput indents, keeps indentation, can be undone and lets the keyboard out', async () => {
  const screen = await render(
    <>
      <CodeInput aria-label="Code" defaultValue={'a\nb\n'} />
      <button type="button">Next</button>
    </>,
  );
  const input = screen.getByRole('textbox');
  const textarea = input.element() as HTMLTextAreaElement;
  await input.click();
  textarea.setSelectionRange(0, 4);
  await userEvent.keyboard('{Tab}');
  await expect.element(input).toHaveValue('  a\n  b\n');
  expect(textarea.value.slice(textarea.selectionStart, textarea.selectionEnd)).toBe('a\n  b\n');
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
  await expect.element(input).toHaveValue('a\nb\n');
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
  await expect.element(input).toHaveValue('a\nb\n');
  await userEvent.keyboard('{Control>}z{/Control}');
  await expect.element(input).toHaveValue('  a\n  b\n');

  textarea.setSelectionRange(3, 3);
  await userEvent.keyboard('{Enter}c{Tab}d');
  await expect.element(input).toHaveValue('  a\n  c  d\n  b\n');

  await userEvent.keyboard('{Escape}{Tab}');
  await expect.element(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
  await expect.element(input).toHaveFocus();
  await userEvent.keyboard('{Escape}{Shift>}{Tab}{/Shift}');
  await expect.element(input).not.toHaveFocus();
});

test('CodeInput submits, validates and follows a form reset', async () => {
  const ref = { current: null as HTMLTextAreaElement | null };
  const screen = await render(
    <Form>
      <CodeInput label="Query" name="query" language="sql" required ref={ref} />
      <button type="submit">Send</button>
      <button type="reset">Reset</button>
    </Form>,
  );
  const input = screen.getByRole('textbox');
  expect(ref.current).toBe(input.element());
  await screen.getByRole('button', { name: 'Send' }).click();
  await expect.element(input).toHaveAttribute('aria-invalid', 'true');
  await input.fill('select 1');
  expect(new FormData(screen.container.querySelector('form')!).get('query')).toBe('select 1');
  await expect.poll(() => layer(screen.container).textContent).toBe('select 1');
  await screen.getByRole('button', { name: 'Reset' }).click();
  await expect.element(input).toHaveValue('');
  await expect.poll(() => layer(screen.container).textContent).toBe('');
});

test.each(['light', 'dark'])('RichTextEditor formats text and has no accessibility violations in %s mode', async (mode) => {
  document.documentElement.dataset.mode = mode;
  const onValueChange = vi.fn();
  const screen = await render(
    <div style={{ background: 'var(--quirk-base)' }}>
      <RichTextEditor label="Notes" description="Public" placeholder="Write" onValueChange={onValueChange} />
    </div>,
  );
  const editor = screen.getByRole('textbox', { name: 'Notes' });
  await expect.element(editor).toHaveAccessibleDescription('Public');
  await expect.element(screen.getByText('Write')).toBeVisible();
  await expectAccessible(screen.container);

  // The label is not a native one for an editable element, but it still has to move the focus.
  await screen.getByText('Notes').click();
  await expect.element(editor).toHaveFocus();
  await userEvent.keyboard('Hello ');
  await screen.getByRole('button', { name: 'Bold' }).click();
  await expect.element(editor).toHaveFocus();
  await expect.element(screen.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'true');
  await userEvent.keyboard('you');
  expect(onValueChange).toHaveBeenLastCalledWith('<p>Hello <strong>you</strong></p>');
  expect(screen.getByText('Write').elements()).toHaveLength(0);

  await screen.getByRole('button', { name: 'Heading', exact: true }).click();
  expect(onValueChange).toHaveBeenLastCalledWith('<h2>Hello <strong>you</strong></h2>');
  // Quick edits in a row count as one step.
  await screen.getByRole('button', { name: 'Undo' }).click();
  expect(onValueChange).toHaveBeenLastCalledWith('');
  await screen.getByRole('button', { name: 'Redo' }).click();
  expect(onValueChange).toHaveBeenLastCalledWith('<h2>Hello <strong>you</strong></h2>');
  await userEvent.keyboard('{Control>}a{/Control}{Backspace}');
  expect(onValueChange).toHaveBeenLastCalledWith('');
  await userEvent.keyboard('- ');
  await expect.element(screen.getByRole('button', { name: 'Bullet list' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByText('Write').elements()).toHaveLength(0);
  await expectAccessible(screen.container);
});

test('RichTextEditor toolbar works by keyboard and keeps the focus', async () => {
  const onValueChange = vi.fn();
  const screen = await render(<RichTextEditor aria-label="Notes" defaultValue="<p>word</p>" onValueChange={onValueChange} />);
  await screen.getByRole('textbox', { name: 'Notes' }).click();
  await userEvent.keyboard('{Control>}a{/Control}{Shift>}{Tab}{/Shift}');
  await expect.element(screen.getByRole('button', { name: 'Bold' })).toHaveFocus();
  await userEvent.keyboard('{ArrowRight}{Enter}');
  await expect.element(screen.getByRole('button', { name: 'Italic' })).toHaveFocus();
  expect(onValueChange).toHaveBeenLastCalledWith('<p><em>word</em></p>');
});

test('RichTextEditor adds, rejects and removes links without submitting the form around it', async () => {
  const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
  const onValueChange = vi.fn();
  const screen = await render(
    <form onSubmit={onSubmit}>
      <RichTextEditor label="Notes" defaultValue="<p>word</p>" onValueChange={onValueChange} />
    </form>,
  );
  const editor = screen.getByRole('textbox', { name: 'Notes' });
  const link = screen.getByRole('button', { name: 'Link', exact: true });
  await editor.click();
  await userEvent.keyboard('{Control>}a{/Control}');
  await link.click();
  const address = screen.getByRole('textbox', { name: 'Link address' });
  await expect.element(address).toHaveFocus();
  await userEvent.keyboard('javascript:alert(1){Enter}');
  await expect.element(address).toHaveAccessibleDescription('Enter a valid address');
  await expectAccessible(document.body, ['aria-hidden-focus', 'landmark-one-main', 'page-has-heading-one']);
  await address.fill('example.com/a');
  await userEvent.keyboard('{Enter}');
  expect(onValueChange.mock.lastCall?.[0]).toContain('href="https://example.com/a"');
  await expect.element(editor).toHaveFocus();
  await expect.element(link).toHaveAttribute('aria-pressed', 'true');

  await expect.poll(() => address.elements().length).toBe(0);
  await link.click();
  await expect.element(address).toHaveValue('https://example.com/a');
  await screen.getByRole('button', { name: 'Remove' }).click();
  expect(onValueChange).toHaveBeenLastCalledWith('<p>word</p>');
  expect(onSubmit).not.toHaveBeenCalled();
});

test('RichTextEditor submits, validates and follows a form reset', async () => {
  const screen = await render(
    <Form>
      <RichTextEditor label="Notes" name="notes" required />
      <button type="submit">Send</button>
      <button type="reset">Reset</button>
    </Form>,
  );
  const editor = screen.getByRole('textbox', { name: 'Notes' });
  await expect.element(editor).toBeVisible();
  await screen.getByRole('button', { name: 'Send' }).click();
  await expect.element(editor).toHaveAttribute('aria-invalid', 'true');
  await expect.element(editor).toHaveFocus();
  await userEvent.keyboard('Hi');
  await expect.element(editor).not.toHaveAttribute('aria-invalid');
  expect(new FormData(screen.container.querySelector('form')!).get('notes')).toBe('<p>Hi</p>');
  await screen.getByRole('button', { name: 'Reset' }).click();
  await expect.element(editor).toHaveTextContent('');
  await expect.poll(() => new FormData(screen.container.querySelector('form')!).get('notes')).toBe('');
});

test('RichTextEditor follows its value, drops unsafe markup and can be locked', async () => {
  function Controlled() {
    const [value, setValue] = useState('<p>one</p>');
    return (
      <>
        <RichTextEditor aria-label="Notes" value={value} onValueChange={setValue} />
        <button type="button" onClick={() => setValue('<p onclick="alert(1)">two<img src=x onerror=alert(1)> <a href="javascript:alert(1)">x</a></p><script>alert(1)</script>')}>Load</button>
      </>
    );
  }
  const screen = await render(<Controlled />);
  const editor = screen.getByRole('textbox', { name: 'Notes' });
  await editor.click();
  // Typing in the middle must not throw the cursor to the end.
  await userEvent.keyboard('{ArrowLeft}{ArrowLeft}a{ArrowRight}b');
  await expect.element(editor).toHaveTextContent('oanbe');
  await screen.getByRole('button', { name: 'Load' }).click();
  await expect.element(editor).toHaveTextContent('two x');
  expect(editor.element().innerHTML).not.toMatch(/onclick|<img(?! class="ProseMirror-separator")|javascript:|script/);

  await screen.rerender(<RichTextEditor aria-label="Notes" value="<p>Fixed</p>" readOnly />);
  const locked = screen.getByRole('textbox', { name: 'Notes' });
  await expect.element(locked).toHaveAttribute('contenteditable', 'false');
  expect(screen.getByRole('toolbar').elements()).toHaveLength(0);
  await screen.rerender(<RichTextEditor aria-label="Notes" value="<p>Fixed</p>" disabled />);
  await expect.element(screen.getByRole('button', { name: 'Bold' })).toHaveAttribute('data-disabled');
  await expect.element(screen.getByRole('textbox', { name: 'Notes' })).toHaveAttribute('contenteditable', 'false');
});
