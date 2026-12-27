import type { ReactNode } from 'react';
import { PageTrail } from '@/components/article/breadcrumbs';
import { PageHeader } from '@/components/data-page/page-header';
import { CompanyLogo } from '@/components/market-map/company-logo';
import { CompanyRecord } from '@/components/market-map/company-card';
import { IntentLink } from '@/components/ui/intent-link';
import type { CompanyBrief } from '@/data/schemas/company-brief';
import {
  BRIEF_SECTIONS,
  articlesLead,
  briefArticles,
  briefCompany,
  briefSectionTitle,
  briefSources,
  companyPagePath,
  summaryParts,
  type BriefSectionId,
  type BriefSource,
} from '@/lib/company-brief-page';
import { citationMeta } from '@/data/citations';
import { materialAttributes } from '@/lib/site-materials';
import { COMPANIES_LABEL, COMPANIES_PATH } from '@/lib/company-pages';
import { COMPANY_PAGE_SECTION } from '@/lib/site-sections';
import { listedCompanyIds } from '@/lib/listed-companies';
import { companyEntity, webPageJsonLd } from '@/lib/structured-data';

/**
 * A short company profile: the company's robots, models and results as the
 * wiki's articles report them, with numbered sources; the market map's
 * record of the company; and the articles that name it. Same frame, header,
 * section rhythm and link styles as the filing-based profile
 * (app/companies/[slug]/page.tsx).
 */

/** Where a source sits in the summary's numbered list. */
function sourceAnchor(id: string): string {
  return `source-${id}`;
}

function Section({
  id,
  title,
  lead,
  children,
}: {
  id: BriefSectionId;
  title: string;
  lead?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} data-brief-section={id} className="mt-16 scroll-mt-24">
      <h2 id={`${id}-heading`} className="section-h2">
        {title}
      </h2>
      {lead ? <p className="section-lead mt-3">{lead}</p> : null}
      {children}
    </section>
  );
}

/**
 * Sources cited together, as superscript numbers one space apart, each
 * linked to its entry in the list. Any punctuation that follows the run
 * stays on its line with it.
 */
function SourceMarks({ ids, numbers, after }: { ids: string[]; numbers: ReadonlyMap<string, number>; after: string }) {
  return (
    <span className="whitespace-nowrap">
      {ids.map((id, index) => {
        const number = numbers.get(id)!;
        return (
          <span key={`${id}-${index}`}>
            {index > 0 ? ' ' : null}
            <sup data-brief-cite={id} className="cite-mark">
              <a href={`#${sourceAnchor(id)}`} aria-label={`Source ${number}`} data-brand-control-id="control:link-focus">
                {number}
              </a>
            </sup>
          </span>
        );
      })}
      {after}
    </span>
  );
}

/** A summary paragraph with its citation tokens set as numbered marks. */
function SummaryParagraph({ paragraph, numbers }: { paragraph: string; numbers: ReadonlyMap<string, number> }) {
  const parts = summaryParts(paragraph);
  const nodes: ReactNode[] = [];
  for (let index = 0; index < parts.length; index += 1) {
    const part = parts[index];
    if (part.kind === 'text') {
      nodes.push(part.text);
      continue;
    }
    // Punctuation written after the citation ("word [[id]].") joins the
    // marks, so a line never starts with a full stop.
    const next = parts[index + 1];
    const punctuation = next?.kind === 'text' ? (/^[.,;:!?]+/.exec(next.text)?.[0] ?? '') : '';
    if (punctuation && next?.kind === 'text') parts[index + 1] = { kind: 'text', text: next.text.slice(punctuation.length) };
    nodes.push(<SourceMarks key={index} ids={part.ids} numbers={numbers} after={punctuation} />);
  }
  return <p className="max-w-[44rem] font-sans text-[16px] leading-[1.6] text-text">{nodes}</p>;
}

/**
 * The summary's numbered sources, set as the market record's Sources list
 * below them is (components/market-map/company-card.tsx), so the page's two
 * source lists read alike: the number, the linked title, then the authors,
 * venue and year with the source's host.
 */
