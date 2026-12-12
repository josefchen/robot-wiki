import { JSDOM } from 'jsdom';
import { EXPO_RESULTS_URL, EXPO_RUNS, EXPO_TASKS, EXPO_TRIALS } from '../lib/expo-ft-results.ts';

export async function checkExpoTrials(body, read) {
  if (!body.includes('<ExpoFtResults ') || !body.includes(EXPO_RESULTS_URL)) throw new Error('Missing the cited EXPO-FT comparison.');
  const dom = new JSDOM(await read(EXPO_RESULTS_URL));
  try {
    const doc = dom.window.document;
    const rows = id => [...doc.getElementById(id).querySelectorAll('tr')]
      .map(row => [...row.cells].map(cell => cell.textContent.replace(/\s+/g, ' ').trim()));
    const [units, names, ...comparison] = rows('S5.T1');
    const expected = EXPO_RUNS.map(run => run.paperLabel);
    if (units[1] !== 'Success Rate (x/' + EXPO_TRIALS + ')' || names.join('|') !== expected.join('|')) {
      throw new Error('EXPO-FT trial unit or training conditions changed.');
    }
    const tasks = comparison.filter(row => row[0] !== 'Average');
    const results = EXPO_TASKS.map((task, index) => {
      const source = tasks.find(row => row[0] === task)?.slice(1);
      const printed = EXPO_RUNS.map(run => run.counts[index] === null ? '-' : run.counts[index] + '/' + EXPO_TRIALS);
      return { task, source, printed, matches: source?.join('|') === printed.join('|') };
    });
    const [timingHeader, , ...training] = rows('S5.T2');
    if (timingHeader[1] !== 'Online data (min)') throw new Error('Unrecognized robot time unit.');
    const variants = training.filter(row => row[0] !== 'Average');
    const times = variants.map(row => Number(row[1]));
    if (!times.length || times.some(n => !Number.isFinite(n) || n <= 0)) throw new Error('Missing online interaction times.');
    const meanMinutes = Math.round(10 * times.reduce((a, b) => a + b) / times.length) / 10;
    const cubeMinutes = Number(variants.find(row => row[0] === 'Cube Pick')?.[1]);
    const cubeDemos = Number(doc.getElementById('A3.SS1.SSS0.Px6')?.textContent.match(/pre-collect (\d+) demonstrations/)?.[1]);
    const statedMean = Number(body.match(/\*\*([\d.]+) minutes\*\* cover/)?.[1]);
    const cube = body.match(/Cube picking used (\d+) minutes after (\d+) demonstrations/);
    const population = Number(body.match(/online robot interaction across (\d+) task variants/)?.[1]);
    const matches = tasks.length === results.length && results.every(r => r.matches) &&
      Number(training.find(row => row[0] === 'Average')?.[1]) === meanMinutes && meanMinutes === statedMean &&
      population === variants.length && cube !== null && cubeMinutes === Number(cube[1]) && cubeDemos === Number(cube[2]);
    return { url: EXPO_RESULTS_URL, unit: 'successful physical trials, unreported conditions and minutes of online interaction',
      results, variants: variants.length, meanMinutes, cubeMinutes, cubeDemos, matches };
  } finally {
    dom.window.close();
  }
}
