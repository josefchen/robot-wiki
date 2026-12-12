import { execFile } from 'node:child_process';
import { setTimeout as wait } from 'node:timers/promises';
import { promisify } from 'node:util';
import { JSDOM } from 'jsdom';
import { checkMarketWriting } from './review-market-writing.mjs';

const exec = promisify(execFile);
const recentUrl = 'https://arxiv.org/list/cs.RO/recent?show=2000';
const focus = /\b(?:zero[- ]shot|one[- ]shot|few[- ]shot|sim[- ]to[- ]real|real[- ]to[- ]sim|sim2real|real2sim|digital twins?|open[- ](?:source|hardware|weights?)|startups?|agentic|robot[- ](?:use|dev(?:elopment)?)(?: agents?)?|coding agents?|embodied agents?|(?:robot|policy|skill) orchestration|(?:py|spec|just|fast|flash|unified|open)?-?rua|robot daily exam|aa-robotics|robodojo|robocurve|gpt[- ]?6(?:\.\d+)? astra)\b/gi;
const revision = /^[a-f0-9]{40}$/i;

function topicTerms(text) {
  const words = text.normalize('NFKC').toLowerCase().replace(/[‐‑–]/g, '-').replace(/\s+/g, ' ');
  return [...new Set(words.match(focus) ?? [])].sort();
}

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

// A branch history can move independently of the repository's default branch.
// GitHub repository names are case insensitive, but branch names are not.
const projectKey = (url, branch) => url.toLowerCase() + (branch ? '#' + branch : '');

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
    // The short /commits/name form can refer to a tag or a file history.
    let branch;
    if (!hub && action === 'commits' && sha === 'refs' && parts[4] === 'heads' && parts.length > 5) {
      try {
        branch = decodeURIComponent(parts.slice(5).join('/'));
      } catch {
        continue;
      }
    }
    if (!branch && !pin && route !== '/data-hardware/open-source-robotics/') continue;
    const name = owner + '/' + repo;
    const root = url.origin + '/' + (hub && kind !== 'models' ? kind + '/' : '') + name;
    const key = hub ? root : projectKey(root, branch);
    const project = projects.get(key) ?? { url: root, hubApi: hub ? url.origin + '/api/' + kind + '/' + name : null, pins: new Set(), routes: new Set() };
    if (branch) project.branch = branch;
    project.routes.add(route);
    if (pin) project.pins.add(pin);
    projects.set(key, project);
  }
}

// An empty project page is meaningful when an author promises a code release.
// A repository with tags or branches but a broken HEAD needs a separate check.
export async function gitProjectHead(url, branch) {
  const options = { timeout: 20000, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } };
  const ref = branch ? 'refs/heads/' + branch : 'HEAD';
  const head = (await exec('git', ['ls-remote', url, ref], options)).stdout.trim();
  if (head) {
    const [sha, advertised] = head.split(/\s+/);
    if (revision.test(sha) && advertised === ref) return sha;
    throw new Error('Invalid revision in the response for ' + ref);
  }
  if (branch) throw new Error('The repository no longer advertises ' + ref);
  if ((await exec('git', ['ls-remote', url], options)).stdout.trim()) {
    throw new Error('The repository advertises refs but no HEAD.');
  }
  return null;
}

