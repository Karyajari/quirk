import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@quirk-ui/react/input-group';

export default function Example() {
  return (
    <div style={{ width: 320 }}>
      <InputGroup label="Domain">
        <InputGroupAddon>https://</InputGroupAddon>
        <InputGroupInput placeholder="example.com" />
        <InputGroupButton>Check</InputGroupButton>
      </InputGroup>
    </div>
  );
}
