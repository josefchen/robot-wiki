import { csvParse } from 'd3';
import { JSDOM } from 'jsdom';
import { DEVELOPMENTS } from '../data/now.ts';
import { paperRows } from './review-action-evidence.mjs';

// A change in coverage can move a model off the index without a new robot run.
// Flag changes for a dated follow-up. Never replace the historical trial count.
export async function checkRobotIndex(body, read) {
  const url = 'https://www.withplayground.ai/leaderboard/models/gpt-6-3-astra';
  const dom = new JSDOM(await read(url));
  try {
    const doc = dom.window.document;
    const summary = [...doc.querySelectorAll('p')].find(p => p.textContent.includes('GPT-6.3 Astra') && p.textContent.includes('overall'));
    const overall = summary?.textContent.match(/ranks #([0-9]+) of ([0-9]+) overall/);
    const rows = [...doc.querySelectorAll('a[href^="/leaderboard/benchmarks/"]')]
      .filter(link => link.children.length >= 2)
      .map(link => {
        const name = link.getAttribute('href').split('/').at(-1);
        const rank = link.lastElementChild.textContent.trim().match(/^(\d+)\s*\/\s*(\d+)$/);
        const score = link.lastElementChild.previousElementSibling.textContent.trim();
        if (!rank || !score || !Number.isFinite(Number(score))) throw new Error('Check the index row for ' + name);
        return { name, score: Number(score), rank: Number(rank[1]), models: Number(rank[2]) };
      });
    if (!overall || !rows.length) throw new Error('Missing Astra ranking or benchmark rows.');
    const first = (name, score, models) => rows.some(row =>
      row.name === name && row.rank === 1 && row.score === score && row.models === models);
    const matches = overall[1] === '1' && overall[2] === '44' && rows.length === 3 &&
      first('six-easy-tasks', 1.7, 3) && first('aa-robotics', 96, 11) && first('efe-98', 86.7, 13) &&
      body.includes('first among three models') && body.includes('first among 44 models') &&
      body.includes('Astra passed 86.7% of those simulated tests') &&
      body.includes('GPT-6.3 Astra dropped out and GPT-6.2 Astra took first place');
    return { url, unit: 'December 12 coverage and rank on the Robot Intelligence Index',
      rank: Number(overall[1]), models: Number(overall[2]), rows, matches };
  } finally {
    dom.window.close();
  }
}

// Robocurve adds other models and reruns to this archive. Recount the named
// release in full so a changed mode or a duplicate cannot quietly drop out.
export async function checkSixEasyTasks(body, read) {
  const url = 'https://robocurve.org/all-runs/';
  const source = 'six-easy-tasks-codex-gpt-6-3-astra-2026-12-11';
  const dom = new JSDOM(await read(url));
  try {
    const data = dom.window.document.getElementById('runs-data')?.textContent;
    if (!data) throw new Error('Missing Robocurve trial archive.');
    const { fields, columns, count } = JSON.parse(data);
    const column = name => {
      const field = columns[fields.indexOf(name)];
      if (!field || !Number.isSafeInteger(count) || (field.values ?? field.indices)?.length !== count) {
        throw new Error('Incomplete Robocurve column: ' + name);
      }
      return i => field.values ? field.values[i] : field.dictionary[field.indices[i]];
    };
    const batch = column('source');
    const names = ['id', 'model', 'benchmark', 'mode', 'effort', 'task', 'trial', 'score', 'grading'];
    const getters = names.map(name => [name, column(name)]);
    const runs = [];
    for (let i = 0; i < count; i++) {
      if (batch(i) === source) runs.push(Object.fromEntries(getters.map(([name, get]) => [name, get(i)])));
    }
    if (!runs.length) throw new Error('Missing Six Easy Tasks release ' + source);
    const tasks = ['Backpack', 'Bottle', 'Container', 'Envelope', 'Padlock', 'Ziplock'];
    const perTask = 20;
    const trials = runs.length;
    const passes = runs.filter(row => row.score === 1);
    const bottleTrials = passes.filter(row => row.task === 'Bottle').map(row => row.trial).sort((a, b) => a - b);
    const auto = runs.filter(row => row.grading === 'Autograded').length;
    const valid = runs.every(row => row.id && row.benchmark === 'six-easy-tasks-v1' &&
      row.model === 'codex-gpt-6.3-astra' && row.mode === 'fast' && row.effort === 'high' &&
      tasks.includes(row.task) && Number.isInteger(row.trial) && row.trial >= 1 && row.trial <= perTask &&
      [0, 1].includes(row.score) && ['Autograded', 'Human-labeled'].includes(row.grading));
    const complete = trials === tasks.length * perTask && new Set(runs.map(row => row.id)).size === trials &&
      new Set(runs.map(row => row.task + ':' + row.trial)).size === trials;
    const story = DEVELOPMENTS.find(row => row.id === 'six-easy-astra');
    const matches = valid && complete && passes.length === 2 && bottleTrials.join(',') === '10,17' &&
      passes.every(row => row.grading === 'Autograded') && auto === 105 &&
      body.includes(story.sourceUrl) && story.wording === source &&
      story.what.includes('two of ' + trials + ' physical attempts') &&
      body.includes(passes.length + ' passes in ' + trials + ' attempts') &&
      [body, story.means].every(text => text.includes('Bottle trials ' + bottleTrials.join(' and '))) &&
      body.includes('Both were graded automatically') && body.includes('each task has ' + perTask + ' attempts') &&
      body.includes(100 * bottleTrials.length / perTask + '% on the bottle') &&
      body.includes((100 * passes.length / trials).toFixed(1) + '% overall');
    return { url, source, unit: 'scored attempts on physical robot arms', trials, auto, passes: passes.length, bottleTrials, matches };
  } finally {
    dom.window.close();
  }
}


export async function checkTrackerTransfer(body, read) {
  const story = DEVELOPMENTS.find(entry => entry.id === 'zero-tracker-physical-g1');
  const url = story.sourceUrl;
  const dom = new JSDOM(await read(url));
  try {
    const doc = dom.window.document;
    doc.querySelectorAll('annotation').forEach(node => node.remove());
    const rows = [...doc.querySelectorAll('[id="A3.T2"] tr')].map(row =>
      [...row.cells].map(c => c.textContent.trim()));
    if (rows[1]?.slice(2, 4).join('/') !== 'SEED/LAFAN') throw new Error('Check the Zero-Tracker columns in table C.2.');
    const heldOut = rows.filter(row => ['Core-11', 'Comm-16'].includes(row[0]));
    const means = [2, 3].map(i => (heldOut.reduce((sum, row) => sum + Number(row[i]), 0) / heldOut.length).toFixed(1));
    const protocol = doc.getElementById('A5.SS4.p2')?.textContent.replace(/\s+/g, ' ') ?? '';
    const physical = protocol.match(/Across (\d+) untethered physical trials on rubber matting.*all (\d+)\s*\/\s*(\d+)/);
    const matches = heldOut.length === 27 && means.join('/') === '76.2/30.4' &&
      ['Unitree G1', 'Apptronik Apollo'].every((name, i) =>
        heldOut.find(row => row[1].startsWith(name))?.[2] === ['96.5', '11.5'][i]) &&
      physical?.slice(1).join('/') === '10/10/10' && protocol.includes(story.wording) &&
      body.includes('76.2% on SEED-200') && body.includes('30.4% on LAFAN-60') &&
      body.includes('ten trials on one physical Unitree G1') && body.includes(url) &&
      story.what.includes('ten completed trials') && !body.includes('Every test ran in MuJoCo');
    return { url, unit: 'simulated bodies and physical trials on a single G1',
      simulated: heldOut.length, means, hardwareTrials: Number(physical?.[1]), matches };
  } finally {
    dom.window.close();
  }
}

export async function checkChangedGoals(body, read) {
  const url = 'https://arxiv.org/html/2608.09298v2#A13.SS0.SSS0.Px2.p2.p1';
  const rows = await paperRows(read, url);
  const pair = name => rows.find(row => row[0] === name)?.slice(1);
  const bwm = pair('BWM');
  const ctrl = pair('Ctrl-World');
  if (!bwm || !ctrl || rows[0]?.slice(1).join('/') !== 'Standard goal/OOD goal') {
    throw new Error('Check both WorldSimProbe goal columns in appendix M.');
  }
  const story = DEVELOPMENTS.find(entry => entry.id === 'worldsimprobe-new-goals');
  const gap = Number((Number(ctrl[1]) - Number(bwm[1])).toFixed(1));
  return { url, unit: 'policy success percentages on original and changed goals', bwm, ctrl, gap,
    matches: bwm.join('/') === '80.0/25.8' && ctrl.join('/') === '79.3/50.8' &&
      body.includes(bwm[0] + '% and ' + ctrl[0] + '%') && body.includes(bwm[1] + '% and ' + ctrl[1] + '%') &&
      body.includes('both goals') && body.includes(story.sourceUrl) &&
      story.what.includes(gap + ' percentage points') && story.means.includes('25.8% and 50.8%') };
}

export async function checkRetestedArrangements(body, read) {
  const url = 'https://arxiv.org/html/2612.05579v1#A4.SS7';
  const dom = new JSDOM(await read(url));
  try {
    const appendix = dom.window.document.getElementById('A4.SS7')?.textContent.replace(/\s+/g, ' ') ?? '';
    const training = appendix.match(/Of the (\d+) cases, (\d+) edits are judged locally correct and (\d+) lead to whole-task success/i);
    const selection = appendix.match(/evaluate on the (\d+) initial arrangements of the retained corrections/i);
    const comparison = appendix.match(/(\d+) cases change from failure to success, (\d+) succeed under both policies, (\d+) fail under both, and none changes from success to failure/i);
    if (!training || !selection || !comparison) throw new Error('Check which physical runs were kept, reset and retested.');
    const [, attempts, locallyCorrect, retained] = training.map(Number);
    const trials = Number(selection[1]);
    const [, recovered, baseline, bothFailed] = comparison.map(Number);
    const updated = recovered + baseline;
    const passage = body.split(/\n\s*\n/).find(line => line.includes('<Cite id="agentic-hill-climbing-2026"')) ?? '';
    const matches = attempts >= locallyCorrect && locallyCorrect >= retained && retained === trials && updated + bothFailed === trials &&
      passage.includes('those same ' + trials + ' starting arrangements') && passage.includes(attempts + ' failed runs on a physical arm') &&
      passage.includes('kept the ' + retained + ' runs that finished the task') && passage.includes(url) &&
      passage.includes('updated policy finished **' + updated + ' of ' + trials + '**') &&
      passage.includes('original data finished **' + baseline + ' of ' + trials + '**');
    return { url, unit: 'whole-task finishes on physical starting arrangements retained for training',
      attempts, locallyCorrect, retained, trials, updated, baseline, matches };
  } finally {
    dom.window.close();
  }
}

export async function checkTouchTwin(body, read) {
  const url = 'https://arxiv.org/html/2611.17619v1';
  const html = await read(url);
  // This version places each caption in a separate figure after its table.
  const [contact, policy] = await Promise.all(['S3.p4.1', 'S3.p6.1'].map(id =>
    paperRows(() => html, url + '#' + id)));
  if (contact[0]?.[2] !== 'missed' || contact[1]?.[2] !== 'contact↓' ||
      policy[0]?.slice(2).join('|') !== 'grip vs.|simulated' || policy[1]?.slice(2).join('|') !== 'recording|test↑') {
    throw new Error('TouchTwin contact denominator or simulated policy columns changed');
  }
  const touched = 'touch-grounded replays (ours)';
  const vision = 'vision-based replays';
  const column = (rows, label, i) => {
    const value = rows.find(row => row[0] === label)?.[i];
    if (!value) throw new Error('Missing TouchTwin condition ' + label);
    return value;
  };
  const missed = [vision, touched].map(label => column(contact, label, 2));
  const grip = ['observed finger pose', vision, touched].map(label => column(policy, label, 2));
  const trials = column(policy, touched, 3);
  const passage = body.split('### Can video tell how hard a hand squeezes?')[1]?.split('\n###')[0] ?? '';
  return { url, unit: 'missed human contact frames, simulated grip relative to the recording, and successful simulated tests',
    missed, grip, trials, matches: passage.includes(url + '#S3.T2') && passage.includes(url + '#S3.T3') &&
      passage.includes(missed[0] + ' of frames with real contact') && passage.includes('it missed **' + missed[1]) &&
      passage.includes('copy finger positions applied ' + grip[0]) && passage.includes('video-based replays gave ' + grip[1]) &&
      passage.includes('glove readings to the replays brought it to ' + grip[2]) &&
      passage.includes(trials.replace('/', ' of ') + ' simulated tests') };
}

export async function checkMoonlakeSorts(body, read) {
  const url = 'https://www.moonlakeai.com/case-studies/bottle-sorting';
  const paragraphs = Array.from(JSDOM.fragment(await read(url)).querySelectorAll('p'), p => p.textContent.replace(/\s+/g, ' '));
  const rates = paragraphs.find(p => p.includes('cleared the whole counter'))
    ?.match(/sim-v4 cleared the whole counter (\d+)% of the time, up from (\d+)% at sim-v1/);
  const hardware = paragraphs.find(p => p.includes('an earlier policy from the loop'));
  const layouts = hardware?.match(/once on each of (\d+) layouts on the real robot/)?.[1];
  const seconds = hardware?.match(/(\d+)-second budget/)?.[1];
  const paragraph = body.split('\n\n').find(p => p.includes('<Cite id="moonlake-bottle-sorting"')) ?? '';
  return { url, unit: 'simulated full-counter clearance and physical layouts for an earlier policy',
    firstSimPercent: rates?.[2], fourthSimPercent: rates?.[1], physicalLayouts: layouts, seconds,
    matches: Boolean(rates && layouts && seconds && hardware.includes('five times per layout in simulation') &&
      paragraph.includes(`In simulation, the first policy cleared the counter in ${rates[2]}% of runs and the fourth in ${rates[1]}%`) &&
      paragraph.includes(`an earlier policy on ${layouts} physical layouts, once per layout`) &&
      paragraph.includes('five times each in simulation') && paragraph.includes(`${seconds}-second limit`)) };
}

export async function checkWorldLabsCheckpoints(body, read) {
  const url = 'https://www.worldlabs.ai/blog/real-to-sim-to-real';
  const captions = Array.from(JSDOM.fragment(await read(url)).querySelectorAll('figcaption'), c => c.textContent.replace(/\s+/g, ' '));
  const caption = captions.find(c => c.includes('Each checkpoint is evaluated on')) ?? '';
  const counts = caption.match(/([\d,]+) simulated trials \(([\d,]+) ID and ([\d,]+) OOD\) and ([\d,]+) real-world trials \(([\d,]+) ID and ([\d,]+) OOD\)/);
  const paragraph = body.split('\n\n').find(p => p.includes('<Cite id="world-labs-checkpoint-screening-2026"')) ?? '';
  if (!counts) return { url, matches: false, reason: 'Missing per-checkpoint trials in the figure caption' };
  const [simulated, familiarSim, novelSim, physical, familiarReal, novelReal] = counts.slice(1).map(n => Number(n.replaceAll(',', '')));
  return { url, unit: 'trials for each checkpoint, inside and outside the training conditions',
    simulated, familiarSim, novelSim, physical, familiarReal, novelReal,
    matches: familiarSim === novelSim && familiarReal === novelReal && 2 * familiarSim === simulated && 2 * familiarReal === physical &&
      caption.includes('preserves policy rankings') &&
      paragraph.includes(`each checkpoint through ${counts[1]} simulated trials and ${counts[4]} physical trials, half in familiar conditions and half in new ones`) };
}

export async function checkCubeContactPairs(body, read, story = DEVELOPMENTS.find(row => row.id === 'isaac-lab-stacked-cube-forces')) {
  const file = 'https://github.com/isaac-sim/IsaacLab/blob/061fa8bd3be5c2a51e76158bd9c8fcfec62dc47d/source/isaaclab_ov/test/sensors/test_contact_sensor.py';
  const url = file.replace('github.com', 'raw.githubusercontent.com').replace('/blob/', '/');
  const source = await read(url);
  const code = source.split('def test_cube_stack_contact_filtering(')[1]?.split('\n@pytest.mark.parametrize')[0] ?? '';
  const environments = Number(code.match(/num_envs = (\d+)/)?.[1]);
  const steps = Number(code.match(/for _ in range\((\d+)\):\s+_perform_sim_step/)?.[1]);
  const dimensions = code.match(/forces\.shape == \(num_envs, (\d+), (\d+), 3\)/);
  const pairs = dimensions ? Number(dimensions[1]) * Number(dimensions[2]) : 0;
  const opposite = code.includes('assert_close(forces[:, 0, 1], -forces[:, 1, 0])');
  const noSelfForce = code.includes('count_nonzero(forces[:, 0, 0]) == torch.count_nonzero(forces[:, 1, 1]) == 0');
  const supportsLoad = code.includes('torch.all(forces[:, 1, 0, 2] > 1)');
  if (!environments || !steps || !pairs) throw new Error('Missing cloned cube-stack test or force matrix dimensions');
  return { url, unit: 'assertions in the upstream simulator test', environments, steps, pairs, opposite, noSelfForce, supportsLoad,
    matches: opposite && noSelfForce && supportsLoad && pairs === 4 && body.includes(file) &&
      body.includes('for ' + steps + ' steps in each of ' + environments + ' simulated environments') &&
      body.includes('checks all four pairings') && body.includes('reading against itself should be zero') &&
      story?.sourceUrl === 'https://github.com/isaac-sim/IsaacLab/pull/8642' && story.means.includes('equal and opposite') };
}

export async function checkBowlCollection(body, read) {
  const url = 'https://arxiv.org/html/2410.24221v1#S4.T2';
  const html = await read(url);
  const rows = await paperRows(() => html, url);
  const row = rows.find(r => r[0] === 'Object-in-Bowl');
  if (rows[0]?.join('|') !== 'Task|H|H|H|R|R|R' || rows[1]?.join('|') !== '|#|min|#/min|#|min|#/min' || !row) {
    throw new Error('Bowl collection columns changed');
  }
  const perHour = [1, 4].map(i => Number(row[i]) * 60 / Number(row[i + 1]));
  const dom = new JSDOM(html);
  try {
    const results = dom.window.document.getElementById('S4.SS2')?.textContent.replace(/\s+/g, ' ') ?? '';
    const score = results.match(/2 hours of robot data and 1 hour of human data.*?ACT trained on 3 hours of robot data \((\d+) vs (\d+) points\)/i);
    if (!score) throw new Error('Three-hour EgoMimic and ACT comparison missing');
    const [human, robot] = perHour.map(n => n.toLocaleString('en-US'));
    const [, combined, teleoperated] = score;
    return { url, unit: 'demonstrations collected per hour and physical bowl-task points at equal collection time', perHour,
      points: [Number(combined), Number(teleoperated)], matches: body.includes(url) &&
        body.includes('about ' + human + ' examples in an hour') && body.includes('Teleoperating the robot yielded about ' + robot) &&
        body.includes('EgoMimic scored ' + combined + ' points') && body.includes('ACT trained on three hours of robot data scored ' + teleoperated) };
  } finally {
    dom.window.close();
  }
}

function printedRow(body, label) {
  const row = body.split('\n').find(line => line.startsWith('| ' + label + ' |')) ?? '';
  return [...row.matchAll(/(\d+) of (\d+)/g)].map(match => match[1] + '/' + match[2]);
}

export async function checkEditedCameraTrials(body, read, story = DEVELOPMENTS.find(row => row.id === 'xiaomi-u1-physical-edits')) {
  const url = 'https://arxiv.org/html/2612.01730v2#S3.T5';
  const [groups, columns, ...rows] = await paperRows(read, url);
  if (groups?.slice(-3).join('|') !== 'ID|OOD|Overall' || !columns[2]?.startsWith('SR')) {
    throw new Error('The U1 table no longer identifies the held-out full-task success column.');
  }
  const totals = [[0, 0], [0, 0]];
  const perTask = {};
  for (let i = 0; i < rows.length && rows[i][0] !== 'Average'; i += 2) {
    const [base, edited] = rows.slice(i, i + 2);
    if (base[1] !== 'Base' || edited?.[0] !== 'Aug') throw new Error('Expected paired U1 policies at ' + base[0]);
    const counts = [base[4], edited[3]].map(cell => cell?.match(/\((\d+)\/(\d+)\)$/)?.slice(1).map(Number));
    if (counts.some(pair => !pair || !pair[1] || pair[0] > pair[1])) throw new Error('Missing U1 trial counts at ' + base[0]);
    counts.forEach((pair, policy) => { totals[policy][0] += pair[0]; totals[policy][1] += pair[1]; });
    perTask[base[0]] = counts;
  }
  const fruit = perTask['Pack Fruit (6)'];
  if (!fruit || Object.keys(perTask).length !== 5) throw new Error('The five tested U1 tasks have changed.');
  const passage = body.split('\n\n').find(p => p.includes(url))?.replaceAll('**', '') ?? '';
  const countsMatch = (text, pattern, counts) => text?.match(pattern)?.slice(1).map(Number).join('/') === counts.join('/');
  return { url, unit: 'successful physical attempts / attempts in unfamiliar layouts, original and edited-data policies',
    perTask, totals, matches: story?.sourceUrl === url &&
      countsMatch(passage, /original policy finished (\d+) of (\d+)\b/, totals[0]) &&
      countsMatch(passage, /trained with edits finished (\d+) of (\d+)\b/, totals[1]) &&
      countsMatch(passage, /fruit packing alone, the counts were (\d+) of (\d+) and (\d+) of (\d+)\b/, fruit.flat()) &&
      countsMatch(story.means, /original recordings finished (\d+) of (\d+)\b/, totals[0]) &&
      countsMatch(story.means, /edited views raised the count to (\d+) of (\d+)\b/, totals[1]) };
}

export async function checkHandPoseError(body, read) {
  const url = 'https://arxiv.org/html/2612.06306v1#S4.T6';
  const [header, ...rows] = await paperRows(read, url);
  const column = header?.findIndex(cell => /MPJPE\s*\(mm\)/.test(cell)) ?? -1;
  if (column < 0) throw new Error('No joint-position error column in millimetres in the Sharpa table.');
  const source = ['Noisy', 'Denoised'].map(label => Number.parseFloat(rows.find(row => row[0] === label)?.[column]));
  const passage = body.split('\n\n').find(p => p.includes('<Cite id="dexndf-2026"')) ?? '';
  const printed = [...passage.matchAll(/(\d+(?:\.\d+)?)\s*mm\b/g)].map(match => Number(match[1]));
  return { url, unit: 'mean position error per joint in noisy and denoised Sharpa poses, millimetres', source, printed,
    matches: passage.includes(url) && printed.length === 2 && source.every((value, index) => Number.isFinite(value) && value === printed[index]) };
}

export async function checkIntendedSupports(body, read, story = DEVELOPMENTS.find(row => row.id === 'support2sim-supports')) {
  const url = 'https://arxiv.org/html/2611.32727v1#S4.T2';
  const rows = await paperRows(read, url);
  if (!rows[0]?.[2]?.startsWith('Supports')) throw new Error('Support-count column missing from the ablation.');
  const stages = [
    ['SAM3D + FP', 'Initial object poses'],
    ['+ Graph-guided seating', 'Place objects against their inferred supports'],
    ['+ Coarse-to-fine refiner', 'Also search and refine the poses'],
  ];
  const results = stages.map(([stage, label]) => {
    const source = rows.find(row => row[0] === stage)?.[2];
    const [printed] = printedRow(body, label);
    return { stage, source, printed, matches: /^\d+\/[1-9]\d*$/.test(source ?? '') && printed === source };
  });
  const digest = [results[0], results[2]].every(row => row.source && story?.means.includes(row.source.replace('/', ' of ')));
  return { url, unit: 'intended supports realized after ten simulated seconds', results,
    matches: results.every(row => row.matches) && story?.sourceUrl === url && digest };
}

export async function checkTactileTrials(body, read, story = DEVELOPMENTS.find(row => row.id === 'ego2real-glove-contact')) {
  const url = 'https://arxiv.org/html/2611.32101v1#S4.T2';
  const rows = await paperRows(read, url);
  if (rows[0]?.join('|') !== 'Method|Tac-Refine|Bottle Handover|Box Rotation' ||
      !rows[1]?.[0]?.startsWith('SR') || !rows[1]?.[2]?.startsWith('SR')) {
    throw new Error('Physical trial tasks or success-count columns changed.');
  }
  const results = [['×', 'Without contact-based correction'], ['✓', 'With contact-based correction']].map(([mark, label]) => {
    const row = rows.find(row => row[0] === 'Ego2Real' && row[1] === mark);
    const source = row && [row[2], row[4]];
    const printed = printedRow(body, label);
    return { label, source, printed, matches: printed.length === 2 && source?.every((s, i) => s === printed[i]) === true };
  });
  const digest = results.every(r => r.source && story?.means.includes(r.source[0].replace('/', ' of ')));
  return { url, unit: 'completed physical tasks per attempt, bottle and box scored separately', results,
    matches: results.every(row => row.matches) && story?.sourceUrl === url && digest };
}

export async function checkInjuryExposure(body, read) {
  const url = 'https://waymo.com/safety/impact/';
  const dom = new JSDOM(await read(url), { url });
  let files;
  try {
    const links = [...dom.window.document.querySelectorAll('a[href]')].map(link => new URL(link.href));
    files = [1, 2, 3].map(number => {
      const file = links.find(link => link.origin === 'https://storage.googleapis.com' &&
        link.pathname.includes('/safety-impact-data/CSV' + number + '%20') && link.pathname.endsWith('.csv'));
      if (!file) throw new Error('Missing public crash or mileage file CSV' + number);
      return file.href;
    });
  } finally {
    dom.window.close();
  }
  const [mileage, incidents, comparisons] = await Promise.all(files.map(async file => csvParse(await read(file))));
  const outcome = comparisons.filter(row => row['Benchmark Comparison'] === 'Any-injury-reported' &&
    row['Grouping Type'] === 'All Crashes' && row['Conflict Partner Type Group'] === 'All Crashes');
  const all = 'All Locations (mileage blended)';
  const pooled = outcome.find(row => row['County Name'] === all);
  const miles = Number(mileage.find(row => row['County Name'] === all)?.['Waymo RO Miles (Millions)']);
  if (!pooled || !(miles > 0)) throw new Error('The pooled, adjusted injury comparison or mileage total is missing.');
  const areas = new Set(outcome.map(row => row['County Name']));
  const surfaces = incidents.filter(row => row['Road Type'] === 'Surface Street' &&
    row['Is Any-Injury-Reported'] === 'True' && row['Is NHTSA Reportable In-Transport'] === 'True');
  const matched = surfaces.filter(row => areas.has(row.County));
  const reportIds = new Set(matched.map(row => row['SGO Report ID']));
  const benchmark = Number(pooled['Benchmark IPMM']);
  const rate = matched.length / miles;
  const reduction = Math.round((1 - rate / benchmark) * 100);
  const excluded = surfaces.filter(row => !areas.has(row.County)).map(row => [row.County, row.State]);
  const figures = [matched.length + ' crashes with a reported injury', miles + ' million rider-only miles',
    rate.toFixed(3) + ' crashes per million miles', benchmark.toFixed(3) + ' per million', reduction + '% reduction',
    'would give ' + surfaces.length, reportIds.size + ' distinct IDs for the ' + matched.length + ' rows'];
  return { url, files, unit: 'surface-street crashes with a reported injury per million rider-only miles in benchmark areas',
    count: matched.length, distinctReportIds: reportIds.size, miles, rate, benchmark, reduction, excluded,
    matches: matched.length > 0 && matched.length === Number(pooled['Waymo Count']) &&
      Math.abs(rate - Number(pooled['Waymo IPMM'])) < 0.00001 && figures.every(value => body.includes(value)) &&
      excluded.length === 1 && excluded[0][0] === 'Orange' && excluded[0][1] === 'Florida' &&
      body.includes('Orange County, Florida') && files.every(file => file.includes('202606')) && body.includes('June 2026') };
}
