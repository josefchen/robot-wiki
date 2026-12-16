// @vitest-environment node
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEVELOPMENTS } from '../../data/now.ts';
import { checkSourceUpdates, gitProjectHead, collectProjects, currentPaperStatus, parseRoboticsListing, reviewCitedRevisions, reviewDatedReadings } from '../../scripts/review-source-updates.mjs';
import { checkBasketTrials, checkCubeHandoffs, checkFlaggedJobs, checkPausedPickups, checkNablaTracking, checkGuidedTouch, checkPushTExecution, checkSelfShot } from '../../scripts/review-execution-evidence.mjs';
import { checkAriseEdits } from '../../scripts/review-action-evidence.mjs';
import { checkChangedGoals, checkRetestedArrangements, checkRobotIndex, checkSixEasyTasks, checkTrackerTransfer } from '../../scripts/review-transfer-evidence.mjs';
import { checkNestedSample, checkSpaceGraspArchive, checkWakeFields } from '../../scripts/review-dataset-evidence.mjs';
import { checkMarketWriting } from '../../scripts/review-market-writing.mjs';
import { checkKonveryCapacity } from '../../scripts/review-market-prices.mjs';
import { rankTableOverlap } from '../../scripts/review-table-overlap.mjs';
import { readPublic, runEvidenceChecks } from '../../scripts/review-trial-counts.mjs';

const id = '2611.12345';

function sourceTable(id: string, protocol: string, rows: string[][]) {
  const table = rows.map(row => '<tr>' + row.map(cell => '<td>' + cell + '</td>').join('') + '</tr>');
  return '<section>' + protocol + '<figure id="' + id + '"><table>' + table.join('') + '</table></figure></section>';
}

it('counts single pickups once and separates recorded pauses from hidden ones', async () => {
  const body = readFileSync('content/frontier/robot-memory.mdx', 'utf8');
  const read = () => sourceTable('S3.T1', '', [
    ['Task', 'Condition', 'K=1', '2', '3', '4', '5'],
    ['PickX.', 'No event', '16/16', '10/10', '11/12', '6/6', '4/6'],
    ['Pause', '16/16', '0/10', '0/12', '0/6', '0/6'],
    ['Fidget', '16/16', '0/10', '0/12', '0/6', '0/6'],
    ['Pause, hidden', '16/16', '10/10', '11/12', '5/6', '3/6'],
  ]);
  expect((await checkPausedPickups(body, read)).matches).toBe(true);
  expect((await checkPausedPickups(body.replace('0 of 34', '0 of 50'), read)).matches).toBe(false);
  await expect(checkPausedPickups(body, () => read().replace('PickX.', 'SwingX.'))).rejects.toThrow('PickXtimes');
});

it('recovers successes among flagged jobs from the test half only', async () => {
  const body = readFileSync('content/data-hardware/robot-interventions.mdx', 'utf8');
  const read = () => sourceTable('S5.T3', '300 episodes per seed; episode-level 50/50 calibration/test split', [
    ['run'], ['run', 'policy', 'cov.', 'retained'], ['PT-strong', 'full autonomy', '1.00', '.640'],
    ['timeout'], ['alarm α=.3', '0.70', '.724 [.64,.81]'],
  ]);
  expect((await checkFlaggedJobs(body, read)).matches).toBe(true);
  expect((await checkFlaggedJobs(body.replace('45 | 20', '45 | 25'), read)).matches).toBe(false);
  await expect(checkFlaggedJobs(body, () => read().replace('0.70', '0.7'))).rejects.toThrow('Ambiguous');
});

it('reconstructs the unique cube handoff counts and rejects inconsistent stage rates', async () => {
  const body = readFileSync('content/manipulation/bimanual-manipulation.mdx', 'utf8');
  const read = () => sourceTable('A1.T4', 'Real-world results, 15 rollouts per cell', [
    ['Task', 'ACT', 'π0.5', 'X-VLA'],
    ['Transfer-Cube', '0', '0', 'pick cube', '40 [20,64]', '0.53', 'hand over (0.67)'],
  ]);
  expect(await checkCubeHandoffs(body, read)).toMatchObject({ matches: true, counts: [15, 11, 9, 6, 6] });
  expect((await checkCubeHandoffs(body.replace('touched it | 9', 'touched it | 15'), read)).matches).toBe(false);
  await expect(checkCubeHandoffs(body, () => read().replace('0.67', '0.01'))).rejects.toThrow('uniquely');
});

it('keeps both training times tied to the matched GPU and score', async () => {
  const body = readFileSync('content/rl-sim2real/humanoid-wbc.mdx', 'utf8');
  const abstract = '<blockquote class="abstract">40 LAFAN1 clips with one policy on one GPU. It reaches 0.866 in 5.3 minutes. It reaches 0.890, the plateau of an open-source world-model tracker trained in the same physics on the same GPU, in 17 minutes instead of 2.6 h.</blockquote>';
  const read = () => abstract;
  expect(await checkNablaTracking(body, read)).toMatchObject({ matches: true, score: '0.890', factor: 9 });
  for (const wrong of ['0.866 in 17 minutes', '0.890 in 5.3 minutes']) {
    expect((await checkNablaTracking(body.replace('0.890 in 17 minutes', wrong), read)).matches).toBe(false);
  }
  await expect(checkNablaTracking(body, () => abstract.replace('same GPU', 'other GPU'))).rejects.toThrow('matched GPU');
});

