import { Fragment } from 'react';
import { IntentLink } from '@/components/ui/intent-link';
import { ARTICLE_END_HEADINGS, type OutlineItem } from '@/lib/article-outline';
import type { ArticleLinkEntry } from '@/lib/backlinks';
import type { CompanyLink } from '@/lib/company-page-links';

/**
 * The article's navigation blocks: curated forward links ("See also",
 * from the module frontmatter) and derived backlinks ("Linked from",
 * computed at build time by inverting the wiki's internal link graph,
 * lib/backlinks.ts). The shared article template renders both;
 * per-article MDX must never hand-write these headings
 * (architecture.md section 6b).
 *
 * Entries carry registry data verbatim: the target's title as the link
 * label (it must match the destination's h1) and its one-line summary.
 * An empty list renders nothing at all: an article with no inbound links
 * omits "Linked from" entirely rather than showing an empty or
 * apologetic section, and "See also" stays absent until
 * the article declares one.
 *
 * One muted line under "See also" links the companies the prose names that
 * have a page of their own. It is a line, not a section, so it takes no
 * heading and no entry in the contents rail.
 */

interface ArticleLinkSectionProps {
  heading: OutlineItem;
  section: 'see-also' | 'linked-from';
  entries: readonly ArticleLinkEntry[];
}

function ArticleLinkSection({
  heading,
  section,
  entries,
}: ArticleLinkSectionProps) {
  if (entries.length === 0) return null;

  return (
    <section
      aria-labelledby={heading.id}
      data-section={section}
      className="mt-16"
    >
      <h2 id={heading.id} className="section-h2">
        {heading.text}
      </h2>
      <ul className="mt-6 list-none space-y-6">
        {entries.map((entry) => (
          <li key={entry.key} data-article-key={entry.key}>
            <IntentLink
              href={entry.href}
              data-brand-control-id="control:link-focus"
              className="break-words font-sans text-base font-medium leading-snug text-text underline decoration-border-strong underline-offset-[3px] transition-colors hover:decoration-text"
            >
              {entry.title}
            </IntentLink>
            <p className="mt-1 font-sans text-sm leading-relaxed text-text-dim">
              {entry.summary}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SeeAlso({ entries }: { entries: readonly ArticleLinkEntry[] }) {
  return (
    <ArticleLinkSection
      heading={ARTICLE_END_HEADINGS.seeAlso}
      section="see-also"
      entries={entries}
    />
  );
}

export function CompaniesInGuide({ companies }: { companies: readonly CompanyLink[] }) {
  if (companies.length === 0) return null;
  return (
    <p data-section="companies" className="meta-line mt-8">
      Companies in this guide:{' '}
      {companies.map(({ name, href }, index) => (
        <Fragment key={href}>
          {index > 0 ? ', ' : null}
          <IntentLink href={href} data-brand-control-id="control:link-focus">
            {name}
          </IntentLink>
        </Fragment>
      ))}
    </p>
  );
}

export function LinkedFrom({ entries }: { entries: readonly ArticleLinkEntry[] }) {
  return (
    <ArticleLinkSection
      heading={ARTICLE_END_HEADINGS.linkedFrom}
      section="linked-from"
      entries={entries}
    />
  );
}
