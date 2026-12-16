import { JSDOM } from 'jsdom';

import { DEVELOPMENTS } from '../data/now.ts';
import { POLICY_SETUPS } from '../data/policy-execution.ts';
import { paperRows } from './review-action-evidence.mjs';

function articleCells(body, label) {
  const line = body.split('\n').find(line => line.startsWith('| ' + label + ' |'));
  return line?.split('|').slice(2, -1).map(value => value.trim()) ?? [];
}

async function trialTable(url, read, denominatorPattern) {
  const html = await read(url);
  const rows = await paperRows(() => html, url);
  const dom = new JSDOM(html);
  try {
    const figure = dom.window.document.getElementById(new URL(url).hash.slice(1));
    const section = figure?.closest('section');
    if (!section) throw new Error('Missing experiment section at ' + url);
    section.querySelectorAll('annotation').forEach(node => node.remove());
    const denominator = Number(section.textContent.replace(/\s+/g, ' ').match(denominatorPattern)?.[1]);
    if (!(denominator > 0)) throw new Error('Trial denominator missing near ' + url);
    return { rows, denominator };
  } finally {
    dom.window.close();
  }
}

function successfulTrials(percent, denominator) {
  if (!/^\d+(?:\.\d+)?$/.test(percent)) throw new Error('Missing source success rate');
  const count = Number(percent) * denominator / 100;
  if (!Number.isInteger(count) || count > denominator) throw new Error('Rate does not give a whole trial count');
  return count;
}

function successes(percent, denominator) {
  return successfulTrials(percent, denominator) + ' of ' + denominator;
}

export async function checkTianjiGrasp(body, read) {
  const url = 'https://arxiv.org/html/2610.22471v3#S11.SS6.p6.1';
  const [columns, ...rows] = await paperRows(read, url);
  if (columns?.[1] !== 'Trials' || columns[2] !== 'Success') throw new Error('Tianji grasp result columns changed.');
  const model = rows.find(([task]) => task === 'Grasp the toy, grasp code written by GPT-6-Astra');
  const human = rows.find(([task]) => task === 'Grasp the toy, human-written grasp script');
  if (!model || !human) throw new Error('Missing one of the toy grasp conditions.');
  const article = body.replaceAll('**', '');
  return { url, unit: 'successful physical toy grasps / attempts, by author of grasp code',
    model: { successful: model[2], attempts: model[1] }, human: { successful: human[2], attempts: human[1] },
    matches: article.includes('code the model wrote, it lifted the toy in ' + model[2] + ' of ' + model[1] + ' attempts') &&
      article.includes('script written by a person, it lifted the same toy in ' + human[2] + ' of ' + human[1] + ' attempts') };
}

export async function checkSeeingTouch(body, read) {
  const url = 'https://arxiv.org/html/2612.06044v1#S5.T5';
  const { rows, denominator } = await trialTable(url, read, /(\d+) trials per method, task, and sensor/i);
  const policy = rows.find(row => row[0] === 'SeeingTouch-WAM');
  if (!policy || rows[0]?.slice(1, 3).join('|') !== 'Gear Assembly|Peg-in-Hole' ||
      rows[1]?.slice(1, 7).join('|') !== 'DM-Tac|GelS.|Flexi.|DM-Tac|GelS.|Flexi.') {
    throw new Error('SeeingTouch methods, sensors or task columns changed');
  }
  const labels = ['DM-Tac, used for training', 'GelSight Mini, new to the policy', 'FlexiTac, new to the policy'];
  const results = labels.map((sensor, index) => {
    const counts = [policy[1 + index], policy[4 + index]].map(rate => successfulTrials(rate, denominator));
    const printed = articleCells(body, sensor);
    return { sensor, counts, matches: counts.map(n => n + ' of ' + denominator).join('|') === printed.join('|') };
  });
  const unseen = results.slice(1).flatMap(row => row.counts);
  const finished = unseen.reduce((sum, n) => sum + n, 0);
  const attempts = denominator * unseen.length;
  const rate = 100 * finished / attempts;
  const datasetUrl = body.match(/https:\/\/huggingface\.co\/datasets\/ZhiyuanZhangZhiyuan\/SeeingTouch\/blob\/[a-f0-9]{40}\/release\/dataset_index\.json/)?.[0];
  if (!datasetUrl) throw new Error('Missing revision of the SeeingTouch demonstration index');
  const index = JSON.parse(await read(datasetUrl.replace('/blob/', '/resolve/')));
  const split = index['peg/vision_led'];
  return { url, datasetUrl, unit: 'hardware completions per sensor and task, and separate training and validation recordings',
    results, finished, attempts, split, matches: results.every(row => row.matches) &&
      rate === Number(policy[7]) && body.includes(`reported ${rate}% is **${finished} of ${attempts} attempts**`) &&
      Boolean(split && split.episodes === split.n_train + split.n_val &&
        body.includes(`${split.n_train} training recordings and ${split.n_val} validation recordings with the display on`)) };
}

