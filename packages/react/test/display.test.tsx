import {
  Badge,
  Banner,
  Button,
  Card,
  CardBody,
  CardHeader,
  ClipboardText,
  Empty,
  Grid,
  Link,
  Loader,
  Meter,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Text,
} from '@quirk-ui/react';
import { TimeseriesChart } from '@quirk-ui/react/chart';
import { CodeBlock } from '@quirk-ui/react/code-block';
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { expectAccessible } from './axe.js';

afterEach(() => {
  delete document.documentElement.dataset.mode;
  vi.restoreAllMocks();
});

const badges = ['primary', 'secondary', 'outline', 'info', 'success', 'warning', 'error', 'beta', 'red', 'orange', 'green', 'teal', 'blue', 'purple', 'neutral'] as const;
const banners = ['info', 'warning', 'error', 'neutral'] as const;
const texts = ['heading1', 'heading2', 'heading3', 'body', 'secondary', 'success', 'error', 'mono', 'mono-secondary'] as const;

test.each(['light', 'dark'])('static components have no accessibility violations in %s mode', async (mode) => {
  document.documentElement.dataset.mode = mode;
  const screen = await render(
    <div style={{ background: 'var(--quirk-base)', padding: 8 }}>
      {texts.map((variant) => <Text key={variant} variant={variant}>{variant}</Text>)}
      <Text>Read <Link href="#a">the guide</Link>, <Link variant="current" href="#b">this</Link> or <Link external href="#c">that</Link></Text>
      {badges.map((variant) => <Badge key={variant} variant={variant}>{variant}</Badge>)}
      <Badge dot variant="success">Live</Badge>
      {banners.map((variant) => <Banner key={variant} variant={variant} title={variant} action={<Button size="sm">Fix</Button>}>Details</Banner>)}
      <Card><CardHeader>Header</CardHeader><CardBody>Body</CardBody></Card>
      <Grid columns={3}><div>1</div><div>2</div></Grid>
      <Meter label="Storage" value={7} max={10} valueText="7 of 10" />
      <Skeleton width={100} />
      <Loader />
      <Empty title="Nothing here" description="Add the first item"><Button>Add</Button></Empty>
      <Table>
        <TableHeader><TableRow><TableHead>Name</TableHead></TableRow></TableHeader>
        <TableBody><TableRow><TableCell>A</TableCell></TableRow><TableRow><TableCell>B</TableCell></TableRow></TableBody>
      </Table>
    </div>,
  );
  await expect.element(screen.getByRole('heading', { level: 1 })).toHaveTextContent('heading1');
  await expect.element(screen.getByRole('meter', { name: 'Storage' })).toHaveAttribute('aria-valuetext', '7 of 10');
  await expect.element(screen.getByRole('link', { name: /that/ })).toHaveAttribute('target', '_blank');
  await expectAccessible(screen.container);
});

test('ClipboardText copies, and says when it could not', async () => {
  const write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
  const screen = await render(<ClipboardText text="abc…" value="abcdef" />);
  await screen.getByRole('button', { name: 'Copy' }).click();
  expect(write).toHaveBeenCalledWith('abcdef');
  await expect.element(screen.getByText('Copied')).toBeInTheDocument();
  const iconOpacity = () => [...screen.container.querySelectorAll('svg')].map((icon) => getComputedStyle(icon).opacity);
  await expect.poll(iconOpacity).toEqual(['0', '1', '0']);
  await expectAccessible(screen.container);
  write.mockRejectedValue(new Error('denied'));
  await screen.getByRole('button', { name: 'Copy' }).click();
  await expect.element(screen.getByText('Could not copy')).toBeInTheDocument();
  await expect.poll(iconOpacity).toEqual(['0', '0', '1']);
});

test('CodeBlock highlights code without running markup in it', async () => {
  const code = 'const a = "<img src=x onerror=alert(1)>";';
  const screen = await render(<CodeBlock language="ts" title="a.ts" code={code} />);
  await expect.poll(() => screen.container.querySelectorAll('code span').length).toBeGreaterThan(2);
  expect(screen.container.querySelector('img')).toBeNull();
  await expect.element(screen.getByRole('group', { name: 'Code' })).toHaveTextContent(code);
  await expectAccessible(screen.container);
});

test('CodeBlock shows code that was highlighted ahead of time', async () => {
  const write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
  const screen = await render(<CodeBlock language="ts" code="let a"><b>let</b> a</CodeBlock>);
  await screen.getByRole('button', { name: 'Copy code' }).click();
  expect(write).toHaveBeenCalledWith('let a');
  expect(screen.container.querySelector('code b')).not.toBeNull();
});

test('TimeseriesChart draws, follows the colour mode and offers a table', async () => {
  const day = 86_400_000;
  const start = Date.UTC(2026, 0, 1);
  const series = [
    { name: '<b>Requests</b>', data: [[start, 10], [start + day, 30], [start + 2 * day, 20]] },
    { name: 'Errors', data: [[start, 1], [start + day, null], [start + 2 * day, 3]] },
  ] as const;
  const screen = await render(<div style={{ width: 600, background: 'var(--quirk-base)' }}><TimeseriesChart aria-label="Traffic" series={series} /></div>);
  await expect.element(screen.getByRole('img', { name: 'Traffic' })).toBeVisible();
  await expect.poll(() => screen.container.querySelector('canvas')).not.toBeNull();
  const hasColor = (red: number, green: number, blue: number) => {
    const canvas = screen.container.querySelector('canvas')!;
    const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
    for (let index = 0; index < data.length; index += 4) if (data[index] === red && data[index + 1] === green && data[index + 2] === blue && data[index + 3] === 255) return true;
    return false;
  };
  await expect.poll(() => hasColor(0x00, 0x97, 0x67)).toBe(true);
  document.documentElement.dataset.mode = 'dark';
  await expect.poll(() => hasColor(0x00, 0xa3, 0x71)).toBe(true);
  await userEvent.hover(screen.getByRole('img', { name: 'Traffic' }));
  await expect.poll(() => screen.container.querySelector('[role=img]')!.textContent).toContain('<b>Requests</b>');
  expect(screen.container.querySelector('[role=img] b')).toBeNull();
  await screen.getByRole('button', { name: 'Show table' }).click();
  await expect.element(screen.getByRole('cell', { name: '–' })).toBeVisible();
  expect(screen.getByRole('row').elements()).toHaveLength(4);
  await expectAccessible(screen.container);
});

export function TypeTests() {
  return (
    <>
      {/* @ts-expect-error headings have a fixed size */}
      <Text variant="heading1" size="lg" />
      {/* @ts-expect-error dot badges only take status colours */}
      <Badge dot variant="purple" />
      {/* @ts-expect-error a chart needs a label */}
      <TimeseriesChart series={[]} />
    </>
  );
}
