/**
 * Author-metadata sweep (citation integrity).
 *
 * For every citation in data/citations.ts it can reach, query an
 * authoritative metadata source and compare the registry entry's author
 * names, year and title against the record, using the pure comparison in
 * lib/crossref-authors.ts:
 *
 *  - DOI-bearing urls: Crossref, then DataCite when Crossref has no record.
 *  - arxiv.org abs/pdf urls, at the revision cited: the arXiv Atom API
 *    (https://export.arxiv.org/api/query?id_list=<id>), projected by
 *    lib/arxiv-authors.ts into the same record shape, so the comparison
 *    rules are shared, not duplicated.
 *
 * Family names and year are hard equality (modulo diacritics/hyphenation);
 * given names are flagged both when they contradict the record and when
 * they expand an initial the source publishes only as an initial (the
 * from-memory-expansion pattern this sweep was created to catch; see the
 * author-field policy in the header of data/citations.ts). arXiv publishes
 * full given names, so the expansion class mostly does not arise there,
 * but a contradicted given name ("Vikram" vs "Vikash") is flagged the same
 * way. PREPRINT RULE: an arXiv entry whose `venue` names a conference or
 * journal cites the PUBLISHED version, and a preprint byline and the
 * published byline can legitimately differ, so for those entries the sweep
 * reports only family-name mismatches and contradicted given names — never
 * a year, title or author-count divergence against the preprint record.
 *
 * DOCUMENTED RESIDUE — the JSON report counts citations outside the
 * coverage of these two services by registry
 * `type`: `docs` (vendor and regulator documentation, GitHub repos, FDA
 * 510(k) records, ISO standard pages), `blog` (lab and company posts),
 * `press` (news releases and news coverage), and `paper` (a handful of
 * web-hosted papers and technical reports whose landing pages expose no
 * structured byline: NeurIPS-proceedings HTML, a Berkeley course PDF, a
 * Nature article whose landing page is not the DOI url, a NVIDIA lab
 * technical report PDF). Their author fields are verified by the
 * per-claim content audits (see audit/) rather than by this sweep. Do not
 * invent a checker for them: a scraped HTML byline is not authoritative
 * the way Crossref and the arXiv API are.
 *
 * Deliberately NOT wired into the build, for the same reason as
 * check:links and check:citations: dozens of network calls per run would
 * make every build slow and fail offline. It is a separate command that
 * MUST be run whenever a citation is added or an author field is edited:
 *
 *   npm run check:crossref-authors
 *   npm run check:crossref-authors -- --id ott-2010   # one entry
 *   npm run check:crossref-authors -- --json         # machine-readable
 *
 * Pragmatics: Crossref responses are cached in .crossref-cache/ (gitignored)
 * keyed by DOI, arXiv Atom responses in .arxiv-cache/ keyed by a
 * comma-joined sorted id batch (arXiv serves up to ~100 ids per query, so
 * the sweep keeps exact revisions in separate batches). Mutable records
 * expire after seven days. arXiv asks for one
 * request every three seconds, so batch fetches wait BETWEEN_ARXIV_MS
 * between them; a fetch that still fails is reported as UNVERIFIED (exit
 * stays 0 for transient network failures alone — never let flakiness train
 * people to ignore the gate) while an actual metadata mismatch is loud and
 * exits 1.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { CITATIONS, getCitation } from '../data/citations.ts';
import { extractDoi } from '../lib/citation-links.ts';
import {
  compareCitationAuthors,
  crossrefAuthorExceptionProblems,
  isDocumentedDivergence,
  type AuthorDivergence,
  type CrossrefWorkRecord,
} from '../lib/crossref-authors.ts';
import { abstractConfirmsByline, extractArxivId, parseArxivAtom } from '../lib/arxiv-authors.ts';
import { lookupDoiByline, type DoiByline } from '../lib/doi-byline.ts';
import { CROSSREF_AUTHOR_EXCEPTIONS } from '../data/crossref-author-exceptions.ts';

const CROSSREF_CACHE_DIR = join(process.cwd(), '.crossref-cache');
const ARXIV_CACHE_DIR = join(process.cwd(), '.arxiv-cache');
const MAILTO = 'robot-wiki-citation-audit@example.org'; // polite-pool identifier
const FETCH_TIMEOUT_MS = 20_000;
const BETWEEN_FETCH_MS = 150;
const BETWEEN_ARXIV_MS = 3_100; // arXiv asks for >= 1 request / 3 seconds
const ARXIV_BATCH_SIZE = 100;
const CACHE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function cacheUsable(path: string, immutable = false): boolean {
  const entry = statSync(path, { throwIfNoEntry: false });
  return entry !== undefined && (immutable || Date.now() - entry.mtimeMs < CACHE_MAX_AGE_MS);
}

interface Args {
  id?: string;
  json: boolean;
}

function parseArgs(argv: string[]): Args {
  const args: Args = { json: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--id' && argv[i + 1]) {
      args.id = argv[++i];
    } else if (argv[i] === '--json') {
      args.json = true;
    }
  }
  return args;
}

async function cachedFetchWork(doi: string): Promise<DoiByline> {
  await mkdir(CROSSREF_CACHE_DIR, { recursive: true });
  const cachePath = join(CROSSREF_CACHE_DIR, `${doi.replace(/\//g, '_')}.json`);
  if (cacheUsable(cachePath)) {
    const cached = JSON.parse(await readFile(cachePath, 'utf8')) as Partial<DoiByline>;
    if (cached.record) return { record: cached.record, source: cached.source ?? 'Crossref' };
  }
  const result = await lookupDoiByline(doi, MAILTO, url => fetch(url, {
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    headers: { 'User-Agent': `robot-wiki-citation-audit/1.0 (mailto:${MAILTO})` },
  }));
  if (result.record) {
    await writeFile(cachePath, JSON.stringify({ ...result, fetched: new Date().toISOString() }));
  }
  return result;
}

/**
 * Fetch Atom entries for a batch of current ids or exact revisions (one request per batch,
 * cached). Returns the ids the batch could NOT resolve, so the sweep can
 * report them UNVERIFIED rather than skipping them silently.
 */