async function projectUpdates(projects, previous, checkedAt) {
  const known = new Map((previous ?? []).map(p => [projectKey(p.url, p.branch), p]));
  const entries = [...projects.values()].sort((a, b) => a.url.localeCompare(b.url));
  const results = [];
  for (let index = 0; index < entries.length; index += 4) {
    results.push(...await Promise.all(entries.slice(index, index + 4).map(async project => {
      const { url, branch, hubApi, pins, routes } = project;
      const prior = known.get(projectKey(url, branch))?.lastVerified ?? null;
      const base = { url, ...(branch ? { branch } : {}), citedRevisions: [...pins].sort(), routes: [...routes].sort(), prior };
      try {
        const sha = hubApi ? (await (await get(hubApi)).json()).sha :
          await gitProjectHead(url + '.git', branch);
        if (hubApi && !revision.test(sha ?? '')) throw new Error('No default-branch revision in the response.');
        const status = prior && prior.sha !== sha ? 'revision changed' :
          sha === null ? 'no published refs' : prior ? 'unchanged' : 'baseline';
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
        const titleTopics = topicTerms(title);
        entries.push({ id, title, announced, version: version ? Number(version) : null, titleTopics,
          requestedTopic: titleTopics.length > 0, withdrawalMention: /\b(?:withdrawn|withdrawal|retracted)\b/i.test(comments + ' ' + title) });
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

async function reviewAbstracts(entries) {
  const verified = new Map();
  const errors = [];
  const batchSize = 100;
  const atom = 'http://www.w3.org/2005/Atom';
  for (let start = 0; start < entries.length; start += batchSize) {
    // arXiv asks clients to leave three seconds between API requests.
    if (start) await wait(3100);
    const batch = entries.slice(start, start + batchSize);
    const expected = new Map(batch.map(entry => [entry.id, entry.version]));
    const ids = batch.map(e => e.id + (e.version ? 'v' + e.version : ''));
    const query = new URLSearchParams({ id_list: ids.join(','), max_results: String(batch.length) });
    let dom;
    try {
      const xml = await (await get('https://export.arxiv.org/api/query?' + query)).text();
      dom = new JSDOM(xml, { contentType: 'text/xml' });
      for (const record of dom.window.document.getElementsByTagNameNS(atom, 'entry')) {
        const field = name => record.getElementsByTagNameNS(atom, name)[0]?.textContent.trim();
        const match = field('id')?.match(/^https?:\/\/arxiv\.org\/abs\/(\d{4}\.\d{4,5})v(\d+)$/);
        const summary = field('summary');
        if (!match || !expected.has(match[1]) || !summary) continue;
        const version = Number(match[2]);
        if (expected.get(match[1]) && expected.get(match[1]) !== version) continue;
        verified.set(match[1], { version, topics: topicTerms(summary) });
      }
      const missing = batch.filter(e => !verified.has(e.id)).map(e => e.id);
      if (missing.length) errors.push({ ids: missing, detail: 'Requested abstract or revision missing from the Atom feed.' });
    } catch (error) {
      errors.push({ ids, detail: error.message });
    } finally {
      dom?.window.close();
    }
  }
  return { verified, errors };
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
    const { verified, errors } = await reviewAbstracts(entries);
    const old = previous?.status === 'checked' ? new Map(previous.entries.map(e => [e.id, e])) : null;
    const reviewed = [];
    for (const entry of entries) {
      const url = 'https://arxiv.org/abs/' + entry.id;
      const citedOn = articles.filter(a => a.sources.has('arxiv:' + entry.id)).map(a => a.route);
      const prior = old?.get(entry.id);
      const change = !old ? 'baseline' : !prior ? 'newly listed' :
        prior.version !== entry.version || prior.withdrawalMention !== entry.withdrawalMention || prior.title !== entry.title ? 'listing changed' : 'unchanged';
      const check = entry.withdrawalMention ? await paperStatus(entry.id) : null;
      const abstract = verified.get(entry.id) ?? null;
      const requestedTopic = entry.requestedTopic || (abstract ? abstract.topics.length > 0 : null);
      reviewed.push({ ...entry, abstract, requestedTopic, url, citedOn, change, currentStatus: check?.status, detail: check?.detail });
    }
    const abstractReview = {
      status: verified.size === total ? 'checked' : 'incomplete', checked: verified.size, expected: total,
      titleMatches: reviewed.filter(e => e.titleTopics.length).length,
      additionalMatches: reviewed.filter(e => !e.titleTopics.length && e.abstract?.topics.length).length, errors,
    };
    return { status: 'checked', url: recentUrl, total, abstractReview, entries: reviewed };
  } catch (error) {
    return { status: 'unverified', url: recentUrl, entriesRead: entries.length, detail: error.message };
  }
}

// A revision can add hardware trials while keeping the old submission date,
// title and byline. Query unversioned IDs even when an article cites v1.
export async function reviewCitedRevisions(articles, urls, previous, lookup = reviewAbstracts) {
  const routes = new Map();
  for (const page of articles) {
    for (const source of page.sources) {
      const id = source.match(/^arxiv:(\d{4}\.\d{4,5})$/)?.[1];
      if (!id) continue;
      if (!routes.has(id)) routes.set(id, new Set());
      routes.get(id).add(page.route);
    }
  }
  const pins = new Map();
  for (const url of urls) {
    const pin = url.match(/arxiv\.org\/(?:abs|pdf|html)\/(\d{4}\.\d{4,5})v(\d+)\b/);
    if (pin) pins.set(pin[1], Math.max(pins.get(pin[1]) ?? 0, Number(pin[2])));
  }
  const ids = [...routes.keys()].sort();
  const { verified, errors } = await lookup(ids.map(id => ({ id })));
  const versions = {};
  const changes = [];
  for (const id of ids) {
    const current = verified.get(id)?.version;
    const prior = previous?.versions?.[id];
    const baseline = Math.max(prior ?? 0, pins.get(id) ?? 0);
    if (current && baseline && current > baseline) {
      changes.push({ id, from: baseline, to: current, url: 'https://arxiv.org/abs/' + id + 'v' + current,
        routes: [...routes.get(id)] });
    }
    // Preserve the last comparable version through a missing or stale response.
    if (current || prior) versions[id] = Math.max(prior ?? 0, current ?? 0);
  }
  return { expected: ids.length, checked: verified.size, versions, changes, errors };
}

export async function checkSourceUpdates(articles, projects, previous, checkedAt, sampledIds = [], citationUrls) {
  const [papers, repositories, marketWriting] = await Promise.all([
    recentRobotics(articles, previous?.papers), projectUpdates(projects, previous?.repositories, checkedAt),
    checkMarketWriting(previous?.marketWriting, checkedAt, async url => (await get(url)).text()),
  ]);
  const sampledPapers = [];
  for (const id of new Set(sampledIds)) {
    const result = await paperStatus(id);
    const citedOn = articles.filter(a => a.sources.has('arxiv:' + id)).map(a => a.route);
    sampledPapers.push({ ...result, citedOn });
  }
  let citedRevisions;
  if (citationUrls) {
    await wait(3100);
    citedRevisions = await reviewCitedRevisions(articles, citationUrls, previous?.citedRevisions);
  }
  return { papers, sampledPapers, repositories, marketWriting, citedRevisions };
}
