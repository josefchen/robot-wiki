// @vitest-environment node
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { checkSourceUpdates, gitProjectHead, collectProjects, currentPaperStatus, parseRoboticsListing, reviewCitedRevisions, reviewDatedReadings } from '../../scripts/review-source-updates.mjs';
import { checkMarketWriting } from '../../scripts/review-market-writing.mjs';
import { rankTableOverlap } from '../../scripts/review-table-overlap.mjs';

const id = '2611.12345';

const news = '/now/#what-changed';
const guide = '/data-hardware/open-source-robotics/';
const source = 'https://huggingface.co/datasets/example/arm';
const listing = '<div id="dlpage"><div class="paging">Total of 1 entry</div><dl><h3>Fri, 4 Dec 2026 (1 entry)</h3>' +
  '<dt><a title="Abstract" href="/abs/' + id + '">paper</a></dt><dd><div class="list-title">Title: One-shot pose estimation</div>' +
  '<div class="list-comments">Withdrawn by the authors</div></dd></dl></div>';
const record = '<link rel="canonical" href="https://arxiv.org/abs/' + id + '"><div class="submission-history">previous versions</div>';
const atomEntry = (paper: string, summary: string) => '<entry><id>http://arxiv.org/abs/' + paper + '</id><summary>' + summary + '</summary></entry>';
const atomFeed = (entries: string) => '<feed xmlns="http://www.w3.org/2005/Atom">' + entries + '</feed>';

afterEach(() => vi.unstubAllGlobals());

it('finds agent and harness papers without requiring a transfer or release keyword', () => {
  for (const title of ['Agentic robotics', 'Robot‑Use Agents', 'Robot-Dev Agents', 'GPT-6.3 Astra', 'SpecRUA: speculative control', 'Policy orchestration']) {
    const { entries } = parseRoboticsListing(listing.replace('One-shot pose estimation', title));
    expect(entries[0].requestedTopic, title).toBe(true);
  }
  expect(parseRoboticsListing(listing.replace('One-shot pose estimation', 'Gripper geometry')).entries[0].requestedTopic).toBe(false);
});

it('finds revised preprints outside the new listings and retains the last version across an outage', async () => {
  const id = '2612.05294';
  const routes = ['/frontier/zero-shot-and-one-shot/', '/now/#what-changed'];
  const articles = routes.map(route => ({ route, sources: new Set(['arxiv:' + id, 'url:example.com']) }));
  const urls = ['https://arxiv.org/abs/' + id + 'v1'];
  const snapshot = (version: number) => vi.fn(async () => ({
    verified: version ? new Map([[id, { version }]]) : new Map(),
    errors: version ? [] : [{ ids: [id], detail: 'unavailable' }],
  }));
  const read = snapshot(2);
  const first = await reviewCitedRevisions(articles, urls, null, read);
  expect(read).toHaveBeenCalledWith([{ id }]);
  expect(first.changes).toEqual([{ id, from: 1, to: 2, url: 'https://arxiv.org/abs/' + id + 'v2', routes }]);
  const failed = await reviewCitedRevisions(articles, [], first, snapshot(0));
  expect(failed).toMatchObject({ checked: 0, versions: { [id]: 2 }, changes: [] });
  const recovered = await reviewCitedRevisions(articles, [], failed, snapshot(2));
  expect(recovered.changes).toEqual([]);
  expect((await reviewCitedRevisions(articles, [], recovered, snapshot(3))).changes).toHaveLength(1);
});

