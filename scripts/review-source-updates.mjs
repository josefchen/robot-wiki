import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { JSDOM } from 'jsdom';

const exec = promisify(execFile);
const recentUrl = 'https://arxiv.org/list/cs.RO/recent?show=2000';
const focus = /\b(?:zero[- ]shot|one[- ]shot|few[- ]shot|sim[- ]to[- ]real|real[- ]to[- ]sim|sim2real|real2sim|digital twins?|open[- ](?:source|hardware|weights?)|startups?)\b/i;
const revision = /^[a-f0-9]{40}$/i;

async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error('HTTP ' + response.status + ' from ' + url);
  return response;
}

// An evergreen explanation may predate the story that links to it. Flag the
// date for an editor to compare with the passage before updating either date.
export function reviewDatedReadings(articles, developments) {
  const dates = new Map(articles.map(article => [article.route, article.lastReviewed]));
  let checked = 0;
  const older = [];
  for (const story of developments) {
    const route = story.reading?.href.split('#')[0];
    const lastReviewed = dates.get(route);
    if (!lastReviewed) continue;
    checked++;
    if (lastReviewed < story.date) older.push({ story: story.id, date: story.date, route, lastReviewed });
  }
  return { checked, older };
}

// Track immutable project references throughout the edition and the project
// roots in the open-source guide. Website, organisation and Hub blog links
// are different resources and have no repository revision to compare.
export function collectProjects(projects, text, route) {
  for (const match of text.matchAll(/https:\/\/(?:github\.com|huggingface\.co)\/[^\s<>)"'`]+/g)) {
    const url = new URL(match[0]);
    const parts = url.pathname.split('/').filter(Boolean);
    const hub = url.hostname === 'huggingface.co';
    let kind = 'models';
    if (hub && ['spaces', 'datasets'].includes(parts[0])) kind = parts.shift();
    if (hub && ['blog', 'docs', 'learn', 'papers', 'collections', 'organizations'].includes(parts[0])) continue;
    const [owner, repo, action, sha] = parts;
    if (![owner, repo].every(s => s && /^[\w.-]+$/.test(s))) continue;
    const pin = ['blob', 'tree', 'raw', 'resolve', 'commit'].includes(action) && revision.test(sha ?? '') ? sha : null;
    if (!pin && route !== '/data-hardware/open-source-robotics/') continue;
    const name = owner + '/' + repo;
    const root = url.origin + '/' + (hub && kind !== 'models' ? kind + '/' : '') + name;
    const key = hub ? root : root.toLowerCase();
    const project = projects.get(key) ?? { url: root, hubApi: hub ? url.origin + '/api/' + kind + '/' + name : null, pins: new Set(), routes: new Set() };
    project.routes.add(route);
    if (pin) project.pins.add(pin);
    projects.set(key, project);
  }
}

async function projectUpdates(projects, previous, checkedAt) {
  const known = new Map((previous ?? []).map(p => [p.url.toLowerCase(), p]));
  const entries = [...projects.values()].sort((a, b) => a.url.localeCompare(b.url));
  const results = [];
  for (let index = 0; index < entries.length; index += 4) {
    results.push(...await Promise.all(entries.slice(index, index + 4).map(async project => {
      const { url, hubApi, pins, routes } = project;
      const prior = known.get(url.toLowerCase())?.lastVerified ?? null;
      const base = { url, citedRevisions: [...pins].sort(), routes: [...routes].sort(), prior };
      try {
        const sha = hubApi ? (await (await get(hubApi)).json()).sha :
          (await exec('git', ['ls-remote', '--exit-code', url + '.git', 'HEAD'],
            { timeout: 20000, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } })).stdout.split(/\s/)[0];
        if (!revision.test(sha ?? '')) throw new Error('No default-branch revision in the response.');
        const status = !prior ? 'baseline' : prior.sha === sha ? 'unchanged' : 'revision changed';
        return { ...base, status, lastVerified: { sha, at: checkedAt } };
      } catch (error) {
        return { ...base, status: 'unverified', detail: error.message, lastVerified: prior };
      }
    })));
  }
  return results;
}

