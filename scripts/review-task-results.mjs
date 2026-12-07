import { JSDOM } from 'jsdom';
import { CITATIONS } from '../data/citations.ts';
import { GR2_RESULTS } from '../lib/wbc-decomposition.ts';

// The paper rounds to one decimal. Only infer a count if it is unique.
function countFromRate(rate, total) {
  const counts = Array.from({ length: total + 1 }, (_, n) => n)
    .filter(n => (100 * n / total).toFixed(1) === rate);
  if (counts.length !== 1) throw new Error('Ambiguous count for ' + rate + '% of ' + total);
  return counts[0];
}

function pairedOutcomes(model, successRate, splitRate, attempts, pairs) {
  if (attempts !== 2 * pairs) throw new Error('Each goal pair needs two scored attempts.');
  const successes = countFromRate(successRate, attempts);
  const one = countFromRate(splitRate, pairs);
  const both = (successes - one) / 2, neither = pairs - both - one;
  if (!Number.isInteger(both) || both < 0 || neither < 0) throw new Error('Inconsistent paired outcomes for ' + model);
  return { model, successRate, splitRate, successes, both, one, neither };
}

export async function checkArenaVotes(lesson, market, read) {
  const url = 'https://arxiv.org/html/2612.02846v1#S5.T3';
  const dom = new JSDOM(await read(url));
  try {
    const doc = dom.window.document;
    const agreement = doc.getElementById('S4.T1')?.querySelector('table');
    const leaderboard = doc.getElementById('S5.T3');
    const rows = [...(agreement?.rows ?? [])];
    const all = rows.findIndex(row => row.cells.length === 1 && row.textContent.includes('All '));
    const group = rows[all]?.textContent.match(/All ([\d,]+) sessions, ([\d,]+) with a human winner/);
    const model = rows.slice(all + 1).find(row => row.cells[0]?.textContent.trim() === 'Qwen3.7 Flash' &&
      row.cells[1]?.textContent.trim() === 'ext.+wrist');
    const population = leaderboard?.querySelector('figcaption')?.textContent
      .match(/from ([\d,]+) decisive human votes.*?on all ([\d,]+) sessions/s);
    if (!group || !population || !model) throw new Error('Missing full-sample agreement or leaderboard counts.');
    const agreementRate = parseFloat(model.cells[3].textContent);
    const sessionCost = Number(model.cells[6].textContent);
    const ranks = [...leaderboard.querySelector('table').rows].slice(1).map(row => ({
      policy: row.cells[1].textContent.trim(), human: Number(row.cells[0].textContent), judge: Number(row.cells[2].textContent),
    })).sort((a, b) => a.human - b.human);
    const count = ranks.length;
    if (ranks.some((row, i) => row.human !== i + 1) ||
        ranks.map(row => row.judge).sort((a, b) => a - b).some((rank, i) => rank !== i + 1)) {
      throw new Error('The two policy rankings must each contain all ranks exactly once.');
    }
    const reversals = ranks.reduce((sum, row, i) =>
      sum + ranks.slice(i + 1).filter(other => other.judge < row.judge).length, 0);
    const pairs = count * (count - 1) / 2;
    const diffusion = ranks.find(row => row.policy === 'paligemma_diffusion');
    return { url, unit: 'agreement per decisive session, judging cost per pair of recordings, and reversed policy rankings',
      allSessions: group[1], humanWinners: group[2], rankingVotes: population[1], rankingSessions: population[2],
      agreementRate, sessionCost, ranks, pairs, reversals,
      matches: lesson.includes(agreementRate + '% of the ' + group[2] + ' sessions') &&
        lesson.includes(population[1] + ' decisive human votes') &&
        lesson.includes('all ' + population[2] + ' sessions') &&
        lesson.includes('reversed ' + reversals + ' of the ' + pairs + ' policy pairs') &&
        diffusion?.human === 6 && diffusion.judge === 2 &&
        lesson.includes('PaliGemma Diffusion sixth and the model votes put it second') &&
        market.includes('$' + sessionCost + ' for two Qwen3.7 Flash calls') && lesson.includes(url) };
  } finally {
    dom.window.close();
  }
}

