import { JSDOM } from 'jsdom';
import { DEVELOPMENTS } from '../data/now.ts';
import { PLANNING_RESULTS_URL, PLANNING_ROUNDS, PLANNING_TRIALS, TIMED_PLANNERS } from '../lib/world-model-figures.ts';

export async function checkRobotZeroSelection(body, read) {
  const section = body.split('### What did RobotZero select?')[1]?.split(/^#{1,3} /m)[0] ?? '';
  const url = section.match(/https:\/\/arxiv\.org\/html\/2612\.03019v\d+#A3\.SS5\b/)?.[0];
  if (!url) throw new Error('Missing the versioned RobotZero candidate-selection protocol.');
  const dom = new JSDOM(await read(url));
  try {
    const protocol = dom.window.document.getElementById('A3.SS5')?.textContent.replace(/\s+/g, ' ') ?? '';
    const counts = protocol.match(/(\d+) candidates in (\d+) scene groups/);
    if (!counts || !protocol.includes('same policy and original scene seed per group')) {
      throw new Error('Could not identify the recorded pool or its grouping.');
    }
    const candidates = Number(counts[1]), groups = Number(counts[2]);
    if (!groups || candidates % groups !== 0) throw new Error('Unrecognized size of the candidate groups.');
    const perGroup = candidates / groups;
    const article = section.replaceAll('**', '');
    return { url, unit: 'recorded simulator attempts grouped by policy and scene', candidates, groups, perGroup,
      matches: article.includes(candidates + ' recorded attempts') && article.includes('in ' + groups + ' groups') &&
        perGroup === 10 && article.includes('ten candidate motions') &&
        protocol.includes('four seconds') && article.includes('four-second video predictions') &&
        protocol.includes('heatmap is not an input') && article.includes('judge assessed contact from the video') };
  } finally {
    dom.window.close();
  }
}

export async function checkGripWorld(body, read, story = DEVELOPMENTS.find(row => row.id === 'gripworld-task-errors')) {
  const url = body.match(/https:\/\/arxiv\.org\/html\/2612\.04926v\d+#S4\.T2\b/)?.[0];
  if (!url) throw new Error('Missing the versioned GRIPWorld task results.');
  const dom = new JSDOM(await read(url));
  try {
    const doc = dom.window.document;
    const table = doc.getElementById(new URL(url).hash.slice(1));
    const rows = [...(table?.querySelectorAll('tr') ?? [])].map(tr => [...tr.cells].map(td => td.textContent.trim()));
    const protocol = doc.body.textContent.replace(/\s+/g, ' ').match(/(\d+) closed-loop trials per task in each world model with (\d+) physical trials per task/);
    const hardware = rows.find(row => row[0] === 'Physical robot');
    const model = rows.find(row => row[0] === 'Ours');
    const names = ['Pick up the red block', 'Wipe the table', 'Press the switch', 'Open the drawer', 'Manipulate the green bottle'];
    if (!protocol || !hardware || !model || rows[0]?.slice(1, 6).join(',') !== 'T1,T2,T3,T4,T5') {
      throw new Error('Unrecognized GRIPWorld trial protocol, evaluator or task columns.');
    }
    const trials = [Number(protocol[2]), Number(protocol[1])];
    const totals = [0, 0];
    const results = names.map((label, i) => {
      const rates = [hardware[i + 1], model[i + 1]];
      if (!rates.every(value => /^\d+(?:\.\d+)?$/.test(value) && Number(value) <= 100)) throw new Error('Invalid success rate for ' + label);
      const counts = rates.map((rate, j) => Number(rate) * trials[j] / 100);
      if (!counts.every(Number.isInteger) || !trials.every(n => n > 0)) throw new Error('Trial counts cannot be recovered for ' + label);
      counts.forEach((count, j) => { totals[j] += count; });
      const row = body.split('\n').find(line => line.startsWith('| ' + label + ' |')) ?? '';
      const printed = [...row.matchAll(/(\d+) of (\d+)/g)].map(m => [Number(m[1]), Number(m[2])]);
      return { label, counts, printed, errorPoints: Math.abs(Number(rates[0]) - Number(rates[1])),
        matches: printed.length === 2 && printed.every(([n, d], j) => n === counts[j] && d === trials[j]) };
    });
    const meanError = results.reduce((sum, task) => sum + task.errorPoints, 0) / names.length;
    const paperError = Number(model[rows[0].findIndex(cell => cell.startsWith('MAE'))]);
    const summary = body.match(/robot succeeded in \*\*(\d+) of (\d+)\*\* trials and the model predicted \*\*(\d+) of (\d+)\*\* successes/);
    const wikiError = body.match(/mean absolute error across tasks was \*\*([\d.]+) percentage points\*\*/);
    const pooled = [totals[0], trials[0] * names.length, totals[1], trials[1] * names.length];
    const digest = story?.means.match(/generated trials recorded (\d+) successes and the robot recorded (\d+) in (\d+) attempts each.*hid a ([\d.]+)-point mean absolute error/);
    const newsMatches = !!digest && story.sourceUrl === url && Number(digest[1]) === totals[1] && Number(digest[2]) === totals[0] &&
      [pooled[1], pooled[3]].every(n => n === Number(digest[3])) && Number(digest[4]) === meanError;
    return { url, unit: 'physical and generated successes per task, pooled successes, and mean absolute percentage-point error',
      results, trials, pooled, meanError, paperError, newsMatches,
      matches: newsMatches && results.every(task => task.matches) && !!summary && pooled.every((n, i) => n === Number(summary[i + 1])) &&
        !!wikiError && meanError === Number(wikiError[1]) && meanError === paperError };
  } finally {
    dom.window.close();
  }
}

export async function checkPlannerWait(body, read) {
  if (!body.includes('<WorldModelOutputTimes ') || !body.includes('<Cite id="vjepa2-2025"')) throw new Error('The article no longer mounts the cited planner comparison.');
  const dom = new JSDOM(await read(PLANNING_RESULTS_URL));
  try {
    const table = dom.window.document.getElementById(new URL(PLANNING_RESULTS_URL).hash.slice(1));
    const caption = table?.querySelector('figcaption')?.textContent.replace(/\s+/g, ' ') ?? '';
    const trials = Number(caption.match(/each robot skill, we evaluate each model across (\d+) tasks/i)?.[1]);
    const rows = [...(table?.querySelectorAll('tr') ?? [])].map(tr => [...tr.cells].map(td => td.textContent.replace(/\s+/g, ' ').trim()));
    if (!trials || !caption.includes('single NVIDIA RTX 4090 GPU') ||
        rows[0]?.slice(-2).join(',') !== 'Grasp,Pick-&-Place' ||
        rows[1]?.join('|') !== 'Method|#Samples|Iter.|Horizon|Time|Reach|Cup|Box|Cup|Box') {
      throw new Error('Planner hardware, trial population or results columns changed.');
    }
    const results = TIMED_PLANNERS.map(planner => {
      const name = planner.id === 'vjepa2' ? 'V-JEPA 2-AC' : 'Cosmos (';
      const row = rows.find(cells => cells[0].startsWith(name));
      const time = row?.[4].match(/^(\d+(?:\.\d+)?) (sec|min)\.$/);
      if (!time || ![row[7], row[8]].every(cell => /^\d+%$/.test(cell))) throw new Error('Unknown units for ' + name);
      const seconds = Number(time[1]) * (time[2] === 'min' ? 60 : 1);
      const [boxGrasps, cupPlacements] = [row[7], row[8]].map(cell => Number.parseInt(cell, 10) * trials / 100);
      const samples = Number(row[1]), rounds = Number(row[2]), horizon = Number(row[3]);
      return { name, seconds, samples, rounds, horizon, trials, boxGrasps, cupPlacements,
        matches: seconds === planner.seconds && samples === planner.samples && rounds === PLANNING_ROUNDS && horizon === 1 &&
          trials === PLANNING_TRIALS && boxGrasps === planner.boxGrasps && cupPlacements === planner.cupPlacements };
    });
    return { url: PLANNING_RESULTS_URL, unit: 'seconds per planning call and successful robot trials at each candidate budget',
      results, matches: results.length === 2 && results.every(row => row.matches) };
  } finally {
    dom.window.close();
  }
}
