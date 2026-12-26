import { Button, LinkButton } from '@quirk-ui/react/button';
import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { expectAccessible } from './axe.js';

test('activates by mouse and keyboard', async () => {
  const onClick = vi.fn();
  const screen = await render(<Button onClick={onClick}>Save</Button>);
  await screen.getByRole('button', { name: 'Save' }).click();
  await userEvent.keyboard('{Enter} ');
  expect(onClick).toHaveBeenCalledTimes(3);
});

test('loading blocks activation but keeps focus', async () => {
  const onClick = vi.fn();
  const screen = await render(<Button onClick={onClick}>Save</Button>);
  const button = screen.getByRole('button', { name: 'Save' });
  await button.click();
  await screen.rerender(<Button loading onClick={onClick}>Save</Button>);
  await expect.element(button).toHaveAttribute('aria-busy', 'true');
  await expect.element(button).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  expect(onClick).toHaveBeenCalledTimes(1);
});

test('LinkButton renders an anchor, or the given element', async () => {
  const screen = await render(
    <>
      <LinkButton href="/a">Plain</LinkButton>
      <LinkButton render={<a href="/b" data-router />}>Router</LinkButton>
    </>,
  );
  await expect.element(screen.getByRole('link', { name: 'Plain' })).toHaveAttribute('href', '/a');
  await expect.element(screen.getByRole('link', { name: 'Router' })).toHaveAttribute('data-router');
});

test.each(['primary', 'secondary', 'ghost', 'outline', 'destructive', 'secondary-destructive'] as const)('%s looks pushed in while pressed', async (variant) => {
  const screen = await render(<Button variant={variant}>Save</Button>);
  const button = screen.getByRole('button', { name: 'Save' });
  const rest = getComputedStyle(button.element()).boxShadow;
  await button.click({ delay: 0 });
  await userEvent.keyboard('[Space>]');
  await expect.poll(() => getComputedStyle(button.element()).boxShadow).toMatch(/2px [45]px 0px inset/);
  await userEvent.keyboard('[/Space]');
  expect(rest).not.toMatch(/2px [45]px 0px inset/);
});

test('has no accessibility violations in any variant', async () => {
  const variants = ['primary', 'secondary', 'ghost', 'outline', 'destructive', 'secondary-destructive'] as const;
  const screen = await render(
    <>
      {variants.map((variant) => (
        <Button key={variant} variant={variant}>{variant}</Button>
      ))}
      <Button shape="square" aria-label="Add">+</Button>
    </>,
  );
  await expectAccessible(screen.container);
});

export function TypeTests() {
  return (
    <>
      {/* @ts-expect-error unknown variant */}
      <Button variant="nope" />
      {/* @ts-expect-error icon-only buttons need an accessible name */}
      <Button shape="square" />
      {/* @ts-expect-error sx takes compiled StyleX styles, not raw objects */}
      <Button sx={{ color: 'red' }} />
    </>
  );
}
