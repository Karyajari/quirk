import { Button, LinkButton } from '@quirk-ui/react/button';
import { ClipboardText } from '@quirk-ui/react/clipboard-text';
import { CodeBlock } from '@quirk-ui/react/code-block';
import { Text } from '@quirk-ui/react/text';
import { colors, space, type } from '@quirk-ui/react/tokens.stylex';
import * as stylex from '@stylexjs/stylex';
import { createFileRoute } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { staticFunctionMiddleware } from '@tanstack/start-static-server-functions';
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { codeToHtml } from 'shiki';
import { HueDial } from '@/components/hue-dial';
import { Logo } from '@/components/logo';
import { PageLink } from '@/components/page-link';
import { ReleaseForm } from '@/components/release-form';
import { ThemeMenu } from '@/components/theme-menu';
import { brandAt } from '@/lib/brand-hue';
import { navigationSections } from '@/lib/navigation';
import { source } from '@/lib/source';

const WIDE = '@media (min-width: 900px)';
const REDUCED = '@media (prefers-reduced-motion: reduce)';

const rise = stylex.keyframes({ from: { opacity: 0, translate: '0 0.45em', filter: 'blur(6px)' } });
// These two follow the scroll position: 0% is when the block enters the screen from below.
const pullApart = stylex.keyframes({ '0%, 12%': { translate: '0 -72px', opacity: 0 }, '40%, 100%': { translate: '0 0', opacity: 1 } });
const print = stylex.keyframes({ '0%, 12%': { clipPath: 'inset(0 100% 0 0)' }, '38%, 100%': { clipPath: 'inset(0 0 0 0)' } });

