import { createFileRoute } from '@tanstack/react-router';
import { serveMarkdown } from '@/lib/serve-markdown';

export const Route = createFileRoute('/llms-full.txt')({ server: { handlers: { GET: serveMarkdown } } });
