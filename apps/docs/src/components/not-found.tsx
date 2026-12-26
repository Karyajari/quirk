import { LinkButton } from '@quirk-ui/react/button';
import { Text } from '@quirk-ui/react/text';
import { space } from '@quirk-ui/react/tokens.stylex';
import * as stylex from '@stylexjs/stylex';
import { PageLink } from './page-link';

const styles = stylex.create({
  root: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: space['--quirk-space-6'], paddingBlock: 160, paddingInline: space['--quirk-space-6'] },
});

export function NotFound() {
  return (
    <div {...stylex.props(styles.root)}>
      <Text variant="heading1">Page not found</Text>
      <LinkButton render={<PageLink href="/docs" />}>Open the docs</LinkButton>
    </div>
  );
}
