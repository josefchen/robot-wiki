import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { JSDOM } from 'jsdom';
import { TRANSIENT_CONTACT_LIMIT_N } from '../lib/force-limits.ts';
import { DEVELOPMENTS } from '../data/now.ts';
import { CITATIONS } from '../data/citations.ts';
import { getImage } from '../data/images.ts';
import { ACT_CHUNK_FIGURE_URL, ACT_CHUNK_RUNS } from '../lib/chunk-size.ts';

const exec = promisify(execFile);

export async function checkFastSetups(body, read) {
  const url = 'https://arxiv.org/html/2501.09747v1';
  const dom = new JSDOM(await read(url));
  try {
    const doc = dom.window.document;
    const setups = doc.getElementById('A0.F13');
    const rollout = doc.getElementById('S6.F10');
    const label = setups?.querySelector(':scope > figcaption')?.textContent ?? '';
    const imageFile = id => doc.getElementById(id)?.querySelector('img')?.getAttribute('src')?.split('/').pop();
    const laundry = [...doc.querySelectorAll('p')].find(p => p.textContent.includes('five items of clothing randomly placed in a laundry hamper'));
    const caption = getImage('pi0-fast-laundry-folding-2025')?.caption ?? '';
    return { url, unit: 'starting layouts and garments scored in the FAST physical evaluations',
      setups: label.trim(), tableFile: imageFile('A0.F13.sf1'), laundryFile: imageFile('A0.F13.sf5'), runFile: imageFile('S6.F10'),
      matches: label.includes('Sampled initial configurations') &&
        imageFile('A0.F13.sf1') === 'task_bus.jpeg' && imageFile('A0.F13.sf5') === 'task_laundry.jpeg' &&
        rollout?.textContent.includes('on the laundry folding task') && imageFile('S6.F10') === 'quali_rollout.png' &&
        laundry?.textContent.includes('percentage of clothing successfully folded and stacked') &&
        caption.includes('three of five would earn 60%') && body.includes('T-shirt laid flat at 50 Hz') &&
        body.includes(url + '#S6.F10') };
  } finally {
    dom.window.close();
  }
}

export async function checkActChunks(body) {
  const { stdout } = await exec('python3', ['scripts/review-act-figure.py'], { timeout: 60_000 });
  const plotted = JSON.parse(stdout);
  return {
    url: ACT_CHUNK_FIGURE_URL, unit: 'mean simulated success rate by separately trained ACT chunk length',
    plotted, matches: body.includes(ACT_CHUNK_FIGURE_URL) && body.includes('<ChunkSizeCurve ') &&
      JSON.stringify(plotted) === JSON.stringify(ACT_CHUNK_RUNS),
  };
}

