'use client';

import * as stylex from '@stylexjs/stylex';
import { BarChart, LineChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import { init, use as registerCharts, type ComposeOption, type EChartsCoreOption, type EChartsType } from 'echarts/core';
import type { BarSeriesOption, LineSeriesOption } from 'echarts/charts';
import type { GridComponentOption, TooltipComponentOption } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { useEffect, useMemo, useRef, useState, type ComponentProps, type RefObject } from 'react';
import { Button } from './button.js';
import { styleProps, type Styled } from './style-props.js';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './table.js';
import { charts, colors, radius, shadow, space, type } from './tokens.stylex.js';

registerCharts([BarChart, LineChart, GridComponent, TooltipComponent, CanvasRenderer]);

const styles = stylex.create({
  canvas: { width: '100%', height: 320 },
  height: (height: number) => ({ height }),
  figure: { margin: 0, display: 'flex', flexDirection: 'column', gap: space['--quirk-space-3'], minWidth: 0, fontSize: type['--quirk-text-sm'], lineHeight: '20px', color: colors['--quirk-text'] },
  header: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: space['--quirk-space-4'] },
  legend: { display: 'flex', flexWrap: 'wrap', columnGap: space['--quirk-space-4'], rowGap: space['--quirk-space-1'], margin: 0, padding: 0, listStyleType: 'none', color: colors['--quirk-text-subtle'] },
  legendItem: { display: 'inline-flex', alignItems: 'center', gap: space['--quirk-space-1-5'] },
  key: { width: 12, height: 10, borderRadius: 2 },
  lineKey: { height: 2, borderRadius: 1 },
  keyColor: (color: string) => ({ backgroundColor: color }),
  toggle: { marginInlineStart: 'auto' },
  tableFrame: { overflow: 'auto', borderRadius: radius['--quirk-radius-lg'], boxShadow: `0 0 0 1px ${colors['--quirk-line']}`, outline: { default: 'none', ':focus-visible': `2px solid ${colors['--quirk-brand']}` } },
  number: { textAlign: 'end', fontVariantNumeric: 'tabular-nums' },
  tooltip: { boxSizing: 'border-box', display: 'grid', gridTemplateColumns: 'auto 1fr auto', alignItems: 'center', columnGap: 8, rowGap: 2, padding: 10, borderRadius: radius['--quirk-radius-md'], backgroundColor: colors['--quirk-base'], color: colors['--quirk-text'], fontSize: type['--quirk-text-sm'], lineHeight: '20px', boxShadow: `0 0 0 1px ${colors['--quirk-line']}, ${shadow['--quirk-shadow-lg']}` },
  tooltipTime: { gridColumnStart: 1, gridColumnEnd: -1, color: colors['--quirk-text-subtle'] },
  tooltipName: { color: colors['--quirk-text-subtle'] },
  tooltipValue: { fontWeight: 600, textAlign: 'end', fontVariantNumeric: 'tabular-nums' },
});

const seriesTokens = [
  charts['--quirk-chart-1'],
  charts['--quirk-chart-2'],
  charts['--quirk-chart-3'],
  charts['--quirk-chart-4'],
  charts['--quirk-chart-5'],
  charts['--quirk-chart-6'],
  charts['--quirk-chart-7'],
  charts['--quirk-chart-8'],
];

/** Theme colours as `rgba()` strings, because ECharts cannot read CSS variables or `oklch()`. */
export interface ChartColors {
  series: string[];
  text: string;
  subtle: string;
  grid: string;
  surface: string;
  neutral: string;
}

function readColors(element: HTMLElement): ChartColors {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const probe = document.createElement('span');
  probe.hidden = true;
  element.append(probe);
  const read = (token: string) => {
    probe.style.color = token;
    if (context === null) return 'gray';
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = getComputedStyle(probe).color;
    context.fillRect(0, 0, 1, 1);
    const [red, green, blue, alpha = 255] = context.getImageData(0, 0, 1, 1).data;
    return `rgba(${red}, ${green}, ${blue}, ${(alpha / 255).toFixed(3)})`;
  };
  const result = {
    series: seriesTokens.map(read),
    text: read(colors['--quirk-text']),
    subtle: read(colors['--quirk-text-subtle']),
    grid: read(colors['--quirk-hairline']),
    surface: read(colors['--quirk-base']),
    neutral: read(colors['--quirk-neutral']),
  };
  probe.remove();
  return result;
}