async function fetchArxivBatch(
  ids: string[],
): Promise<{ records: Map<string, CrossrefWorkRecord>; unresolved: string[]; error?: string }> {
  await mkdir(ARXIV_CACHE_DIR, { recursive: true });
  const key = ids.slice().sort().join(',');
  // sha1 digest: a 100-id batch key is over filesystem name limits.
  const cachePath = join(
    ARXIV_CACHE_DIR,
    `${createHash('sha1').update(key).digest('hex')}.xml`,
  );
  let xml: string | null = null;
  const pinned = ids.every(id => /v\d+$/.test(id));
  if (cacheUsable(cachePath, pinned)) {
    xml = await readFile(cachePath, 'utf8');
  } else {
    const url = `https://export.arxiv.org/api/query?id_list=${key}&max_results=${ARXIV_BATCH_SIZE}`;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
      const response = await fetch(url, { signal: controller.signal, headers: { 'User-Agent': `robot-wiki-citation-audit/1.0 (mailto:${MAILTO})` } });
      clearTimeout(timer);
      if (!response.ok) {
        // Don't cache failures; a later run should retry.
        return { records: new Map(), unresolved: ids, error: `HTTP ${response.status}` };
      }
      xml = await response.text();
      await writeFile(cachePath, xml);
    } catch (error) {
      return {
        records: new Map(),
        unresolved: ids,
        error: error instanceof Error ? error.message : 'network error',
      };
    }
  }
  const records = parseArxivAtom(xml, pinned);
  const unresolved = ids.filter((id) => !records.has(id));
  return { records, unresolved };
}