it('counts cube layouts per task even when an error leaves the total unchanged', async () => {
  const body = readFileSync('content/frontier/agentic-robotics.mdx', 'utf8');
  const paper = () => sourceTable('S4.T7', '20 layouts per task', [
    ['Task', 'Zero-shot', 'Self-Shot', 'Δ'],
    ['Arrange 2 × 2', '30', '45'], ['Stack Four Cubes', '5', '15'], ['Sort Cubes by Language', '45', '55'],
  ]);
  expect(await checkSelfShot(body, paper)).toMatchObject({ matches: true, totals: [16, 23] });
  const swapped = body.replace('| 9 of 20 |', '| 8 of 20 |').replace('| 3 of 20 |', '| 4 of 20 |');
  expect((await checkSelfShot(swapped, paper)).matches).toBe(false);
  await expect(checkSelfShot(body, () => paper().replace('20 layouts', '21 layouts'))).rejects.toThrow('whole trial');
});

it('separates familiar and held-out products when recovering counts from rounded rates', async () => {
  const body = readFileSync('content/data-hardware/data-market.mdx', 'utf8');
  const paper = () => sourceTable('S4.T4', 'The six-object comparison uses 60 ID trials per policy. ' +
    'Also 40 held-out-object trials. Collection on eight RTX PRO 5000 GPUs.', [
    ['Training data'], ['Objects', 'Source', '#Demos', 'Time', 'Cycle', 'ID', 'OOD (Env.)', 'OOD (Obj.)'],
    ['6', 'Real (teleop.)', '180', '≈4 h', '19.5', '98.3', '95.5', '90.0'],
    ['6', 'Sim', '1,200', '≈45 min', '12.0', '96.7', '90.9', '92.5'],
  ]);
  expect(await checkBasketTrials(body, paper)).toMatchObject({ matches: true, familiar: 60, novel: 40 });
  expect((await checkBasketTrials(body.replace('37 of 40', '36 of 40'), paper)).matches).toBe(false);
  expect((await checkBasketTrials(body.replace('8 GPUs', '1 GPU'), paper)).matches).toBe(false);
  await expect(checkBasketTrials(body, () => paper().replace('98.3', '98.4'))).rejects.toThrow('impossible');
});

it('checks the linked CNN and transformer tables against the published Push-T lesson', async () => {
  const article = readFileSync(new URL('../../content/manipulation/diffusion-policy.mdx', import.meta.url), 'utf8');
  const url = 'https://arxiv.org/html/2303.04137v5#A1.T8';
  function table(extraColumn: string, armSteps: number) {
    const rows = [
      ['H-Param', 'Ctrl', 'To', 'Ta', 'Tp', extraColumn],
      ['Push-T', 'Pos', 2, 8, 16, ''],
      ['Real Push-T', 'Pos', 2, armSteps, 16, ''],
    ];
    return '<table>' + rows.map(row => '<tr>' + row.map(cell => '<td>' + cell + '</td>').join('') + '</tr>').join('') + '</table>';
  }
  const sources = (cnnSteps: number, transformerSteps: number) => async (href: string) => {
    if (href === url) return '<figure id="A1.T8">' + table('ImgRes', cnnSteps) + table('Emb Dim', transformerSteps) +
      '</figure><section id="S6.SS1">predicts robot commands at 10 Hz, interpolated to 125 Hz</section>';
    if (href.endsWith('config.yaml')) return 'n_obs_steps: 2\nn_action_steps: 8\nhorizon: 16\noa_step_convention: true';
    if (href.endsWith('pusht_env.py')) return `"video.frames_per_second": 10\nself.control_hz = self.metadata['video.frames_per_second']`;
    if (href.endsWith('diffusion_unet_lowdim_policy.py')) return 'if self.oa_step_convention:\n start = To - 1\n end = start + self.n_action_steps\n action = action_pred[:,start:end]';
    throw new Error('Unexpected source ' + href);
  };
  expect((await checkPushTExecution(article, sources(6, 6))).matches).toBe(true);
  expect((await checkPushTExecution(article, sources(7, 6))).matches).toBe(false);
  expect((await checkPushTExecution(article, sources(6, 7))).matches).toBe(false);
  expect((await checkPushTExecution(article.replace(url, ''), sources(6, 6))).matches).toBe(false);
});