/** Reads the theme colours again when the colour mode or a theme class changes above the element. */
function useChartColors(ref: RefObject<HTMLElement | null>): ChartColors | undefined {
  const [value, setValue] = useState<ChartColors>();
  useEffect(() => {
    const element = ref.current;
    if (element === null) return;
    const update = () => {
      const next = readColors(element);
      setValue((previous) => (JSON.stringify(previous) === JSON.stringify(next) ? previous : next));
    };
    update();
    const observer = new MutationObserver(update);
    for (let node: HTMLElement | null = element.parentElement; node !== null; node = node.parentElement) {
      observer.observe(node, { attributes: true, attributeFilter: ['data-mode', 'class', 'style'] });
    }
    const systemMode = window.matchMedia('(prefers-color-scheme: dark)');
    systemMode.addEventListener('change', update);
    return () => {
      observer.disconnect();
      systemMode.removeEventListener('change', update);
    };
  }, [ref]);
  return value;
}

export type ChartProps = Styled<Omit<ComponentProps<'div'>, 'children' | 'ref'>> & {
  /** Says what the chart shows. The canvas has no other text alternative. */
  'aria-label': string;
  /** ECharts option. Use the function form to draw with the current theme colours, and memoize it. */
  option: EChartsCoreOption | ((colors: ChartColors) => EChartsCoreOption);
  height?: number;
  /** Gives access to the ECharts instance, for example to listen to events. */
  onReady?: (chart: EChartsType) => void;
};

/**
 * Themed ECharts canvas. Line, bar, grid and tooltip are registered: register anything else with
 * `use()` from `echarts/core`. Also offer the numbers as text, for example in a `Table`.
 */
export function Chart({ option, height = 320, onReady, sx, className, style, ...props }: ChartProps) {
  const container = useRef<HTMLDivElement>(null);
  const chart = useRef<EChartsType>(undefined);
  const palette = useChartColors(container);
  const ready = useRef(onReady);
  useEffect(() => {
    ready.current = onReady;
  }, [onReady]);

  useEffect(() => {
    if (container.current === null) return;
    const instance = init(container.current);
    chart.current = instance;
    ready.current?.(instance);
    const observer = new ResizeObserver(() => instance.resize());
    observer.observe(container.current);
    return () => {
      observer.disconnect();
      instance.dispose();
      chart.current = undefined;
    };
  }, []);

  useEffect(() => {
    if (palette === undefined) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    chart.current?.setOption({ animation: !reducedMotion, color: palette.series, ...(typeof option === 'function' ? option(palette) : option) }, { notMerge: true });
  }, [option, palette]);

  return <div role="img" {...props} ref={container} {...styleProps([styles.canvas, styles.height(height), sx], className, style)} />;
}

type TimeseriesOption = ComposeOption<BarSeriesOption | LineSeriesOption | GridComponentOption | TooltipComponentOption>;

export interface TimeseriesSeries {
  name: string;
  /** Points as `[timestamp in milliseconds, value]`, oldest first. `null` leaves a gap. */
  data: readonly (readonly [time: number, value: number | null])[];
  /** Palette slot from 1 to 8. Set it to keep the colour of a series when others are filtered out. */
  color?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
}

export type TimeseriesChartProps = Styled<Omit<ComponentProps<'figure'>, 'children'>> & {
  'aria-label': string;
  /** Series after the eighth share a neutral grey, so combine small ones first. */
  series: readonly TimeseriesSeries[];
  /** `bar` stacks the series. */
  type?: 'line' | 'area' | 'bar';
  height?: number;
  formatValue?: (value: number) => string;
  formatTime?: (time: number) => string;
  labels?: { showTable?: string; showChart?: string; time?: string };
};

const defaultFormatValue = (value: number) => value.toLocaleString();
const defaultFormatTime = (time: number) => new Date(time).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