interface SweepResult {
  divergences: { id: string; source: string; kind: string; problem: string }[];
  unverified: { id: string; source: string; error: string }[];
  doiChecked: number;
  arxivChecked: number;
}

// Consult the same paper's abstract only for a truncated final name.
// Never replace a versioned record with metadata from the latest paper.
async function verifyTruncatedName(id: string, authors: readonly string[]): Promise<boolean> {
  if (!/^\d{4}\.\d{4,5}$/.test(id)) return false;
  const path = join(ARXIV_CACHE_DIR, id + '.html');
  try {
    if (cacheUsable(path)) return abstractConfirmsByline(await readFile(path, 'utf8'), id, authors);
    await new Promise(resolve => setTimeout(resolve, BETWEEN_ARXIV_MS));
    const response = await fetch('https://arxiv.org/abs/' + id, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
    if (!response.ok) return false;
    const html = await response.text();
    if (!abstractConfirmsByline(html, id, authors)) return false;
    await writeFile(path, html);
    return true;
  } catch {
    return false;
  }
}

async function sweepArxiv(
  targets: { id: string; arxivId: string }[],
): Promise<SweepResult> {
  const result: SweepResult = { divergences: [], unverified: [], doiChecked: 0, arxivChecked: 0 };
  // Keep lookup keys for current papers separate from exact revisions.
  const batches: (typeof targets)[] = [];
  for (const pinned of [false, true]) {
    const group = targets.filter(target => /v\d+$/.test(target.arxivId) === pinned);
    for (let i = 0; i < group.length; i += ARXIV_BATCH_SIZE) batches.push(group.slice(i, i + ARXIV_BATCH_SIZE));
  }
  for (const [index, batch] of batches.entries()) {
    const { records, error } = await fetchArxivBatch(batch.map((t) => t.arxivId));
    for (const target of batch) {
      const citation = getCitation(target.id)!;
      const record = records.get(target.arxivId);
      if (record === undefined) {
        result.unverified.push({
          id: target.id,
          source: `arXiv ${target.arxivId}`,
          error: error ?? 'no Atom entry for this id',
        });
        continue;
      }
      result.arxivChecked++;
      const raw: AuthorDivergence[] = compareCitationAuthors(
        {
          id: citation.id,
          authors: citation.authors,
          year: citation.year,
          title: citation.title,
          ...(citation.venue !== undefined ? { venue: citation.venue } : {}),
        },
        record,
        'arXiv',
      );
      for (const d of raw) {
        if (isDocumentedDivergence(d, CROSSREF_AUTHOR_EXCEPTIONS)) continue;
        if (d.kind === 'author-mismatch' && d.authorIndex && /\s(?:III|IV|Jr\.?|[A-Z])$/.test(citation.authors[d.authorIndex - 1]!) &&
            await verifyTruncatedName(target.arxivId, citation.authors)) continue;
        result.divergences.push({ id: citation.id, source: `arXiv ${target.arxivId}`, kind: d.kind, problem: d.problem });
      }
    }
    if (index + 1 < batches.length) {
      await new Promise((r) => setTimeout(r, BETWEEN_ARXIV_MS));
    }
  }
  return result;
}

async function main(): Promise<number> {
  const args = parseArgs(process.argv.slice(2));

  // Hard error, not a warning: an author-scoped exception without an
  // authorIndex used to mute its class for EVERY author position on its
  // id, so a malformed exceptions file is itself a finding (2026-08-20).
  const exceptionProblems = crossrefAuthorExceptionProblems(CROSSREF_AUTHOR_EXCEPTIONS);
  if (exceptionProblems.length > 0) {
    console.error('MALFORMED EXCEPTIONS in data/crossref-author-exceptions.ts:');
    for (const problem of exceptionProblems) console.error(`  ${problem}`);
    console.error('\nFix the file: author-scoped entries must name one authorIndex each.');
    return 1;
  }

  const matchesFilter = (id: string): boolean => args.id === undefined || id === args.id;
  const doiTargets = CITATIONS.filter((c) => {
    const doi = c.url ? extractDoi(c.url) : null;
    return doi !== null && matchesFilter(c.id);
  });
  const arxivTargets = CITATIONS
    .filter((c) => {
      if (c.url ? extractDoi(c.url) : null) return false;
      return extractArxivId(c.url) !== null && matchesFilter(c.id);
    })
    .map((c) => ({ id: c.id, arxivId: extractArxivId(c.url, true)! }));
  if (doiTargets.length === 0 && arxivTargets.length === 0) {
    console.error(`No DOI-bearing or arXiv citations${args.id ? ` matching id ${args.id}` : ''}.`);
    return 1;
  }

  // Derived residue census (see the DOCUMENTED RESIDUE section of this
  // header): the citations no automated author check can reach, counted
  // by registry type so a drift in the registry shows up here.
  const residueByType = new Map<string, number>();
  for (const c of CITATIONS) {
    if (c.url ? extractDoi(c.url) : null) continue;
    if (extractArxivId(c.url) !== null) continue;
    residueByType.set(c.type, (residueByType.get(c.type) ?? 0) + 1);
  }
  const residue = [...residueByType.values()].reduce((a, b) => a + b, 0);

  const doiResult: SweepResult = { divergences: [], unverified: [], doiChecked: 0, arxivChecked: 0 };
  for (const citation of doiTargets) {
    const doi = extractDoi(citation.url)!;
    const { source, record, error } = await cachedFetchWork(doi);
    if (record === null) {
      doiResult.unverified.push({ id: citation.id, source: `${source} ${doi}`, error: error ?? `unparseable ${source} payload` });
    } else {
      doiResult.doiChecked++;
      const raw: AuthorDivergence[] = compareCitationAuthors(
        { id: citation.id, authors: citation.authors, year: citation.year, title: citation.title },
        record,
        source,
      );
      for (const d of raw) {
        if (isDocumentedDivergence(d, CROSSREF_AUTHOR_EXCEPTIONS)) continue;
        doiResult.divergences.push({ id: citation.id, source: `${source} ${doi}`, kind: d.kind, problem: d.problem });
      }
    }
    await new Promise((r) => setTimeout(r, BETWEEN_FETCH_MS));
  }
  const arxivResult = await sweepArxiv(arxivTargets);

  const divergences = [...doiResult.divergences, ...arxivResult.divergences];
  const unverified = [...doiResult.unverified, ...arxivResult.unverified];
  const checked = doiResult.doiChecked + arxivResult.arxivChecked;

  if (args.json) {
    console.log(
      JSON.stringify(
        {
          total: CITATIONS.length,
          doiCitations: doiTargets.length,
          arxivCitations: arxivTargets.length,
          checked,
          residueByType: Object.fromEntries(residueByType),
          divergences,
          unverified,
        },
        null,
        2,
      ),
    );
  } else {
    console.log(
      `Registry: ${CITATIONS.length} citations, ${doiTargets.length} DOI-bearing + ${arxivTargets.length} arXiv, ${checked} verified against their source.`,
    );
    console.log(
      `No automated author check reaches ${residue} citations (${[...residueByType.entries()].map(([t, n]) => `${n} ${t}`).join(', ')}); see the DOCUMENTED RESIDUE section of this script's header.`,
    );
    if (divergences.length > 0) {
      console.log(`\nDIVERGENCES (${divergences.length}):`);
      for (const d of divergences) {
        console.log(`  [${d.id}] ${d.source}`);
        console.log(`    ${d.problem}`);
      }
    } else {
      console.log('\nNo divergences.');
    }
    if (unverified.length > 0) {
      console.log(`\nUNVERIFIED (transient, not a failure):`);
      for (const u of unverified) console.log(`  [${u.id}] ${u.source}: ${u.error}`);
    }
  }
  return divergences.length > 0 ? 1 : 0;
}

main().then((code) => process.exit(code));