const styles = stylex.create({
  // Pieces that arrive from the side must not widen the page.
  root: { overflowX: 'clip' },
  page: { boxSizing: 'border-box', maxWidth: 1200, marginInline: 'auto', paddingInline: { default: 20, [WIDE]: 40 }, color: colors['--quirk-text'] },
  bar: { display: 'flex', alignItems: 'center', gap: space['--quirk-space-2'], height: 72 },
  brand: { display: 'inline-flex', alignItems: 'center', gap: space['--quirk-space-2'], marginInlineEnd: 'auto', fontSize: type['--quirk-text-lg'], fontWeight: 600 },
  hero: { display: 'grid', gridTemplateColumns: { default: 'minmax(0, 1fr)', [WIDE]: 'minmax(0, 1fr) 320px' }, alignItems: 'center', gap: { default: 48, [WIDE]: 72 }, paddingBlock: { default: 40, [WIDE]: 56 } },
  title: { margin: 0, maxWidth: 680, fontSize: 'clamp(40px, 6.2vw, 76px)', lineHeight: 1, fontWeight: 600, letterSpacing: '-0.045em', textWrap: 'balance' },
  lead: { maxWidth: 540, margin: 0, marginBlockStart: 24, fontSize: 18, lineHeight: 1.55, color: colors['--quirk-text-subtle'], textWrap: 'pretty' },
  rising: { animationName: { default: rise, [REDUCED]: 'none' }, animationDuration: '0.8s', animationTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)', animationFillMode: 'backwards' },
  word: { display: 'inline-block' },
  delay: (index: number) => ({ animationDelay: `${index * 60}ms` }),
  pulled: { position: 'relative', zIndex: -1, animationName: { default: pullApart, [REDUCED]: 'none' }, animationTimingFunction: 'linear', animationFillMode: 'both', animationTimeline: 'view()' },
  printed: { animationName: { default: print, [REDUCED]: 'none' }, animationTimingFunction: 'linear', animationFillMode: 'both', animationTimeline: 'view()' },
  actions: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: space['--quirk-space-3'], marginBlockStart: 32 },
  dial: { display: 'grid', justifyItems: 'center', gap: space['--quirk-space-4'], width: '100%', maxWidth: { default: 240, [WIDE]: 'none' }, marginInline: 'auto' },
  tokens: { display: 'flex', alignItems: 'center', gap: space['--quirk-space-2'], fontVariantNumeric: 'tabular-nums' },
  figure: { margin: 0 },
  caption: { maxWidth: 640, marginBlockStart: 20, fontSize: type['--quirk-text-base'], lineHeight: 1.6, color: colors['--quirk-text-subtle'], textWrap: 'balance' },
  section: { display: 'grid', gridTemplateColumns: { default: 'minmax(0, 1fr)', [WIDE]: 'minmax(0, 5fr) minmax(0, 7fr)' }, alignItems: 'start', gap: { default: 32, [WIDE]: 72 }, marginBlockStart: { default: 96, [WIDE]: 144 } },
  heading: { margin: 0, fontSize: 'clamp(28px, 3.2vw, 38px)', lineHeight: 1.12, fontWeight: 600, letterSpacing: '-0.03em', textWrap: 'balance' },
  text: { margin: 0, marginBlockStart: 16, maxWidth: 480, fontSize: type['--quirk-text-lg'], lineHeight: 1.6, color: colors['--quirk-text-subtle'], textWrap: 'pretty' },
  link: { color: colors['--quirk-text-link'], textUnderlineOffset: 3 },
  stack: { position: 'relative', zIndex: 0, display: 'grid', gap: space['--quirk-space-4'], minWidth: 0 },
  pair: { display: 'flex', flexWrap: 'wrap', gap: 40, marginBlockStart: 32 },
  sample: { display: 'grid', justifyItems: 'start', gap: space['--quirk-space-3'], margin: 0 },
  // The same edit as the one in the code next to it.
  edited: { borderRadius: 0, boxShadow: { default: `4px 4px 0 ${colors['--quirk-text']}`, ':focus-visible': `0 0 0 2px ${colors['--quirk-base']}, 0 0 0 4px ${colors['--quirk-brand']}` } },
  error: { margin: 0, fontFamily: type['--quirk-font-mono'], fontSize: type['--quirk-text-sm'], lineHeight: 1.55, color: colors['--quirk-text-danger'], overflowWrap: 'anywhere' },
  index: { marginBlockStart: { default: 96, [WIDE]: 144 } },
  groups: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 32, marginBlockStart: 40 },
  group: { margin: 0, fontSize: type['--quirk-text-base'], lineHeight: '20px', fontWeight: 300, color: colors['--quirk-text-subtle'] },
  list: { display: 'grid', gap: 2, margin: 0, marginBlockStart: 8, padding: 0, listStyleType: 'none' },
  item: { display: 'block', paddingBlock: 4, fontSize: type['--quirk-text-lg'], color: { default: colors['--quirk-text'], ':hover': colors['--quirk-text-link'] }, textDecoration: 'none', outlineColor: colors['--quirk-brand'] },
  footer: { display: 'grid', gridTemplateColumns: { default: 'minmax(0, 1fr)', [WIDE]: 'minmax(0, 1fr) auto' }, gap: 32, marginBlockStart: { default: 96, [WIDE]: 144 }, paddingBlock: 40, borderTopWidth: 1, borderTopStyle: 'solid', borderTopColor: colors['--quirk-line'], fontSize: type['--quirk-text-base'], color: colors['--quirk-text-subtle'] },
  about: { display: 'grid', justifyItems: 'start', gap: space['--quirk-space-3'], color: colors['--quirk-text'] },
  credit: { margin: 0, maxWidth: 420, lineHeight: 1.6, color: colors['--quirk-text-subtle'] },
  footerLinks: { display: 'flex', flexWrap: 'wrap', alignContent: 'start', gap: 24 },
  maker: { gridColumnStart: 1, gridColumnEnd: -1 },
  quiet: { color: { default: colors['--quirk-text-subtle'], ':hover': colors['--quirk-text'] }, textDecoration: 'none' },
});

const samples = {
  eject: { language: 'bash', code: '$ npx @quirk-ui/cli eject button\nWrote src/components/quirk/button.tsx' },
  edit: {
    language: 'diff',
    code: `   primary: {
+    borderRadius: 0,
     boxShadow: {
-      default: \`0 0 0 1px color-mix(…), inset 0 1px 0 0 color-mix(…)\`,
+      default: \`4px 4px 0 \${colors['--quirk-text']}\`,
       ':focus-visible': \`0 0 0 2px …, 0 0 0 4px \${colors['--quirk-brand']}\`,
     },
   },`,
  },
  typo: { language: 'tsx', code: '<Button variant="primry">Save</Button>' },
  nameless: { language: 'tsx', code: '<Button shape="square" icon={<CopyIcon />} />' },
} as const;

