import { Button } from '@quirk-ui/react/button';
import { ButtonGroup } from '@quirk-ui/react/button-group';

export default function Example() {
  return (
    <ButtonGroup aria-label="Zoom">
      <Button>Zoom out</Button>
      <Button>Reset</Button>
      <Button>Zoom in</Button>
    </ButtonGroup>
  );
}