export async function checkFastRuaRelease(body, read) {
  const story = DEVELOPMENTS.find(item => item.id === 'fast-rua-qwen4');
  const revision = story.sourceUrl.split('/').at(-1);
  const repo = 'https://raw.githubusercontent.com/roboterax/Fast-RUA/' + revision;
  const model = 'zhide730/Fast-RUA-Qwen4-35B-A3B-SFT';
  const weights = body.match(/Fast-RUA-Qwen4-35B-A3B-SFT\/tree\/([a-f0-9]{40})/)?.[1];
  const card = body.match(/Fast-RUA-Qwen4-35B-A3B-SFT\/file\/view\/([a-f0-9]{40})/)?.[1];
  if (!weights || !card) throw new Error('Missing Fast-RUA weights or licence revision in the guide');
  const [release, serving, files, index, licence] = await Promise.all([
    read(repo + '/README.md'), read(repo + '/serving/README.md'),
    read('https://huggingface.co/api/models/' + model + '/revision/' + weights).then(JSON.parse),
    read('https://huggingface.co/' + model + '/resolve/' + weights + '/model.safetensors.index.json').then(JSON.parse),
    read('https://modelscope.cn/api/v1/models/' + model + '/repo?Revision=' + card + '&FilePath=README.md'),
  ]);
  const checkpoints = release.split('\n').filter(line => line.startsWith('| **Fast-RUA-'));
  const claim = release.split('\n').find(line => line.startsWith('- **[') && line.includes(model));
  const shards = [...new Set(Object.values(index.weight_map))].sort();
  const listed = files.siblings.map(entry => entry.rfilename).filter(name => name.endsWith('.safetensors')).sort();
  return { url: story.sourceUrl, unit: 'named checkpoints, downloadable weight shards and median model response time',
    checkpoints: checkpoints.length, shards, licence: licence.match(/^license: (.+)$/m)?.[1],
    matches: checkpoints.length === 6 && checkpoints.some(line => line.includes(model)) && files.sha === weights &&
      !files.private && files.gated === false && shards.length === 3 && shards.join('|') === listed.join('|') &&
      /^license: apache-2\.0$/m.test(licence) && claim?.includes(story.wording) && claim.includes('Fast-RUA-27B-SFT') &&
      claim.includes('higher RoboLab success rate') && serving.includes('single B200-class GPU') &&
      serving.includes('DFlash2 block verification') && body.includes(story.sourceUrl) &&
      body.includes('three weight files') && body.includes('ModelScope card lists Apache 2.0') &&
      body.includes('median response time under half that of 27B-SFT') && body.includes('RoboLab simulator') };
}

