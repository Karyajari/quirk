import { Button } from '@quirk-ui/react/button';
import { CopyIcon } from '@quirk-ui/react/icons';
import { Tooltip, TooltipProvider } from '@quirk-ui/react/tooltip';

export default function Example() {
  return (
    <TooltipProvider>
      <Tooltip content="Copy link">
        <Button shape="square" aria-label="Copy link" icon={<CopyIcon />} />
      </Tooltip>
      <Tooltip content="Opens below" side="bottom">
        <Button>Hover or focus me</Button>
      </Tooltip>
    </TooltipProvider>
  );
}
