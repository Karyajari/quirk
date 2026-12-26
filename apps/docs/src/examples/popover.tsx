import { Button } from '@quirk-ui/react/button';
import { Popover, PopoverContent, PopoverTrigger } from '@quirk-ui/react/popover';

export default function Example() {
  return (
    <Popover>
      <PopoverTrigger render={<Button />}>What is this?</PopoverTrigger>
      <PopoverContent title="Build minutes" description="Time your builds ran this month. The counter resets on the 1st." />
    </Popover>
  );
}
