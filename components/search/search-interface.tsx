'use client';

import { MagnifyingGlass, X } from '@phosphor-icons/react';
import { readerAction } from '@/lib/reader-analytics';
import { track } from '@vercel/analytics';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from 'react';
import { arxivPaper, findPaperCitations, isPaperTitleQuery } from '@/lib/arxiv-search';
import { IntentLink } from '@/components/ui/intent-link';
import {
  createPagefindClient,
  createRequestSequencer,
  matchingFindings,
  namesIssuer,
  relevantDirectoryEntry,
  RESULT_LIMIT,
  type SearchFinding,
  type SearchClient,
  type SearchHit,
} from '@/lib/search';
import {
  applyStructuredFacet,
  createStructuredSearchClient,
  type EntityType,
  type StructuredHit,
  type StructuredSearchClient,
} from '@/lib/structured-search';
import { ResultsGroup } from './results-group';
import { TypeFacetBar } from './type-facet-bar';

type SearchStatus = 'idle' | 'searching' | 'done' | 'unavailable';

/** What one settled query produced, including which surfaces failed. */
type SearchOutcome = {
  query: string;
  hits: SearchHit[];
  paperId?: string;
  paperTitle?: string;
  paperTitlesFailed: boolean;
  checkingTitle?: boolean;
  structured: StructuredHit[];
  proseFailed: boolean;
  structuredFailed: boolean;
};

type SearchInterfaceProps = {
  findings?: readonly SearchFinding[];
  analyticsEnabled?: boolean;
  /** Test seam: override the production Pagefind loader. */
  loadClient?: () => Promise<SearchClient>;
  /**
   * Test seam for the structured MiniSearch loader. Defaults to the
   * production client that fetches /search-index.json.
   */
  loadStructured?: () => Promise<StructuredSearchClient>;
  /** Debounce before a typed query is applied. */
  debounceMs?: number;
};

const ENTITY_TYPE_LABEL: Record<EntityType, string> = {
  company: 'company',
  method: 'method',
  dataset: 'dataset',
};

/**
 * The /search interface: one input, two result groups (prose + structured),
 * entity-type facets that only narrow the structured group.
 *
 * Behavior contract: the query mirrors the ?q= URL param both
 * ways (shell search box submits land here prefilled); status is derived
 * from (query, result) rather than mirrored, and results apply only under a
 * latest-wins sequencer, so a slow response for an older query can never mix
 * into newer results; clearing the query returns to the idle state;
 * ArrowDown/ArrowUp move focus between the input and the result links
 * across both groups.
 *
 * A surface whose index failed reports the failure in its own group note
 * and in the status line; it never renders the no-results wording, because
 * an index that could not load has not answered the query.
 */
