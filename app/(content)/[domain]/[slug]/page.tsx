import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ComponentType } from 'react';
import { ArticleHeader } from '@/components/article/article-header';
import { ArticleToc } from '@/components/article/article-toc';
import { CitationNumbersProvider } from '@/components/article/citation-numbers';
import { ARTICLE_END_HEADINGS, ARTICLE_START_ID, articleOutline } from '@/lib/article-outline';
import { ArticleEnd } from '@/components/article/article-end';
import { MathStylesheet } from '@/components/article/math-stylesheet';
import { LinkedFrom, SeeAlso } from '@/components/article/article-links';
import { Breadcrumbs, breadcrumbJsonLd } from '@/components/article/breadcrumbs';
import { References } from '@/components/article/references';
import { getCitation } from '@/data/citations';
import { DOMAIN_META, getModule, modules, publishedModules } from '@/data/modules';
import type { ModuleFrontmatter } from '@/data/schemas/module';
import { publishedBacklinkGraph, resolveArticleEntries } from '@/lib/backlinks';
import { materialAttributes } from '@/lib/site-materials';
import { articleDateModified, articleDatePublished } from '@/lib/content-dates';
import { moduleSource } from '@/lib/module-source';
import { countWordsInMdxSource, readingTimeMinutes } from '@/lib/reading-time';
import { articleOpenGraph, articleTwitter } from '@/lib/og-cards';
import { referencesInPrintOrder } from '@/lib/reference-order';
import { inlineCitationIds, moduleBody, resolveReferences } from '@/lib/references';
import { validateClientRegistries } from '@/lib/registry-validation';
import { articleJsonLd, articleSeoProfile } from '@/lib/seo';

// Fully static: only published modules get routes. Drafts (and everything
// else) fall through to 404: drafts must never resolve.
export const dynamicParams = false;

export function generateStaticParams(): Array<{ domain: string; slug: string }> {
  // The data registries client widgets render are plain typed rows (a
  // module-scope zod parse would ship zod to the browser); their schemas
  // run here, on the server, so a malformed row still fails the build.
  validateClientRegistries();
  return publishedModules().map((m) => ({ domain: m.domain, slug: m.slug }));
}

type Params = Promise<{ domain: string; slug: string }>;

type CompiledMdx = {
  default: ComponentType;
  frontmatter?: ModuleFrontmatter;
  /** Exported by lib/rehype-math-flag.mjs when the body typesets math. */
  usesMath?: boolean;
};

/**
 * Loads the compiled MDX for a published module. The template-literal import
 * is a build-time context over content/; only params emitted by
 * generateStaticParams ever reach it. The cast is required because
 * TypeScript cannot analyze dynamic template imports.
 */
async function loadModule(domain: string, slug: string): Promise<CompiledMdx | null> {
  const entry = getModule(domain, slug);
  if (!entry || entry.status !== 'published') return null;
  const mod = (await import(`@/content/${domain}/${slug}.mdx`)) as CompiledMdx;
  return mod;
}

/**
 * The article's raw MDX source. Reading it at prerender time is safe:
 * check 3 of the prebuild validator guarantees a content file exists for
 * every published module, and this template only runs for published
 * routes. The source feeds two derivations: the References entries (which
 * inline <Cite> ids the body uses) and the header's reading-time estimate
 * (the prose word count).
 */
/**
 * Reading times measured at build time against each article's rendered
 * `.prose` region (scripts/measure-reading-times.ts) and written to
 * data/reading-times.json. Storing the measured values in a data file is
 * what lets the exact rendered count reach the header at all: a Server
 * Component cannot render its own tree to markup (Next bans react-dom/
 * server here), and reading the value at render time means the HTML and
 * the RSC flight payload always agree, so hydration never reverts it.
 * Returns an empty map until the first measurement run; the template then
 * falls back to the MDX-source prose estimate (lib/reading-time.ts).
 */
