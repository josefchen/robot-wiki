import { execFile, execFileSync } from 'node:child_process';
import { existsSync, globSync, mkdirSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { parseArgs, promisify } from 'node:util';
import { createProcessor } from '@mdx-js/mdx';
import matter from 'gray-matter';
import { JSDOM } from 'jsdom';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { CITATIONS } from '../data/citations.ts';
import { CHART_DESCRIPTIONS } from '../lib/chart-descriptions.ts';
import { validateRenderedChartDescriptionRoutes } from '../lib/chart-description-rules.ts';
import { DOMAINS } from '../data/domains.ts';
import { GLOSSARY } from '../data/glossary.ts';
import { figureKind, getImage, IMAGES } from '../data/images.ts';
import { publishedModules } from '../data/modules.ts';
import { DELIVERY_GAPS, DEVELOPMENTS, TRAJECTORIES } from '../data/now.ts';
import { sentences } from '../lib/article-lead.ts';
import { sourceKey } from '../lib/citation-source-key.ts';
import { inlineCitationIds } from '../lib/references.ts';
import { checkTrialCounts } from './review-trial-counts.mjs';
import { reviewPlotLabels } from './review-plot-labels.mjs';
import { reviewCitationPassages } from './review-citation-passages.mjs';
import { rankTableOverlap } from './review-table-overlap.mjs';
import { checkSourceUpdates, collectProjects, reviewDatedReadings } from './review-source-updates.mjs';

const { values } = parseArgs({ options: {
  'week-of': { type: 'string' }, 'out-dir': { type: 'string' }, live: { type: 'boolean' },
} });
const now = new Date();
const day = values['week-of'] ?? now.toISOString().slice(0, 10);
const midnight = Date.parse(day + 'T00:00:00Z');
if (!Number.isFinite(midnight) || new Date(midnight).toISOString().slice(0, 10) !== day) {
  throw new Error('Use an ISO date for --week-of, for example 2026-12-05.');
}
// A Monday epoch keeps the same selections from Monday through Sunday UTC.
const week = Math.floor((midnight - Date.UTC(1970, 0, 5)) / 604800000);
const processor = createProcessor({ remarkPlugins: [remarkGfm, remarkMath] });
const citations = new Map(CITATIONS.map(c => [c.id, c]));
const blocks = [];
const questionCopy = { questions: 0, choices: 0, passages: 0, needsRenderedReview: [] };
const articles = [];
const projects = new Map();
const passagesBySource = new Map();
const repeatedCitationGroups = [];
const exec = promisify(execFile);

function visible(node) {
  if (node.type === 'text' || node.type === 'inlineCode') return node.value;
  if (node.type === 'inlineMath' || node.type === 'math') return 'equation';
  if (!node.children || node.name === 'Cite') return '';
  return node.children.map(visible).join(node.type === 'tableRow' ? ' | ' : '');
}

// Several sources can support a single claim. Flag a run for reading only when
// every citation in it already appeared earlier on this page.
function reviewCitationGroup(container, seen, file, sourceStart) {
  let ids = [];
  let line;
  function finish() {
    if (ids.length >= 4 && ids.every(id => seen.has(id))) {
      repeatedCitationGroups.push({ at: file + ':' + line, ids });
    }
    for (const id of ids) seen.add(id);
    ids = [];
  }
  for (const child of container.children) {
    const id = child.name === 'Cite' && child.attributes.find(attr => attr.name === 'id')?.value;
    if (typeof id === 'string') {
      if (!ids.length) line = sourceStart + child.position.start.line;
      ids.push(id);
    } else if (child.type !== 'text' || !/^[\s,;·]*$/.test(child.value)) {
      finish();
      if (child.children) reviewCitationGroup(child, seen, file, sourceStart);
    }
  }
  finish();
}

// JSX attributes hold the question and answer text readers see after a choice.
// Record dynamic copy for a browser visit when the source cannot establish its wording.
function addQuestionCopy(node, at, section) {
  questionCopy.questions++;
  function add(part, value) {
    if (typeof value !== 'string') {
      questionCopy.needsRenderedReview.push({ at, part });
      return;
    }
    blocks.push({ at: at + ' (' + part + ')', section, text: value });
    questionCopy.passages++;
  }
  for (const attr of node.attributes) {
    if (['prompt', 'takeaway', 'revealHint'].includes(attr.name)) add(attr.name, attr.value);
    if (attr.name !== 'options') continue;
    const options = attr.value?.data?.estree?.body[0]?.expression;
    if (options?.type !== 'ArrayExpression') {
      questionCopy.needsRenderedReview.push({ at, part: 'options' });
      continue;
    }
    for (const [i, choice] of options.elements.entries()) {
      questionCopy.choices++;
      for (const name of ['label', 'why']) {
        const value = choice?.properties?.find(p => (p.key?.name ?? p.key?.value) === name)?.value;
        add('choice ' + (i + 1) + ' ' + name, value?.type === 'Literal' ? value.value : undefined);
      }
    }
  }
}

for (const entry of publishedModules()) {
  const { domain, slug, title, summary } = entry;
  const route = '/' + domain + '/' + slug + '/';
  const file = 'content/' + domain + '/' + slug + '.mdx';
  const source = readFileSync(file, 'utf8');
  const { content, data } = matter(source);
  const sourceStart = source.slice(0, source.length - content.length).split('\n').length - 1;
  const article = { route, domain, lastReviewed: data.lastReviewed, sources: new Set(), evidence: [] };
  articles.push(article);
  collectProjects(projects, content, route);
  blocks.push({ text: summary, at: route + ' (index summary)' });
  let section = title;
  function visit(node) {
    if (node.type === 'heading') section = visible(node);
    if (node.name === 'SelfCheck' || node.name === 'PredictThenReveal') {
      addQuestionCopy(node, file + ':' + (sourceStart + node.position.start.line), section);
    }
    if (node.type === 'paragraph' || node.type === 'tableRow') {
      const text = visible(node).replace(/\s+([,.?!])/g, '$1').replace(/\s+/g, ' ').trim();
      const start = node.position.start;
      const raw = content.slice(start.offset, node.position.end.offset);
      const ids = inlineCitationIds(raw);
      const at = file + ':' + (sourceStart + start.line);
      if (text) {
        const block = { at, section, text };
        if (/^also\s*:/i.test(text)) {
          block.ids = ids;
        } else if (node.type === 'paragraph') {
          if (ids.length >= 4) block.ids = ids;
          for (const id of ids) {
            const cite = citations.get(id);
            if (!cite) throw new Error(file + ' refers to missing citation ' + id);
            const key = sourceKey(cite);
            const passages = passagesBySource.get(key) ?? [];
            passages.push({ at, route, section, text });
            passagesBySource.set(key, passages);
          }
        }
        blocks.push(block);
      }
      if (/\d/.test(text) && ids.length) article.evidence.push({ at, section, text, ids });
      return;
    }
    node.children?.forEach(visit);
  }
  const tree = processor.parse(content);
  reviewCitationGroup(tree, new Set(), file, sourceStart);
  visit(tree);
  // Count sources in all MDX mounts, including citations outside prose.
  for (const id of inlineCitationIds(content)) {
    const cite = citations.get(id);
    if (!cite) throw new Error(file + ' refers to missing citation ' + id);
    article.sources.add(sourceKey(cite));
    collectProjects(projects, cite.url, route);
  }
}
for (const g of GLOSSARY) blocks.push({ at: '/glossary/#' + g.id, text: g.definition });
const newsSources = { route: '/now/#what-changed', sources: new Set() };
for (const story of DEVELOPMENTS) {
  for (const source of [story, ...(story.alsoCited ?? [])]) {
    newsSources.sources.add(sourceKey({ url: source.sourceUrl }));
    collectProjects(projects, source.sourceUrl, newsSources.route);
  }
  for (const field of ['what', 'means', 'doesNotMean']) {
    blocks.push({ at: 'data/now.ts ' + story.id + ' ' + field, text: story[field] });
  }
}
// A finding and its caveat can say the same thing in different words. Keep each
// row together for a reading pass, including older items as the archive grows.
const newsRows = DEVELOPMENTS.map(({ id, date, what, means, doesNotMean, sourceUrl }) => ({
  id, date, what, means, doesNotMean, sourceUrl,
})).sort((left, right) => left.date.localeCompare(right.date) || left.id.localeCompare(right.id));
const newsWeekSize = 7;
const recentCutoff = new Date(midnight - (newsWeekSize - 1) * 86400000).toISOString().slice(0, 10);
const newsArchiveRotation = newsRows.slice(0, newsWeekSize).map((_, i) => {
  const index = (week * newsWeekSize + i) % newsRows.length;
  return newsRows[(index + newsRows.length) % newsRows.length].id;
});
const newsRowReview = {
  rows: newsRows,
  recent: newsRows.filter(row => row.date >= recentCutoff && row.date <= day).map(row => row.id),
  archiveRotation: newsArchiveRotation,
};
for (const row of TRAJECTORIES) {
  if (row.caveat) blocks.push({ at: 'data/now.ts ' + row.id + ' caveat', text: row.caveat });
}
for (const row of DELIVERY_GAPS) {
  for (const side of ['promised', 'delivered']) {
    blocks.push({ at: 'data/now.ts ' + row.id + ' ' + side, text: row[side].what });
  }
}
const figures = IMAGES.filter(f => figureKind(f) !== 'official-mark' && f.caption);
for (const f of figures) blocks.push({ at: 'data/images.ts ' + f.id, text: f.caption });

const words = text => text.toLocaleLowerCase('en').match(/[\p{L}\p{N}]+(?:[.’'-][\p{L}\p{N}]+)*/gu) ?? [];

// Scan the actual cells, including datasets loaded from TSX and tables inside method disclosures.
// Keep this inventory separate from source paragraphs so a rendered MDX table does not count as a second author.
const tableLocations = new Map();
const tableRowsBySource = new Map();
const renderedTables = {
  status: 'export unavailable', tables: 0, rows: 0, cells: 0, routes: [],
  emptyFindings: [], longSentences: [], repeatedCells: [], overlapByTablePair: [],
  fieldComparisons: { tables: 0, rows: 0, missingHeadings: [] },
};
function reviewTables(doc, route) {
  const tables = [...doc.querySelectorAll('main table')];
  if (!tables.length) return;
  renderedTables.routes.push(route);
  for (const [index, table] of tables.entries()) {
    renderedTables.tables++;
    for (const link of table.querySelectorAll('a[href^="https://"]')) {
      collectProjects(projects, link.getAttribute('href'), route);
    }
    const name = table.caption?.textContent.trim() || table.getAttribute('aria-label') ||
      doc.getElementById(table.getAttribute('aria-labelledby'))?.textContent.trim() || 'Table ' + (index + 1);
    const tableId = route + ' table ' + (index + 1);
    const headers = table.tHead?.rows[table.tHead.rows.length - 1]?.cells;
    const hasFieldSelector = Boolean(table.closest('.comparison-results')?.querySelector('select'));
    if (hasFieldSelector) renderedTables.fieldComparisons.tables++;
    for (const body of table.tBodies) {
      for (const [rowIndex, row] of [...body.rows].entries()) {
        renderedTables.rows++;
        if (hasFieldSelector && row.cells.length > 1) {
          const first = row.cells[0];
          renderedTables.fieldComparisons.rows++;
          if (!first.matches('th[scope="row"]') || !first.textContent.trim()) {
            renderedTables.fieldComparisons.missingHeadings.push({
              route, table: name, row: rowIndex + 1, firstCell: first.textContent.trim(),
            });
          }
        }
        const claimCells = [];
        const sourceIds = new Set([...row.querySelectorAll('[data-cite-id], [data-method-source-id]')].map(link =>
          link.getAttribute('data-cite-id') || link.getAttribute('data-method-source-id')));
        for (const [colIndex, cell] of [...row.cells].entries()) {
          renderedTables.cells++;
          const copy = cell.cloneNode(true);
          copy.querySelectorAll('[data-cite-id], [role="tooltip"], [hidden], [aria-hidden="true"], .sr-only, script, style, table').forEach(el => el.remove());
          // A byline, a quotation and its source may share one cell. Preserve those reading boundaries.
          copy.querySelectorAll('br, p, div, li, summary, blockquote, dt, dd, .block').forEach(el => {
            el.prepend('\u001e');
            el.append('\u001e');
          });
          const at = { route, table: name, index: index + 1, row: rowIndex + 1, column: headers?.[colIndex]?.textContent.trim() || colIndex + 1 };
          const claim = copy.textContent.replace(/[\s\u001e]+/g, ' ').trim();
          // A company may have no optional note. A note with a citation still needs readable text.
          const findingColumn = /^(?:reported )?(?:results?|findings?)$/i.test(at.column);
          const citedNote = /^notes?$/i.test(at.column) && cell.querySelector('[data-cite-id]');
          if (!claim && (findingColumn || citedNote)) {
            renderedTables.emptyFindings.push(at);
          }
          if (claim && sourceIds.size && !/^sources?$/i.test(at.column)) claimCells.push(claim);
          for (const part of copy.textContent.split('\u001e')) {
            const text = part.replace(/\s+/g, ' ').trim();
            const tokens = words(text);
            if (tokens.length < 12) continue;
            const key = tokens.join(' ');
            const entry = tableLocations.get(key) ?? { text, tables: new Set(), locations: [] };
            entry.tables.add(tableId);
            entry.locations.push(at);
            tableLocations.set(key, entry);
            if (tokens.length < 45) continue;
            for (const sentence of sentences(text)) {
              const length = words(sentence).length;
              if (length >= 45) renderedTables.longSentences.push({ ...at, words: length, sentence });
            }
          }
        }
        for (const id of sourceIds) {
          const cite = citations.get(id);
          if (!cite || !claimCells.length) continue;
          const key = sourceKey(cite);
          const group = tableRowsBySource.get(key) ?? { url: cite.url, rows: [] };
          group.rows.push({ route, table: name, index: index + 1, row: rowIndex + 1, cells: claimCells });
          tableRowsBySource.set(key, group);
        }
      }
    }
  }
}

// Count each placement, but review identical wording from a reused figure once.
function collectRenderedFigures() {
  if (!existsSync('out/index.html')) return { status: 'export unavailable' };
  const routes = [];
  const copy = new Map();
  const ids = new Set();
  let placements = 0;
  const articleImages = new Map();
  const fullSize = { placements: 0, problems: [] };
  for (const file of globSync('**/index.html', { cwd: 'out' }).sort()) {
    const html = readFileSync(join('out', file), 'utf8');
    if (!html.includes('data-figure-frame=') && !html.includes('data-image-id=') && !html.includes('<table')) continue;
    const route = '/' + file.slice(0, -'index.html'.length);
    const dom = new JSDOM(html);
    try {
      const doc = dom.window.document;
      reviewTables(doc, route);
      let section = 'Introduction';
      let href = route + '#article-start';
      for (const el of doc.querySelectorAll('[data-article-body] :is(h2[id], h3[id], h4[id], figure[data-image-id])')) {
        if (el.tagName !== 'FIGURE') {
          section = el.getAttribute('aria-label') || el.textContent.trim();
          href = route + '#' + el.id;
          continue;
        }
        const id = el.getAttribute('data-image-id');
        const image = articleImages.get(id) ?? { id, kind: el.getAttribute('data-figure-kind'), locations: [] };
        image.locations.push({ href, section });
        if (image.kind === 'paper-figure') {
          fullSize.placements++;
          const file = getImage(id)?.file;
          const links = [...el.querySelectorAll('a[data-full-size-figure]')];
          if (!file || links.length !== 1 || links[0].getAttribute('href') !== file ||
              !links[0].textContent.trim() || !existsSync(join('out', file))) {
            fullSize.problems.push({ id, href });
          }
        }
        articleImages.set(id, image);
      }
      const frames = dom.window.document.querySelectorAll('main [data-figure-frame]');
      if (frames.length) routes.push(route);
      for (const frame of frames) {
        const id = frame.getAttribute('data-figure-frame');
        ids.add(id);
        placements++;
        for (const [part, selector] of [['title', '[data-figure-title]'], ['caption', '[data-figure-caption]'],
          ['text alternative', '[data-chart-description]']]) {
          for (const el of frame.querySelectorAll(selector)) {
            if (el.closest('[data-figure-frame]') !== frame) continue;
            const text = el.textContent.replace(/\s+/g, ' ').trim();
            if (!text) continue;
            const key = JSON.stringify([id, part, text]);
            const row = copy.get(key) ?? { id, part, text, routes: [] };
            if (!row.routes.includes(route)) row.routes.push(route);
            copy.set(key, row);
          }
        }
      }
    } finally {
      dom.window.close();
    }
  }
  renderedTables.status = 'checked';
  renderedTables.longSentences.sort((a, b) => b.words - a.words);
  renderedTables.repeatedCells = [...tableLocations.values()]
    .filter(entry => entry.tables.size > 1)
    .map(({ text, locations }) => ({ text, locations }));
  renderedTables.overlapByTablePair = rankTableOverlap(renderedTables.repeatedCells);
  const descriptionsByRoute = new Map(routes.map(route => [route, new Set()]));
  for (const row of copy.values()) {
    blocks.push({ at: row.routes[0] + ' (figure ' + row.id + ', ' + row.part + ')', text: row.text });
    if (row.part === 'text alternative') {
      for (const route of row.routes) descriptionsByRoute.get(route).add(row.text);
    }
  }
  const registry = {
    mounted: CHART_DESCRIPTIONS.filter(entry => !entry.unmounted).length,
    unmounted: CHART_DESCRIPTIONS.filter(entry => entry.unmounted).length,
    differences: validateRenderedChartDescriptionRoutes(CHART_DESCRIPTIONS, descriptionsByRoute),
  };
  const byImage = [...articleImages.values()].sort((a, b) =>
    b.locations.length - a.locations.length || a.id.localeCompare(b.id));
  return { status: 'checked', routes, placements, distinctFigures: ids.size, passages: [...copy.values()], registry,
    articleImages: { placements: byImage.reduce((sum, image) => sum + image.locations.length, 0), byImage, fullSize } };
}
const renderedFigures = collectRenderedFigures();

const sentencesByText = new Map();
const sourceLists = [];
const briefCitationPassages = [];
const dense = [];
for (const block of blocks) {
  if (/^(?:also|see also|more papers|related (?:work|papers|research)|further reading)\s*:/i.test(block.text)) {
    const references = (block.ids ?? []).map(id => {
      const cite = citations.get(id);
      return { id, url: cite.url, otherPassages: passagesBySource.get(sourceKey(cite)) ?? [] };
    });
    sourceLists.push({ at: block.at, section: block.section, text: block.text, references });
  } else if (block.ids?.length >= 4) {
    const sources = new Set(block.ids.map(id => sourceKey(citations.get(id))));
    const wordCount = words(block.text).length;
    if (sources.size >= 4 && wordCount <= 8 * sources.size) {
      briefCitationPassages.push({ at: block.at, section: block.section, text: block.text, ids: block.ids, sources: sources.size, words: wordCount });
    }
  }
  // The lead extractor expects an English capital. Policy names also open sentences with π.
  for (const sentence of sentences(block.text).flatMap(s => s.split(/(?<=[.!?])\s+(?=[πΔΣ])/u))) {
    const tokens = words(sentence);
    if (tokens.length >= 45) dense.push({ words: tokens.length, at: block.at, sentence });
    if (tokens.length < 10) continue;
    const key = tokens.join(' ');
    const row = sentencesByText.get(key) ?? { sentence, locations: [] };
    row.locations.push(block.at);
    sentencesByText.set(key, row);
  }
}
const repeats = [...sentencesByText.values()].filter(row => row.locations.length > 1);
briefCitationPassages.sort((a, b) => b.sources - a.sources || a.words - b.words);
const phrases = new Map();
const overlaps = [];
const sentenceRows = [...sentencesByText.entries()];
for (const [index, [key, current]] of sentenceRows.entries()) {
  const parts = key.split(' ');
  const matches = new Set();
  const passages = new Set();
  for (let i = 0; i + 12 <= parts.length; i++) passages.add(parts.slice(i, i + 12).join(' '));
  for (const passage of passages) {
    const prior = phrases.get(passage) ?? [];
    for (const other of prior) {
      if (matches.has(other)) continue;
      matches.add(other);
      overlaps.push({ passage, left: sentenceRows[other][1], right: current });
    }
    prior.push(index);
    phrases.set(passage, prior);
  }
}

const sharedEvidence = [];
// Put a source's actual table rows beside its prose. A comparison card can lag a paper
// even when none of the sentences repeat. These groups are reading assignments.
const tableEvidenceGroups = [...tableRowsBySource.entries()].flatMap(([source, group]) => {
  const passages = passagesBySource.get(source) ?? [];
  if (!passages.length && group.rows.length < 2) return [];
  return [{ source, url: group.url, rows: group.rows, passages }];
}).sort((a, b) => a.source.localeCompare(b.source));
const laneCount = Math.min(7, tableEvidenceGroups.length);
const tableEvidenceReview = {
  groups: tableEvidenceGroups,
  weekly: Array.from({ length: laneCount }, (_, lane) => {
    const start = Math.floor(lane * tableEvidenceGroups.length / laneCount);
    const end = Math.floor((lane + 1) * tableEvidenceGroups.length / laneCount);
    const size = end - start;
    return tableEvidenceGroups[start + ((week % size) + size) % size].source;
  }),
};
for (const [i, left] of articles.entries()) {
  for (const right of articles.slice(i + 1)) {
    const shared = [...left.sources].filter(s => right.sources.has(s));
    const union = left.sources.size + right.sources.size - shared.length;
    sharedEvidence.push({ left: left.route, right: right.route, shared,
      fractionOfUnion: union ? shared.length / union : 0 });
  }
}
sharedEvidence.sort((a, b) => b.fractionOfUnion - a.fractionOfUnion);
const reviewQueue = DOMAINS.map(domain => {
  const pages = articles.filter(a => a.domain === domain).sort((a, b) => a.route.localeCompare(b.route));
  const page = pages[((week % pages.length) + pages.length) % pages.length];
  const rotation = Math.floor(week / pages.length);
  const n = page.evidence.length;
  const claim = n ? page.evidence[((rotation % n) + n) % n] : null;
  const sources = (claim?.ids ?? []).map(id => {
    const c = citations.get(id);
    return { id, title: c.title, url: c.url,
      alsoCitedOn: articles.filter(a => a !== page && a.sources.has(sourceKey(c))).map(a => a.route) };
  });
  return { domain, route: page.route, claim, sources };
});

// Identity checks preserve the citation checker's verdict and evidence. Reading the
// paper against the queued claim is a separate editorial decision.
async function identifySources() {
  const ids = [...new Set(reviewQueue.flatMap(item => item.sources.map(s => s.id)))];
  const results = [];
  for (let i = 0; i < ids.length; i += 3) {
    const batch = await Promise.all(ids.slice(i, i + 3).map(async id => {
      let output;
      try {
        ({ stdout: output } = await exec(process.execPath,
          ['scripts/check-citations.ts', '--id', id, '--timeout', '15000', '--json'], { timeout: 80000 }));
      } catch (error) {
        // A mismatched title is a complete, nonzero result from the checker.
        output = error.stdout;
        if (!output) return { id, verdict: 'unverified', detail: error.message };
      }
      try {
        return JSON.parse(output).results.find(r => r.id === id) ?? { id, verdict: 'unverified' };
      } catch {
        return { id, verdict: 'unverified', detail: 'Citation checker returned no readable result.' };
      }
    }));
    results.push(...batch);
  }
  return results;
}

async function publishedBaseline() {
  const [upstream, site] = await Promise.allSettled([
    exec('git', ['ls-remote', 'origin', 'refs/heads/main'], { timeout: 20000 }),
    fetch('https://robot-wiki.com/now/', { signal: AbortSignal.timeout(20000) }).then(async response => {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const dom = new JSDOM(await response.text());
      try {
        const section = dom.window.document.querySelector('#what-changed');
        if (!section) throw new Error('The public developments section could not be located.');
        return { url: response.url, lastModified: response.headers.get('last-modified'),
          developments: section.querySelectorAll('[data-now-row]').length };
      } finally {
        dom.window.close();
      }
    }),
  ]);
  return {
    upstreamMain: upstream.status === 'fulfilled' ? upstream.value.stdout.split(/\s/)[0] : { error: upstream.reason.message },
    publicNews: site.status === 'fulfilled' ? site.value : { error: site.reason.message },
  };
}

async function proseFindings() {
  const exported = existsSync('out/index.html');
  const args = ['scripts/lint-prose.ts', ...(exported ? [] : ['--source-only'])];
  const exportModifiedAt = exported ? statSync('out/index.html').mtime.toISOString() : null;
  try {
    const { stdout } = await exec(process.execPath, args);
    return { status: 'passed', exportModifiedAt,
      coverage: stdout.split('\n').filter(s => /sweep over \d+ exported|marker lint over \d+ MDX/.test(s)) };
  } catch (error) {
    return { status: 'review needed', exportModifiedAt, detail: error.stderr || error.message };
  }
}

async function reviewCitationBylines() {
  try {
    let stdout;
    try {
      ({ stdout } = await exec(process.execPath, ['scripts/check-crossref-authors.ts', '--json'], { maxBuffer: 4_000_000 }));
    } catch (error) {
      // The standalone command exits 1 when editors have discrepancies to read.
      if (error.code !== 1 || !error.stdout?.trim().startsWith('{')) throw error;
      stdout = error.stdout;
    }
    return { status: 'checked', ...JSON.parse(stdout) };
  } catch (error) {
    return { status: 'unavailable', error: error.stderr || error.message };
  }
}

function previousUpdates() {
  const dir = values['out-dir'];
  if (!dir || !existsSync(dir)) return null;
  const files = readdirSync(dir).filter(f => /^corpus-[\dTZ.-]+\.json$/.test(f)).sort().reverse();
  let repositories;
  let marketWriting;
  let citedRevisions;
  for (const file of files) {
    const prior = JSON.parse(readFileSync(join(dir, file), 'utf8')).sourceUpdates;
    if (!prior) continue;
    repositories ??= prior.repositories;
    marketWriting ??= prior.marketWriting;
    citedRevisions ??= prior.citedRevisions;
    if (prior.papers.status === 'checked') return { repositories, marketWriting, citedRevisions, papers: prior.papers };
  }
  return { repositories, marketWriting, citedRevisions, papers: null };
}

const sampledIds = reviewQueue.flatMap(q => q.sources.map(s => sourceKey(citations.get(s.id))))
  .filter(key => key.startsWith('arxiv:')).map(key => key.slice('arxiv:'.length));
const report = {
  generatedAt: now.toISOString(), weekOf: day,
  revision: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  changedInputs: execFileSync('git', ['status', '--short', '--', 'content', 'data', 'components', 'lib', 'scripts/review-*.mjs'], { encoding: 'utf8' }).trim(),
  coverage: { articles: articles.length, pairs: sharedEvidence.length, glossaryDefinitions: GLOSSARY.length,
    developments: DEVELOPMENTS.length, trajectories: TRAJECTORIES.length, deliveryGaps: DELIVERY_GAPS.length,
    figureCaptions: figures.length, blocks: blocks.length },
  linkedReviewDates: reviewDatedReadings(articles, DEVELOPMENTS),
  questionCopy, newsRowReview, renderedFigures, renderedTables, tableEvidenceReview, sourceLists, briefCitationPassages, longSentences: dense.sort((a, b) => b.words - a.words),
  repeatedSentences: repeats, repeatedCitationGroups, sharedPassages: overlaps, sharedEvidence, reviewQueue,
  plotLabels: values.live ? await reviewPlotLabels() : null,
  citationPassages: values.live ? await reviewCitationPassages() : null,
  liveChecks: values.live ? await checkTrialCounts() : [],
  citationBylines: values.live ? await reviewCitationBylines() : null,
  sourceUpdates: values.live ? await checkSourceUpdates([...articles, newsSources], projects, previousUpdates(), now.toISOString(), sampledIds, CITATIONS.map(c => c.url)) : null,
  sourceIdentity: values.live ? await identifySources() : [],
  published: values.live ? await publishedBaseline() : null,
  proseLint: await proseFindings(),
};
const output = JSON.stringify(report, null, 2) + '\n';
if (values['out-dir']) {
  const dir = resolve(values['out-dir']);
  mkdirSync(dir, { recursive: true });
  const path = join(dir, 'corpus-' + now.toISOString().replaceAll(':', '-') + '.json');
  const tmp = path + '.' + process.pid + '.tmp';
  writeFileSync(tmp, output, { flag: 'wx' });
  renameSync(tmp, path);
  console.log(path);
  console.log(report.coverage, 'Reference lists:', sourceLists.length, 'Repeated sentences:', repeats.length);
  console.log('Other short passages citing four or more distinct sources:', briefCitationPassages.length);
  console.log('News rows to read together:', newsRowReview.recent.length, 'from the last seven days and', newsArchiveRotation.length, 'rotating archive entries');
  console.log('Sources shared by table rows or prose:', tableEvidenceGroups.length, 'with', tableEvidenceReview.weekly.length, 'selected for the week');
  console.log('Groups of four or more previously cited sources:', repeatedCitationGroups.length);
  if (renderedFigures.status === 'checked') {
    for (const problem of renderedFigures.registry.differences) console.log('Chart description:', problem.component, problem.message);
    console.log('Exported figures:', renderedFigures.placements, 'placements,', renderedFigures.passages.length, 'distinct texts');
    const images = renderedFigures.articleImages;
    console.log('Article stills:', images.byImage.length, 'distinct,', images.placements, 'placements');
    console.log('Paper figure file links:', images.fullSize.placements, 'placements,', images.fullSize.problems.length, 'problems');
    for (const image of images.byImage.filter(image => image.locations.length > 1).slice(0, 3)) {
      console.log('Shared article image:', image.id, image.locations.map(place => place.href).join(' '));
    }
  } else console.log('Exported figure text:', renderedFigures.status);
  if (renderedTables.status === 'checked') {
    console.log('Exported tables:', renderedTables.tables, 'tables,', renderedTables.cells, 'body cells,',
      renderedTables.longSentences.length, 'long sentences,', renderedTables.repeatedCells.length, 'repeated passages across tables');
    for (const cell of renderedTables.emptyFindings) console.log('Missing table finding:', cell.route, cell.table, 'row', cell.row, cell.column);
    const { tables, rows, missingHeadings } = renderedTables.fieldComparisons;
    console.log('Field comparisons:', tables, 'tables,', rows, 'rows,', missingHeadings.length, 'missing row headings');
    for (const entry of missingHeadings) console.log('Missing comparison row heading:', entry.route, entry.table, 'row', entry.row, entry.firstCell);
    for (const pair of renderedTables.overlapByTablePair.slice(0, 3)) {
      console.log('Table pair with', pair.passages, 'shared passages:', pair.tables.map(t => t.route + ' table ' + t.index).join(' and '));
    }
  }
  if (report.plotLabels?.status === 'checked') {
    for (const view of report.plotLabels.viewports) {
      console.log('Reading layout:', view.width, 'px,', view.labels, 'visible SVG labels,', view.bandTexts, 'figure explanation text runs,', view.statFields, 'statistic labels and notes,', view.scrollingTables, 'scrolling tables of', view.tableRegions, 'table regions,', view.findings.length, 'to inspect');
    }
  } else if (report.plotLabels) console.log('Plot labels unverified:', report.plotLabels.detail);
  if (report.citationPassages?.status === 'checked') {
    for (const view of report.citationPassages.viewports) {
      console.log('Cited passages:', view.width + 'px,', view.passages, 'round trips,', view.questions, 'questions,', view.findings.length, 'findings');
    }
  } else if (report.citationPassages) console.log('Cited passages unverified:', report.citationPassages.detail);
  for (const result of report.liveChecks) console.log(basename(result.article), result.unit ?? result.detail, result.status);
  if (report.citationBylines?.status === 'checked') {
    const { checked, divergences, unverified } = report.citationBylines;
    console.log('Citation metadata:', checked, 'records compared,', divergences.length, 'differences,', unverified.length, 'unverified');
  } else if (report.citationBylines) console.log('Citation metadata unavailable:', report.citationBylines.error);
  if (report.sourceUpdates) {
    const { papers, repositories, sampledPapers, marketWriting } = report.sourceUpdates;
    const revisions = report.sourceUpdates.citedRevisions;
    if (revisions) {
      console.log('Cited preprint versions:', revisions.checked, 'of', revisions.expected, 'checked');
      for (const update of revisions.changes) console.log('Compare with v' + update.from, update.url, update.routes.join(', '));
      for (const error of revisions.errors) console.log('Preprint versions to retry:', error.ids.join(', '), error.detail);
    }
    for (const outlet of marketWriting) {
      console.log('Market writing:', outlet.publisher, outlet.status, outlet.detail ?? (outlet.changes.length + ' new or revised articles'));
      for (const entry of outlet.changes ?? []) console.log(entry.title ?? entry.url, entry.dateInIndex, entry.url);
    }
    console.log('Recent robotics papers:', papers.total ?? papers.detail);
    if (papers.abstractReview) {
      const a = papers.abstractReview;
      console.log('Robotics abstracts read:', a.checked, 'of', a.expected, 'with', a.additionalMatches, 'topic matches beyond', a.titleMatches, 'in titles');
      for (const failure of a.errors) console.log('Abstracts to retry:', failure.ids.join(', '), failure.detail);
    }
    for (const e of papers.entries ?? []) {
      if (e.withdrawalMention) console.log('Withdrawal check:', e.url, e.currentStatus, e.citedOn);
    }
    for (const e of sampledPapers.filter(e => e.status !== 'no current withdrawal banner')) {
      console.log('Cited paper needs reading:', e.url, e.status, e.citedOn);
    }
    console.log('Project repositories:', repositories.length);
    for (const p of repositories.filter(p => ['unverified', 'revision changed'].includes(p.status))) {
      const history = p.branch ? p.url + '/commits/refs/heads/' + p.branch.split('/').map(encodeURIComponent).join('/') : p.url;
      console.log(history, p.status, p.lastVerified?.sha ?? p.detail);
    }
  }
  for (const entry of report.linkedReviewDates.older) {
    console.log('Check article review date:', entry.route, entry.lastReviewed, entry.story, entry.date);
  }
  for (const source of report.sourceIdentity.filter(s => s.titleComparison !== 'match')) {
    console.log('Source identity needs reading:', source.id, source.verdict);
  }
} else {
  process.stdout.write(output);
}
if (renderedFigures.registry?.differences.length || renderedTables.emptyFindings.length || renderedTables.fieldComparisons.missingHeadings.length) process.exitCode = 1;
if (report.proseLint.status !== 'passed' || report.liveChecks.some(result => result.status !== 'matched')) process.exitCode = 1;
const papers = report.sourceUpdates?.papers;
if (report.sourceUpdates?.citedRevisions?.errors.length) process.exitCode = 1;
if (papers && (papers.status !== 'checked' || papers.abstractReview?.status !== 'checked' || papers.entries.some(e => e.citedOn.length && e.currentStatus === 'withdrawn'))) process.exitCode = 1;
if (report.sourceUpdates?.sampledPapers.some(e => e.status === 'withdrawn')) process.exitCode = 1;

if (report.plotLabels && (report.plotLabels.status !== 'checked' || report.plotLabels.viewports.some(view => view.findings.length))) process.exitCode = 1;
if (report.citationPassages && (report.citationPassages.status !== 'checked' || report.citationPassages.viewports.some(view => view.findings.length))) process.exitCode = 1;
