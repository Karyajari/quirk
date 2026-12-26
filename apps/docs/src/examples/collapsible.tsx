import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from '@quirk-ui/react/collapsible';

export default function Example() {
  return (
    <Collapsible defaultOpen>
      <CollapsibleTrigger>Advanced settings</CollapsibleTrigger>
      <CollapsiblePanel>Most projects never need these.</CollapsiblePanel>
    </Collapsible>
  );
}