function SourceList({ sources }: { sources: readonly BriefSource[] }) {
  return (
    <>
      <h3
        id="summary-sources"
        className="mt-12 max-w-[44rem] border-b border-border-strong pb-2 section-h3"
      >
        Sources
      </h3>
      <ol aria-labelledby="summary-sources" className="max-w-[44rem] font-sans text-[14px] leading-5">
        {sources.map(({ id, number, citation }) => (
          <li
            key={id}
            id={sourceAnchor(id)}
            data-brief-source={id}
            className="grid scroll-mt-24 grid-cols-[1.5rem_minmax(0,1fr)] py-2"
          >
            <span className="font-mono text-[13px] tabular-nums text-text-dim">{number}</span>
            <span className="min-w-0">
              <a
                href={citation.url}
                target="_blank"
                rel="noopener noreferrer"
                data-brand-control-id="control:link-focus"
                className="ink-link [overflow-wrap:anywhere]"
              >
                {citation.title}
              </a>
              <span className="mt-0.5 block text-[13px] text-text-dim [overflow-wrap:anywhere]">
                {citationMeta(citation)} · {new URL(citation.url).host.replace(/^www\./, '')}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}

export function CompanyBriefPage({ brief, description }: { brief: CompanyBrief; description: string }) {
  const company = briefCompany(brief);
  const path = companyPagePath(brief.slug);
  const sources = briefSources(brief);
  const numbers = new Map(sources.map((source) => [source.id, source.number]));
  const articles = briefArticles(brief);
  return (
    <div
      data-page-frame="frame:map"
      className="sheet sheet-wide sheet-masthead"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: webPageJsonLd({
            path,
            name: company.name,
            description,
            lastReviewed: brief.asOf,
            mainEntity: companyEntity(path, company, { printsRecord: true }),
          }),
        }}
      />
      <PageTrail
        items={[
          { label: 'Home', href: '/' },
          { label: COMPANIES_LABEL, href: COMPANIES_PATH },
          { label: company.name, href: path },
        ]}
      />
      <div data-pagefind-body {...materialAttributes('paper')} className="material-paper">
        <PageHeader
          title={company.name}
          lead={brief.lead}
          asOf={brief.asOf}
          section={COMPANY_PAGE_SECTION}
          anchors={BRIEF_SECTIONS.map((section) => ({ id: section.id, label: section.label }))}
        />

        <Section id="summary" title={briefSectionTitle('summary', company.name)}>
          <div className="mt-3 space-y-4">
            {brief.summary.map((paragraph, index) => (
              <SummaryParagraph key={index} paragraph={paragraph} numbers={numbers} />
            ))}
          </div>
          <SourceList sources={sources} />
        </Section>

        <Section
          id="record"
          title={briefSectionTitle('record', company.name)}
          lead={
            <>
              The{' '}
              <a className="ink-link" data-brand-control-id="control:link-focus" href={`/market-map/#company-${company.id}`}>
                market map
              </a>
              ’s entry for {company.name}: its latest round, its facts and the sources they rest on.
            </>
          }
        >
          <div className="mt-8">
            <CompanyLogo company={company} preset="sheet" fallback="none" />
            {/* From 1024 px the round and the company sit side by side; the
                sources and the logo credit run under both. */}
            <div className="max-w-[44rem] lg:grid lg:max-w-none lg:grid-cols-2 lg:items-start lg:gap-x-16 lg:[&>p]:col-span-2 lg:[&>section:last-of-type]:col-span-2">
              <CompanyRecord
                company={company}
                headingId="record"
                headingLevel="h3"
                listed={listedCompanyIds().includes(company.id)}
              />
            </div>
          </div>
        </Section>

        <Section
          id="articles"
          title={briefSectionTitle('articles', company.name)}
          lead={articlesLead(articles.length, company.name)}
        >
          {articles.length > 0 ? (
            <ul className="mt-6 grid list-none gap-x-12 gap-y-6 sm:grid-cols-2 xl:grid-cols-3">
              {articles.map((article) => (
                <li key={article.href} data-brief-article={`${article.domain}/${article.slug}`}>
                  <IntentLink
                    href={article.href}
                    data-brand-control-id="control:link-focus"
                    className="break-words font-sans text-[15px] font-medium leading-snug ink-link"
                  >
                    {article.title}
                  </IntentLink>
                  <p className="mt-1 font-sans text-[14px] leading-relaxed text-text-dim">{article.summary}</p>
                </li>
              ))}
            </ul>
          ) : null}
        </Section>
      </div>
    </div>
  );
}
