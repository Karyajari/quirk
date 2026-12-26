'use client';

import { Slider } from '@quirk-ui/react/slider';

export default function Example() {
  return (
    <div style={{ display: 'grid', gap: 24, width: 320 }}>
      <Slider label="Volume" defaultValue={40} />
      <Slider label="Price range" size="sm" defaultValue={[20, 80]} getThumbLabel={(index) => (index === 0 ? 'Lowest price' : 'Highest price')} />
    </div>
  );
}