describe('published correction and collection units', () => {
  const mobile = 'https://m.cls.cn/detail/2553912';
  const desktop = 'https://www.cls.cn/detail/2553912';
  const capacity = 'collection capacity at about 100,000 hours a month from device counts and staff time <Cite id="konvery-shift-recordings-2026" />';
  const interview = '<p>设备数量和人员采集时间测算，具备月度约10万小时的生产能力。</p>';

  it.each([new TypeError('fetch failed'), Object.assign(new Error('HTTP 503'), { status: 503 })])(
    'reads the same interview from its desktop address after a temporary outage', async error => {
      const read = vi.fn().mockRejectedValueOnce(error).mockResolvedValueOnce(interview);
      expect(await checkKonveryCapacity(capacity, read)).toMatchObject({ url: mobile, verifiedUrl: desktop, monthlyHours: 100000, matches: true });
      expect(read.mock.calls).toEqual([[mobile], [desktop]]);
    },
  );

  it('reports changed figures, missing units, removed articles, and two unreachable editions', async () => {
    const read = vi.fn().mockResolvedValueOnce(interview.replace('约10万', '约8万')).mockResolvedValueOnce('<p>设备数量和人员采集时间</p>')
      .mockRejectedValueOnce(Object.assign(new Error('HTTP 404'), { status: 404 }));
    expect(await checkKonveryCapacity(capacity, read)).toMatchObject({ verifiedUrl: mobile, monthlyHours: 80000, matches: false });
    await expect(checkKonveryCapacity(capacity, read)).rejects.toThrow('Monthly capacity estimate');
    await expect(checkKonveryCapacity(capacity, read)).rejects.toThrow('HTTP 404');
    expect(read.mock.calls).toEqual([[mobile], [mobile], [mobile]]);
    await expect(checkKonveryCapacity(capacity, async () => { throw new TypeError('fetch failed'); })).rejects.toThrow(desktop);
  });

  it('scores both policies on the physical starts retained after correction', async () => {
    const url = 'https://arxiv.org/html/2612.05579v1#A4.SS7';
    const read = async () => '<section id="A4.SS7">Of the 16 cases, 12 edits are judged locally correct and 8 lead to whole-task success. ' +
      'We evaluate on the 8 initial arrangements of the retained corrections. 3 cases change from failure to success, ' +
      '1 succeed under both policies, 4 fail under both, and none changes from success to failure.</section>';
    const passage = '16 failed runs on a physical arm. We kept the 8 runs that finished the task. From those same 8 starting arrangements, ' +
      'the updated policy finished **4 of 8**. Training longer on the original data finished **1 of 8**. <Cite id="agentic-hill-climbing-2026" /> ' + url;
    expect(await checkRetestedArrangements(passage, read)).toMatchObject({ attempts: 16, retained: 8, updated: 4, baseline: 1, matches: true });
    expect((await checkRetestedArrangements(passage.replace('those same 8', '8 new'), read)).matches).toBe(false);
    expect((await checkRetestedArrangements(passage.replace('4 of 8', '4 of 12'), read)).matches).toBe(false);
  });

  it('keeps the cable editing method attached to its count, even if the table changes order', async () => {
    const url = 'https://arxiv.org/html/2612.00146v1#S5.T4';
    const read = async () => '<figure id="S5.T4"><figcaption>Cable Routing, round 1. Each condition has 20 rollouts.</figcaption>' +
      '<table><tr><th>Variant</th><th>Success (%)</th></tr><tr><td>ARISE, full editing</td><td>55.0</td></tr>' +
      '<tr><td>ARISE, endpoint only</td><td>30.0</td></tr></table></figure>';
    const text = url + ' each editing method on 20 cable runs. Editing any waypoint led to 11 completions. Editing only the endpoint led to 6.';
    const story = { ...DEVELOPMENTS.find(entry => entry.id === 'arise-cable-edits')!,
      means: '11 of 20 cable runs with full-path edits and 6 of 20 with endpoint edits' };
    expect(await checkAriseEdits(text, read, story)).toMatchObject({ trials: 20, full: 11, endpoint: 6, matches: true });
    expect((await checkAriseEdits(text.replace('led to 6.', 'led to 11.'), read, story)).matches).toBe(false);
  });

  it('keeps the commercial subset inside the total and checks what the action field contains', async () => {
    const url = 'https://huggingface.co/datasets/wake-inc/egocentric-100h/blob/35923b0fc580096905f7df16ee4359b37008965c/README.md#at-a-glance';
    const rows = [['Hours', '9.50'], ['Episodes', '4 (split train)'], ['Task categories', 'Commercial 1.00 h (1)'],
      ['Hand tracking', 'observation.state and action are zero-filled'], ['Robot actions', 'Not included']];
    const html = '<h2><a id="at-a-glance">At a glance</a></h2><div><table>' +
      rows.map(([key, value]) => '<tr><td>' + key + '</td><td>' + value + '</td></tr>').join('') + '</table></div>';
    const text = url + ' 9.50 hours of head-mounted phone recordings. 1.00 hours of commercial tasks across 1 of the 4 episodes. ' +
      'columns for robot state and action, but Wake says both contain zeros throughout.';
    expect((await checkWakeFields(text, async () => html)).matches).toBe(true);
    expect((await checkWakeFields(text.replace('1.00 hours', '9.50 hours'), async () => html)).matches).toBe(false);
    expect((await checkWakeFields(text, async () => html.replace('zero-filled', 'measured'))).matches).toBe(false);
  });
});
const news = '/now/#what-changed';
const guide = '/data-hardware/open-source-robotics/';
const source = 'https://huggingface.co/datasets/example/arm';
const listing = '<div id="dlpage"><div class="paging">Total of 1 entry</div><dl><h3>Fri, 4 Dec 2026 (1 entry)</h3>' +
  '<dt><a title="Abstract" href="/abs/' + id + '">paper</a></dt><dd><div class="list-title">Title: One-shot pose estimation</div>' +
  '<div class="list-comments">Withdrawn by the authors</div></dd></dl></div>';