type ReadingTimeRecord = Record<string, { words: number; minutes: number }>;
let cachedReadingTimes: ReadingTimeRecord | null = null;
function readingTimes(): ReadingTimeRecord {
  if (cachedReadingTimes) return cachedReadingTimes;
  try {
    cachedReadingTimes = JSON.parse(
      readFileSync(join(process.cwd(), 'data', 'reading-times.json'), 'utf8'),
    ) as ReadingTimeRecord;
  } catch {
    cachedReadingTimes = {};
  }
  return cachedReadingTimes;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { domain, slug } = await params;
  const entry = getModule(domain, slug);
  if (!entry || entry.status !== 'published') return {};
  const mod = await loadModule(domain, slug);
  const publishedTime = articleDatePublished(
    entry.domain,
    entry.slug,
    mod?.frontmatter?.datePublished,
  );
  const modifiedTime = articleDateModified(entry.domain, entry.slug);
  const seo = articleSeoProfile(entry);
  return {
    title: seo.title,
    description: seo.description,
    // Articles are og:type article. A page-level
    // openGraph object replaces the layout's (no deep merge), so the
    // route-relative url and site name are restated here. og:title is
    // declared as the PLAIN article title: the framework would otherwise
    // fill it from the templated document title, leaving the
    // '| Robot Wiki' suffix on the card, and the card title must equal
    // the page's rendered h1. The article's own social
    // card (one distinct PNG per article) travels
    // with this object for the same reason. og:description falls back to
    // this route's description, so the og and twitter pair share one value.
    openGraph: {
      ...articleOpenGraph(entry.domain, entry.slug, entry.title),
      publishedTime,
      modifiedTime,
    },
    twitter: articleTwitter(entry.domain, entry.slug, entry.title),
  };
}

