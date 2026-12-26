import { Select, SelectGroup, SelectItem, SelectSeparator } from '@quirk-ui/react/select';

const items = [
  { value: 'react', label: 'React' },
  { value: 'solid', label: 'Solid' },
  { value: 'hono', label: 'Hono' },
];

export default function Example() {
  return (
    <Select aria-label="Framework" items={items} defaultValue="react" style={{ width: 200 }}>
      <SelectGroup label="Interface">
        <SelectItem value="react">React</SelectItem>
        <SelectItem value="solid">Solid</SelectItem>
      </SelectGroup>
      <SelectSeparator />
      <SelectGroup label="Server">
        <SelectItem value="hono">Hono</SelectItem>
      </SelectGroup>
    </Select>
  );
}