// The abstract compares multiple target scores. Keep only the comparison
// where both trackers use the same physics and GPU.
export async function checkNablaTracking(body, read) {
  const url = 'https://arxiv.org/abs/2610.41654';
  const dom = new JSDOM(await read(url));
  try {
    const abstract = dom.window.document.querySelector('blockquote.abstract')?.textContent.replace(/\s+/g, ' ');
    const clips = abstract?.match(/(\d+) LAFAN1 clips with one policy on one GPU/);
    const comparison = abstract?.match(/reaches (0\.\d+), the plateau of an open-source world-model tracker trained in the same physics on the same GPU, in ([\d.]+) minutes instead of ([\d.]+) h\b/);
    if (!clips || !comparison) throw new Error('Check the matched GPU comparison in the current ∇Mimic abstract');
    const [, score, minutes, hours] = comparison;
    const [result] = articleCells(body, '∇Mimic (2026), through the simulator');
    const factor = Math.round(60 * Number(hours) / Number(minutes));
    return { url, unit: 'time to reach the same tracking score on one GPU', score, minutes, hours, factor,
      matches: Boolean(result?.includes(clips[1] + ' LAFAN1 clips') &&
        result.includes('reached ' + score + ' in ' + minutes + ' minutes') &&
        result.includes(hours + ' hours with the same physics and GPU') &&
        body.includes('convert ' + hours + ' hours to ' + (60 * Number(hours)) + ' minutes') &&
        body.includes('about ' + factor + ' times as long')) };
  } finally {
    dom.window.close();
  }
}

export async function checkSelfShot(body, read) {
  const url = 'https://arxiv.org/html/2612.20074v1#S4.T7';
  const { rows, denominator } = await trialTable(url, read, /(\d+) layouts per task/);
  if (rows[0]?.slice(0, 3).join('|') !== 'Task|Zero-shot|Self-Shot') throw new Error('Check the Self-Shot columns');
  const tasks = [
    ['Arrange 2 × 2', 'Make a two-by-two square'],
    ['Stack Four Cubes', 'Stack four cubes'],
    ['Sort Cubes by Language', 'Sort cubes by instruction'],
  ].map(([name, label]) => {
    const row = rows.find(cells => cells[0] === name);
    const counts = [successfulTrials(row?.[1], denominator), successfulTrials(row?.[2], denominator)];
    const printed = articleCells(body, label);
    return { name, counts, matches: printed.join('|') === counts.map(n => n + ' of ' + denominator).join('|') };
  });
  const totals = [0, 1].map(i => tasks.reduce((sum, task) => sum + task.counts[i], 0));
  const story = DEVELOPMENTS.find(d => d.id === 'self-shot-cubes');
  const attempts = denominator * tasks.length;
  return { url, unit: 'finished physical layouts, zero-shot then Self-Shot', denominator, tasks, totals,
    matches: tasks.every(t => t.matches) && body.includes(url) && story?.sourceUrl === url &&
      story.what.includes(totals[1] + ' of ' + attempts) && story.what.includes('from ' + totals[0] + ' without') &&
      body.includes('missed ' + (denominator - tasks[1].counts[1]) + ' of ' + denominator) };
}

// Table 4 reports one decimal place. Recover a count only when that display
// identifies exactly one possible numerator for the stated number of trials.
function countFromTenth(rate, attempts) {
  const counts = Array.from({ length: attempts + 1 }, (_, n) => n)
    .filter(n => (100 * n / attempts).toFixed(1) === rate);
  if (counts.length !== 1) throw new Error('Ambiguous or impossible count for ' + rate + '% of ' + attempts);
  return counts[0];
}

