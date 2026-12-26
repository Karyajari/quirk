import { Badge } from '@quirk-ui/react/badge';
import { Button } from '@quirk-ui/react/button';
import { DatePicker } from '@quirk-ui/react/date-picker';
import { Meter } from '@quirk-ui/react/meter';
import { Select } from '@quirk-ui/react/select';
import { Slider } from '@quirk-ui/react/slider';
import { Switch } from '@quirk-ui/react/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@quirk-ui/react/table';
import { Text } from '@quirk-ui/react/text';
import { ToastProvider, useToast } from '@quirk-ui/react/toast';
import { colors, radius, shadow, space } from '@quirk-ui/react/tokens.stylex';
import * as stylex from '@stylexjs/stylex';
import { useCallback, useState, type ReactNode } from 'react';
import { FINISHED, ReleaseBuilders, type ReleaseValues } from './release-builders';

const WIDE = '@media (min-width: 1000px)';
const MEDIUM = '@media (min-width: 680px)';
const REDUCED = '@media (prefers-reduced-motion: reduce)';

// Hidden until the cursors bring the parts. Without them, everything shows up after the delay.
const hidePart = stylex.keyframes({ from: { opacity: 0 }, to: { opacity: 0 } });
const hideLine = stylex.keyframes({ from: { borderColor: 'transparent' }, to: { borderColor: 'transparent' } });

const styles = stylex.create({
  frame: { position: 'relative', isolation: 'isolate' },
  waiting: { animationDuration: '1ms', animationDelay: '5s', animationFillMode: 'backwards' },
  // The outline has the colour of the cursor that holds the part.
  part: { minWidth: 0, borderRadius: radius['--quirk-radius-md'], outlineWidth: 2, outlineStyle: 'solid', outlineColor: 'transparent', outlineOffset: 6, animationName: { default: hidePart, [REDUCED]: 'none' } },
  card: { position: 'absolute', zIndex: -1, top: 0, left: 0, width: '100%', height: '100%', borderRadius: radius['--quirk-radius-xl'], outlineOffset: 0, backgroundColor: colors['--quirk-base'], boxShadow: `0 0 0 1px ${colors['--quirk-line']}, ${shadow['--quirk-shadow-lg']}` },
  line: { borderWidth: 0, borderStyle: 'solid', borderColor: colors['--quirk-line'], animationName: { default: hideLine, [REDUCED]: 'none' } },
  header: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: space['--quirk-space-3'], paddingBlock: space['--quirk-space-3'], paddingInline: space['--quirk-space-6'], borderBlockEndWidth: 1 },
  columns: { display: 'grid', gridTemplateColumns: { default: 'minmax(0, 1fr)', [MEDIUM]: 'max-content minmax(0, 1fr)', [WIDE]: 'max-content minmax(0, 1fr) minmax(0, 1.2fr)' } },
  calendar: { display: 'flex', alignItems: 'start', justifyContent: 'center', padding: space['--quirk-space-4'] },
  column: { display: 'grid', alignContent: 'start', gap: space['--quirk-space-6'], padding: space['--quirk-space-6'] },
  settings: { borderBlockStartWidth: { default: 1, [MEDIUM]: 0 }, borderInlineStartWidth: { default: 0, [MEDIUM]: 1 } },
  checks: { gridColumn: { default: 'auto', [MEDIUM]: '1 / -1', [WIDE]: 'auto' }, borderBlockStartWidth: { default: 1, [WIDE]: 0 }, borderInlineStartWidth: { default: 0, [WIDE]: 1 } },
});

const regions = [
  { value: 'cgk', label: 'Jakarta' },
  { value: 'sin', label: 'Singapore' },
  { value: 'nrt', label: 'Tokyo' },
];

const checks = [
  { name: 'Type check', status: 'success', result: 'Passed' },
  { name: 'Tests', status: 'success', result: 'Passed' },
  { name: 'Preview', status: 'warning', result: 'Slow' },
] as const;

/** One of the things that a cursor carries into the card. */
function Part({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div data-build={name} {...stylex.props(styles.waiting, styles.part)}>
      {children}
    </div>
  );
}

function Form() {
  const toast = useToast();
  const [{ date, traffic, rollback }, setValues] = useState(FINISHED);
  const change = useCallback((values: Partial<ReleaseValues>) => setValues((current) => ({ ...current, ...values })), []);
  const [region, setRegion] = useState<string | null>('cgk');
  const [pending, setPending] = useState(false);
  const publish = () => {
    setPending(true);
    const place = regions.find(({ value }) => value === region)?.label ?? 'every region';
    const day = date?.toLocaleDateString('en', { dateStyle: 'long' }) ?? 'today';
    void toast
      .promise(new Promise((resolve) => setTimeout(resolve, 1800)), {
        loading: 'Publishing 2.4…',
        success: { title: 'Published 2.4', description: `Live for ${traffic}% of ${place} from ${day}.` },
        error: 'Could not publish 2.4',
      })
      .finally(() => setPending(false));
  };
  return (
    <div {...stylex.props(styles.frame)}>
      <div data-build="card" {...stylex.props(styles.waiting, styles.part, styles.card)} />
      <div data-build="line" {...stylex.props(styles.waiting, styles.line, styles.header)}>
        <Part name="title">
          <Text variant="heading2">Release 2.4</Text>
        </Part>
        <Part name="publish">
          <Button variant="primary" loading={pending} onClick={publish}>
            Publish
          </Button>
        </Part>
      </div>
      <div {...stylex.props(styles.columns)}>
        <div {...stylex.props(styles.calendar)}>
          <Part name="calendar">
            <DatePicker mode="single" defaultMonth={FINISHED.date} selected={date} onSelect={(day) => change({ date: day })} />
          </Part>
        </div>
        <div data-build="line" {...stylex.props(styles.waiting, styles.line, styles.column, styles.settings)}>
          <Part name="region">
            <Select label="Region" items={regions} value={region} onValueChange={setRegion} />
          </Part>
          <Part name="traffic">
            <Slider label="Traffic to the new version" value={traffic} onValueChange={(value) => change({ traffic: value })} />
          </Part>
          <Part name="rollback">
            <Switch label="Roll back on errors" description="Returns to 2.3 when requests start to fail" checked={rollback} onCheckedChange={(checked) => change({ rollback: checked })} />
          </Part>
        </div>
        <div data-build="line" {...stylex.props(styles.waiting, styles.line, styles.column, styles.checks)}>
          <Part name="checks">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Check</TableHead>
                  <TableHead>Result</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {checks.map(({ name, status, result }) => (
                  <TableRow key={name}>
                    <TableCell>{name}</TableCell>
                    <TableCell>
                      <Badge dot variant={status}>
                        {result}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Part>
          <Part name="minutes">
            <Meter label="Build minutes this month" value={312} max={500} valueText="312 of 500" />
          </Part>
        </div>
      </div>
      <ReleaseBuilders onChange={change} />
    </div>
  );
}

/** A pretend release screen made of library components. Publishing only shows the toast. */
export function ReleaseForm() {
  return (
    <ToastProvider>
      <Form />
    </ToastProvider>
  );
}
