import { Banner } from '@quirk-ui/react/banner';
import { Button } from '@quirk-ui/react/button';

export default function Example() {
  return (
    <>
      <Banner title="Maintenance on Sunday">Deploys pause between 02:00 and 03:00.</Banner>
      <Banner variant="warning" title="Your trial ends soon" action={<Button size="sm">Upgrade</Button>}>
        3 days left.
      </Banner>
      <Banner variant="error" title="Payment failed">
        Update your card to keep your plan.
      </Banner>
      <Banner variant="neutral" size="sm">
        This project is read-only.
      </Banner>
    </>
  );
}
