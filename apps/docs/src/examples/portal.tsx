'use client';

import { useState } from 'react';
import { Button } from '@quirk-ui/react/button';
import { Popover, PopoverContent, PopoverTrigger } from '@quirk-ui/react/popover';
import { PortalProvider } from '@quirk-ui/react/portal';

export default function Example() {
  const [region, setRegion] = useState<HTMLElement | null>(null);
  return (
    <div ref={setRegion} data-mode="dark" style={{ padding: 24, borderRadius: 12, background: 'var(--quirk-base)' }}>
      <PortalProvider container={region}>
        <Popover>
          <PopoverTrigger render={<Button />}>Always dark</PopoverTrigger>
          <PopoverContent aria-label="Example">This popup is dark too.</PopoverContent>
        </Popover>
      </PortalProvider>
    </div>
  );
}
