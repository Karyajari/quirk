import { docsLlms } from './source';

/** Handler for `llms.txt`, `llms-full.txt` and the Markdown of a page, such as `/docs/components/button.md`. */
export async function serveMarkdown({ request }: { request: Request }) {
  return (await docsLlms.serve(new URL(request.url).pathname)) ?? new Response(null, { status: 404 });
}
