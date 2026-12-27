import * as stylex from '@stylexjs/stylex';
import { Button } from '@quirk-ui/react/button';
import { colors } from '@quirk-ui/react/tokens.stylex';
import { Gallery } from './gallery';
import { Button as EjectedButton } from './quirk/button';

const greenTheme = stylex.createTheme(colors, { '--quirk-brand': 'rgb(0, 128, 0)' });

const styles = stylex.create({
  wide: { paddingInline: 40 },
  // The same declarations the library uses at rest. They must not outrank its state styles.
  modes: { color: 'light-dark(rgb(1, 1, 1), rgb(2, 2, 2))' },
  collide: { opacity: 1, cursor: 'pointer', backgroundColor: colors['--quirk-base'] },
});

export function Demo() {
  return (
    <main {...stylex.props(styles.collide)}>
      <Button id="npm" variant="primary">Save</Button>
      <EjectedButton id="ejected" variant="primary">Save</EjectedButton>
      <Button id="npm-secondary">Save</Button>
      <EjectedButton id="ejected-secondary">Save</EjectedButton>
      <Button id="disabled" disabled>Save</Button>
      <Button id="sx" sx={styles.wide}>Save</Button>
      <div {...stylex.props(greenTheme)}>
        <Button id="themed" variant="primary">Save</Button>
        <EjectedButton id="ejected-themed" variant="primary">Save</EjectedButton>
      </div>
      <div style={{ '--quirk-brand': 'rgb(1, 2, 3)' } as React.CSSProperties}>
        <Button id="css-var" variant="primary">Save</Button>
      </div>
      <div data-mode="dark">
        <Button id="dark" sx={styles.modes}>Save</Button>
      </div>
      <Gallery />
    </main>
  );
}