export default async function ModulePage({ params }: { params: Params }) {
  const { domain, slug } = await params;
  const entry = getModule(domain, slug);
  if (!entry || entry.status !== 'published') notFound();

  const mod = await loadModule(domain, slug);
  if (!mod) notFound();
  const Content = mod.default;

  // See also: the curated frontmatter list resolved against the registry.
  // Linked from: this article's inbound edges in the derived link graph
  // (in-prose internal links plus seeAlso edges from other articles).
  // Both render between the prose and the References bibliography; an
  // empty list renders no section at all.
  const seeAlsoEntries = resolveArticleEntries(
    mod.frontmatter?.seeAlso ?? [],
    modules,
  );
  const linkedFromEntries = resolveArticleEntries(
    publishedBacklinkGraph().get(`${domain}/${slug}`) ?? [],
    modules,
  );

  const body = moduleBody(moduleSource(domain, slug));

  // One resolved References list is the single source for
  // both the rendered bibliography and the header's citation count:
  // the two can never drift apart because they share the
  // array. The body scan marks entries declared but never cited inline so
  // they print last, under the "Further reading" heading; the list is in
  // that print order, so the numbers below match the printed entries.
  const references = referencesInPrintOrder(
    resolveReferences(
      mod.frontmatter?.citations ?? [],
      inlineCitationIds(body),
      getCitation,
    ),
  );

  // Reading time, at the documented WORDS_PER_MINUTE rate
  // (lib/reading-time.ts), never hardcoded per article. The value comes from
  // data/reading-times.json: the exact rendered word count of this page's
  // own .prose region, measured at build time by scripts/measure-reading-
  // times.ts. Because it is read at render time, the HTML and the RSC
  // flight payload carry the same number, so hydration never reverts it.
  // Until the first measurement exists the template falls back to a prose
  // estimate counted from the MDX source, which keeps dev and any pre-
  // measure artifact proportional to article length.
  const measured = readingTimes()[`${domain}/${slug}`];
  const wordCount = measured?.words ?? countWordsInMdxSource(body);
  const readingTime =
    measured?.minutes ?? readingTimeMinutes(wordCount);

  // One hairline separates the prose from the generated wiki apparatus
  // (See also / Linked from / References); the apparatus sections divide
  // themselves with spacing and heading hierarchy, not repeated rules, so
  // an article carries at most two full-width rules.
  const hasApparatus =
    seeAlsoEntries.length > 0 ||
    linkedFromEntries.length > 0 ||
    references.length > 0;

  // The breadcrumb trail: Home and the domain are real
  // links (the domain crumb is what makes /<domain>/ reachable from every
  // article), the article itself is the non-linked trailing crumb. The
  // same trail is emitted as BreadcrumbList structured data, with the same
  // trailing-slash hrefs (a consistency fix).
  const breadcrumbTrail = [
    { label: 'Home', href: '/' },
    { label: DOMAIN_META[entry.domain].name, href: `/${entry.domain}/` },
  ];
  const breadcrumbJsonLdItems = [
    { label: 'Home', href: '/' },
    { label: DOMAIN_META[entry.domain].name, href: `/${entry.domain}/` },
    { label: entry.title, href: `/${entry.domain}/${entry.slug}/` },
  ];

  // One number per source, shared by the superscript in the text, its
  // sidenote and its References entry: the position in the one array.
  const citationNumbers = Object.fromEntries(
    references.map(({ citation }, index) => [citation.id, index + 1]),
  );
  const outline = articleOutline(body);
  if (seeAlsoEntries.length) outline.push(ARTICLE_END_HEADINGS.seeAlso);
  if (linkedFromEntries.length) outline.push(ARTICLE_END_HEADINGS.linkedFrom);
  if (references.length) outline.push(ARTICLE_END_HEADINGS.references);

  return (
    // data-pagefind-body scopes the prose search index to the module
    // content (header + body) and excludes the surrounding nav chrome and
    // the generated References bibliography. data-prose-column is the
    // named handle for the article sheet: checks measuring the
    // full-width rules resolve it here instead of by ancestor heuristics.
    // The sheet's grid (contents rail, 960px column, sidenote margin) lives
    // in app/globals.css.
    <article data-prose-column className="pb-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: breadcrumbJsonLd(breadcrumbJsonLdItems),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: articleJsonLd({
            entry,
            datePublished: articleDatePublished(
              domain,
              slug,
              mod.frontmatter?.datePublished,
            ),
            dateModified: articleDateModified(domain, slug),
            readingTimeMinutes: readingTime,
            wordCount,
            // Only sources the prose cites inline; further reading is listed
            // but never cited.
            citations: references
              .filter(({ furtherReading }) => !furtherReading)
              .map(({ citation }) => citation),
          }),
        }}
      />
      {/* The article representative surface declares its material: the
          title sheet, never the prose column. A plain
          block in the same grid cell, so the masthead's layout is
          unchanged and the sealed header source stays as it is. */}
      <div {...materialAttributes('paper')} className="material-paper">
        <ArticleHeader
          entry={entry}
          lastReviewed={mod.frontmatter?.lastReviewed}
          readingTimeMinutes={readingTime}
          citationCount={references.length}
          eyebrow={
            <Breadcrumbs
              variant="eyebrow"
              items={[...breadcrumbTrail, { label: entry.title }]}
            />
          }
        />
      </div>
      <ArticleToc items={outline} startId={ARTICLE_START_ID} />
      {/* The title sheet closes on space, not on a rule; the article's one
          hairline is the apparatus boundary below. */}
      <div
        id={ARTICLE_START_ID}
        data-pagefind-body
        data-article-body
        className="prose article-body"
      >
        <CitationNumbersProvider numbers={citationNumbers}>
          <Content />
        </CitationNumbersProvider>
      </div>
      {hasApparatus ? (
        <hr
          aria-hidden="true"
          data-registration-device
          data-brand-device-id="device:section-rule"
          // The rule starts where the prose column starts, not where the
          // article element starts: the article carries the page gutter, so
          // anchoring to it declared an alignment the rule never had.
          data-brand-anchor-selector="[data-pagefind-body]"
          data-brand-device-edge="left"
          data-brand-anchor-edge="left"
          // The motif names the device it is (a section rule, not a dot
          // grid), with the registry purpose and the mounting module, so
          // the rule reads as purposeful rather than as a bare mark.
          data-brand-motif="section-rule"
          data-brand-purpose="section-start-or-apparatus-boundary"
          data-brand-owner="app/(content)/[domain]/[slug]/page.tsx"
          className="pointer-events-none mt-14 border-border"
        />
      ) : null}
      <SeeAlso entries={seeAlsoEntries} />
      <LinkedFrom entries={linkedFromEntries} />
      <References entries={references} />
      <ArticleEnd entry={entry} />
      {/* KaTeX's stylesheet, on the pages that typeset math only. It renders
          no markup: its stylesheet link is hoisted into the head. */}
      {mod.usesMath ? <MathStylesheet /> : null}
    </article>
  );
}