export async function checkBasketTrials(body, read) {
  const url = 'https://arxiv.org/html/2612.21930v1#S4.T4';
  const html = await read(url);
  const rows = await paperRows(() => html, url);
  const dom = new JSDOM(html);
  try {
    const text = dom.window.document.body.textContent.replace(/\s+/g, ' ');
    const trials = text.match(/six-object comparison uses (\d+) ID trials per policy/i);
    const heldOut = text.match(/(\d+) held-out-object trials/);
    if (!trials || !heldOut || rows[1]?.slice(5).join('|') !== 'ID|OOD (Env.)|OOD (Obj.)') {
      throw new Error('Check the six-product trial counts and success columns');
    }
    const familiar = Number(trials[1]);
    const novel = Number(heldOut[1]);
    const results = [
      ['Real (teleop.)', 'human', '≈4 h', 'About 4 operator-hours'],
      ['Sim', 'simulated', '≈45 min', 'About 45 minutes on 8 GPUs'],
    ].map(([source, label, time, printedTime]) => {
      const row = rows.find(cells => cells[1] === source);
      if (row?.[0] !== '6') throw new Error('Expected six products for ' + source);
      const printed = articleCells(body, row[2] + ' ' + label + ' demonstrations');
      const successes = countFromTenth(row[5], familiar);
      const unseen = countFromTenth(row[7], novel);
      return { source, successes, unseen, matches: row[3] === time && printed[0] === printedTime &&
        printed[1] === successes + ' of ' + familiar };
    });
    const [real, sim] = results;
    const story = DEVELOPMENTS.find(d => d.id === 'inspatio-basket');
    return { url, unit: 'basket successes in the familiar setup and with held-out objects', familiar, novel, results,
      matches: results.every(r => r.matches) && body.includes(url) && text.includes('eight RTX PRO 5000 GPUs') &&
        body.includes(sim.unseen + ' of ' + novel + '** trials after simulation training and **' + real.unseen + ' of ' + novel) &&
        story?.sourceUrl === url && story.what.includes(sim.successes + ' of ' + familiar) &&
        story.means.includes(real.successes + ' successes in ' + familiar) };
  } finally {
    dom.window.close();
  }
}

export async function checkFastRuaTrials(body, read) {
  const url = 'https://arxiv.org/html/2612.06021v1#S4.T2';
  const { rows, denominator } = await trialTable(url, read, /(\d+) trials per task/);
  const tasks = rows.filter(([name]) => /^\([C-G]\)/.test(name));
  if (tasks.length !== 5 || rows[0].slice(1).join('|') !== 'Qwen3.8-27B + Harness|Fast-RUA (Ours)') {
    throw new Error('Fast-RUA hardware tasks or comparison columns changed');
  }
  const counts = tasks.map(([name, base, fast]) => ({
    name, base: successfulTrials(base, denominator), fast: successfulTrials(fast, denominator),
  }));
  const attempts = tasks.length * denominator;
  const fast = counts.reduce((sum, row) => sum + row.fast, 0);
  const base = counts.reduce((sum, row) => sum + row.base, 0);
  const drawer = counts.find(row => row.name.includes('Color-matched drawers'));
  return { url, unit: 'completed physical trials on the Franka FR3', attempts, fast, base, counts,
    matches: body.includes(fast + ' of ' + attempts) && body.includes(base + ' of ' + attempts) &&
      body.includes(drawer?.fast + ' of ' + denominator + ' versus ' + drawer?.base + ' of ' + denominator) };
}

