import { createFileRoute } from '@tanstack/react-router';
import { serveMarkdown } from '@/lib/serve-markdown';

export const Route = createFileRoute('/docs/{$}.md')({ server: { handlers: { GET: serveMarkdown } } });
