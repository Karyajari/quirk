'use client';

import { useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { DatePicker } from '@quirk-ui/react/date-picker';

export default function Example() {
  const [range, setRange] = useState<DateRange | undefined>({ from: new Date(2026, 0, 12), to: new Date(2026, 1, 4) });
  return <DatePicker mode="range" numberOfMonths={2} defaultMonth={range?.from} selected={range} onSelect={setRange} />;
}