export async function checkPushTExecution(body, read) {
  const url = 'https://arxiv.org/html/2303.04137v5#A1.T8';
  const config = 'https://diffusion-policy.cs.columbia.edu/data/experiments/low_dim/pusht/diffusion_policy_cnn/config.yaml';
  const code = 'https://raw.githubusercontent.com/real-stanford/diffusion_policy/5ba07ac6661db573af695b419a7947ecb704690f/diffusion_policy/';
  const [html, saved, environment, policy] = await Promise.all([
    read(url), read(config), read(code + 'env/pusht/pusht_env.py'), read(code + 'policy/diffusion_unet_lowdim_policy.py'),
  ]);
  const rows = await paperRows(() => html, url);
  const dom = new JSDOM(html);
  let physical;
  try {
    physical = dom.window.document.getElementById('S6.SS1')?.textContent.replace(/\s+/g, ' ') ?? '';
  } finally {
    dom.window.close();
  }
  const targetHz = Number(environment.match(/"video\.frames_per_second": (\d+)/)?.[1]);
  const rates = physical.match(/predicts robot commands at (\d+) Hz.*?interpolated to (\d+) Hz/i);
  if (!rates || Number(rates[1]) !== targetHz || !environment.includes("self.control_hz = self.metadata['video.frames_per_second']")) {
    throw new Error('Push-T simulator step rate or physical interpolation rates changed');
  }
  // The paper puts the CNN and transformer tables inside one figure.
  const split = rows.findIndex(row => row[0] === 'H-Param' && row.includes('Emb Dim'));
  const cnn = rows.slice(0, split);
  const transformer = rows.slice(split);
  if (split < 1 || !cnn[0]?.includes('ImgRes') ||
      [cnn, transformer].some(table => table[0]?.slice(2, 5).join('|') !== 'To|Ta|Tp')) {
    throw new Error('Push-T horizon tables or columns changed');
  }
  const setting = key => Number(saved.match(new RegExp('^' + key + ': (\\d+)$', 'm'))?.[1]);
  const observations = setting('n_obs_steps');
  const actions = setting('n_action_steps');
  const results = [
    ['Push-T', 'simulated Push-T', 'simulation'],
    ['Real Push-T', 'physical UR5 Push-T', 'the arm'],
  ].map(([task, setup, location]) => {
    const cnnRow = cnn.find(row => row[0] === task);
    const transformerRow = transformer.find(row => row[0] === task);
    const display = POLICY_SETUPS.find(row => row.policy === 'Diffusion Policy · ' + setup);
    if (!cnnRow || !transformerRow || !display) throw new Error('Missing Push-T setup ' + task);
    const [history, used, plan] = cnnRow.slice(2, 5).map(Number);
    const [transformerHistory, transformerUsed, transformerPlan] = transformerRow.slice(2, 5).map(Number);
    const seconds = used / display.frequencyHz;
    const phrase = seconds.toFixed(1) + ' seconds ' + (task === 'Push-T' ? 'in ' : 'on ') + location;
    return { task, history, used, plan, seconds, transformer: { history: transformerHistory, used: transformerUsed, plan: transformerPlan },
      matches: used === display.executed && plan === display.planned &&
      history === transformerHistory && used === transformerUsed && plan === transformerPlan &&
      history === observations && display.frequencyHz === targetHz && body.includes(phrase) &&
      (task !== 'Push-T' || (plan === setting('horizon') && used === actions)) };
  });
  return { url, config, targetHz, armCommandHz: Number(rates[2]), unit: 'prediction slots, target steps used and nominal seconds between calls', results,
    matches: results.every(row => row.matches) && /oa_step_convention: true/.test(saved) &&
      /if self\.oa_step_convention:\s+start = To - 1\s+end = start \+ self\.n_action_steps\s+action = action_pred\[:,start:end\]/.test(policy) &&
      body.includes(rates[2] + ' arm commands per second') && body.includes(config) &&
      body.includes('slots **' + observations + ' through ' + (observations + actions - 1) + '**') && body.includes(url) };
}

export async function checkConsecutiveChunks(body, read, story = DEVELOPMENTS.find(s => s.id === 'consecutive-chunks-physical-trials')) {
  const url = 'https://arxiv.org/html/2612.01298v1#S4.T4';
  const { rows, denominator } = await trialTable(url, read, /each task over (\d+) trials/i);
  const [headers, base, guided] = rows;
  if (headers.join('|') !== 'Method|Cube-in-Basket|Block Stacking|Avg.' || !base[0].includes('baseline') || guided[0] !== 'Ours') {
    throw new Error('Galaxea tasks or policy names changed');
  }
  const results = ['Put a cube in a basket', 'Stack blocks'].map((task, i) => {
    const source = [base, guided].map(row => successes(row[i + 1], denominator));
    const printed = articleCells(body, task);
    return { task, source, printed, matches: source.join('|') === printed.join('|') };
  });
  return { url, unit: 'Galaxea R1 Lite physical successes by task and policy', results,
    matches: results.every(row => row.matches) && body.includes(url) && story?.sourceUrl === url &&
      story.means.includes('from ' + results[1].source.join(' to ') + ' varied') };
}

