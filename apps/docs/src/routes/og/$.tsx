import { createFileRoute } from '@tanstack/react-router';
import { ImageResponse } from 'takumi-js/response';
import { LogoMark } from '@/components/logo';
import { source } from '@/lib/source';

const home = { title: 'React components for product interfaces', description: 'Typed, accessible and styled with StyleX.' };

/** The preview of `/docs/theming` is at `/og/docs/theming/image.png`, and that of the landing page at `/og/image.png`. */
function findPage(path = '') {
  const [section, ...slugs] = path.split('/').slice(0, -1);
  if (!path.endsWith('image.png')) return;
  if (section === undefined) return home;
  return section === 'docs' ? source.getPage(slugs)?.data : undefined;
}

export const Route = createFileRoute('/og/$')({
  server: {
    handlers: {
      GET: ({ params }) => {
        const page = findPage(params._splat);
        if (!page) return new Response(null, { status: 404 });
        return new ImageResponse(
          <div style={{ display: 'flex', position: 'relative', width: '100%', height: '100%', padding: 72, backgroundColor: '#fbfbfb', color: '#171717', overflow: 'hidden' }}>
            <svg width="500" height="500" viewBox="0 0 24 24" fill="none" style={{ position: 'absolute', right: 24, top: 65 }}>
              <LogoMark accent="#007956" />
            </svg>
            <div style={{ display: 'flex', flexDirection: 'column', width: 590 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 32, fontWeight: 600 }}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
                  <LogoMark accent="#007956" />
                </svg>
                Quirk UI
              </div>
              <div style={{ marginTop: 'auto', fontSize: 68, lineHeight: 1.04, fontWeight: 600, letterSpacing: '-0.045em' }}>{page.title}</div>
              <div style={{ marginTop: 28, fontSize: 32, lineHeight: 1.4, color: '#6b6b6b' }}>{page.description}</div>
            </div>
          </div>,
          { width: 1200, height: 630, headers: { 'cache-control': 'public, max-age=86400' } },
        );
      },
    },
  },
});
