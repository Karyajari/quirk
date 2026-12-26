import { Link } from '@quirk-ui/react/link';
import { Text } from '@quirk-ui/react/text';

export default function Example() {
  return (
    <Text>
      Read the <Link href="#">installation guide</Link>, see <Link variant="plain" href="#">all components</Link> or visit{' '}
      <Link external href="https://stylexjs.com">
        StyleX
      </Link>
      .
    </Text>
  );
}