export async function checkCanReplays(article, read) {
  const url = 'https://www.real2sim.bot/';
  const [data, method] = await Promise.all([read(url + 'benchmark-data.js'), read(url)]);
  // The publisher embeds the run records as JSON literals in its browser data file.
  const published = name => {
    const prefix = 'const ' + name + ' = ';
    const line = data.split('\n').find(s => s.startsWith(prefix));
    if (!line) throw new Error('Missing Real2Sim run records in ' + name);
    return JSON.parse(line.slice(prefix.length).replace(/;$/, ''));
  };
  const example = published('ONE_TASK');
  const replays = Object.fromEntries(example.runs.map(run => [run.h, run]));
  const policies = published('SUMMARY').filter(row => row.m === example.model);
  return { url, unit: 'recorded-action replay and fixed-policy success in two reconstructions of PANDA-01',
    raw: replays.minimal?.replay, studio: replays.rss?.replay,
    policyRuns: policies.map(row => ({ harness: row.h, ...row.axes.closed_loop })),
    matches: example.task === 'PANDA-01' && example.model === 'opus55' &&
      replays.minimal?.replay === 'Fail' && replays.minimal.verdict.includes('ended on the counter') &&
      replays.rss?.replay === 'Pass' && replays.rss.verdict.includes('ended in the bowl') &&
      ['minimal', 'rss'].every(harness => {
        const score = policies.find(row => row.h === harness)?.axes.closed_loop;
        return score?.k === 0 && score.n === 10 &&
          article.includes(url + 'runs.html?task=PANDA-01&model=opus55&harness=' + harness);
      }) &&
      method.includes('no recorded known-good-scene control') &&
      article.includes('left the can on the counter') && article.includes('put the can in the bowl') &&
      article.includes('it finished neither run') && article.includes('in a scene already known to work') };
}

export async function checkTeachingInterfaces(body, read) {
  const url = 'https://arxiv.org/html/2612.02385v1#S4.p10.1';
  const dom = new JSDOM(await read(url));
  try {
    const doc = dom.window.document;
    // The HTML includes both a rendered number and its TeX annotation.
    for (const math of doc.querySelectorAll('math[alttext]')) {
      math.replaceWith(math.getAttribute('alttext').replaceAll('\\%', '%'));
    }
    const paragraph = id => doc.getElementById(id)?.textContent.replace(/\s+/g, ' ').trim() ?? '';
    const people = paragraph('S4.p1').match(/(\d+) younger adult participants.*?and (\d+) older adult participants/);
    const protocol = paragraph('S3.SS6.p3').match(/provided (\d+) demonstrations per task.*?two separate.*?per user.*?fine-tuned VLA (\d+) times/i);
    const times = paragraph('S4.p10.1').match(/Older adults spend more time teaching with VR \(M=([\d.]+),[^)]+\) than with GELLO \(M=([\d.]+)/);
    const success = paragraph('S4.p11.1');
    const rates = success.match(/policies achieve an average success rate of ([\d.]+)%.*?with GELLO demonstrations and ([\d.]+)%.*?with VR demonstrations/);
    const tests = [...success.matchAll(/p=(\.\d+)/g)].map(m => Number(m[1]));
    const cutoff = paragraph('S4.p1').match(/alpha=(0?\.\d+)/);
    if (!people || !protocol || !times || !rates || tests.length !== 2 || !cutoff) {
      throw new Error('Could not recover the two cohorts, teaching protocol, times and robot success tests.');
    }
    const older = Number(people[2]), younger = Number(people[1]);
    const demos = Number(protocol[1]), trials = Number(protocol[2]);
    const minutes = { gello: Number(times[2]), vr: Number(times[1]) };
    const robotSuccess = { gello: Number(rates[1]), vr: Number(rates[2]) };
    const passage = body.split('### Does a faster teaching rig train a more successful robot?')[1]?.split('\n## ')[0] ?? '';
    return { url, unit: 'minutes to teach and mean physical policy success per interface in the older cohort',
      younger, older, demos, trials, minutes, robotSuccess, interfacePValues: tests,
      matches: older === 12 && younger === 24 && demos === 5 && trials === 10 &&
        passage.includes('Twelve older adults each used both GELLO and VR') && passage.includes('five successful demonstrations per interface') &&
        passage.includes('ten physical attempts') && passage.includes(younger + ' younger adults') &&
        passage.includes('about ' + Math.round(minutes.gello) + ' minutes with GELLO and ' + Math.round(minutes.vr) + ' minutes with VR') &&
        passage.includes(robotSuccess.gello.toFixed(1) + '% with GELLO data and ' + robotSuccess.vr.toFixed(1) + '% with VR data') &&
        tests.every(p => p >= Number(cutoff[1])) && passage.includes('no clear difference in robot success between interfaces') };
  } finally {
    dom.window.close();
  }
}

