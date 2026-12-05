import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { JSDOM } from 'jsdom';
import { DEVELOPMENTS } from '../data/now.ts';
import { ACT_CHUNK_FIGURE_URL, ACT_CHUNK_RUNS } from '../lib/chunk-size.ts';

const exec = promisify(execFile);

export async function checkActChunks(body) {
  const { stdout } = await exec('python3', ['scripts/review-act-figure.py'], { timeout: 60_000 });
  const plotted = JSON.parse(stdout);
  return {
    url: ACT_CHUNK_FIGURE_URL, unit: 'mean simulated success rate by separately trained ACT chunk length',
    plotted, matches: body.includes(ACT_CHUNK_FIGURE_URL) && body.includes('<ChunkSizeCurve ') &&
      JSON.stringify(plotted) === JSON.stringify(ACT_CHUNK_RUNS),
  };
}

async function paperRows(read, url) {
  const dom = new JSDOM(await read(url));
  try {
    const figure = dom.window.document.getElementById(new URL(url).hash.slice(1));
    if (!figure) throw new Error('Missing source table at ' + url);
    figure.querySelectorAll('annotation').forEach(node => node.remove());
    return [...figure.querySelectorAll('tr')].map(row => [...row.cells].map(cell =>
      cell.textContent.normalize('NFKC').replace(/\s+/g, ' ').trim()));
  } finally {
    dom.window.close();
  }
}

export async function checkAnyH(body, read, story = DEVELOPMENTS.find(row => row.id === 'anyh-delay')) {
  const url = 'https://arxiv.org/html/2612.04360v1#S4.T5';
  const [header, ...records] = await paperRows(read, url);
  const delays = header.slice(1, -1).map(value => value.match(/τ=([\d.]+) s/)?.[1]);
  const lines = body.split('\n');
  const start = lines.findIndex(line => line.startsWith('| Moves per plan |'));
  const articleDelays = [...(lines[start] ?? '').matchAll(/([\d.]+) s/g)].map(m => m[1]);
  if (!body.includes(url) || !body.includes('15 times per second') || !story || story.sourceUrl !== url ||
      delays.length !== 3 || delays.join('|') !== articleDelays.join('|') || records.length !== 4) {
    throw new Error('Check the arm, control rate, source link and delay conditions for AnyH.');
  }
  const results = records.map(([name, ...cells], i) => {
    const label = name === 'Ours (dial)' ? 'Chosen from the delay' : name.replace(/^Fixed h=/, 'Fixed at ');
    const trials = cells.slice(0, -1);
    if (trials.some(value => !/^\d+\/20$/.test(value))) throw new Error('Unknown AnyH trial denominator.');
    const successes = trials.reduce((total, value) => total + Number(value.split('/')[0]), 0);
    const total = successes + '/' + (20 * trials.length);
    const articleRow = (lines[start + 2 + i] ?? '').split('|').slice(1, -1).map(cell => cell.trim());
    return { label, trials, total, matches: cells.at(-1) === total && articleRow.join('|') === [label, ...trials].join('|') };
  });
  const dial = results.find(row => row.label === 'Chosen from the delay');
  const summary = dial?.total.replace('/', ' of ');
  return { url, unit: 'physical pick-and-place successes at three fixed delays, out of 20 per condition',
    results, matches: results.every(row => row.matches) && !!summary && body.includes(summary) && story.means.includes(summary) };
}

export async function checkAlarmClock(body, read, story = DEVELOPMENTS.find(row => row.id === 'yield-alarm-timing')) {
  const url = 'https://arxiv.org/html/2612.02664v1#S5.T1';
  const rows = await paperRows(read, url);
  const conditions = rows.find(row => row[0] === 'signal')?.slice(1);
  const scores = rows.find(row => row[0] === 'Episode length (null)')?.slice(1);
  if (!scores || !conditions || conditions.length !== 4 || scores.length !== conditions.length ||
      scores.some(score => !/^(?:0|1)\.\d{3}$/.test(score) || Number(score) > 1) ||
      !body.includes(url) || story?.sourceUrl !== url) throw new Error('Missing the four episode-length comparisons.');
  const minimum = Math.min(...scores.map(Number));
  const phrase = 'at least ' + minimum;
  return { url, unit: 'AUROC from completed simulated episode length across four policy regimes', conditions, scores, minimum,
    matches: body.includes(phrase) && story.means.includes(phrase) };
}
