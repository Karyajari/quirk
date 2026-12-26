import { Card, CardBody, CardHeader } from '@quirk-ui/react/card';
import { Text } from '@quirk-ui/react/text';

export default function Example() {
  return (
    <Card style={{ maxWidth: 360 }}>
      <CardHeader>Usage</CardHeader>
      <CardBody>
        <Text variant="heading3">12,480 requests</Text>
        <Text variant="secondary">Up 8% from last week.</Text>
      </CardBody>
    </Card>
  );
}