export async function checkCueBridgePairs(body, read) {
  const url = 'https://arxiv.org/html/2612.01901v1#S4.T4';
  const dom = new JSDOM(await read(url));
  try {
    const section = dom.window.document.getElementById('S4.SS4');
    const protocol = section?.textContent.match(/(\d+) rollouts, forming (\d+) within-type goal pairs/);
    const table = section?.querySelector('[id="S4.T4"] table');
    if (!protocol || !table) throw new Error('Missing the physical goal-pair protocol or table 4.');
    const attempts = Number(protocol[1]), pairs = Number(protocol[2]);
    const results = ['CueBridge-WAM w/o anchoring', 'CueBridge-WAM'].map(model => {
      const cells = [...table.rows].find(row => row.cells[0]?.textContent.trim() === model)?.cells;
      if (cells?.length !== 3) throw new Error('Missing physical results for ' + model);
      const successRate = cells[1].textContent.trim(), splitRate = cells[2].textContent.trim();
      return pairedOutcomes(model, successRate, splitRate, attempts, pairs);
    });
    const [without, withAnchor] = results;
    const matches = [['Both', 'both'], ['One', 'one'], ['Neither', 'neither']].every(([label, key]) =>
      body.includes('| ' + label + ' | ' + without[key] + ' | ' + withAnchor[key] + ' |'));
    return { url, unit: 'completed physical requests per pair with the scene and cue type held fixed', attempts, pairs, results,
      matches: matches && body.includes(url) && body.includes(attempts + ' attempts in ' + pairs + ' pairs') &&
        body.includes(withAnchor.successRate + '% of the ' + attempts + ' attempts succeeded') &&
        body.includes(withAnchor.splitRate + '% of the ' + pairs + ' pairs split') };
  } finally {
    dom.window.close();
  }
}

export async function checkHumanCuePairs(body, read) {
  const url = 'https://arxiv.org/html/2612.01901v1#S11.T9';
  const dom = new JSDOM(await read(url));
  try {
    const figure = dom.window.document.getElementById('S11.T9');
    const protocol = figure?.querySelector('figcaption')?.textContent.match(/(\d+) rollouts for SR and nine task pairs for GPIR/);
    const rows = [...(figure?.querySelector('table')?.rows ?? [])];
    const column = rows.length ? [...rows[0].cells].findIndex(cell => cell.textContent.trim() === 'HDem') : -1;
    if (!protocol || column < 0) throw new Error('Missing the physical human-demonstration protocol or column in table 9.');
    const attempts = Number(protocol[1]), pairs = 9;
    const rates = new Map();
    let metric;
    for (const row of rows) {
      const label = row.cells[0].textContent.trim();
      if (label.startsWith('Success rate (SR)')) metric = 'success';
      if (label.startsWith('Goal-pair inconsistency rate (GPIR)')) metric = 'split';
      if (metric && row.cells[column]) rates.set(metric + ':' + label, row.cells[column].textContent.trim());
    }
    const results = ['CueBridge-WAM w/o anchoring', 'CueBridge-WAM'].map(model =>
      pairedOutcomes(model, rates.get('success:' + model), rates.get('split:' + model), attempts, pairs));
    const [earlier, later] = results;
    return { url, unit: 'physical requests and same-scene pairs using recorded human videos', attempts, pairs, results,
      matches: body.includes(url) && body.includes('from ' + earlier.successes + '/' + attempts + ' to ' + later.successes + '/' + attempts + ' requests') &&
        body.includes('two successes rose from ' + earlier.both + ' to ' + later.both) &&
        body.includes('two failures also rose, from ' + earlier.neither + ' to ' + later.neither) };
  } finally {
    dom.window.close();
  }
}

