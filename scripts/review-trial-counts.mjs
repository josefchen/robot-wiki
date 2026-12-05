import { readFileSync } from 'node:fs';
import matter from 'gray-matter';
import { CITATIONS } from '../data/citations.ts';

async function readPublic(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(45000) });
  if (!response.ok) throw new Error('HTTP ' + response.status + ' for ' + url);
  return response.text();
}

async function judgeCounts(body) {
  const url = body.match(/https:\/\/huggingface\.co\/datasets\/josefchen\/RoboJev-evals\/resolve\/[0-9a-f]{40}\/benchmark\.jsonl\b/)?.[0];
  if (!url) throw new Error('Pinned evaluation file missing from the article.');
  const rows = (await readPublic(url)).trim().split(/\r?\n/).map(line => JSON.parse(line));
  const suites = [
    ['so101', 'SO-101 benchmark'], ['unseen', 'Unseen lab and robot setups'],
    ['community', 'Community clips with a clear label'],
  ];
  const results = suites.map(([suite, label]) => {
    const source = [0, 0, 0, 0];
    for (const row of rows.filter(r => r.suite === suite && r.scored)) {
      const score = row.predictions?.['RoboJev-27B'];
      if (typeof score !== 'number' || !Number.isFinite(score) || score < 0 || score > 1 ||
          !['success', 'failure'].includes(row.label)) throw new Error('Invalid scored row in ' + suite);
      const success = row.label === 'success';
      const start = success ? 0 : 2;
      source[start + 1]++;
      if ((score >= 0.5) === success) source[start]++;
    }
    const line = body.split('\n').find(line => line.startsWith('| ' + label + ' |'));
    const printed = [...(line ?? '').matchAll(/(\d+)\s+of\s+(\d+)/g)].flatMap(m => [Number(m[1]), Number(m[2])]);
    return { label, source, printed, matches: source[1] > 0 && source[3] > 0 &&
      printed.length === 4 && source.every((value, i) => value === printed[i]) };
  });
  return { url, unit: 'accepted successes / actual successes, rejected failures / actual failures at threshold 0.5',
    results, matches: results.every(r => r.matches) };
}

async function cameraCounts(body) {
  const registry = CITATIONS.find(c => c.id === 'armnetbench-v01-2026');
  const url = registry?.url.replace('/blob/', '/raw/');
  if (!url || !/^https:\/\/huggingface\.co\/datasets\/armnet\/armnetbench_v01_robometer\/raw\/[0-9a-f]{40}\/README\.md$/.test(url)) {
    throw new Error('Expected the versioned ArmnetBench data card cited by the article.');
  }
  const { data, content } = matter(await readPublic(url));
  const views = Number(content.match(/(\d+)-camera episode contributes/)?.[1]);
  if (!views) throw new Error('No camera count stated by the release.');
  const results = [['single-arm', 'so101'], ['two-arm', 'bimanual_so101']].map(([label, id]) => {
    const config = data.dataset_info.find(c => c.config_name === id);
    const clips = config?.splits.find(s => s.name === 'train')?.num_examples;
    if (!Number.isSafeInteger(clips) || clips <= 0 || clips % views) throw new Error('Unexpected clip count for ' + id);
    const source = [clips, clips / views];
    const pattern = new RegExp(label + ' files have ([\\d,]+) clips from ([\\d,]+) attempts', 'i');
    const match = body.match(pattern);
    const printed = match ? [1, 2].map(i => Number(match[i].replaceAll(',', ''))) : [];
    return { label, source, printed, matches: printed.length === 2 && source.every((v, i) => v === printed[i]) };
  });
  const summed = results.reduce((n, r) => n + r.source[1], 0);
  const printedTotal = Number(body.match(/\*\*([\d,]+) attempts filmed/)?.[1]?.replaceAll(',', ''));
  return { url, unit: 'camera clips / recorded attempts', views, results, summed, printedTotal,
    matches: results.every(r => r.matches) && summed === printedTotal };
}

export async function checkTrialCounts() {
  const checks = [
    ['content/data-hardware/robojev-success-detection.mdx', judgeCounts],
    ['content/data-hardware/datasets.mdx', cameraCounts],
  ];
  return Promise.all(checks.map(async ([article, check]) => {
    try {
      const result = await check(readFileSync(article, 'utf8'));
      return { article, status: result.matches ? 'matched' : 'review needed', ...result };
    } catch (error) {
      return { article, status: 'unverified', detail: error.message };
    }
  }));
}
