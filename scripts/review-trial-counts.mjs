import { readFileSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import { decodeCitationHtml } from '../lib/citation-audit.ts';
import matter from 'gray-matter';
import { JSDOM } from 'jsdom';
import { CITATIONS } from '../data/citations.ts';
import { getImage } from '../data/images.ts';
import { checkCoTrainingMix, checkReinforcedCoTraining, checkActChunks, checkFastSetups, checkAriseEdits, checkAlarmClock, checkAnyH, checkCleo, checkImpactReference, checkSmolPretraining, checkSudoPicks } from './review-action-evidence.mjs';
import { checkCrossformerFlight, checkFrontierStops, checkLightNav, checkParkourCourses, checkRoboLineTurns, checkTiltedHeading } from './review-navigation-evidence.mjs';
import { checkExpoTrials } from './review-expo-ft.mjs';
import { checkArenaVotes, checkCanReplays, checkCartonArchive, checkCueBridgePairs, checkDexScale, checkGeminiTasks, checkHumanCuePairs, checkTeachingInterfaces } from './review-task-results.mjs';
import { checkGripWorld, checkPlannerWait, checkRobotZeroSelection } from './review-world-models.mjs';
import { checkBowlCollection, checkChangedGoals, checkCubeContactPairs, checkEditedCameraTrials, checkHandPoseError, checkInjuryExposure, checkIntendedSupports, checkMoonlakeSorts, checkRetestedArrangements, checkRobotIndex, checkSixEasyTasks, checkTactileTrials, checkTouchTwin, checkTrackerTransfer, checkWorldLabsCheckpoints } from './review-transfer-evidence.mjs';
import { checkBasketTrials, checkCubeHandoffs, checkFlaggedJobs, checkPausedPickups, checkNablaTracking, checkSelfShot, checkConsecutiveChunks, checkFastRuaRelease, checkFastRuaTrials, checkFrequencyCalls, checkGuidedTouch, checkPushTExecution, checkSeeingTouch, checkTianjiGrasp } from './review-execution-evidence.mjs';
import { checkBuildVideoQuote, checkClipRemoval, checkDataFarmCosts, checkEgoHomePlate, checkGelloParts, checkIndexPayout, checkKonveryCapacity, checkMarketPrices, checkPaidDelivery, checkPerceptronTimeline, checkQualifiedMinutes, checkQuoteTerms, checkReviewScores, checkScoredAttempts, checkShiftPayUnits, checkWeldingExamples } from './review-market-prices.mjs';
import { checkAgiBotAttempts, checkArenaRecordings, checkBridgeCollection, checkBridgeStartingPositions, checkCameraFault, checkEpicNarration, checkGeneratedClipDecisions, checkHeirSessions, checkNestedSample, checkRoboMindCounts, checkRosettaPresses, checkSpaceGraspArchive, checkTriRecordingHours, checkWakeFields } from './review-dataset-evidence.mjs';
import { checkSurgicalDecisions, checkSutureTrials } from './review-surgical-decisions.mjs';
import { checkArmOrders, checkArmParts, checkCaptureViews, checkDoneSignals } from './review-capture-evidence.mjs';

export async function readPublic(url, { range } = {}) {
  const read = async () => {
    const response = await fetch(url, { signal: AbortSignal.timeout(45000), headers: range ? { Range: range } : undefined }).catch(cause => {
      const reason = cause.cause?.code ?? cause.name;
      throw new TypeError(`${cause.message} for ${url} (${reason})`, { cause });
    });
    if (!response.ok) throw Object.assign(new Error('HTTP ' + response.status + ' for ' + url), { status: response.status });
    const contentType = response.headers.get('content-type') ?? '';
    if (/^(?:text\/html|application\/xhtml\+xml)\b/i.test(contentType)) {
      return decodeCitationHtml(new Uint8Array(await response.arrayBuffer()), contentType);
    }
    return response.text();
  };
  try {
    return await read();
  } catch (error) {
    if (!(error instanceof TypeError) && error.name !== 'TimeoutError') throw error;
    await delay(500);
    return read();
  }
}

// Read the total, rate, purity and last run from the same mission summary.
export async function checkMoxieRuns(body, caption, read) {
  const url = CITATIONS.find(source => source.id === 'moxie-completion-2023').url;
  const dom = new JSDOM(await read(url));
  try {
    const summary = Array.from(dom.window.document.querySelectorAll('main p'), p => p.textContent)
      .find(text => /total of [\d.]+ grams of oxygen/i.test(text)) ?? '';
    const total = summary.match(/total of ([\d.]+) grams of oxygen/i)?.[1];
    const peak = summary.match(/([\d.]+) grams of oxygen an hour[^.]*twice/i)?.[1];
    const purity = summary.match(/at ([\d.]+)% purity or better/i)?.[1];
    const final = summary.match(/On its (\d+)th run, on Aug\. (\d+),[^.]+?made ([\d.]+) grams/i);
    const paragraph = body.split(/\n\s*\n/).find(text => text.includes('<Cite id="moxie-completion-2023"')) ?? '';
    return { url, unit: 'grams produced, peak grams per hour, oxygen purity and final-run grams',
      total, peak, purity, lastRun: final?.[1], finalGrams: final?.[3],
      matches: Boolean(total && peak && purity && final &&
        paragraph.includes(`total of ${total} grams of oxygen across ${final[1]} runs`) &&
        paragraph.includes(`peak rate of ${peak} grams per hour was twice`) &&
        paragraph.includes(`at least ${purity} percent pure at that rate`) &&
        caption.includes(`on ${final[2]} August 2023`) && caption.includes(`made ${final[3]} grams of oxygen`)) };
  } finally {
    dom.window.close();
  }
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

async function plannerCounts(body) {
  const revision = body.match(/github\.com\/HexaFuture\/HexaShell\/blob\/([0-9a-f]{40})\/README\.md#real-robots/)?.[1];
  if (!revision) throw new Error('Pinned HexaShell task table missing from the article.');
  const url = 'https://raw.githubusercontent.com/HexaFuture/HexaShell/' + revision + '/README.md';
  const release = await readPublic(url);
  const table = release.match(/^\| Two PiPER-X arms \|[^\n]*\n\|[-| ]+\n((?:\|[^\n]+\n)+)/m)?.[1];
  if (!table) throw new Error('Could not locate both platforms in the physical task table.');
  const totals = [[0, 0], [0, 0]];
  let pouring;
  for (const row of table.trim().split('\n')) {
    const cells = row.slice(1, -1).split('|').map(s => s.trim());
    for (const [i, counts] of totals.entries()) {
      const task = cells[2 * i];
      if (!task || task === '**Total**') continue;
      const value = cells[2 * i + 1];
      const trials = value.match(/^(\d+)\/(\d+)/);
      if (!trials) throw new Error('Missing physical score for ' + task);
      counts[0] += Number(trials[1]);
      counts[1] += Number(trials[2]);
      if (task === 'Pour objects out of bowl') {
        const first = value.match(/\((\d+) at the first attempt\)/);
        if (first) pouring = [Number(first[1]), Number(trials[2]), Number(trials[1]), Number(trials[2])];
      }
    }
  }
  if (!pouring || totals.some(counts => !counts[1])) throw new Error('Missing platform or first-try result.');
  const compared = (label, source, match) => {
    const printed = match ? match.slice(1).map(Number) : [];
    return { label, source, printed, matches: printed.length === source.length && source.every((n, i) => n === printed[i]) };
  };
  const results = [
    compared('PiPER-X episodes', totals[0], body.match(/PiPER-X runs[^.]*?(\d+) successes in (\d+) trials/)),
    compared('Franka episodes', totals[1], body.match(/judged the Franka[^.]*?(\d+) successes in (\d+) trials/)),
    compared('pouring on the first try and after retries', pouring, body.match(/Both (\d+)\/(\d+) and (\d+)\/(\d+) describe the same experiment/)),
  ];
  return { url, unit: 'successful physical episodes / episodes attempted', results, matches: results.every(r => r.matches) };
}

async function openCapCounts(body) {
  const revision = body.match(/github\.com\/forall-labs\/OpenCaP\/blob\/([0-9a-f]{40})\/paper\/figures\/data\/cells\.json/)?.[1];
  if (!revision) throw new Error('Pinned OpenCaP outcomes missing from the article.');
  const url = 'https://raw.githubusercontent.com/forall-labs/OpenCaP/' + revision + '/paper/figures/data/cells.json';
  const { grid } = JSON.parse(await readPublic(url));
  const conditions = [
    ['S1', 'Simulator poses'], ['S3', 'Sensors and a worked example'], ['S4', 'Sensors without the example'],
  ];
  const tasks = ['cube_lifting', 'cube_stack', 'nut_assembly', 'spill_wipe'];
  const models = new Set(grid.map(cell => cell.model));
  const pairsPerCondition = models.size * tasks.length;
  if (models.size !== 21 || grid.length !== pairsPerCondition * conditions.length) {
    throw new Error('The release no longer describes 21 models across four tasks and three interfaces.');
  }
  const results = conditions.map(([tier, label]) => {
    const pairs = new Set();
    const source = [0, 0, 0, 0];
    for (const cell of grid.filter(c => c.tier === tier)) {
      const key = JSON.stringify([cell.model, cell.task]);
      if (pairs.has(key) || !tasks.includes(cell.task)) throw new Error('Duplicate or unknown model/task cell in ' + tier);
      pairs.add(key);
      const states = cell.by_state;
      if (cell.n !== 30 || Object.keys(states).length !== cell.n) throw new Error('Unexpected scene count in ' + key);
      let successes = 0;
      for (let scene = 1; scene <= cell.n; scene++) {
        if (typeof states[scene] !== 'boolean') throw new Error('Missing scene outcome in ' + key);
        if (states[scene]) successes++;
      }
      if (successes !== cell.succ) throw new Error('Summary and scene outcomes disagree in ' + key);
      source[0] += successes;
      source[1] += cell.n;
      if (cell.task === 'cube_stack') {
        source[2] += successes;
        source[3] += cell.n;
      }
    }
    if (pairs.size !== pairsPerCondition) throw new Error('Missing model/task pairs in ' + tier);
    const row = body.split('\n').find(line => line.startsWith('| ' + label + ' |')) ?? '';
    const printed = [...row.matchAll(/([\d,]+) of ([\d,]+)/g)].flatMap(m =>
      m.slice(1).map(value => Number(value.replaceAll(',', ''))));
    return { label, source, printed, matches: printed.length === source.length && source.every((n, i) => n === printed[i]) };
  });
  return { url, unit: 'successful simulated scenes / attempted scenes, all tasks and cube stacking', results,
    matches: results.every(row => row.matches) };
}

async function splatSimCounts(body) {
  const url = body.match(/https:\/\/arxiv\.org\/html\/2409\.10161v\d+#S4\.T1/)?.[0];
  if (!url) throw new Error('Pinned SplatSim results table missing from the article.');
  const dom = new JSDOM(await readPublic(url));
  try {
    const table = dom.window.document.getElementById(new URL(url).hash.slice(1));
    const rows = [...(table?.querySelectorAll('tr') ?? [])].map(tr => [...tr.cells].map(td => td.textContent.trim()));
    const trials = Number(rows.flat().join(' ').match(/out of (\d+) trials/i)?.[1]);
    const headers = rows.find(row => row.includes('Real2Real'));
    const columns = ['Sim2Real (SplatSim)', 'Real2Real'].map(name => headers?.indexOf(name) ?? -1);
    if (!trials || columns.some(i => i < 1)) throw new Error('Unknown number of trials or missing training conditions.');
    const readPercent = (row, column) => {
      const value = row?.[column]?.match(/^(\d+(?:\.\d+)?)%$/);
      if (!value || Number(value[1]) > 100) throw new Error('Missing or invalid task percentage.');
      return Number(value[1]);
    };
    const sums = [0, 0];
    const tasks = [['T-Push', 'Push the T-shaped block'], ['Pick-Up-Apple', 'Pick up the apple'],
      ['Orange-On-Plate', 'Put the orange on the plate'], ['Assembly', 'Assemble the parts']];
    const results = tasks.map(([label, wikiLabel]) => {
      const row = rows.find(r => r[0] === label);
      const source = columns.map(i => readPercent(row, i) * trials / 100);
      if (source.some(n => !Number.isInteger(n))) throw new Error('The percentages do not determine integer task counts.');
      source.forEach((n, i) => { sums[i] += n; });
      const line = body.split('\n').find(line => line.startsWith('| ' + wikiLabel + ' |')) ?? '';
      const printed = [...line.matchAll(/(\d+) of (\d+)/g)].map(m => [Number(m[1]), Number(m[2])]);
      return { label, source, printed, matches: printed.length === columns.length && printed.every(([n, d], i) => n === source[i] && d === trials) };
    });
    const denominator = trials * tasks.length;
    const calculated = sums.map(n => 100 * n / denominator);
    const reported = columns.map(i => readPercent(rows.find(r => r[0] === 'Total'), i));
    const wikiTotal = body.split('\n').find(l => l.startsWith('| Sum of task rows |')) ?? '';
    const fraction = [...wikiTotal.matchAll(/(\d+) of (\d+)/g)].map(m => [Number(m[1]), Number(m[2])]);
    const note = body.match(/Adding the published task rows gives \*\*([\d.]+)%\*\* and \*\*([\d.]+)%\*\*\. The paper prints \*\*([\d.]+)%\*\*/);
    const matches = results.every(r => r.matches) && fraction.length === 2 && fraction.every(([n, d], i) => n === sums[i] && d === denominator) &&
      !!note && calculated.every((p, i) => p === Number(note[i + 1])) && Number(note[3]) === reported[1] && reported[0] === calculated[0];
    return { url, unit: 'physical successes after simulated and real demonstrations', trialsPerTask: trials, results, sums, denominator, calculated, reported, matches };
  } finally {
    dom.window.close();
  }
}

async function trackerMeans(body) {
  const url = body.match(/https:\/\/arxiv\.org\/html\/2612\.05294v\d+#A3\.T2\b/)?.[0];
  if (!url) throw new Error('Missing versioned per-robot Zero-Tracker table.');
  const dom = new JSDOM(await readPublic(url));
  try {
    const tab = dom.window.document.getElementById(new URL(url).hash.slice(1));
    const rows = [...(tab?.querySelectorAll('tr') ?? [])].map(tr => [...tr.cells].map(cell => cell.textContent.trim()));
    const heldOut = rows.filter(row => ['Core-11', 'Comm-16'].includes(row[0]));
    const known = rows.filter(row => row[0] === 'Seen-6');
    const named = new Set([...known, ...heldOut].map(row => row[1]));
    if (heldOut.length !== 27 || known.length !== 6 || named.size !== 33 ||
        heldOut.some(row => !row.slice(2, 4).every(cell => /^\d+(?:\.\d+)?$/.test(cell) && Number(cell) <= 100))) {
      throw new Error('Unexpected Zero-Tracker row labels, population or percentages.');
    }
    const source = [2, 3].map(column =>
      Math.round(10 * heldOut.reduce((sum, row) => sum + Number(row[column]), 0) / heldOut.length) / 10);
    const published = rows.find(row => row[0] === 'All Unseen-27 Mean')?.slice(1, 3).map(Number) ?? [];
    const printed = [...body.matchAll(/\*\*([\d.]+)% on (?:SEED-200|LAFAN-60)\*\*/g)].map(m => Number(m[1]));
    const examples = ['Unitree G1', 'Apptronik Apollo'].map(name => {
      const row = heldOut.find(row => row[1].startsWith(name+' ('));
      const match = body.match(new RegExp(name + '(?: scored)? ([\\d.]+)%'));
      return { name, seed: row ? Number(row[2]) : null, printed: match ? Number(match[1]) : null };
    });
    return { url, unit: 'mean simulated tracking success across held-out robot bodies on SEED-200 and LAFAN-60',
      seen: known.length, heldOut: heldOut.length, source, published, printed, examples,
      matches: printed.length === 2 && published.length === 2 && source.every((n, i) => n === published[i] && n === printed[i]) &&
        examples.every(r => r.seed !== null && r.seed === r.printed) };
  } finally {
    dom.window.close();
  }
}

export async function checkTrialCounts() {
  const checks = [
    ['content/frontier/robot-memory.mdx', body => checkPausedPickups(body, readPublic)],
    ['content/data-hardware/robot-interventions.mdx', body => checkFlaggedJobs(body, readPublic)],
    ['content/manipulation/bimanual-manipulation.mdx', body => checkCubeHandoffs(body, readPublic)],
    ['content/rl-sim2real/testing-a-digital-twin.mdx', body => checkCanReplays(body, readPublic)],
    ['content/data-hardware/robojev-success-detection.mdx', body => checkArenaVotes(body, readFileSync('content/data-hardware/data-market.mdx', 'utf8'), readPublic)],
    ['content/data-hardware/open-source-robotics.mdx', body => checkArenaRecordings(body, readFileSync('content/data-hardware/evaluation-crisis.mdx', 'utf8'), readPublic)],
    ['content/data-hardware/teleop-rigs.mdx', body => checkTeachingInterfaces(body, readPublic)],
    ['content/manipulation/instruction-following.mdx', body => checkCueBridgePairs(body, readPublic)],
    ['content/frontier/zero-shot-and-one-shot.mdx', body => checkHumanCuePairs(body, readPublic)],
    ['content/data-hardware/data-market.mdx', body => checkShiftPayUnits(body, readPublic)],
    ['content/data-hardware/data-market.mdx', body => checkClipRemoval(body, readPublic)],
    ['content/data-hardware/data-market.mdx', body => checkQualifiedMinutes(body, readPublic)],
    ['content/manipulation/pi-line.mdx', body => checkFastSetups(body, readPublic)],
    ['content/data-hardware/data-market.mdx', body => checkWeldingExamples(body, readPublic)],
    ['content/rl-sim2real/parallel-sim-rl.mdx', body => checkDexScale(body, readPublic)],
    ['content/rl-sim2real/sim2real-transfer.mdx', body => checkCartonArchive(body, readPublic)],
    ['content/rl-sim2real/sim2real-transfer.mdx', body => checkCoTrainingMix(body, readPublic)],
    ['content/rl-sim2real/sim2real-transfer.mdx', body => checkReinforcedCoTraining(body, readPublic)],
    ['content/rl-sim2real/humanoid-wbc.mdx', body => checkGeminiTasks(body, readPublic)],
    ['content/rl-sim2real/humanoid-wbc.mdx', body => checkNablaTracking(body, readPublic)],
    ['content/world-models/taxonomy.mdx', body => checkRobotZeroSelection(body, readPublic)],
    ['content/data-hardware/data-market.mdx', body => checkCaptureViews(body, readPublic)],
    ['content/data-hardware/robojev-success-detection.mdx', body => checkDoneSignals(body, readPublic)],
    ['content/data-hardware/hardware-taxonomy.mdx', body => checkArmOrders(body, readPublic)],
    ['content/data-hardware/hardware-taxonomy.mdx', body => checkArmParts(body, readPublic)],
    ['content/rl-sim2real/testing-a-digital-twin.mdx', body => checkRoboLineTurns(body, readPublic)],
    ['content/rl-sim2real/testing-a-digital-twin.mdx', body => checkMoonlakeSorts(body, readPublic)],
    ['content/rl-sim2real/testing-a-digital-twin.mdx', body => checkTouchTwin(body, readPublic)],
    ['content/rl-sim2real/testing-a-digital-twin.mdx', body => checkWorldLabsCheckpoints(body, readPublic)],
    ['content/rl-sim2real/choosing-robot-training-data.mdx', body => checkEditedCameraTrials(body, readPublic)],
    ['content/rl-sim2real/choosing-robot-training-data.mdx', body => checkGeneratedClipDecisions(body, readPublic)],
    ['content/frontier/zero-shot-and-one-shot.mdx', body => checkHandPoseError(body, readPublic)],
    ['content/manipulation/cross-embodiment.mdx', body => checkCrossformerFlight(body, readFileSync('content/data-hardware/datasets.mdx', 'utf8'), readPublic)],
    ['content/classical/kinematics.mdx', body => checkTiltedHeading(body, readPublic)],
    ['content/adjacent/autonomous-vehicles.mdx', body => checkInjuryExposure(body, readPublic)],
    ['content/world-models/generative-sim.mdx', body => checkIntendedSupports(body, readPublic)],
    ['content/rl-sim2real/testing-a-digital-twin.mdx', body => checkCubeContactPairs(body, readPublic)],
    ['content/frontier/dexterity.mdx', body => checkTactileTrials(body, readPublic)],
    ['content/frontier/safety-and-assurance.mdx', body => checkImpactReference(body, readPublic)],
    ['content/data-hardware/evaluation-crisis.mdx', body => checkSudoPicks(body, readPublic)],
    ['content/rl-sim2real/legged-locomotion.mdx', body => checkParkourCourses(body, readPublic)],
    ['content/classical/testing-robot-navigation.mdx', body => checkLightNav(body, readPublic)],
    ['content/classical/testing-robot-navigation.mdx', body => checkFrontierStops(body, readPublic)],
    ['content/manipulation/vla-models.mdx', body => checkSmolPretraining(body, readFileSync('content/manipulation/robot-learning-roadmap.mdx', 'utf8'), readPublic)],
    ['content/manipulation/action-chunking.mdx', checkActChunks],
    ['content/manipulation/action-chunking.mdx', body => checkConsecutiveChunks(body, readPublic)],
    ['content/data-hardware/data-bottleneck.mdx', body => checkBowlCollection(body, readPublic)],
    ['content/manipulation/diffusion-policy.mdx', body => checkPushTExecution(body, readPublic)],
    ['content/manipulation/realtime-execution.mdx', body => checkFrequencyCalls(body, readPublic)],
    ['content/frontier/dexterity.mdx', body => checkGuidedTouch(body, readPublic)],
    ['content/frontier/dexterity.mdx', body => checkSeeingTouch(body, readPublic)],
    ['content/frontier/zero-shot-and-one-shot.mdx', body => checkTianjiGrasp(body, readPublic)],
    ['content/manipulation/realtime-execution.mdx', body => checkAnyH(body, readPublic)],
    ['content/frontier/reliability-gap.mdx', body => checkAlarmClock(body, readPublic)],
    ['content/manipulation/rl-finetuning.mdx', body => checkExpoTrials(body, readPublic)],
    ['content/adjacent/space.mdx', body =>
      checkMoxieRuns(body, getImage('moxie-installation-perseverance-2020').caption, readPublic)],
    ['content/adjacent/surgical.mdx', body => checkSurgicalDecisions(body, readPublic)],
    ['content/adjacent/surgical.mdx', body => checkSutureTrials(body, readPublic)],
    ['content/data-hardware/data-market.mdx', body => checkMarketPrices(body, readPublic)],
    ['content/data-hardware/datasets.mdx', body => checkRoboMindCounts(body, readFileSync('content/data-hardware/data-market.mdx', 'utf8'), readPublic)],
    ['content/data-hardware/datasets.mdx', body => checkAgiBotAttempts(body, readPublic)],
    ['content/data-hardware/datasets.mdx', body => checkNestedSample(body, readPublic)],
    ['content/data-hardware/datasets.mdx', body => checkHeirSessions(body, readPublic)],
    ['content/manipulation/bc-foundations.mdx', body => checkAriseEdits(body, readPublic)],
    ['content/frontier/zero-shot-and-one-shot.mdx', body => checkRetestedArrangements(body, readPublic)],
    ['content/frontier/zero-shot-and-one-shot.mdx', body => checkTrackerTransfer(body, readPublic)],
    ['content/world-models/evaluation.mdx', body => checkChangedGoals(body, readPublic)],
    ['content/frontier/agentic-robotics.mdx', body => checkSelfShot(body, readPublic)],
    ['content/data-hardware/data-market.mdx', body => checkBasketTrials(body, readPublic)],
    ['content/frontier/agentic-robotics.mdx', body => checkSixEasyTasks(body, readPublic)],
    ['content/frontier/agentic-robotics.mdx', body => checkRobotIndex(body, readPublic)],
    ['content/data-hardware/data-market.mdx', body => checkWakeFields(body, readPublic)],
    ['content/data-hardware/datasets.mdx', body => checkRosettaPresses(body, readPublic)],
    ['content/data-hardware/datasets.mdx', body => checkBridgeCollection(body, readPublic)],
    ['content/data-hardware/datasets.mdx', body => checkBridgeStartingPositions(body, readPublic)],
    ['content/data-hardware/data-bottleneck.mdx', body => checkEpicNarration(body, readPublic)],
    ['content/data-hardware/teleop-rigs.mdx', body => checkGelloParts(body, readPublic)],
    ['content/data-hardware/data-bottleneck.mdx', body => checkTriRecordingHours(body, readPublic)],
    ['content/data-hardware/open-source-robotics.mdx', body => checkCameraFault(body, readPublic)],
    ['content/data-hardware/open-source-robotics.mdx', body => checkSpaceGraspArchive(body, readPublic)],
    ['content/data-hardware/data-market.mdx', body => checkDataFarmCosts(body, readPublic)],
    ['content/frontier/zero-shot-and-one-shot.mdx', body => checkFastRuaTrials(body, readPublic)],
    ['content/data-hardware/open-source-robotics.mdx', body => checkFastRuaRelease(body, readPublic)],
    ['content/data-hardware/data-market.mdx', body => checkIndexPayout(body, readPublic)],
    ['content/data-hardware/data-market.mdx', body => checkReviewScores(body, readPublic)],
    ['content/data-hardware/data-market.mdx', body => checkScoredAttempts(body, readPublic)],
    ['content/data-hardware/data-market.mdx', body => checkPaidDelivery(body, readPublic)],
    ['content/data-hardware/data-market.mdx', body => checkKonveryCapacity(body, readPublic)],
    ['content/data-hardware/data-market.mdx', body => checkQuoteTerms(body, readPublic)],
    ['content/data-hardware/data-market.mdx', body => checkBuildVideoQuote(body, readPublic)],
    ['content/data-hardware/data-market.mdx', body => checkPerceptronTimeline(body, readPublic)],
    ['content/data-hardware/data-market.mdx', body => checkEgoHomePlate(body, readPublic)],
    ['content/frontier/zero-shot-and-one-shot.mdx', trackerMeans],
    ['content/frontier/zero-shot-and-one-shot.mdx', body => checkCleo(body, readPublic)],
    ['content/world-models/evaluation.mdx', body => checkGripWorld(body, readPublic)],
    ['content/world-models/world-models-vs-simulators.mdx', body => checkPlannerWait(body, readPublic)],
    ['content/data-hardware/robojev-success-detection.mdx', judgeCounts],
    ['content/data-hardware/datasets.mdx', cameraCounts],
    ['content/manipulation/hierarchical.mdx', plannerCounts],
    ['content/manipulation/hierarchical.mdx', openCapCounts],
    ['content/rl-sim2real/sim2real-transfer.mdx', splatSimCounts],
  ];
  return runEvidenceChecks(checks);
}

export async function runEvidenceChecks(checks) {
  async function run([article, check]) {
    try {
      const result = await check(readFileSync(article, 'utf8'));
      return { article, status: result.matches ? 'matched' : 'review needed', ...result };
    } catch (error) {
      return { article, status: 'unverified', detail: error.message };
    }
  }
  // Each check can fetch several documents and parse an entire paper. Give
  // outstanding connections time to progress between groups of papers.
  const results = [];
  for (let start = 0; start < checks.length; start += 4) {
    results.push(...await Promise.all(checks.slice(start, start + 4).map(run)));
  }
  for (const [index, first] of results.entries()) {
    if (first.status === 'unverified' && /fetch failed|timed?\s*out|HTTP 5\d\d\b/i.test(first.detail)) {
      results[index] = { ...await run(checks[index]), retriedAfter: first.detail };
    }
  }
  return results;
}