const record = '<link rel="canonical" href="https://arxiv.org/abs/' + id + '"><div class="submission-history">previous versions</div>';
const atomEntry = (paper: string, summary: string) => '<entry><id>http://arxiv.org/abs/' + paper + '</id><summary>' + summary + '</summary></entry>';
const atomFeed = (entries: string) => '<feed xmlns="http://www.w3.org/2005/Atom">' + entries + '</feed>';

afterEach(() => vi.unstubAllGlobals());

it('finds agent and harness papers without requiring a transfer or release keyword', () => {
  for (const title of ['Agentic robotics', 'Robot‑Use Agents', 'Robot-Dev Agents', 'GPT-6.3 Astra', 'SpecRUA: speculative control', 'Policy orchestration']) {
    const { entries } = parseRoboticsListing(listing.replace('One-shot pose estimation', title));
    expect(entries[0].requestedTopic, title).toBe(true);
  }
  expect(parseRoboticsListing(listing.replace('One-shot pose estimation', 'Gripper geometry')).entries[0].requestedTopic).toBe(false);
});

it('recounts the named Robocurve release and rejects duplicated attempts, changed grading and shifted passes', async () => {
  const article = readFileSync(new URL('../../content/frontier/agentic-robotics.mdx', import.meta.url), 'utf8');
  const tasks = ['Backpack', 'Bottle', 'Container', 'Envelope', 'Padlock', 'Ziplock'];
  const runs = tasks.flatMap(task => Array.from({ length: 20 }, (_, i) => ({
    task, trial: i + 1, score: Number(task === 'Bottle' && [10, 17].includes(i + 1)), id: task + i,
    grading: task === 'Backpack' && i < 15 ? 'Human-labeled' : 'Autograded', mode: 'fast', effort: 'high',
    model: 'codex-gpt-6.3-astra', benchmark: 'six-easy-tasks-v1', source: 'six-easy-tasks-codex-gpt-6-3-astra-2026-12-11',
  })));
  runs.push({ ...runs[0], source: 'later-batch', score: 1 });
  function archive() {
    const fields = Object.keys(runs[0]) as Array<keyof typeof runs[number]>;
    const columns = fields.map(field => {
      const values = runs.map(row => row[field]);
      const dictionary = [...new Set(values)];
      return field === 'id' || field === 'score' ? { values } : { dictionary, indices: values.map(value => dictionary.indexOf(value)) };
    });
    return '<script id="runs-data" type="application/json">' + JSON.stringify({ fields, columns, count: runs.length }) + '</script>';
  }
  const check = () => checkSixEasyTasks(article, archive);
  expect(await check()).toMatchObject({ matches: true, trials: 120, passes: 2, bottleTrials: [10, 17] });
  runs[1].trial = 1;
  expect((await check()).matches).toBe(false);
  runs[1].trial = 2;
  runs[29].grading = 'Human-labeled';
  expect((await check()).matches).toBe(false);
  runs[29].grading = 'Autograded';
  runs[29].score = 0;
  runs[30].score = 1;
  expect((await check()).matches).toBe(false);
  await expect(checkSixEasyTasks(article, () => '<p>Unavailable</p>')).rejects.toThrow('Missing Robocurve');
});


it('keeps the two goal columns separate and computes their gap to the published precision', async () => {
  const page = readFileSync(new URL('../../content/world-models/evaluation.mdx', import.meta.url), 'utf8');
  const table = `<div id="A13.SS0.SSS0.Px2.p2.p1"><table>
    <tr><th>Source</th><th>Standard goal</th><th>OOD goal</th></tr>
    <tr><td>BWM</td><td>80.0</td><td>25.8</td></tr>
    <tr><td>Ctrl-World</td><td>79.3</td><td>50.8</td></tr></table></div>`;
  await expect(checkChangedGoals(page, () => table)).resolves.toMatchObject({ matches: true, gap: 25 });
  await expect(checkChangedGoals(page, () => table.replace('50.8', '25.8'))).resolves.toMatchObject({ matches: false });
  await expect(checkChangedGoals(page, () => table.replace('Standard goal', 'All goals'))).rejects.toThrow('goal columns');
});

