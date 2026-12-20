import matter from 'gray-matter';
import { getCitation } from '@/data/citations';
import { publishedModules } from '@/data/modules';
import { arxivPaper, type PaperCitations } from '@/lib/arxiv-search';
import { moduleSource } from '@/lib/module-source';
import { firstCitationSections, resolveReferences } from '@/lib/references';

export const dynamic = 'force-static';

export function GET() {
  const catalogue: PaperCitations = { articles: {}, papers: {}, sources: {} };
  const { articles, papers, sources } = catalogue;
  const published = publishedModules().sort((a, b) => a.title.localeCompare(b.title, 'en'));
  for (const { domain, slug, title, summary } of published) {
    const article = `/${domain}/${slug}/`;
    const { content, data } = matter(moduleSource(domain, slug));
    const sections = firstCitationSections(content);
    const references = resolveReferences(data.citations ?? [], [...sections.keys()], getCitation);
    const seen = new Set<string>();
    for (const { citation, furtherReading } of references) {
      if (furtherReading) continue;
      const direct = arxivPaper(citation.url);
      const paper = direct ?? (citation.arxiv ? arxivPaper(citation.arxiv) : undefined);
      const key = paper?.id ?? citation.url;
      if (seen.has(key)) continue;
      seen.add(key);
      articles[article] ??= { title, summary };
      const records = paper ? papers : sources;
      const entry = records[key] ??= { title: citation.title, citations: [] };
      if (paper && !direct) entry.url = citation.url;
      entry.citations.push({
        article, ref: citation.id,
        section: sections.get(citation.id) || undefined,
        version: paper?.version || undefined,
      });
    }
  }
  return Response.json(catalogue);
}