/** Lines or stacked bars over time, with a legend, a crosshair tooltip and a table view. */
export function TimeseriesChart({
  'aria-label': label,
  series,
  type: chartType = 'line',
  height = 320,
  formatValue = defaultFormatValue,
  formatTime = defaultFormatTime,
  labels,
  sx,
  className,
  style,
  ...props
}: TimeseriesChartProps) {
  const [view, setView] = useState<'chart' | 'table'>('chart');
  const { showTable = 'Show table', showChart = 'Show chart', time: timeLabel = 'Time' } = labels ?? {};
  const isBar = chartType === 'bar';

  const option = useMemo(
    () =>
      (palette: ChartColors): TimeseriesOption => ({
        grid: { left: 0, right: 12, top: 12, bottom: 0, outerBoundsMode: 'same' },
        tooltip: {
          trigger: 'axis',
          axisPointer: isBar ? { type: 'shadow', shadowStyle: { color: palette.grid, opacity: 0.5 } } : { type: 'line', lineStyle: { color: palette.subtle, type: 'solid', width: 1 } },
          padding: 0,
          borderWidth: 0,
          backgroundColor: 'transparent',
          extraCssText: 'box-shadow:none',
          formatter: (params) => {
            const rows = (Array.isArray(params) ? params : [params]).flatMap(({ seriesName, color, value }) => {
              const [time, amount] = value as [number, number | null];
              return amount === null ? [] : [{ name: seriesName ?? '', color: String(color), time, amount }];
            });
            return createTooltip(rows, formatTime, formatValue);
          },
        },
        xAxis: {
          type: 'time',
          axisLine: { lineStyle: { color: palette.grid } },
          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: { color: palette.subtle, hideOverlap: true },
        },
        yAxis: {
          type: 'value',
          axisLabel: { color: palette.subtle, formatter: formatValue },
          splitLine: { lineStyle: { color: palette.grid } },
        },
        series: series.map(({ name, data, color }, index): BarSeriesOption | LineSeriesOption => {
          const base = { name, data: data as [number, number][], color: palette.series[(color ?? index + 1) - 1] ?? palette.neutral };
          if (isBar) {
            const isTop = index === series.length - 1;
            // The border in the surface colour leaves a two-pixel gap between stacked segments.
            return { ...base, type: 'bar', stack: 'total', barMaxWidth: 24, itemStyle: { borderColor: palette.surface, borderWidth: 1, borderRadius: isTop ? [4, 4, 0, 0] : 0 } };
          }
          return {
            ...base,
            type: 'line',
            // A lone point has no line, so it needs a symbol to be visible.
            showSymbol: data.length === 1,
            symbol: 'circle',
            symbolSize: 8,
            lineStyle: { width: 2, cap: 'round', join: 'round' },
            itemStyle: { borderColor: palette.surface, borderWidth: 2 },
            ...(chartType === 'area' && { areaStyle: { opacity: 0.1 } }),
          };
        }),
      }),
    [series, isBar, chartType, formatTime, formatValue],
  );

  return (
    <figure aria-label={label} {...props} {...styleProps([styles.figure, sx], className, style)}>
      <div {...stylex.props(styles.header)}>
        {series.length > 1 && (
          <ul {...stylex.props(styles.legend)}>
            {series.map(({ name, color }, index) => (
              <li key={name} {...stylex.props(styles.legendItem)}>
                <span {...stylex.props(styles.key, !isBar && styles.lineKey, styles.keyColor(seriesTokens[(color ?? index + 1) - 1] ?? colors['--quirk-neutral']))} />
                {name}
              </li>
            ))}
          </ul>
        )}
        <Button size="xs" variant="ghost" sx={styles.toggle} onClick={() => setView(view === 'chart' ? 'table' : 'chart')}>
          {view === 'chart' ? showTable : showChart}
        </Button>
      </div>
      {view === 'chart' ? (
        <Chart aria-label={label} option={option} height={height} />
      ) : (
        <TimeseriesTable label={label} series={series} height={height} timeLabel={timeLabel} formatTime={formatTime} formatValue={formatValue} />
      )}
    </figure>
  );
}

type TimeseriesTableProps = Required<Pick<TimeseriesChartProps, 'series' | 'height' | 'formatTime' | 'formatValue'>> & { label: string; timeLabel: string };

function TimeseriesTable({ label, series, height, timeLabel, formatTime, formatValue }: TimeseriesTableProps) {
  const lookups = series.map(({ data }) => new Map(data));
  const times = [...new Set(lookups.flatMap((lookup) => [...lookup.keys()]))].sort((a, b) => a - b);
  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- keyboard users need focus to scroll the rows.
    <div role="region" aria-label={label} tabIndex={0} {...stylex.props(styles.tableFrame, styles.height(height))}>
      <Table>
        <TableHeader size="compact">
          <TableRow>
            <TableHead sticky>{timeLabel}</TableHead>
            {series.map(({ name }) => (
              <TableHead key={name} sticky sx={styles.number}>
                {name}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {times.map((time) => (
            <TableRow key={time}>
              <TableCell>{formatTime(time)}</TableCell>
              {lookups.map((lookup, index) => {
                const value = lookup.get(time) ?? null;
                return (
                  <TableCell key={index} sx={styles.number}>
                    {value === null ? '–' : formatValue(value)}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

/** Builds real nodes, because series names are data and must never be parsed as HTML. */
function createTooltip(rows: { name: string; color: string; time: number; amount: number }[], formatTime: (time: number) => string, formatValue: (value: number) => string): HTMLElement | string {
  const [first] = rows;
  if (first === undefined) return '';
  const cell = (text: string, className: string | undefined, background?: string) => {
    const span = document.createElement('span');
    span.className = className ?? '';
    span.textContent = text;
    if (background !== undefined) span.style.backgroundColor = background;
    return span;
  };
  const root = document.createElement('div');
  root.className = stylex.props(styles.tooltip).className ?? '';
  root.append(cell(formatTime(first.time), stylex.props(styles.tooltipTime).className));
  for (const { name, color, amount } of rows) {
    root.append(
      cell('', stylex.props(styles.key, styles.lineKey).className, color),
      cell(name, stylex.props(styles.tooltipName).className),
      cell(formatValue(amount), stylex.props(styles.tooltipValue).className),
    );
  }
  return root;
}