it('requires a G1 hardware record in addition to the simulated body results', async () => {
  const page = readFileSync(new URL('../../content/frontier/zero-shot-and-one-shot.mdx', import.meta.url), 'utf8');
  const rows = Array.from({ length: 27 }, (_, i) => {
    const [name, score] = i === 0 ? ['Unitree G1', '96.5'] : i === 1 ? ['Apptronik Apollo', '11.5'] : ['Body ' + i, '77.98'];
    return `<tr><td>${i < 11 ? 'Core-11' : 'Comm-16'}</td><td>${name}</td><td>${score}</td><td>30.4</td></tr>`;
  });
  const table = `<div id="A3.T2"><table><tr></tr><tr><th></th><th></th><th>SEED</th><th>LAFAN</th></tr>${rows.join('')}</table></div>`;
  const protocol = '<p id="A5.SS4.p2">Across 10 untethered physical trials on rubber matting, all 10/10 trials completed cleanly without falling or human intervention.</p>';
  await expect(checkTrackerTransfer(page, () => table + protocol)).resolves.toMatchObject({ matches: true, simulated: 27, hardwareTrials: 10 });
  await expect(checkTrackerTransfer(page, () => table)).resolves.toMatchObject({ matches: false });
  await expect(checkTrackerTransfer(page, () => table + protocol.replace('10/10', '9/10'))).resolves.toMatchObject({ matches: false });
});

it('finds revised preprints outside the new listings and retains the last version across an outage', async () => {
  const id = '2612.05294';
  const routes = ['/frontier/zero-shot-and-one-shot/', '/now/#what-changed'];
  const articles = routes.map(route => ({ route, sources: new Set(['arxiv:' + id, 'url:example.com']) }));
  const urls = ['https://arxiv.org/abs/' + id + 'v1'];
  const snapshot = (version: number) => vi.fn(async () => ({
    verified: version ? new Map([[id, { version }]]) : new Map(),
    errors: version ? [] : [{ ids: [id], detail: 'unavailable' }],
  }));
  const read = snapshot(2);
  const first = await reviewCitedRevisions(articles, urls, null, read);
  expect(read).toHaveBeenCalledWith([{ id }]);
  expect(first.changes).toEqual([{ id, from: 1, to: 2, url: 'https://arxiv.org/abs/' + id + 'v2', routes }]);
  const failed = await reviewCitedRevisions(articles, [], first, snapshot(0));
  expect(failed).toMatchObject({ checked: 0, versions: { [id]: 2 }, changes: [] });
  const recovered = await reviewCitedRevisions(articles, [], failed, snapshot(2));
  expect(recovered.changes).toEqual([]);
  expect((await reviewCitedRevisions(articles, [], recovered, snapshot(3))).changes).toHaveLength(1);
});

it('flags changes to the models, benchmarks and scores behind the dated Astra ranking', async () => {
  const article = readFileSync(new URL('../../content/frontier/agentic-robotics.mdx', import.meta.url), 'utf8');
  const html = `<p>GPT-6.3 Astra ranks #1 of 44 overall.</p>
    <a href="/leaderboard/benchmarks/efe-98">EFE-98</a>
    <a href="/leaderboard/benchmarks/efe-98">EFE-98 Pass rate <span>86.7</span><span>1 / 13</span></a>
    <a href="/leaderboard/benchmarks/six-easy-tasks">Six Easy Tasks Overall <span>1.7</span><span>1 / 3</span></a>
    <a href="/leaderboard/benchmarks/aa-robotics">AA-Robotics Overall <span>96.0</span><span>1 / 11</span></a>`;
  const compare = (snapshot: string) => checkRobotIndex(article, () => snapshot);
  await expect(compare(html)).resolves.toMatchObject({ matches: true, rank: 1, models: 44 });
  for (const changed of [html.replace('44', '45'), html.replace('86.7', '87.7'), html.replace('1 / 3', '2 / 3'),
    html + '<a href="/leaderboard/benchmarks/new">New <span>15</span><span>1 / 2</span></a>']) {
    await expect(compare(changed)).resolves.toMatchObject({ matches: false });
  }
  await expect(compare('<p>Unavailable</p>')).rejects.toThrow('Missing Astra ranking');
});

it('records the source URL and DNS error after a retry fails', async () => {
  const url = 'https://publisher.example/data-prices';
  const failure = new TypeError('fetch failed', { cause: { code: 'EAI_AGAIN' } });
  const fetcher = vi.fn().mockRejectedValue(failure);
  vi.stubGlobal('fetch', fetcher);
  await expect(readPublic(url)).rejects.toThrow('fetch failed for ' + url + ' (EAI_AGAIN)');
  expect(fetcher).toHaveBeenCalledTimes(2);
});

