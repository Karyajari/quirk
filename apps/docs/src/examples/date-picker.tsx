'use client';

import { useState } from 'react';
import { DatePicker } from '@quirk-ui/react/date-picker';

export default function Example() {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 0, 14));
  return <DatePicker mode="single" defaultMonth={date} selected={date} onSelect={setDate} />;
}
