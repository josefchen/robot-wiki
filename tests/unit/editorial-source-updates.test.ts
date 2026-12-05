// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { checkSourceUpdates, collectProjects, currentPaperStatus, parseRoboticsListing, reviewDatedReadings } from '../../scripts/review-source-updates.mjs';

const id = '2611.12345';
const news = '/now/#what-changed';
const guide = '/data-hardware/open-source-robotics/';
const source = 'https://huggingface.co/datasets/example/arm';
const listing = '<div id="dlpage"><div class="paging">Total of 1 entry</div><dl><h3>Fri, 4 Dec 2026 (1 entry)</h3>' +
  '<dt><a title="Abstract" href="/abs/' + id + '">paper</a></dt><dd><div class="list-title">Title: One-shot pose estimation</div>' +
  '<div class="list-comments">Withdrawn by the authors</div></dd></dl></div>';
const record = '<link rel="canonical" href="https://arxiv.org/abs/' + id + '"><div class="submission-history">previous versions</div>';

afterEach(() => vi.unstubAllGlobals());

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

  it('keeps the last verified revision through a failed poll and compares a recovery with that revision', async () => {
    const projects = new Map();
    collectProjects(projects, source, guide);
    let tip: string | null = 'b'.repeat(40);
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      if (url.includes('cs.RO/recent')) return new Response(listing);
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