export async function checkDexScale(body, read) {
  const url = body.match(/https:\/\/arxiv\.org\/html\/2612\.04162v\d+#S5\.SS4\b/)?.[0];
  if (!url) throw new Error('Missing the cross-engine evaluation protocol.');
  const dom = new JSDOM(await read(url));
  try {
    const section = dom.window.document.getElementById('S5.SS4')?.textContent.replace(/\s+/g, ' ') ?? '';
    const physx = section.match(/at the target ([\d.]+)% of the time in PhysX, but only ([\d.]+)% of the time in Newton/);
    const newton = section.match(/Newton-only policy falls from ([\d.]+)% to ([\d.]+)% in PhysX/);
    const both = section.match(/co-trained policy scores ([\d.]+)% in PhysX and ([\d.]+)% in Newton/);
    if (!physx || !newton || !both || !section.includes('fraction of evaluation steps') ||
        !section.includes('Transfer to physical hardware remains to be tested')) {
      throw new Error('The source no longer identifies the six measurements and their unit.');
    }
    const reference = [['PhysX only', physx[1], physx[2]], ['Newton only', newton[2], newton[1]], ['Both engines', both[1], both[2]]];
    const rows = reference.map(([label, inPhysX, inNewton]) => {
      const line = body.split('\n').find(s => s.startsWith('| ' + label + ' |'));
      const printed = [...(line ?? '').matchAll(/([\d.]+)%/g)].map(result => result[1]);
      return { label, inPhysX, inNewton, printed, matches: printed.length === 2 && printed[0] === inPhysX && printed[1] === inNewton };
    });
    return { url, unit: 'share of simulated evaluation steps with the object inside the target tolerance',
      rows, matches: rows.every(row => row.matches) && body.includes('**evaluation steps**') };
  } finally {
    dom.window.close();
  }
}

export async function checkCartonArchive(body, read) {
  const page = body.match(/https:\/\/huggingface\.co\/datasets\/DexForceAI\/embodichain_data\/blob\/[0-9a-f]{40}\/demo\/real2sim_carton\/README\.md/)?.[0];
  if (!page) throw new Error('Missing the pinned carton archive.');
  const url = page.replace('/blob/', '/raw/');
  const [notes, index] = await Promise.all([read(url), read(url.replace('README.md', 'archive.v1.json')).then(JSON.parse)]);
  const raw = index.files.filter(file => file.origin === 'unmodified_DROID_raw_1.0.1');
  const videos = raw.filter(file => file.path.endsWith('.mp4'));
  const trajectories = raw.filter(file => file.path.endsWith('.h5'));
  const measured = index.files.filter(file => /^inputs\/measured\/\d+\/prototype\.json$/.test(file.path));
  const historical = notes.match(/historical matrix reported measured (\d+)\/(\d+)/);
  if (!historical || index.schema !== 'real2sim-carton-resource-archive/v1' || !notes.includes('One selected original DROID episode')) {
    throw new Error('The archive no longer identifies the source episode or the measured-motion comparison.');
  }
  const [passed, candidates] = historical.slice(1).map(Number);
  return { url, unit: 'one physical recording and simulated candidates based on its measured motion',
    sourceId: index.source_id, trajectories: trajectories.length, videos: videos.length, measuredStages: measured.length, passed, candidates,
    matches: trajectories.length === 1 && videos.length === 3 && measured.length === 3 &&
      [...raw, ...measured].every(file => file.license === 'CC-BY-4.0') &&
      body.includes('one DROID recording') && body.includes('Three cameras filmed that episode') &&
      body.includes(passed + ' of ' + candidates + ' simulated candidates') };
}

const CHARTS = [
  { hardware: 'Apollo with Inspire hands', category: 'whole-body pick', embodiment: 'Apollo 2 + Inspire' },
  { hardware: 'Apollo with Sharpa hands', category: 'multi-finger dexterity', embodiment: 'Apollo 2 + SharpaWave' },
  { hardware: 'Franka Duo', category: 'gripper dexterity', embodiment: 'Franka Duo' },
];

export async function checkGeminiTasks(body, read) {
  const { url } = CITATIONS.find(source => source.id === 'gemini-robotics-2-2026');
  const dom = new JSDOM(await read(url));
  try {
    const doc = dom.window.document;
    const alts = [...new Set([...doc.querySelectorAll('img[alt]')].map(image => image.alt))];
    const measurements = CHARTS.flatMap(({ hardware, category, embodiment }) => {
      const chart = alts.find(text => text.includes('subtitle "' + hardware + '"'));
      if (!chart) throw new Error('Missing the published task names and rates for ' + hardware);
      return [...chart.matchAll(/"([^"]+)" at ([\d.]+)%/g)].map(([, label, percent]) => {
        const task = label.toLowerCase().replace('pick up from', 'pick from')
          .replace('pick and place', 'pick-and-place').replace(/ tasks$/, '');
        const row = GR2_RESULTS.find(item => item.task === task && item.category === category && item.embodiment === embodiment);
        return { hardware, task, percent: Number(percent), matches: row?.success === Number(percent) };
      });
    });
    const chartNote = doc.body.textContent.replace(/\s+/g, ' ');
    const matches = new Set(measurements.map(row => row.task)).size === GR2_RESULTS.length &&
      measurements.every(row => row.matches) && chartNote.includes('For multifinger tasks we show individual task performance') &&
      body.includes('each average several picking tasks') && body.includes('reported individual tasks');
    return { url, unit: 'task or category success on the named hardware', measurements, matches };
  } finally {
    dom.window.close();
  }
}