it('distinguishes empty git repositories, published revisions and a missing default branch', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'robot-wiki-source-'));
  const git = (...args: string[]) => execFileSync('git', args, { cwd: dir, encoding: 'utf8' }).trim();
  try {
    git('init', '--quiet', '-b', 'main');
    expect(await gitProjectHead(dir)).toBeNull();
    git('-c', 'user.name=Editorial test', '-c', 'user.email=test@example.org', 'commit', '--quiet', '--allow-empty', '-m', 'Public release');
    expect(await gitProjectHead(dir)).toBe(git('rev-parse', 'HEAD'));
    const releaseTip = git('rev-parse', 'HEAD');
    git('branch', 'release/DataFarm');
    git('-c', 'user.name=Editorial test', '-c', 'user.email=test@example.org', 'commit', '--quiet', '--allow-empty', '-m', 'Independent main change');
    expect(await gitProjectHead(dir, 'release/DataFarm')).toBe(releaseTip);
    expect(await gitProjectHead(dir)).not.toBe(releaseTip);
    await expect(gitProjectHead(dir, 'release/datafarm')).rejects.toThrow('refs/heads/release/datafarm');
    git('symbolic-ref', 'HEAD', 'refs/heads/unpublished');
    await expect(gitProjectHead(dir)).rejects.toThrow('advertises refs but no HEAD');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

it('keeps explicit release branches separate from the default revision and from file histories', () => {
  const projects = new Map();
  const repo = 'https://github.com/example/robot';
  collectProjects(projects, [repo + '/commit/' + 'a'.repeat(40), repo + '/commits/refs/heads/release/DataFarm/',
    repo + '/commits/refs/heads/release/datafarm/', repo + '/commits/main/README.md'].join('\n'), news);
  expect([...projects.values()].map(p => p.branch ?? 'default')).toEqual(['default', 'release/DataFarm', 'release/datafarm']);
});

it('accepts a later scan of the same root metadata gap and detects a changed verdict', async () => {
  const article = readFileSync(new URL('../../content/data-hardware/datasets.mdx', import.meta.url), 'utf8');
  const scan = 'Checked 2026-12-08. Episode count unavailable. No schema to read camera streams from.';
  const missing = 'meta/info.json is missing or unreadable (404)';
  const check = (page: string) => checkNestedSample(article, async (url: string) => {
    if (url.startsWith('https://datumrobotics.ai/')) return page;
    if (url.endsWith('/samples/lerobot')) return JSON.stringify(['desk_wrist', 'flower_wrist', 'repair']
      .map(name => ({ type: 'directory', path: 'samples/lerobot/stereo_' + name })));
    if (!url.endsWith('info.json')) return '[{"path":"samples"}]';
    return JSON.stringify({
      codebase_version: 'v3.0', total_episodes: 1, total_frames: 1799, fps: 30,
      features: { 'observation.images.main_left': { dtype: 'video' }, 'observation.images.main_right': { dtype: 'video' } },
    });
  });
  expect(await check(scan + missing)).toMatchObject({ checkedOn: '2026-12-08', matches: true });
  expect((await check(scan + '<script>' + missing + '</script>Metadata found')).matches).toBe(false);
  expect((await check(scan.replace('Episode count unavailable', '1 episode') + missing)).matches).toBe(false);
});

it('counts two views of each simulated grasp as one sequence of frames', async () => {
  const sample = 'sponge/sponge-s26266211-d3-e000';
  const files = [
    { path: 'data/' + sample + '.parquet', kind: 'frames', episode_uid: 'sponge', n_frames: 3 },
    { path: 'trajectories/' + sample + '.parquet', kind: 'trajectory', episode_uid: 'sponge', n_steps: 6 },
    ...['front', 'wrist'].map(camera => ({ path: 'videos/' + camera + '/' + sample + '.mp4',
      kind: 'video', episode_uid: 'sponge', n_frames: 3 })),
  ];
  const card = 'successful grasps only\n| B, 12 cm for 4 s | 1/1 | 0/1 | 0/1 | 0.33 |';
  const read = async (url: string) => url.endsWith('.yaml') ? JSON.stringify({
    license: 'CC-BY-NC-4.0', counts: { n_episodes: 1, n_frames: 3 }, files,
  }) : card;
  const prose = '3 frames from 1 successful simulated grasps. The front and wrist cameras each show 3 frames. ' +
    'The simulator logged 6 steps. 1 reached 12 cm and 0 held that height for four seconds.';
  expect((await checkSpaceGraspArchive(prose, read)).matches).toBe(true);
  expect((await checkSpaceGraspArchive(prose.replace('3 frames from', '6 frames from'), read)).matches).toBe(false);
  files[3].n_frames = 2;
  expect((await checkSpaceGraspArchive(prose, read)).matches).toBe(false);
});

it('finds a new publisher article after a failed check even when its title never mentions data', async () => {
  const first = 'https://read.corematter.com/p/first';
  const second = 'https://read.corematter.com/p/shovels';
  const item = (url: string, title: string) => `<item><link>${url}</link><title>${title}</title></item>`;
  const rss = (items: string) => `<rss><channel>${items}</channel></rss>`;
  const original = item(first, 'First issue');
  const read = (xml: string) => async (url: string) => {
    if (url !== 'https://read.corematter.com/feed') throw new Error('unavailable');
    return xml;
  };
  const baseline = await checkMarketWriting(null, 'first', read(rss(original)));
  const unavailable = await checkMarketWriting(baseline, 'second', read('<rss/>'));
  const repeated = await checkMarketWriting(unavailable, 'third', read(rss(original + item(second, 'Shovels become miners'))));
  const outlet = (rows: typeof baseline) => rows.find(row => row.publisher === 'Core Matter')!;
  expect(outlet(unavailable).status).toBe('unverified');
  expect(outlet(unavailable).lastVerified).toEqual(outlet(baseline).lastVerified);
  expect(outlet(repeated).changes).toEqual([{ url: second, title: 'Shovels become miners', dateInIndex: null }]);
});

it('discovers a dated marketplace report in the publisher’s HTML index', async () => {
  const index = 'https://www.kineticblocks.com/newsletter';
  const issue = (slug: string, title: string) => `<article><time datetime="2026-12-05"></time><h3><a href="/newsletter/${slug}">${title}</a></h3></article>`;
  const first = issue('one', 'Who registered?');
  const read = (body: string) => async (url: string) => url === index ? body : '';
  const prior = await checkMarketWriting(null, 'first', read(first));
  const next = await checkMarketWriting(prior, 'second', read(first + issue('two', 'Who paid?')));
  expect(next.find(p => p.index === index)?.changes).toEqual([
    { url: index + '/two', title: 'Who paid?', dateInIndex: '2026-12-05' },
  ]);
});

it('finds external announcements on a supplier’s news page without repeating its research posts', async () => {
  const index = 'https://www.mecka.ai/news';
  const item = (kind: string, url: string) =>
    `<a href="${url}"><span class="kind">${kind}</span><time datetime="2026-12-08"></time><h3>Funding</h3></a>`;
  const read = (body: string) => async (url: string) => url === index ? '<main>' + body + '</main>' : '';
  const old = item('Announcement', '/news/series-b');
  const post = 'https://x.com/example/status/123';
  const prior = await checkMarketWriting(null, 'first', read(old));
  const next = await checkMarketWriting(prior, 'second', read(old + item('Research', '/blog/paper') + item('Announcement', post)));
  expect(next.find(p => p.index === index)?.changes).toEqual([{ url: post, title: 'Funding', dateInIndex: '2026-12-08' }]);
});

it('ranks shared passages once per pair, including two tables on one page', () => {
  const a = { route: '/a/', index: 1 };
  const b = { route: '/b/', index: 1 };
  const c = { route: '/b/', index: 2 };
  expect(rankTableOverlap([{ locations: [b, a, a, c] }, { locations: [b, a] }])).toEqual([
    { tables: [a, b], passages: 2 },
    { tables: [a, c], passages: 1 },
    { tables: [b, c], passages: 1 },
  ]);
});

it('limits simultaneous source checks and retries a failed connection without rerunning a measured mismatch', async () => {
  const article = 'content/frontier/zero-shot-and-one-shot.mdx';
  const calls = Array(6).fill(0);
  let active = 0;
  let peak = 0;
  const checks = calls.map((_, index) => [article, async () => {
    calls[index]++;
    active++;
    peak = Math.max(peak, active);
    await new Promise(resolve => setTimeout(resolve, 5));
    active--;
    if (index === 1 && calls[index] === 1) throw new TypeError('fetch failed');
    if (index === 3) throw new Error('Missing study table');
    return { matches: index !== 2 };
  }]);
  const results = await runEvidenceChecks(checks);
  expect(peak).toBe(4);
  expect(calls).toEqual([1, 2, 1, 1, 1, 1]);
  expect(results.map(r => r.status)).toEqual(['matched', 'matched', 'review needed', 'unverified', 'matched', 'matched']);
  expect(results[1].retriedAfter).toBe('fetch failed');
});

describe('weekly source discovery', () => {
  it('distinguishes the current withdrawal banner from words left in the abstract or history', () => {
    const entry = parseRoboticsListing(listing).entries[0];
    expect(entry).toMatchObject({ id, requestedTopic: true, withdrawalMention: true, announced: 'Fri, 4 Dec 2026' });
    expect(currentPaperStatus(record + '<p>The first version was withdrawn.</p>', id)).toBe('no current withdrawal banner');
    expect(currentPaperStatus(record + '<span class="error">This paper has been withdrawn by its authors</span>', id)).toBe('withdrawn');
    expect(() => currentPaperStatus('<h1>Page unavailable</h1>', id)).toThrow();
    expect(() => parseRoboticsListing(listing.replace('title="Abstract"', 'title="Removed"'))).toThrow();
  });

  it('tracks repository identity, tagged source revisions and all referring pages', () => {
    const projects = new Map();
    const pin = 'a'.repeat(40);
    collectProjects(projects, source + '/blob/' + pin + '/README.md', news);
    collectProjects(projects, source, guide);
    collectProjects(projects, 'https://huggingface.co/blog/some-news', guide);
    collectProjects(projects, 'https://github.com/example/unpinned', news);
    expect([...projects.values()]).toHaveLength(1);
    const [project] = projects.values();
    expect(project.hubApi).toBe('https://huggingface.co/api/datasets/example/arm');
    expect([...project.pins]).toEqual([pin]);
    expect([...project.routes]).toEqual([news, guide]);
  });

  it('finds a topic only present in the matching revision of an abstract', async () => {
    const title = listing.replace('One-shot pose estimation', 'Hand geometry')
      .replace('Withdrawn by the authors', '').replace('paper</a>', 'paper</a><a title="View HTML" href="/html/' + id + 'v2">HTML</a>');
    let feed = atomFeed(atomEntry(id + 'v2', 'We test zero‑shot transfer and open\nweights on a new hand.'));
    const fetcher = vi.fn(async (url: string) => new Response(url.includes('cs.RO/recent') ? title : feed));
    vi.stubGlobal('fetch', fetcher);
    const first = await checkSourceUpdates([], new Map(), null, 'first');
    expect(first.papers.abstractReview).toMatchObject({ status: 'checked', checked: 1, titleMatches: 0, additionalMatches: 1 });
    expect(first.papers.entries?.[0]).toMatchObject({ titleTopics: [], requestedTopic: true, abstract: { version: 2, topics: ['open weights', 'zero-shot'] } });
    expect(fetcher.mock.calls.some(([url]) => url.includes('id_list=' + id + 'v2'))).toBe(true);
    feed = atomFeed(atomEntry(id + 'v1', 'Zero-shot') + atomEntry('2611.54321v2', 'One-shot'));
    const stale = await checkSourceUpdates([], new Map(), first, 'repeat');
    expect(stale.papers.abstractReview).toMatchObject({ status: 'incomplete', checked: 0, errors: [{ ids: [id] }] });
    expect(stale.papers.entries?.[0]).toMatchObject({ change: 'unchanged', requestedTopic: null, abstract: null });
  });

  it('keeps the last verified revision through a failed poll and compares a recovery with that revision', async () => {
    const projects = new Map();
    collectProjects(projects, source, guide);
    let tip: string | null = 'b'.repeat(40);
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      if (url.includes('cs.RO/recent')) return new Response(listing);
      if (url.startsWith('https://export.arxiv.org/api/query?')) return new Response(atomFeed(atomEntry(id + 'v1', 'Pose estimation.')));
      if (url.endsWith('/abs/' + id)) return new Response(record + '<span class="error">This paper has been withdrawn</span>');
      if (url === 'https://huggingface.co/api/datasets/example/arm') {
        return tip ? Response.json({ sha: tip }) : new Response(null, { status: 503 });
      }
      throw new Error('Unexpected request ' + url);
    }));
    const articles = [{ route: news, sources: new Set(['arxiv:' + id]) }];
    const baseline = await checkSourceUpdates(articles, projects, null, 'first', [id]);
    expect(baseline.papers.entries?.[0]).toMatchObject({ change: 'baseline', currentStatus: 'withdrawn', citedOn: [news] });
    expect(baseline.sampledPapers[0]).toMatchObject({ status: 'withdrawn', citedOn: [news] });
    expect(baseline.repositories[0]).toMatchObject({ status: 'baseline', lastVerified: { sha: tip, at: 'first' } });
    const repeat = await checkSourceUpdates(articles, projects, baseline, 'repeat');
    expect(repeat.repositories[0].status).toBe('unchanged');
    expect(repeat.papers.entries?.[0].change).toBe('unchanged');
    tip = null;
    const failed = await checkSourceUpdates(articles, projects, repeat, 'failed');
    expect(failed.repositories[0]).toMatchObject({ status: 'unverified', lastVerified: repeat.repositories[0].lastVerified });
    tip = 'c'.repeat(40);
    const recovery = await checkSourceUpdates(articles, projects, failed, 'recovered');
    expect(recovery.repositories[0]).toMatchObject({ status: 'revision changed', prior: repeat.repositories[0].lastVerified, lastVerified: { sha: tip } });
  });
});

