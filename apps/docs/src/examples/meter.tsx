import { Meter } from '@quirk-ui/react/meter';

export default function Example() {
  return (
    <div style={{ display: 'grid', gap: 20, width: 320 }}>
      <Meter label="CPU" value={42} />
      <Meter label="Storage" value={7.2} max={10} valueText="7.2 GB of 10 GB" />
    </div>
  );
}
