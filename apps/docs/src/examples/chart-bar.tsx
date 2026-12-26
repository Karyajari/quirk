'use client';

import { TimeseriesChart } from '@quirk-ui/react/chart';

const hour = 3_600_000;
const start = Date.UTC(2026, 0, 1);
const points = (value: (index: number) => number) => Array.from({ length: 24 }, (_, index) => [start + index * hour, Math.round(value(index))] as const);

const series = [
  { name: 'Cached', data: points((index) => 620 + 240 * Math.sin(index / 3.5)) },
  { name: 'Uncached', data: points((index) => 300 + 90 * Math.cos(index / 2.5)) },
  { name: 'Errors', data: points((index) => 60 + 35 * Math.sin(index / 1.7)) },
];

const formatTime = (time: number) => new Date(time).toLocaleString('en', { month: 'short', day: 'numeric', hour: 'numeric', timeZone: 'UTC' });

export default function Example() {
  return <TimeseriesChart type="bar" aria-label="Requests per hour" series={series} formatTime={formatTime} height={280} style={{ width: '100%' }} />;
}
