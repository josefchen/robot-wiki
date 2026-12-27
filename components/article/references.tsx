import { AuthorList } from '@/components/article/author-list';
import { venueStatesYear } from '@/data/citations';
import { ARTICLE_END_HEADINGS } from '@/lib/article-outline';
import { referenceTitleId } from '@/lib/link-descriptions';
import { referenceGroups } from '@/lib/reference-order';
import type { ResolvedReference } from '@/lib/references';

/**
 * The long form of the inline <Cite> chips: a complete bibliography for one
 * article, derived from the citation registry via lib/references.ts. The
 * shared article template renders this as the last content section of every
 * published article; per-article MDX must never hand-write it
 * (architecture.md section 6b).
 *
 * Entries keep registry data verbatim: title, full author list, year, venue
 * when the registry records one, and a link to the primary source. Absent
 * optional fields render nothing, never a fabricated value.
 * Entries are anchored at #ref-<id> so chips can jump to them. Entries
 * declared in frontmatter but never cited inline follow the cited ones under
 * one "Further reading" heading instead of appearing as silent orphans, and
 * their numbers run on from the cited entries (lib/reference-order.ts).
 */
export function References({ entries, article }: {
  entries: readonly ResolvedReference[];
  article?: { domain: string; slug: string };
}) {
  if (entries.length === 0) return null;
  const { cited, furtherReading } = referenceGroups(entries);

  return (
    <section aria-labelledby={ARTICLE_END_HEADINGS.references.id} className="article-references mt-16">
      <h2 id={ARTICLE_END_HEADINGS.references.id} className="section-h2">
        {ARTICLE_END_HEADINGS.references.text}
      </h2>
      <div data-pagefind-ignore className="mt-2 flex flex-wrap items-center gap-x-6 font-sans text-[16px] print:hidden">
        {article && (
          <>
            <a
              className="ink-link inline-flex min-h-11 items-center"
              data-brand-control-id="control:link-focus"
              data-download-references=""
              href={`/${article.domain}/${article.slug}/references.json`}
              download={`robot-wiki-${article.slug}.json`}
            >
              Download {entries.length} sources (CSL JSON)
            </a>
            <a
              className="ink-link inline-flex min-h-11 items-center"
              data-brand-control-id="control:link-focus"
              data-article-markdown=""
              href={`/${article.domain}/${article.slug}.md`}
            >
              Markdown
            </a>
          </>
        )}
        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2">
          <input type="checkbox" data-reference-addresses className="size-4 accent-ink" />
          Show all web addresses in full
        </label>
      </div>
      {cited.length > 0 ? (
        <ol className="mt-6 list-none space-y-3">
          {cited.map((entry, index) => (
            <ReferenceEntry key={entry.citation.id} entry={entry} number={index + 1} />
          ))}
        </ol>
      ) : null}
      {furtherReading.length > 0 ? (
        <>
          {/* The article's h3 role: DM Sans 600 at 16px, sentence case,
              untracked. One heading marks the whole group, so the page
              carries no repeated tracked-capitals label for it. */}
          <h3 className="mt-8 font-display text-[16px] font-semibold leading-[1.4] text-text">
            Further reading
          </h3>
          <ol start={cited.length + 1} className="mt-3 list-none space-y-3">
            {furtherReading.map((entry, index) => (
              <ReferenceEntry
                key={entry.citation.id}
                entry={entry}
                number={cited.length + index + 1}
              />
            ))}
          </ol>
        </>
      ) : null}
    </section>
  );
}

function ReferenceEntry({
  entry: { citation, furtherReading },
  number,
}: {
  entry: ResolvedReference;
  number: number;
}) {
  return (
    <li
      id={`ref-${citation.id}`}
      data-reference-id={citation.id}
      // Which group the entry belongs to, exposed so a sweep can read the
      // further-reading set without sniffing the heading's words.
      data-further-reading={furtherReading ? 'true' : 'false'}
      tabIndex={-1}
      className="relative grid grid-cols-[3ch_minmax(0,1fr)] gap-x-2 py-1 sm:gap-x-3"
    >
      <span
        aria-hidden="true"
        className="pt-px font-sans text-[14px] leading-relaxed text-text-dim tabular-nums"
      >
        {number}
      </span>
      <div className="min-w-0">
        <div className="font-sans leading-snug">
          <a
            id={referenceTitleId(citation.id)}
            href={citation.url}
            target="_blank"
            rel="noopener noreferrer"
            data-brand-control-id="control:link-focus"
            data-reference-source-link
            // Ink with a 1px underline, like every prose link. Internal
            // index rows (See also, Linked from) carry no underline at
            // rest, so a reader can tell an outbound source from a
            // move inside the wiki without reading it.
            className="ink-link [overflow-wrap:anywhere] text-[16px] font-semibold"
          >
            {citation.title}
          </a>{' '}
          <span data-reference-host data-pagefind-ignore className="[overflow-wrap:anywhere] text-[14px] text-text-dim">
            {new URL(citation.url).host}
          </span>
        </div>
        <div className="mt-0.5 break-words font-sans text-[14px] leading-relaxed text-text-dim">
          <AuthorList
            id={citation.id}
            authors={citation.authors}
            trailing={`${citation.venue ? `, ${citation.venue}` : ''}${
              venueStatesYear(citation) ? '' : `, ${citation.year}${citation.year === 'n.d.' ? `; accessed ${citation.accessedOn}` : ''}`
            }.`}
          />
        </div>
        <p data-reference-url className="[overflow-wrap:anywhere] font-sans text-[14px] leading-relaxed text-text-dim">
          {citation.url}
        </p>
        {!furtherReading && (
          <a href={`#cite-${citation.id}`} data-reference-passage data-pagefind-ignore
            data-brand-control-id="control:link-focus" className="ink-link font-sans text-[14px]">
            First citation in the text
          </a>
        )}
      </div>
    </li>
  );
}
