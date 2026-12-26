import { Select } from '@quirk-ui/react/select';

const regions = [
  { value: 'cgk', label: 'Jakarta' },
  { value: 'sin', label: 'Singapore' },
  { value: 'nrt', label: 'Tokyo' },
  { value: 'fra', label: 'Frankfurt', disabled: true },
];

export default function Example() {
  return (
    <div style={{ width: 260 }}>
      <Select label="Region" placeholder="Choose a region" items={regions} />
    </div>
  );
}
