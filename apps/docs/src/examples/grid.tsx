import { Card, CardBody } from '@quirk-ui/react/card';
import { Grid } from '@quirk-ui/react/grid';

export default function Example() {
  return (
    <Grid columns={3} gap="sm" style={{ width: '100%' }}>
      {['One', 'Two', 'Three'].map((name) => (
        <Card key={name}>
          <CardBody>{name}</CardBody>
        </Card>
      ))}
    </Grid>
  );
}