it('compares dated news links with the article review date at their destination', () => {
  const articles = [{ route: guide, lastReviewed: '2026-12-04' }];
  const item = { id: 'sensor', date: '2026-12-05', reading: { href: guide + '#sensor-direction' } };
  expect(reviewDatedReadings(articles, [
    item, { ...item, date: '2026-12-04' }, { ...item, reading: { href: '/companies/' } }, { date: '2026-12-05' },
  ])).toEqual({
    checked: 2, older: [{ story: 'sensor', date: '2026-12-05', route: guide, lastReviewed: '2026-12-04' }],
  });
});

it('reads ALOHA touch results above the Flexiv panel even when the policy names repeat', async () => {
  const url = 'https://arxiv.org/html/2612.05631v1#S3.T1';
  const table = (rows: string[][]) => '<table>' + rows.map(cells =>
    '<tr>' + cells.map(cell => '<td>' + cell + '</td>').join('') + '</tr>').join('') + '</table>';
  const panel = (name: string, scores: string[]) => table([
    [name], ['Intact Grasp', 'Second Chip', '3rd Fruit Blueberry'], ['Tactile-free methods'],
    ['π0.5', '75', '70', '40'], ['Visuo-tactile-action models'], ['GuidedVTLA [This paper]', ...scores],
  ]);
  const read = async () => '<section><figure id="S3.T1"><figcaption>over 20 trials per task</figcaption>' +
    panel('Dual-Arm ALOHA', ['90', '85', '60']) + panel('Single-Arm Flexiv', ['100', '60', '75']) + '</figure></section>';
  const body = [url, '| π0.5 using vision | 15 of 20 | 14 of 20 | 8 of 20 |',
    '| GuidedVTLA using vision and touch | 18 of 20 | 17 of 20 | 12 of 20 |'].join('\n');
  expect((await checkGuidedTouch(body, read)).matches).toBe(true);
  const otherArm = body.replace('18 of 20 | 17 of 20 | 12 of 20', '20 of 20 | 12 of 20 | 15 of 20');
  expect((await checkGuidedTouch(otherArm, read)).matches).toBe(false);
});