type SampleName = keyof typeof samples;

const getHome = createServerFn().middleware([staticFunctionMiddleware]).handler(async () => {
  const highlighted = await Promise.all(
    Object.entries(samples).map(async ([name, { code, language }]) => [
      name,
      await codeToHtml(code, { lang: language, structure: 'inline', themes: { light: 'github-light-default', dark: 'github-dark-default' }, defaultColor: 'light-dark()' }),
    ]),
  );
  return {
    groups: navigationSections(source.getPageTree().children).flatMap(({ label, groups }) => (label === 'Components' ? groups : [])),
    html: Object.fromEntries(highlighted) as Record<SampleName, string>,
  };
});

export const Route = createFileRoute('/')({ loader: () => getHome(), staleTime: Infinity, component: Home });

function Sample({ name, title, copyable = false }: { name: SampleName; title?: ReactNode; copyable?: boolean }) {
  const { html } = Route.useLoaderData();
  return (
    <CodeBlock code={samples[name].code} title={title} copyable={copyable}>
      <span dangerouslySetInnerHTML={{ __html: html[name] }} />
    </CodeBlock>
  );
}

function Home() {
  const { groups } = Route.useLoaderData();
  const [turn, setTurn] = useState(0);
  const dial = useRef<{ reset: () => void }>(null);
  const { brand, linkInDark } = brandAt(turn);
  const link = `light-dark(${brand}, ${linkInDark})`;
  // On the root element, so popups at the end of the page follow too.
  useEffect(() => {
    if (turn === 0) return;
    const root = document.documentElement;
    root.style.setProperty('--quirk-brand', brand);
    root.style.setProperty('--quirk-text-link', link);
    return () => {
      root.style.removeProperty('--quirk-brand');
      root.style.removeProperty('--quirk-text-link');
    };
  }, [turn, brand, link]);

  return (
    <div {...stylex.props(styles.root)}>
      <div {...stylex.props(styles.page)}>
        <header {...stylex.props(styles.bar)}>
          <span {...stylex.props(styles.brand)}>
            <Logo size={24} /> Quirk UI
          </span>
          <LinkButton variant="ghost" render={<PageLink href="/docs/gallery" />}>
            Gallery
          </LinkButton>
          <LinkButton variant="ghost" render={<PageLink href="/docs" />}>
            Docs
          </LinkButton>
          <ThemeMenu />
        </header>
        <main>
          <section {...stylex.props(styles.hero)}>
            <div>
              <h1 {...stylex.props(styles.title)}>
                {'React components for product interfaces'.split(' ').map((word, index) => (
                  <Fragment key={word}>
                    <span {...stylex.props(styles.word, styles.rising, styles.delay(index))}>{word}</span>{' '}
                  </Fragment>
                ))}
              </h1>
              <p {...stylex.props(styles.lead, styles.rising, styles.delay(6))}>Typed, accessible and styled with StyleX. Install them from npm, change the theme with CSS variables, and copy the source of any component you want to edit.</p>
              <div {...stylex.props(styles.actions, styles.rising, styles.delay(8))}>
                <LinkButton variant="primary" size="lg" render={<PageLink href="/docs/installation" />}>
                  Get started
                </LinkButton>
                <ClipboardText size="lg" text="npm install @quirk-ui/react" />
              </div>
            </div>
            <div {...stylex.props(styles.dial)}>
              <HueDial ref={dial} turn={turn} onTurn={setTurn} />
              <div {...stylex.props(styles.tokens)}>
                <ClipboardText size="sm" text={`--quirk-brand: ${brand}`} value={`:root {\n  --quirk-brand: ${brand};\n  --quirk-text-link: ${link};\n}`} labels={{ copy: 'Copy the tokens' }} />
                <Button variant="ghost" size="sm" disabled={turn === 0} onClick={() => dial.current?.reset()}>
                  Reset
                </Button>
              </div>
            </div>
          </section>

          <figure {...stylex.props(styles.figure)}>
            <ReleaseForm />
            <figcaption {...stylex.props(styles.caption)}>Every control here comes from the package and works, so try them. Two tokens set the colour of all of it.</figcaption>
          </figure>

          <section {...stylex.props(styles.section)}>
            <div>
              <h2 {...stylex.props(styles.heading)}>When a prop is not enough, take the source</h2>
              <p {...stylex.props(styles.text)}>
                One command copies a component into your project. Edit anything in it. Your copy still follows your tokens and works with the components you left in the package.{' '}
                <PageLink href="/docs/cli" {...stylex.props(styles.link)}>
                  Read the CLI guide
                </PageLink>
              </p>
              <div {...stylex.props(styles.pair)}>
                <div {...stylex.props(styles.sample)}>
                  <Text variant="secondary">From the package</Text>
                  <Button variant="primary">Save</Button>
                </div>
                <div {...stylex.props(styles.sample)}>
                  <Text variant="secondary">After this edit</Text>
                  <Button variant="primary" sx={styles.edited}>
                    Save
                  </Button>
                </div>
              </div>
            </div>
            <div {...stylex.props(styles.stack)}>
              <Sample name="eject" />
              <div {...stylex.props(styles.pulled)}>
                <Sample name="edit" title="src/components/quirk/button.tsx" />
              </div>
            </div>
          </section>

          <section {...stylex.props(styles.section)}>
            <div>
              <h2 {...stylex.props(styles.heading)}>Mistakes stop at the compiler</h2>
              <p {...stylex.props(styles.text)}>Variants, sizes and token names are typed. So are names for screen readers: an icon button without one does not compile.</p>
            </div>
            <div {...stylex.props(styles.stack)}>
              <Sample name="typo" />
              <p {...stylex.props(styles.error, styles.printed)}>
                {`Type '"primry"' is not assignable to type '"destructive" | "ghost" | "outline" | "primary" | "secondary" | "secondary-destructive" | undefined'. Did you mean '"primary"'?`}
              </p>
              <Sample name="nameless" />
              <p {...stylex.props(styles.error, styles.printed)}>{`Property ''aria-labelledby'' is missing in type '{ shape: "square"; icon: Element; }' but required in type '{ 'aria-labelledby': string; }'.`}</p>
            </div>
          </section>

          <section {...stylex.props(styles.index)}>
            <h2 {...stylex.props(styles.heading)}>{groups.reduce((total, { pages }) => total + pages.length, 0)} components</h2>
            <div {...stylex.props(styles.groups)}>
              {groups.map(({ label, pages }) => (
                <div key={label}>
                  <h3 {...stylex.props(styles.group)}>{label}</h3>
                  <ul {...stylex.props(styles.list)}>
                    {pages.map(({ title, url }) => (
                      <li key={url}>
                        <PageLink href={url} {...stylex.props(styles.item)}>
                          {title}
                        </PageLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </main>
        <footer {...stylex.props(styles.footer)}>
          <div {...stylex.props(styles.about)}>
            <span {...stylex.props(styles.brand)}>
              <Logo /> Quirk UI
            </span>
            <p {...stylex.props(styles.credit)}>
              The look is derived from{' '}
              <a href="https://kumo-ui.com" {...stylex.props(styles.link)}>
                Kumo
              </a>
              , the design system of Cloudflare. Both are MIT licensed.
            </p>
          </div>
          <nav aria-label="Footer" {...stylex.props(styles.footerLinks)}>
            <PageLink href="/docs/installation" {...stylex.props(styles.quiet)}>
              Installation
            </PageLink>
            <PageLink href="/docs/theming" {...stylex.props(styles.quiet)}>
              Theming
            </PageLink>
            <PageLink href="/docs/cli" {...stylex.props(styles.quiet)}>
              CLI
            </PageLink>
            <a href="/llms.txt" {...stylex.props(styles.quiet)}>
              llms.txt
            </a>
          </nav>
          <p {...stylex.props(styles.credit, styles.maker)}>
            Created with ❤️ by{' '}
            <a href="https://karyajari.id" {...stylex.props(styles.link)}>
              Karyajari.id
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
