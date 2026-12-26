import { Button, LinkButton } from '@quirk-ui/react/button';

export default function Example() {
  return (
    <>
      <Button variant="primary">Save</Button>
      <Button>Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="destructive">Delete</Button>
      <Button variant="secondary-destructive">Remove</Button>
      <Button loading>Saving</Button>
      <Button shape="square" aria-label="Add">
        +
      </Button>
      <LinkButton href="/docs">Docs</LinkButton>
    </>
  );
}