export async function paperRows(read, url) {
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

export async function checkCoTrainingMix(body, read) {
  const url = 'https://arxiv.org/html/2503.24361v2#S4.T1';
  const rows = await paperRows(read, url);
  const tasks = rows[1];
  if (tasks?.length !== 6 || rows[0]?.at(-1) !== 'Average') throw new Error('Check the six task columns in co-training table I.');
  const results = ['Real', 'Real + DC + Prior'].map(label => {
    const row = rows.find(cells => cells[0] === label);
    if (row?.length !== tasks.length + 2 || row.slice(1).some(cell => !/^\d+(?:\.\d+)?%$/.test(cell))) {
      throw new Error('Missing task rates for ' + label);
    }
    const rates = row.slice(1, -1).map(parseFloat);
    const mean = (rates.reduce((sum, value) => sum + value, 0) / rates.length).toFixed(1);
    return { label, mean, reported: row.at(-1), door: rates[tasks.indexOf('CloseDoor')], milk: rates[tasks.indexOf('MilkPnP')] };
  });
  const [real, mixed] = results;
  const gain = Math.round(Number(mixed.mean) - Number(real.mean));
  return { url, unit: 'mean physical success across six tasks, with real or mixed demonstrations', results, gain,
    matches: results.every(row => row.mean + '%' === row.reported) && body.includes(url) &&
      body.includes(real.mean + '% with real demonstrations alone to ' + mixed.mean + '% with real and simulated demonstrations') &&
      body.includes('about ' + gain + ' percentage points') && body.includes('door improved from ' + real.door + '% to ' + mixed.door + '%') &&
      body.includes('GR-1 improved from ' + real.milk + '% to ' + mixed.milk + '%') };
}

export async function checkReinforcedCoTraining(body, read) {
  const url = 'https://arxiv.org/html/2602.12628v5#S5.T1';
  const rows = await paperRows(read, url);
  const [header, ...settings] = rows;
  if (header?.[0] !== 'VLA Model' || header.at(-1) !== 'Avg' || header.length !== 7) throw new Error('Check the four-task RL-Co table.');
  const results = ['OpenVLA', 'π0.5'].map(model => {
    const start = settings.findIndex(row => row[0] === model);
    if (start < 0) throw new Error('Missing policy group in RL-Co table: ' + model);
    const group = settings.slice(start + 1, start + 3);
    const rates = ['SFT Co-Training', 'RL-Co (Ours)'].map(method => {
      const row = group.find(cells => cells[0] === method);
      if (row?.length !== 6 || !/^\d+\.\d+\s*±/.test(row.at(-1))) throw new Error('Missing two-session average for ' + model + ' ' + method);
      return parseFloat(row.at(-1)).toFixed(1);
    });
    return { model, supervised: rates[0], reinforced: rates[1], gain: (Number(rates[1]) - Number(rates[0])).toFixed(1) };
  });
  return { url, unit: 'four-task physical success across two sessions, supervised versus reinforcement learning', results,
    matches: body.includes(url) && results.every(row => body.includes(row.supervised + '% to ' + row.reinforced + '% for ' + row.model)) &&
      body.includes(results[0].gain + ' and ' + results[1].gain + ' percentage points') };
}

export async function checkAriseEdits(body, read, story = DEVELOPMENTS.find(row => row.id === 'arise-cable-edits')) {
  const url = 'https://arxiv.org/html/2612.00146v1#S5.T4';
  const dom = new JSDOM(await read(url));
  try {
    const table = dom.window.document.getElementById('S5.T4');
    const caption = table?.querySelector('figcaption')?.textContent.replace(/\s+/g, ' ') ?? '';
    const sample = caption.match(/Cable Routing, round 1\. Each condition has (\d+) rollouts/);
    const rows = [...table?.querySelectorAll('tr') ?? []].map(row => [...row.cells].map(cell => cell.textContent.trim()));
    if (!sample || rows[0]?.[1] !== 'Success (%)') throw new Error('Check the ARISE task, round, trials and success column in table IV.');
    const trials = Number(sample[1]);
    function completions(condition) {
      const percentage = rows.find(row => row[0] === condition)?.[1];
      const count = Math.round(Number(percentage) * trials / 100);
      if (!Number.isFinite(count) || (100 * count / trials).toFixed(1) !== percentage) {
        throw new Error('Check the ARISE success rate and denominator for ' + condition);
      }
      return count;
    }
    const full = completions('ARISE, full editing');
    const endpoint = completions('ARISE, endpoint only');
    return { url, unit: 'physical cable-routing completions by editing method after one training round',
      trials, full, endpoint, matches: body.includes(url) && body.includes('each editing method on ' + trials + ' cable runs') &&
        body.includes('Editing any waypoint led to ' + full + ' completions. Editing only the endpoint led to ' + endpoint + '.') &&
        story?.sourceUrl === url && story.means.includes(full + ' of ' + trials + ' cable runs with full-path edits and ' + endpoint + ' of ' + trials + ' with endpoint edits') };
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
  const regimes = ['Push-T strong', 'Can strong', 'Push-T weak', 'Square weak'];
  if (!scores || !conditions || conditions.join('|') !== regimes.join('|') || scores.length !== conditions.length ||
      scores.some(score => !/^(?:0|1)\.\d{3}$/.test(score) || Number(score) > 1) ||
      !body.includes(url) || story?.sourceUrl !== url) throw new Error('Missing the four episode-length comparisons.');
  const minimum = Math.min(...scores.map(Number));
  const phrase = 'at least ' + minimum;
  return { url, unit: 'AUROC from completed simulated episode length across four policy regimes', conditions, scores, minimum,
    matches: body.includes(phrase) && story.means.includes(phrase) };
}

export async function checkCleo(body, read, story = DEVELOPMENTS.find(row => row.id === 'cleo-pickup-feedback')) {
  const url = 'https://cleo.blog/#pickup';
  const dom = new JSDOM(await read(url));
  try {
    const doc = dom.window.document;
    function trial(chart, label) {
      const node = doc.querySelector(`svg[aria-labelledby="${chart}"] circle[data-tip^="${label}|"]`);
      const match = node?.getAttribute('data-tip')?.match(/\((\d+)\/(\d+)\)/);
      if (!match || Number(match[1]) > Number(match[2]) || Number(match[2]) < 1) {
        throw new Error('Missing or invalid Cléo pickup count for ' + label);
      }
      return { successes: Number(match[1]), attempts: Number(match[2]), words: match[1] + ' of ' + match[2] };
    }
    const chart = 'pickup-success-title';
    const first = trial(chart, 'V1 · Real robot'), last = trial(chart, 'V6 · Real robot');
    const sim = trial(chart, 'V6 · Simulation');
    const easy = trial('pickup-difficulty-title', 'V6 · Easy objects'), hard = trial('pickup-difficulty-title', 'V6 · Hard objects');
    const article = body.split('### When did real pickups change the simulator?')[1]?.split('\n#')[0] ?? '';
    const text = article.replaceAll('**', '');
    const feedback = doc.getElementById('student')?.textContent ?? '';
    const differentObjects = [...doc.querySelectorAll('figcaption')].some(caption => caption.textContent.includes('with different objects'));
    const matches = story?.sourceUrl === url && text.includes(url) && differentObjects &&
      feedback.includes('real cups landed outside the simulated range') && text.includes('cups landed beyond the range') &&
      text.includes(first.words + ' physical attempts') && text.includes('sixth succeeded in ' + last.words) &&
      text.includes(easy.words + ' attempts on the easier objects') && text.includes(hard.words + ' on the harder ones') &&
      text.includes(sim.words + ' simulated attempts using different objects') &&
      easy.successes + hard.successes === last.successes && easy.attempts + hard.attempts === last.attempts &&
      story.means.includes('first policy succeeded in ' + first.words) && story.means.includes('sixth in ' + last.words);
    return { url, unit: 'physical pickups by policy version, with the sixth version split by difficulty', first, last, easy, hard, sim, matches };
  } finally {
    dom.window.close();
  }
}


/** Check the reported run and the supported hardware wherever the wiki compares the two. */
export async function checkSmolPretraining(body, roadmap, read) {
  const url = 'https://arxiv.org/html/2506.01844v1#S4.SS3';
  const dom = new JSDOM(await read(url));
  try {
    const section = dom.window.document.getElementById('S4.SS3');
    const passage = section?.textContent.replace(/\s+/g, ' ') ?? '';
    const pretraining = Number(passage.match(/Pretraining was conducted using (\d+) GPUs?/i)?.[1]);
    const singleSupported = /can easily be trained on a single GPU/i.test(passage);
    if (!pretraining || !singleSupported) throw new Error('Review the SmolVLA hardware and the distinction between capacity and the recorded run.');
    const results = [
      { route: '/manipulation/vla-models/', line: body.split('\n').find(line => line.includes('four GPUs for pretraining')) },
      { route: '/manipulation/robot-learning-roadmap/', line: roadmap.split('\n').find(line => line.startsWith('| SmolVLA |')) },
    ].map(({ route, line = '' }) => ({ route, matches: line.includes('<Cite id="smolvla-2025"') &&
      /(?:small enough to train|can train) on (?:a single|one) GPU/i.test(line) &&
      /used (?:\*\*)?four(?: GPUs)? for pretraining/i.test(line) }));
    return { url, unit: 'GPUs used for pretraining versus support for single-GPU training', pretraining,
      singleSupported, results, matches: body.includes(url) && pretraining === 4 && results.every(row => row.matches) };
  } finally {
    dom.window.close();
  }
}

export async function checkSudoPicks(body, read) {
  const report = CITATIONS.find(source => source.id === 'sudo-r1-picking-2026');
  const url = new URL('#section-00', report.url).href;
  const dom = new JSDOM(await read(url));
  try {
    const island = [...dom.window.document.querySelectorAll('astro-island[props]')]
      .find(node => node.textContent.includes('Single-Attempt Success Rate'));
    if (!island) throw new Error('Could not find the annotated R1 evaluation player.');
    const video = JSON.parse(island.getAttribute('props')).video[1];
    const segments = video.segments[1].map(([, segment]) => ({ start: segment.start[1], misses: segment.failureCount[1] ?? 0 }));
    if (!segments.length || segments.some(row => ![0, 1].includes(row.misses))) {
      throw new Error('Check the annotation scheme for R1 retries.');
    }
    const firstTry = segments.filter(row => row.misses === 0).length;
    const percent = (100 * firstTry / segments.length).toFixed(2);
    const firstMiss = segments.findIndex(row => row.misses === 1);
    if (firstMiss < 0) throw new Error('The marked first retry is missing.');
    const start = segments[firstMiss].start;
    const timestamp = Math.floor(start / 60) + ' minutes ' + start % 60 + ' seconds';
    const component = await read(new URL(island.getAttribute('component-url'), url).href);
    const asset = component.match(/["`'](\.\/video-player\.[\w-]+\.js)["`']/)?.[1];
    if (!asset) throw new Error('The R1 player source moved.');
    const playerUrl = new URL(asset, new URL(island.getAttribute('component-url'), url)).href;
    const player = await read(playerUrl);
    return { url, unit: 'company video segments with zero marked failures on the first pick',
      firstTry, segments: segments.length, percent, firstMiss: firstMiss + 1, start, playerUrl,
      matches: body.includes(url) && body.includes(firstTry + ' of ' + segments.length) && body.includes(percent + '%') &&
        body.includes('segment ' + (firstMiss + 1)) && body.includes(timestamp) && body.includes('supplies the second as a fixed value') &&
        player.includes('failureCount') && /attempt2:[`'"]100\.00%[`'"]\}\}/.test(player) };
  } finally {
    dom.window.close();
  }
}


export async function checkImpactReference(body, read) {
  const url = 'https://www.frontiersin.org/journals/robotics-and-ai/articles/10.3389/frobt.2024.1374999/full#T4';
  const dom = new JSDOM(await read(url));
  try {
    const document = dom.window.document;
    const rows = Array.from(document.querySelectorAll('#T4 table tr'), row =>
      Array.from(row.cells, cell => cell.textContent.trim()),
    );
    const header = rows.find(row => row[0] === 'Location');
    const quartile = header?.indexOf('Q3') ?? -1;
    const wedge = rows.findIndex(row => row[0] === 'W-R5');
    const thigh = rows[wedge + 1];
    const participants = Number(document.querySelector('#s3')?.textContent.match(/data measured from (\d+) subjects/i)?.[1]);
    if (quartile < 1 || wedge < 0 || thigh?.[0] !== 'Thigh' || !participants) {
      throw new Error('Review the impactor, body region, percentile and participant count in Han et al.');
    }
    const newtons = Number(thigh[quartile]);
    const matches = newtons === TRANSIENT_CONTACT_LIMIT_N && body.includes('asked ' + participants + ' people') &&
      body.includes('brief wedge impact on the thigh, their fitted 75th-percentile pain threshold was ' + newtons + ' N');
    return { url, unit: 'fitted third quartile of pain-onset forces from brief wedge impacts on the thigh', participants, newtons, matches };
  } finally {
    dom.window.close();
  }
}
