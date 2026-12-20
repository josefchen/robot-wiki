import { getModule, publishedModules } from '@/data/modules';
import { articleBibliography, cslRecord } from '@/lib/article-bibliography';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return publishedModules().map(({ domain, slug }) => ({ domain, slug }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ domain: string; slug: string }> },
) {
  const { domain, slug } = await params;
  if (getModule(domain, slug)?.status !== 'published') return new Response(null, { status: 404 });
  const { references } = articleBibliography(domain, slug);
  return Response.json(references.map(cslRecord));
}