export function parseRoboticsListing(html) {
  const dom = new JSDOM(html);
  try {
    const list = dom.window.document.querySelector('#dlpage');
    const count = list?.querySelector('.paging')?.textContent.match(/Total of ([\d,]+) entr(?:y|ies)/i);
    if (!count) throw new Error('Missing arXiv listing count.');
    const entries = [];
    for (const group of list.querySelectorAll('dl')) {
      const announced = group.querySelector('h3')?.textContent.split('(')[0].trim();
      for (const term of group.querySelectorAll('dt')) {
        const id = term.querySelector('a[title="Abstract"]')?.getAttribute('href')?.match(/^\/abs\/(\d{4}\.\d{4,5})$/)?.[1];
        const detail = term.nextElementSibling;
        const title = detail?.querySelector('.list-title')?.textContent.replace(/^\s*Title:\s*/, '').trim();
        if (!id || !announced || !title || detail.tagName !== 'DD') throw new Error('Incomplete arXiv listing entry.');
        const comments = detail.querySelector('.list-comments')?.textContent ?? '';
        const version = term.querySelector('a[title="View HTML"]')?.href.match(/v(\d+)$/)?.[1];
        entries.push({ id, title, announced, version: version ? Number(version) : null,
          requestedTopic: focus.test(title), withdrawalMention: /\b(?:withdrawn|withdrawal|retracted)\b/i.test(comments + ' ' + title) });
      }
    }
    return { total: Number(count[1].replaceAll(',', '')), entries };
  } finally {
    dom.window.close();
  }
}

export function currentPaperStatus(html, id) {
  const dom = new JSDOM(html);
  try {
    const doc = dom.window.document;
    const url = doc.querySelector('link[rel="canonical"]')?.href;
    if (url !== 'https://arxiv.org/abs/' + id || !doc.querySelector('.submission-history')) {
      throw new Error('Could not identify the current arXiv record.');
    }
    const withdrawn = [...doc.querySelectorAll('.error')].some(el => /this (?:paper|submission) has been withdrawn/i.test(el.textContent));
    return withdrawn ? 'withdrawn' : 'no current withdrawal banner';
  } finally {
    dom.window.close();
  }
}

async function paperStatus(id) {
  const url = 'https://arxiv.org/abs/' + id;
  try { return { id, url, status: currentPaperStatus(await (await get(url)).text(), id) }; }
  catch (error) { return { id, url, status: 'unverified', detail: error.message }; }
}

async function recentRobotics(articles, previous) {
  const entries = [];
  try {
    let total;
    do {
      const url = recentUrl + (entries.length ? '&skip=' + entries.length : '');
      const page = parseRoboticsListing(await (await get(url)).text());
      if ((total !== undefined && page.total !== total) || (page.entries.length && entries.some(e => e.id === page.entries[0].id))) {
        throw new Error('The live listing changed during pagination.');
      }
      total = page.total;
      if (entries.length < total && !page.entries.length) throw new Error('Missing arXiv listing page.');
      entries.push(...page.entries);
    } while (entries.length < total);
    if (entries.length !== total) throw new Error('Entry count differs from the arXiv listing.');
    const old = previous?.status === 'checked' ? new Map(previous.entries.map(e => [e.id, e])) : null;
    const reviewed = [];
    for (const entry of entries) {
      const url = 'https://arxiv.org/abs/' + entry.id;
      const citedOn = articles.filter(a => a.sources.has('arxiv:' + entry.id)).map(a => a.route);
      const prior = old?.get(entry.id);
      const change = !old ? 'baseline' : !prior ? 'newly listed' :
        prior.version !== entry.version || prior.withdrawalMention !== entry.withdrawalMention || prior.title !== entry.title ? 'listing changed' : 'unchanged';
      const check = entry.withdrawalMention ? await paperStatus(entry.id) : null;
      reviewed.push({ ...entry, url, citedOn, change, currentStatus: check?.status, detail: check?.detail });
    }
    return { status: 'checked', url: recentUrl, total, entries: reviewed };
  } catch (error) {
    return { status: 'unverified', url: recentUrl, entriesRead: entries.length, detail: error.message };
  }
}

export async function checkSourceUpdates(articles, projects, previous, checkedAt, sampledIds = []) {
  const [papers, repositories] = await Promise.all([
    recentRobotics(articles, previous?.papers), projectUpdates(projects, previous?.repositories, checkedAt),
  ]);
  const sampledPapers = [];
  for (const id of new Set(sampledIds)) {
    const result = await paperStatus(id);
    const citedOn = articles.filter(a => a.sources.has('arxiv:' + id)).map(a => a.route);
    sampledPapers.push({ ...result, citedOn });
  }
  return { papers, sampledPapers, repositories };
}
