import { Radio, RadioGroup } from '@quirk-ui/react/radio';

export default function Example() {
  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <RadioGroup legend="Visibility" defaultValue="private">
        <Radio value="private" label="Private" description="Only you" />
        <Radio value="public" label="Public" description="Anyone with the link" />
      </RadioGroup>
      <RadioGroup legend="Plan" appearance="card" orientation="horizontal" defaultValue="pro">
        <Radio value="free" label="Free" />
        <Radio value="pro" label="Pro" />
      </RadioGroup>
      <RadioGroup legend="Range" appearance="segmented" defaultValue="week">
        <Radio value="day" label="Day" />
        <Radio value="week" label="Week" />
        <Radio value="month" label="Month" />
      </RadioGroup>
    </div>
  );
}