it('distinguishes empty git repositories, published revisions and a missing default branch', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'robot-wiki-source-'));
  const git = (...args: string[]) => execFileSync('git', args, { cwd: dir, encoding: 'utf8' }).trim();
  try {
    git('init', '--quiet', '-b', 'main');
    expect(await gitProjectHead(dir)).toBeNull();
    git('-c', 'user.name=Editorial test', '-c', 'user.email=test@example.org', 'commit', '--quiet', '--allow-empty', '-m', 'Public release');
    expect(await gitProjectHead(dir)).toBe(git('rev-parse', 'HEAD'));
    const releaseTip = git('rev-parse', 'HEAD');
    git('branch', 'release/DataFarm');
    git('-c', 'user.name=Editorial test', '-c', 'user.email=test@example.org', 'commit', '--quiet', '--allow-empty', '-m', 'Independent main change');
    expect(await gitProjectHead(dir, 'release/DataFarm')).toBe(releaseTip);
    expect(await gitProjectHead(dir)).not.toBe(releaseTip);
    await expect(gitProjectHead(dir, 'release/datafarm')).rejects.toThrow('refs/heads/release/datafarm');
    git('symbolic-ref', 'HEAD', 'refs/heads/unpublished');
    await expect(gitProjectHead(dir)).rejects.toThrow('advertises refs but no HEAD');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

it('keeps explicit release branches separate from the default revision and from file histories', () => {
  const projects = new Map();
  const repo = 'https://github.com/example/robot';
  collectProjects(projects, [repo + '/commit/' + 'a'.repeat(40), repo + '/commits/refs/heads/release/DataFarm/',
    repo + '/commits/refs/heads/release/datafarm/', repo + '/commits/main/README.md'].join('\n'), news);
  expect([...projects.values()].map(p => p.branch ?? 'default')).toEqual(['default', 'release/DataFarm', 'release/datafarm']);
});

it('finds a new publisher article after a failed check even when its title never mentions data', async () => {
  const first = 'https://read.corematter.com/p/first';
  const second = 'https://read.corematter.com/p/shovels';
  const item = (url: string, title: string) => `<item><link>${url}</link><title>${title}</title></item>`;
  const rss = (items: string) => `<rss><channel>${items}</channel></rss>`;
  const original = item(first, 'First issue');
  const read = (xml: string) => async (url: string) => {
    if (url !== 'https://read.corematter.com/feed') throw new Error('unavailable');
    return xml;
  };
  const baseline = await checkMarketWriting(null, 'first', read(rss(original)));
  const unavailable = await checkMarketWriting(baseline, 'second', read('<rss/>'));
  const repeated = await checkMarketWriting(unavailable, 'third', read(rss(original + item(second, 'Shovels become miners'))));
  const outlet = (rows: typeof baseline) => rows.find(row => row.publisher === 'Core Matter')!;
  expect(outlet(unavailable).status).toBe('unverified');
  expect(outlet(unavailable).lastVerified).toEqual(outlet(baseline).lastVerified);
  expect(outlet(repeated).changes).toEqual([{ url: second, title: 'Shovels become miners', dateInIndex: null }]);
});

it('discovers a dated marketplace report in the publisher’s HTML index', async () => {
  const index = 'https://www.kineticblocks.com/newsletter';
  const issue = (slug: string, title: string) => `<article><time datetime="2026-12-05"></time><h3><a href="/newsletter/${slug}">${title}</a></h3></article>`;
  const first = issue('one', 'Who registered?');
  const read = (body: string) => async (url: string) => url === index ? body : '';
  const prior = await checkMarketWriting(null, 'first', read(first));
  const next = await checkMarketWriting(prior, 'second', read(first + issue('two', 'Who paid?')));
  expect(next.find(p => p.index === index)?.changes).toEqual([
    { url: index + '/two', title: 'Who paid?', dateInIndex: '2026-12-05' },
  ]);
});

it('finds external announcements on a supplier’s news page without repeating its research posts', async () => {
  const index = 'https://www.mecka.ai/news';
  const item = (kind: string, url: string) =>
    `<a href="${url}"><span class="kind">${kind}</span><time datetime="2026-12-08"></time><h3>Funding</h3></a>`;
  const read = (body: string) => async (url: string) => url === index ? '<main>' + body + '</main>' : '';
  const old = item('Announcement', '/news/series-b');
  const post = 'https://x.com/example/status/123';
  const prior = await checkMarketWriting(null, 'first', read(old));
  const next = await checkMarketWriting(prior, 'second', read(old + item('Research', '/blog/paper') + item('Announcement', post)));
  expect(next.find(p => p.index === index)?.changes).toEqual([{ url: post, title: 'Funding', dateInIndex: '2026-12-08' }]);
});

it('ranks shared passages once per pair, including two tables on one page', () => {
  const a = { route: '/a/', index: 1 };
  const b = { route: '/b/', index: 1 };
  const c = { route: '/b/', index: 2 };
  expect(rankTableOverlap([{ locations: [b, a, a, c] }, { locations: [b, a] }])).toEqual([
    { tables: [a, b], passages: 2 },
    { tables: [a, c], passages: 1 },
    { tables: [b, c], passages: 1 },
  ]);
});

describe('weekly source discovery', () => {
  it('distinguishes the current withdrawal banner from words left in the abstract or history', () => {
    const entry = parseRoboticsListing(listing).entries[0];
    expect(entry).toMatchObject({ id, requestedTopic: true, withdrawalMention: true, announced: 'Fri, 4 Dec 2026' });
    expect(currentPaperStatus(record + '<p>The first version was withdrawn.</p>', id)).toBe('no current withdrawal banner');
    expect(currentPaperStatus(record + '<span class="error">This paper has been withdrawn by its authors</span>', id)).toBe('withdrawn');
    expect(() => currentPaperStatus('<h1>Page unavailable</h1>', id)).toThrow();
    expect(() => parseRoboticsListing(listing.replace('title="Abstract"', 'title="Removed"'))).toThrow();
  });

  it('tracks repository identity, tagged source revisions and all referring pages', () => {
    const projects = new Map();
    const pin = 'a'.repeat(40);
    collectProjects(projects, source + '/blob/' + pin + '/README.md', news);
    collectProjects(projects, source, guide);
    collectProjects(projects, 'https://huggingface.co/blog/some-news', guide);
    collectProjects(projects, 'https://github.com/example/unpinned', news);
    expect([...projects.values()]).toHaveLength(1);
    const [project] = projects.values();
    expect(project.hubApi).toBe('https://huggingface.co/api/datasets/example/arm');
    expect([...project.pins]).toEqual([pin]);
    expect([...project.routes]).toEqual([news, guide]);
  });

  it('finds a topic only present in the matching revision of an abstract', async () => {
    const title = listing.replace('One-shot pose estimation', 'Hand geometry')
      .replace('Withdrawn by the authors', '').replace('paper</a>', 'paper</a><a title="View HTML" href="/html/' + id + 'v2">HTML</a>');
    let feed = atomFeed(atomEntry(id + 'v2', 'We test zero‑shot transfer and open\nweights on a new hand.'));
    const fetcher = vi.fn(async (url: string) => new Response(url.includes('cs.RO/recent') ? title : feed));
    vi.stubGlobal('fetch', fetcher);
    const first = await checkSourceUpdates([], new Map(), null, 'first');
    expect(first.papers.abstractReview).toMatchObject({ status: 'checked', checked: 1, titleMatches: 0, additionalMatches: 1 });
    expect(first.papers.entries?.[0]).toMatchObject({ titleTopics: [], requestedTopic: true, abstract: { version: 2, topics: ['open weights', 'zero-shot'] } });
    expect(fetcher.mock.calls.some(([url]) => url.includes('id_list=' + id + 'v2'))).toBe(true);
    feed = atomFeed(atomEntry(id + 'v1', 'Zero-shot') + atomEntry('2611.54321v2', 'One-shot'));
    const stale = await checkSourceUpdates([], new Map(), first, 'repeat');
    expect(stale.papers.abstractReview).toMatchObject({ status: 'incomplete', checked: 0, errors: [{ ids: [id] }] });
    expect(stale.papers.entries?.[0]).toMatchObject({ change: 'unchanged', requestedTopic: null, abstract: null });
  });

  it('keeps the last verified revision through a failed poll and compares a recovery with that revision', async () => {
    const projects = new Map();
    collectProjects(projects, source, guide);
    let tip: string | null = 'b'.repeat(40);
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      if (url.includes('cs.RO/recent')) return new Response(listing);
      if (url.startsWith('https://export.arxiv.org/api/query?')) return new Response(atomFeed(atomEntry(id + 'v1', 'Pose estimation.')));
      if (url.endsWith('/abs/' + id)) return new Response(record + '<span class="error">This paper has been withdrawn</span>');
      if (url === 'https://huggingface.co/api/datasets/example/arm') {
        return tip ? Response.json({ sha: tip }) : new Response(null, { status: 503 });
      }
      throw new Error('Unexpected request ' + url);
    }));
    const articles = [{ route: news, sources: new Set(['arxiv:' + id]) }];
    const baseline = await checkSourceUpdates(articles, projects, null, 'first', [id]);
    expect(baseline.papers.entries?.[0]).toMatchObject({ change: 'baseline', currentStatus: 'withdrawn', citedOn: [news] });
    expect(baseline.sampledPapers[0]).toMatchObject({ status: 'withdrawn', citedOn: [news] });
    expect(baseline.repositories[0]).toMatchObject({ status: 'baseline', lastVerified: { sha: tip, at: 'first' } });
    const repeat = await checkSourceUpdates(articles, projects, baseline, 'repeat');
    expect(repeat.repositories[0].status).toBe('unchanged');
    expect(repeat.papers.entries?.[0].change).toBe('unchanged');
    tip = null;
    const failed = await checkSourceUpdates(articles, projects, repeat, 'failed');
    expect(failed.repositories[0]).toMatchObject({ status: 'unverified', lastVerified: repeat.repositories[0].lastVerified });
    tip = 'c'.repeat(40);
    const recovery = await checkSourceUpdates(articles, projects, failed, 'recovered');
    expect(recovery.repositories[0]).toMatchObject({ status: 'revision changed', prior: repeat.repositories[0].lastVerified, lastVerified: { sha: tip } });
  });
});

it('compares dated news links with the article review date at their destination', () => {
  const articles = [{ route: guide, lastReviewed: '2026-12-04' }];
  const item = { id: 'sensor', date: '2026-12-05', reading: { href: guide + '#sensor-direction' } };
  expect(reviewDatedReadings(articles, [
    item, { ...item, date: '2026-12-04' }, { ...item, reading: { href: '/companies/' } }, { date: '2026-12-05' },
  ])).toEqual({
    checked: 2, older: [{ story: 'sensor', date: '2026-12-05', route: guide, lastReviewed: '2026-12-04' }],
  });
});