export async function checkGuidedTouch(body, read, story = DEVELOPMENTS.find(s => s.id === 'guided-vtla-chip-grasps')) {
  const url = 'https://arxiv.org/html/2612.05631v1#S3.T1';
  const { rows, denominator } = await trialTable(url, read, /over (\d+) trials per task/i);
  const alohaStart = rows.findIndex(row => row[0].includes('Dual-Arm ALOHA'));
  const flexivStart = rows.findIndex(row => row[0].includes('Single-Arm Flexiv'));
  if (alohaStart < 0 || flexivStart <= alohaStart) throw new Error('Expected separate ALOHA and Flexiv results');
  const aloha = rows.slice(alohaStart + 1, flexivStart);
  const headings = aloha.find(row => row.includes('Second Chip'));
  const columns = ['Intact Grasp', 'Second Chip', '3rd Fruit Blueberry'].map(name => (headings?.indexOf(name) ?? -1) + 1);
  const start = aloha.findIndex(row => row[0] === 'Tactile-free methods');
  const end = aloha.findIndex(row => row[0] === 'Visuo-tactile-action models');
  if (columns.includes(0) || start < 0 || end <= start) throw new Error('Missing chip, fruit or baseline group labels');
  const base = aloha.slice(start + 1, end).find(row => row[0].startsWith('π0.5'));
  const guided = aloha.find(row => row[0].includes('GuidedVTLA [This paper]'));
  const results = [[base, 'π0.5 using vision'], [guided, 'GuidedVTLA using vision and touch']].map(([row, policy]) => {
    if (!row) throw new Error('Missing ALOHA policy ' + policy);
    const source = columns.map(column => successes(row[column], denominator));
    const printed = articleCells(body, policy);
    return { policy, source, printed, matches: source.join('|') === printed.join('|') };
  });
  const [grasp, last] = results[1].source;
  return { url, unit: 'reached physical task stage out of all trials for that policy and task', results,
    matches: results.every(row => row.matches) && body.includes(url) && story?.sourceUrl === url &&
      story.means.includes(grasp + ' initial grasps') && story.means.includes(last + ' attempts') &&
      story.doesNotMean.includes(results[0].source[1] + ' attempts') };
}

export async function checkFrequencyCalls(body, read, story = DEVELOPMENTS.find(s => s.id === 'frequency-prefix-episode-cost')) {
  const file = 'https://github.com/ZenAlexa/act-on-the-low-frequencies/blob/792c93640d93d5b6ac501df14722a25d1b5744c3/results/decision-adaptive-successive-refinement/openvla-oft-libero10-time-truncation-v1.json';
  const url = file.replace('github.com', 'raw.githubusercontent.com').replace('/blob/', '/');
  const archive = JSON.parse(await read(url));
  if (!archive.contrasts.some(row => row.arm === 'time_4' && row.reference === 'native_full_rerun' &&
    row.paired_episode_count === archive.episode_count_per_suite_arm)) throw new Error('Matched rerun missing');
  const results = [['native_full_rerun', 'All eight'], ['time_4', 'First four']].map(([arm, label]) => {
    const record = archive.summaries.find(row => row.arm === arm && row.suite === 'libero_10');
    const source = [record.policy_calls.toLocaleString('en-US'), record.successes + ' of ' + record.episode_count];
    const printed = articleCells(body, label);
    return { arm, source, printed, matches: record.episode_count === archive.episode_count_per_suite_arm && source.join('|') === printed.join('|') };
  });
  const [calls, solved] = results[1].source;
  const [count, total] = solved.split(' of ');
  return { url, unit: 'policy calls and completions in matched simulated episodes', results,
    matches: results.every(row => row.matches) && body.includes(file) &&
      story?.means.includes(total + ' matched') && story.means.includes(calls + ' policy calls') &&
      story.means.includes(count + ' episodes') && story.doesNotMean.includes(results[0].source[1]) };
}

// Match the task as well as the condition. Both tasks use the same row labels.
export async function checkPausedPickups(body, read) {
  const url = 'https://arxiv.org/html/2611.14488v1#S3.T1';
  const [header, first, pause, , hidden] = await paperRows(read, url);
  if (header.slice(2).join() !== 'K=1,2,3,4,5' || first[0] !== 'PickX.' ||
      first[1] !== 'No event' || pause[0] !== 'Pause' || hidden[0] !== 'Pause, hidden') {
    throw new Error('Missing PickXtimes conditions or pickup counts');
  }
  function totals(row) {
    const counts = row.slice(-5).map(pair => {
      if (!/^\d+\/\d+$/.test(pair)) throw new Error('Missing PickXtimes count');
      return pair.split('/').map(Number);
    });
    return [0, 1].map(start => [0, 1].map(i =>
      counts.slice(start).reduce((sum, pair) => sum + pair[i], 0)).join(' of '));
  }
  const completed = {
    'Normal run, no pause': totals(first),
    'Both pauses recorded': totals(pause),
    'Both pauses omitted': totals(hidden),
  };
  return { url, unit: 'simulated completions, all requests and requests for at least two pickups', completed,
    matches: Object.entries(completed).every(([label, counts]) => articleCells(body, label).join() === counts.join()) };
}

