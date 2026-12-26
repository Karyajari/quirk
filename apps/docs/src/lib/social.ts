// Set VITE_SITE_URL for the build: crawlers ignore an image whose URL has no host.
const siteUrl: string = import.meta.env.VITE_SITE_URL ?? '';

/** Title, description and link preview of a page. `url` is its path, such as `/docs/theming`. */
export function socialMeta({ title, description = '', url = '' }: { title: string; description?: string; url?: string }) {
  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'Quirk UI' },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:image', content: `${siteUrl}/og${url}/image.png` },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ];
}
