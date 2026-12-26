'use client';

import { useState } from 'react';
import { Button } from '@quirk-ui/react/button';
import { DatePicker } from '@quirk-ui/react/date-picker';
import { Popover, PopoverContent, PopoverTrigger } from '@quirk-ui/react/popover';

export default function Example() {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<Date>();
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button />}>{date ? date.toLocaleDateString('en', { dateStyle: 'medium' }) : 'Pick a date'}</PopoverTrigger>
      <PopoverContent aria-label="Date" arrow={false} style={{ padding: 0 }}>
        <DatePicker
          mode="single"
          selected={date}
          onSelect={(next) => {
            setDate(next);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