// The table prints proportions at different precision. Keep that precision
// and decline to infer a count if two possible numerators round the same way.
function countFromShare(share, attempts) {
  const fraction = share.match(/^(?:0?\.|1\.)(\d+)$/)?.[1];
  if (!fraction || !Number.isInteger(attempts) || attempts < 1) throw new Error('Missing share or trial count');
  const counts = Array.from({ length: attempts + 1 }, (_, n) => n)
    .filter(n => (n / attempts).toFixed(fraction.length) === share.replace(/^\./, '0.'));
  if (counts.length !== 1) throw new Error('Ambiguous or impossible count for ' + share + ' of ' + attempts);
  return counts[0];
}

export async function checkFlaggedJobs(body, read) {
  const url = 'https://arxiv.org/html/2612.02664v1#S5.T3';
  const html = await read(url);
  const episodes = Number(html.match(/(\d+) episodes per seed;\s*episode-level 50\/50 calibration\/test split/)?.[1]);
  const [, header, robot, , alarm] = await paperRows(() => html, url);
  if (header.slice(2, 4).join() !== 'cov.,retained' || robot[0] !== 'PT-strong' ||
      robot[1] !== 'full autonomy' || alarm[0] !== 'alarm α=.3') throw new Error('Missing Push-T comparison');
  const attempts = episodes / 2;
  const successes = countFromShare(robot[3], attempts);
  const kept = countFromShare(alarm[1], attempts);
  const retained = countFromShare(alarm[2].split(' ')[0], kept);
  const jobs = {
    'All jobs': [attempts, successes],
    'Kept by the robot': [kept, retained],
    'Flagged for help': [attempts - kept, successes - retained],
  };
  return { url, unit: 'Push-T test jobs and successes if uninterrupted', jobs,
    matches: Object.entries(jobs).every(([label, counts]) => articleCells(body, label).join() === counts.join()) };
}

export async function checkCubeHandoffs(body, read) {
  const url = 'https://arxiv.org/html/2606.11901v2#A1.T4';
  const { rows, denominator } = await trialTable(url, read, /Real-world results, (\d+) rollouts per cell/);
  const cube = rows.find(([task]) => task === 'Transfer-Cube');
  const rate = cube?.[6]?.match(/^hand over \((0\.\d\d)\)$/)?.[1];
  if (rows[0][2] !== 'π0.5' || !rate) throw new Error('Missing π0.5 transfer stage');
  const placed = successfulTrials(cube[4].split(' ')[0], denominator);
  const stages = countFromShare(cube[5], denominator * 4);
  // Each attempt passes through the four milestones in order. Infer the
  // first stage from the sum, then test feasibility and the conditional rate.
  const solutions = [];
  for (let both = placed; both <= denominator; both++) {
    for (let passed = placed; passed <= both; passed++) {
      const lifted = stages - placed - both - passed;
      if (both <= lifted && lifted <= denominator && (passed / both).toFixed(2) === rate) {
        solutions.push([denominator, lifted, both, passed, placed]);
      }
    }
  }
  if (solutions.length !== 1) throw new Error('Stage counts are not uniquely determined');
  const labels = ['Started', 'Picked up the cube', 'Both grippers touched it', 'Second hand took it', 'Released it in the bowl'];
  const counts = solutions[0];
  return { url, unit: 'physical cube attempts reaching each milestone', stages, counts,
    matches: labels.every((label, i) => articleCells(body, label).join() === String(counts[i])) };
}