export function SearchInterface({
  findings,
  analyticsEnabled = false,
  loadClient = createPagefindClient,
  loadStructured = createStructuredSearchClient,
  debounceMs = 200,
}: SearchInterfaceProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(
    () => searchParams.get('q')?.trim() ?? '',
  );
  const [result, setResult] = useState<SearchOutcome | null>(null);
  const [facetType, setFacetType] = useState<EntityType | 'all'>('all');

  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const clientRef = useRef<SearchClient | null>(null);
  const structuredRef = useRef<StructuredSearchClient | null>(null);
  const sequencerRef = useRef(createRequestSequencer());

  // External query changes (the shell search box submits while the user is
  // already on /search) adjust the input during render, the documented
  // pattern for deriving state from a changing external value. Our own
  // router.replace calls echo back through useSearchParams; lastPushed
  // records the last query this component put in the URL (set before each
  // replace, so it is committed by the time the echo renders) and echoes
  // are skipped, never clobbering in-progress typing.
  const urlQuery = (searchParams.get('q') ?? '').trim();
  const [lastPushed, setLastPushed] = useState(urlQuery);
  const [seenUrlQuery, setSeenUrlQuery] = useState(urlQuery);
  if (urlQuery !== seenUrlQuery) {
    setSeenUrlQuery(urlQuery);
    if (urlQuery !== lastPushed) {
      setQuery(urlQuery);
    }
  }

  const trimmed = query.trim();
  const paper = arxivPaper(trimmed);
  const explicitPaperId = paper?.id;
  const paperId = explicitPaperId ?? (result?.query === trimmed ? result.paperId : undefined);
  const [attempt, setAttempt] = useState(0);

  // Status is derived, never mirrored: idle when the query is empty,
  // searching until the result for exactly this query lands, then done, or
  // unavailable when both indexes failed to load. While a new query is in
  // flight the previous result list stays on screen and is replaced
  // atomically when the new one arrives.
  let status: SearchStatus;
  if (!trimmed) status = 'idle';
  else if (result?.query !== trimmed) status = 'searching';
  else if ((result.proseFailed && (paperId || result.structuredFailed))
    || (result.paperTitlesFailed && !result.hits.length && !result.structured.length)) {
    status = 'unavailable';
  } else status = 'done';

  // Replacing the query URL can give the static findings a new array identity.
  // They only affect the displayed hits, never the request or URL update.
  const hits = useMemo(() => {
    if (!result || !(status === 'done' || (status === 'searching' && !paperId))) return [];
    const pages = result.hits;
    if (paperId || result.paperId || result.proseFailed) return pages;
    const rounds = result.structured.filter(hit => hit.id.startsWith('funding:'));
    if (rounds.length) return pages.filter(page => rounds.some(row => namesIssuer(page, row.title)));
    if (!findings) return pages;
    const matches = matchingFindings(result.query, findings);
    if (!pages.length) return matches;
    // Preserve article order. Only a single specific record gets a place
    // alongside an existing guide.
    if (matches.length !== 1 || pages.length >= RESULT_LIMIT) return pages;
    return [pages[0], matches[0], ...pages.slice(1)];
  }, [findings, paperId, result, status]);
  const hasFindings = hits.some(hit => hit.url.startsWith('/now/#news-'));
  // A native fragment navigation opens the closed archive before hydration.
  const PageResultLink = paperId || hasFindings ? 'a' : IntentLink;
  // The unfiltered structured list is kept alongside the filtered one so the
  // empty state can tell the two apart: a facet hiding real matches is a
  // different situation from a query nothing in the wiki answers, and the
  // old single message conflated them.
  const directory = !paperId && (status === 'searching' || status === 'done') ? result?.structured : undefined;
  const structuredAll = hasFindings && result
    ? result.structured.filter(hit => relevantDirectoryEntry(result.query, hit))
    : directory ?? [];
  const hasRound = structuredAll.some(hit => hit.id.startsWith('funding:'));
  const structuredHits = applyStructuredFacet(structuredAll, {
    type: facetType,
  });
  const resultCount = hits.length + structuredHits.length;

  const settled = status === 'done';
  const proseFailed = settled && (result?.proseFailed ?? false);
  const structuredFailed = settled && (result?.structuredFailed ?? false);
  const facetNarrowing =
    settled &&
    facetType !== 'all' &&
    structuredHits.length === 0 &&
    structuredAll.length > 0;
  // The site-wide message may only claim the wiki has nothing on a query
  // when neither surface has anything, unfiltered, AND both surfaces
  // actually answered. A surface whose index failed has not answered: its
  // emptiness is reported as an error in its own group, never as a verdict
  // on the query.
  const siteEmpty =
    settled &&
    !proseFailed &&
    !structuredFailed &&
    hits.length === 0 &&
    structuredAll.length === 0;

  // Count a settled empty result, never the input, transient keystrokes,
  // narrowed facets, or an index failure masquerading as an empty result.
  useEffect(() => {
    if (!analyticsEnabled || result?.checkingTitle) return;
    const failed = status === 'unavailable' || proseFailed || structuredFailed;
    if (!failed && !siteEmpty) return;
    const timer = setTimeout(() => readerAction(failed ? 'search_error' : 'search_no_results'), 1500);
    return () => clearTimeout(timer);
  }, [analyticsEnabled, trimmed, status, result?.checkingTitle, proseFailed, structuredFailed, siteEmpty]);

  // Debounced search. Every state write happens inside the timer callback;
  // the sequencer token guarantees only the latest query can apply results.
  useEffect(() => {
    if (!trimmed) return;
    const seq = sequencerRef.current;
    const token = seq.begin();
    const timer = setTimeout(() => {
      setLastPushed(trimmed);
      router.replace(`/search/?q=${encodeURIComponent(trimmed)}`, {
        scroll: false,
      });
      const initial: SearchOutcome = {
        query: trimmed, hits: [], structured: [], proseFailed: false,
        structuredFailed: false, paperTitlesFailed: false,
      };
      const publish = (outcome: SearchOutcome) => {
        if (seq.isCurrent(token)) setResult(outcome);
      };
      if (explicitPaperId) {
        void findPaperCitations(explicitPaperId).then(
          match => publish({ ...initial, hits: match.hits, paperTitle: match.title }),
          () => publish({ ...initial, proseFailed: true }),
        );
        return;
      }

      let ordinary: SearchOutcome | undefined;
      let checkingTitle = isPaperTitleQuery(trimmed);
      let exactTitle = false;
      let paperTitlesFailed = false;
      // The first usable surface can answer while the other indexes load.
      // An ordinary response can never overwrite a confirmed paper.
      const showOrdinary = () => {
        if (!ordinary || exactTitle) return;
        if (checkingTitle && !ordinary.hits.length && !ordinary.structured.length) return;
        publish({ ...ordinary, paperTitlesFailed, checkingTitle });
      };

      if (checkingTitle) {
        void findPaperCitations(trimmed, 'title').then(match => {
          checkingTitle = false;
          if (match.id) {
            exactTitle = true;
            publish({ ...initial, paperId: match.id, paperTitle: match.title, hits: match.hits });
          } else {
            showOrdinary();
          }
        }, () => {
          checkingTitle = false;
          paperTitlesFailed = true;
          showOrdinary();
        });
      }

      void Promise.all([
        (async () => {
          clientRef.current ??= await loadClient();
          return clientRef.current.search(trimmed);
        })().then(hits => ({ hits, proseFailed: false }), () => ({ hits: [], proseFailed: true })),
        (async () => {
          structuredRef.current ??= await loadStructured();
          return structuredRef.current.search(trimmed);
        })().then(structured => ({ structured, structuredFailed: false }), () => ({ structured: [], structuredFailed: true })),
      ]).then(([prose, directory]) => {
        ordinary = { ...initial, ...prose, ...directory };
        showOrdinary();
      });
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [trimmed, explicitPaperId, attempt, debounceMs, loadClient, loadStructured, router]);

  function resetToIdle() {
    sequencerRef.current.invalidate();
    setQuery('');
    setLastPushed('');
    setFacetType('all');
    router.replace('/search/', { scroll: false });
  }

  function onQueryChange(event: ChangeEvent<HTMLInputElement>) {
    const value = event.target.value;
    setQuery(value);
    if (!value.trim()) {
      // Clearing returns to the idle state immediately and drops any
      // in-flight search.
      resetToIdle();
    }
  }

  function onClearClick() {
    resetToIdle();
    // The reader's next action is almost always another query, so focus
    // returns to the input rather than dropping to the body.
    inputRef.current?.focus();
  }

  function focusResult(index: number) {
    resultsRef.current
      ?.querySelectorAll<HTMLAnchorElement>('a[data-search-result]')
      [index]?.focus();
  }

  function onInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' && resultCount > 0) {
      event.preventDefault();
      focusResult(0);
    }
  }

  function onResultKeyDown(
    event: KeyboardEvent<HTMLAnchorElement>,
    index: number,
  ) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (index + 1 < resultCount) focusResult(index + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (index === 0) inputRef.current?.focus();
      else focusResult(index - 1);
    }
  }

  const retry = () => { setResult(null); setAttempt(previous => previous + 1); };

  let statusText = '';
  if (status === 'searching') {
    statusText = `Searching for "${trimmed}"`;
  } else if (status === 'done') {
    const proseCount = hits.length;
    const entityCount = structuredHits.length;
    const pages = `${proseCount} wiki ${proseCount === 1 ? 'page' : 'pages'}`;
    const results = `${entityCount} ${entityCount === 1 ? 'result' : 'results'}`;
    const filtered = facetNarrowing
      ? `No ${ENTITY_TYPE_LABEL[facetType]} results for "${trimmed}" with this filter`
      : undefined;
    if (paperId) {
      statusText = proseCount
        ? `${proseCount} technical ${proseCount === 1 ? 'chapter cites' : 'chapters cite'} arXiv:${paperId}`
        : `No technical chapters cite arXiv:${paperId}`;
    } else if (proseFailed) {
      const available = filtered ?? (entityCount
        ? `${results} for "${trimmed}"`
        : `No companies, methods or datasets found for "${trimmed}"`);
      statusText = `${available}. Wiki page search is unavailable.`;
    } else if (structuredFailed) {
      const available = proseCount ? `${pages} for "${trimmed}"` : `No wiki pages found for "${trimmed}"`;
      statusText = `${available}. Search for companies, methods and datasets is unavailable.`;
    } else if (proseCount && entityCount) {
      statusText = `${pages} and ${entityCount} other ${entityCount === 1 ? 'result' : 'results'} for "${trimmed}"`;
    } else if (proseCount) {
      statusText = `${pages} for "${trimmed}"`;
    } else if (entityCount) {
      statusText = `${results} for "${trimmed}"`;
    } else {
      statusText = filtered ?? `No wiki pages, companies, methods or datasets found for "${trimmed}"`;
    }
    if (result?.checkingTitle) statusText += ' Checking paper titles.';
  } else if (status === 'unavailable') {
    statusText = 'Search is unavailable.';
  }

  const proseNote: string | undefined = proseFailed
    ? 'Wiki page results could not be loaded.'
    : status === 'done' && hits.length === 0
      ? 'No matching wiki pages.'
      : undefined;

  return (
    <div className="mt-8">
      <form
        role="search"
        aria-label="Search the wiki"
        onSubmit={(event) => event.preventDefault()}
      >
        <label
          htmlFor="search-page-input"
          className="eyebrow mb-2 block"
        >
          Search the wiki
        </label>
        <div className="flex items-stretch gap-1.5">
          <input
            data-brand-control-id="control:input"
            id="search-page-input"
            ref={inputRef}
            type="search"
            value={query}
            onChange={onQueryChange}
            onKeyDown={onInputKeyDown}
            placeholder="ALOHA, chunk size"
            autoComplete="off"
            aria-describedby="search-page-hint"
            className="min-w-0 flex-1 border border-text-dim bg-surface px-3 py-2 text-base text-text placeholder:text-text-dim"
          />
          {/* Functional clear action: keyboard operable, labelled, and
              present exactly while there is a query to clear. It shares
              the input's height so the control row stays one line at
              375px, and it is absent when the input is empty, so the
              placeholder keeps the full content box it is measured in. */}
          {query.length > 0 ? (
            <button
              data-brand-control-id="control:secondary-action"
              type="button"
              aria-label="Clear search"
              onClick={onClearClick}
              className="flex cursor-pointer items-center px-2 text-text-dim transition-colors hover:text-text"
            >
              <X aria-hidden="true" size={16} />
            </button>
          ) : null}
          <span
            aria-hidden
            className="flex items-center pr-1 text-text-dim"
          >
            <MagnifyingGlass size={16} />
          </span>
        </div>
        <p id="search-page-hint" className="sr-only">
          Results update as you type. Use the down arrow key to move into the
          results, and the arrow keys to move between them.
        </p>
      </form>

      <p
        data-search-empty={siteEmpty ? '' : undefined}
        className="mt-4 max-w-[65ch] wrap-anywhere text-[15px] leading-relaxed text-text-dim"
      >
        <span role="status" aria-live="polite">{statusText}</span>
        {siteEmpty && (
          <>
            {paperId ? '. Try the paper title or browse ' : '. Try a shorter search or browse '}
            <Link href="/a-z" data-brand-control-id="control:link-focus" className="ink-link">the A–Z index</Link>.
          </>
        )}
      </p>

      {settled && result?.paperTitlesFailed ? (
        <p className="mt-2 text-sm text-text-dim" role="note">
          Paper titles could not be checked.{' '}
          <button type="button" className="ink-link cursor-pointer" onClick={retry}>Try again</button>
        </p>
      ) : null}

      {status === 'idle' ? (
        <div className="mt-8 border-t border-border pt-6">
          {/* The page lead already says what is searched; idle shows only examples. */}
          <p data-search-idle-hint className="font-mono text-xs text-text-dim">
            Try: temporal ensembling, ALOHA, a paper title in quotes, or an arXiv ID
          </p>
        </div>
      ) : null}

      {status === 'unavailable' ? (
        <div
          className="mt-8 border-t border-border pt-6"
          role="note"
          data-search-unavailable
        >
          <p className="max-w-[65ch] border-l border-err pl-3 text-sm leading-relaxed text-err">
            {result?.paperTitlesFailed && !result.proseFailed && !result.structuredFailed
              ? 'Paper titles could not be checked.' : 'Search could not load.'}{' '}
            <button
              type="button"
              className="ink-link cursor-pointer"
              data-brand-control-id="control:secondary-action"
              onClick={retry}
            >
              Try again
            </button>{' '}or browse{' '}
            <Link data-brand-control-id="control:link-focus" href="/a-z" className="ink-link">
              the A–Z index
            </Link>
            .
          </p>
        </div>
      ) : null}

      {(status === 'searching' || status === 'done') && !siteEmpty ? (
        <div ref={resultsRef} className="mt-8 space-y-10">
          {settled && result?.paperId && result.paperTitle ? (
            <p className="max-w-prose text-base leading-relaxed text-text">
              {result.paperTitle}{' '}
              <a className="ink-link whitespace-nowrap" href={`https://arxiv.org/abs/${result.paperId}`}
                aria-label={`Read on arXiv, ${result.paperTitle}`}
                onClick={analyticsEnabled ? () => { track('Search source opened'); readerAction('search_source_open'); } : undefined}>
                Read on arXiv
              </a>
            </p>
          ) : null}
          {!(hasRound && settled && !proseFailed && !hits.length) && <ResultsGroup
            id="prose"
            heading={paperId ? 'Citing articles' : 'Wiki pages'}
            count={status === 'done' && !paperId ? hits.length : undefined}
            note={proseNote}
            noteIsError={proseFailed}
            loading={status === 'searching' && hits.length === 0}
          >
            {explicitPaperId && settled && result?.paperTitle ? (
              <p className="mt-4 max-w-prose text-base leading-relaxed text-text">
                {result.paperTitle}
                {paper?.version ? <span className="block text-sm text-text-dim">Showing citations across all versions.</span> : null}
              </p>
            ) : null}
            {hits.length > 0 ? (
              <ul className="mt-4 divide-y divide-border border-t border-border">
                {hits.map((entry, index) => (
                  <li key={entry.url}>
                    <PageResultLink
                      data-brand-control-id="control:link-focus"
                      href={entry.url}
                      data-search-result
                      onClick={analyticsEnabled ? () => {
                        track('Search result opened');
                        if (PageResultLink !== 'a') readerAction('search_result_open');
                        if (result?.paperId) track('Paper title result opened');
                      } : undefined}
                      onKeyDown={(event) => onResultKeyDown(event, index)}
                      className="group block px-1 py-3"
                    >
                      <span
                        data-result-title
                        className="font-sans text-base font-medium text-text decoration-1 underline-offset-[3px] group-hover:underline group-focus-visible:underline"
                      >
                        {entry.title}
                      </span>
                      {entry.excerpt ? (
                        <span
                          className="search-excerpt mt-1 block max-w-prose text-base leading-relaxed text-text-dim"
                          dangerouslySetInnerHTML={{ __html: entry.excerpt }}
                        />
                      ) : null}
                    </PageResultLink>
                    {entry.source ? (
                      <a href={entry.source.url}
                        onClick={analyticsEnabled ? () => { track('Search source opened'); readerAction('search_source_open'); } : undefined}
                        className="ink-link mb-2 ml-1 inline-flex min-h-11 items-center text-base">
                        {entry.source.label}
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : null}
          </ResultsGroup>}

          {!paperId && !(settled && !structuredFailed && !structuredAll.length && hasFindings) && <ResultsGroup
            id="structured"
            heading="Companies, methods and datasets"
            count={status === 'done' ? structuredHits.length : undefined}
            note={
              !settled || structuredHits.length > 0 ? undefined : structuredFailed ? (
                'Results for companies, methods and datasets could not be loaded.'
              ) : facetNarrowing ? (
                <>
                  {`The ${ENTITY_TYPE_LABEL[facetType as EntityType]} filter is hiding ${structuredAll.length} ${structuredAll.length === 1 ? 'matching result' : 'matching results'} for "${trimmed}".`}{' '}
                  <button
                    data-brand-control-id="control:secondary-action"
                    type="button"
                    onClick={() => setFacetType('all')}
                    className="ink-link cursor-pointer"
                  >
                    Clear the type filter
                  </button>
                </>
              ) : (
                'No matching companies, methods or datasets.'
              )
            }
            noteIsError={structuredFailed}
            loading={status === 'searching' && structuredHits.length === 0}
          >
            {status === 'done' || structuredHits.length > 0 ? (
              <TypeFacetBar
                value={facetType}
                onChange={setFacetType}
                pending={status === 'searching'}
              />
            ) : null}
            {structuredHits.length > 0 ? (
              <ul className="mt-4 divide-y divide-border border-t border-border">
                {structuredHits.map((entry, index) => (
                  <li key={entry.id}>
                    {/* Native anchor: next/link in the test env strips the
                        trailing slash before a hash, and the destination
                        contract is the exact `/path/#id` stored in the index. */}
                    <a
                      data-brand-control-id="control:link-focus"
                      href={entry.url}
                      data-search-result
                      onKeyDown={(event) =>
                        onResultKeyDown(event, hits.length + index)
                      }
                      onClick={analyticsEnabled ? () => { track('Search result opened'); readerAction('search_result_open'); } : undefined}
                      className="group block px-1 py-3"
                    >
                      <span className="flex items-baseline justify-between gap-3">
                        {/* Named rather than positional: the title used to
                            be the anchor's first child, and specs selected
                            it that way, which the snippet row silently
                            re-pointed at the title/label wrapper. */}
                        <span
                          data-entity-title
                          className="font-sans text-[15px] font-medium text-text decoration-1 underline-offset-[3px] group-hover:underline group-focus-visible:underline"
                        >
                          {entry.title}
                        </span>
                        <span
                          data-entity-type={entry.type}
                          aria-hidden="true"
                          className="shrink-0 font-mono text-[11px] text-text-dim"
                        >
                          {ENTITY_TYPE_LABEL[entry.type]}
                        </span>
                      </span>
                      {/* The entity's own record, verbatim on its
                          destination route, so eight company rows are
                          something a reader can choose between. */}
                      {entry.snippet ? (
                        <span
                          data-entity-snippet
                          className="mt-1 block text-sm leading-relaxed text-text-dim"
                        >
                          {entry.snippet}
                        </span>
                      ) : null}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </ResultsGroup>}
        </div>
      ) : null}
    </div>
  );
}
