import { Button } from '@quirk-ui/react/button';
import { Empty } from '@quirk-ui/react/empty';

export default function Example() {
  return (
    <Empty size="sm" title="No deployments yet" description="Push to your main branch, or deploy by hand.">
      <Button variant="primary">Deploy</Button>
      <Button>Read the guide</Button>
    </Empty>
  );
}
