import { JSDOM } from 'jsdom';
import matter from 'gray-matter';
import { csvParse } from 'd3';
import { DATASETS } from '../data/datasets.ts';
import { ROBOT_POINTS } from '../lib/data-scaling.ts';

const hf = 'https://huggingface.co/api/datasets/';

export async function checkGeneratedClipDecisions(body, read) {
  const root = 'https://huggingface.co/datasets/mws-physical-ai/g1_robohamer_340_lerobot/resolve/e89336a458310ae70db1146191c4805dda327b2a/filtering/';
  const url = 'https://arxiv.org/html/2611.34287v1';
  const [acceptedText, rejectedText, paper] = await Promise.all([
    read(root + 'accepted_video2.jsonl'), read(root + 'rejected_video2.jsonl'), read(url),
  ]);
  const rows = text => text.trim().split('\n').map(line => JSON.parse(line));
  const accepted = rows(acceptedText);
  const rejected = rows(rejectedText);
  const decisions = [...accepted, ...rejected];
  const charger = rejected.find(row => row.index === 21);
  const objects = accepted.map(row => {
    const [batch, sample] = row.record.__hf_record_prefix.split('/').slice(-2);
    return batch === 'batch_200_oreo_grasp' ? 'oreo' : sample.split('_')[0];
  });
  const oreos = objects.filter(name => name === 'oreo').length;
  const doc = new JSDOM(paper);
  try {
    const trials = doc.window.document.getElementById('S5')?.textContent.replace(/\s+/g, ' ') ?? '';
    return { url, manifests: root, accepted: accepted.length, rejected: rejected.length, acceptedOreo: oreos,
      unit: 'generated clips, video judgments and physical trials on the Oreo package',
      matches: new Set(decisions.map(row => row.index)).size === decisions.length &&
        accepted.every(row => row.accepted_video && row.video_score === 1 && row.video_audit_scores.join(',') === '1,1,1,1') &&
        rejected.every(row => !row.accepted_video && [row.video_score, ...row.video_audit_scores].includes(0)) &&
        charger?.record.__hf_record_prefix.endsWith('/charger_00_v1') && charger.video_score === 1 &&
        charger.video_audit_scores.join(',') === '1,1,1,0' && body.includes('episode 21 passed the whole-clip check but failed the fourth section') &&
        body.includes('generated ' + decisions.length + ' manipulation clips') && body.includes('kept ' + accepted.length + ' clips across eight objects') &&
        new Set(objects).size === 8 && body.includes('including ' + oreos + ' of an Oreo package') &&
        trials.includes('16/20') && trials.includes('18/20') && trials.includes('105 real teleoperated Oreo episodes') &&
        body.includes('16 of 20 physical trials') && body.includes('18 of 20') && body.includes('105 real Oreo demonstrations') };
  } finally {
    doc.window.close();
  }
}

export async function checkArenaRecordings(projects, lesson, read) {
  const repo = 'RoboArena/DataDump_07-17-2026';
  const revision = '7931db81f3f6a48a3245427f7213a4c461f92ccc';
  const url = hf + repo + '/revision/' + revision;
  const root = 'https://huggingface.co/datasets/' + repo + '/';
  const recordPath = 'evaluation_sessions/005387dc-76ab-405e-b363-b2182a075b5c/metadata.yaml';
  const [listing, recordText] = await Promise.all([read(url), read(root + 'raw/' + revision + '/' + recordPath)]);
  const manifest = JSON.parse(listing);
  const record = matter.engines.yaml.parse(recordText);
  const sessions = new Set();
  const cameras = new Map();
  for (const { rfilename } of manifest.siblings) {
    const [directory, session, role, file] = rfilename.split('/');
    if (directory !== 'evaluation_sessions') continue;
    if (role === 'metadata.yaml') sessions.add(session);
    if (!file) continue;
    const label = role.split('_')[0];
    const policies = cameras.get(session) ?? new Map();
    cameras.set(session, policies);
    const views = policies.get(label) ?? new Set();
    policies.set(label, views);
    if (file.endsWith('_video_wrist.mp4')) views.add('wrist');
    if (/_video_(?:left|right)\.mp4$/.test(file)) views.add('external');
  }
  const paired = [...sessions].filter(id =>
    ['A', 'B'].every(label => cameras.get(id)?.get(label)?.size === 2)).length;
  const singletons = [...sessions].filter(id => cameras.get(id)?.size === 1).length;
  const { A, B } = record.policies;
  const scoreSheet = record.preference === 'A' && [A, B].every(run =>
    run.binary_success === 0 && run.partial_success === 0);
  return { url, unit: 'session records with two filmed attempts, and the recorded vote for the bowl task',
    records: sessions.size, paired, singletons, preference: record.preference,
    finishes: [A.binary_success, B.binary_success], progress: [A.partial_success, B.partial_success],
    matches: manifest.sha === revision && manifest.cardData?.license === 'mit' &&
      paired + singletons === sessions.size && singletons === 4 &&
      projects.includes(sessions.size.toLocaleString('en-US') + ' session records under the MIT licence') &&
      projects.includes(paired.toLocaleString('en-US') + ' folders, both A and B have a wrist video and an external view') &&
      projects.includes('Four folders have just one policy') && scoreSheet &&
      record.language_instruction === 'put the brown bowl in the purple plate' &&
      A.policy_name === 'pi0_droid' && B.policy_name === 'paligemma_vq_droid' &&
      lesson.includes('identifies A as π0 and B as PaliGemma VQ') &&
      lesson.includes('answer="a-preferred"') && lesson.includes('A won the vote. Neither run finished.') &&
      lesson.includes(root + 'blob/' + revision + '/' + recordPath) };
}

export async function checkSpaceGraspArchive(body, read) {
  const root = 'https://huggingface.co/datasets/Official-Space-AI/physgraspgen-dataset/';
  const revision = 'a2a510286b0ff9ebb6e41c0a2abea9660f031d81';
  const url = root + 'resolve/' + revision + '/metadata.yaml';
  const [manifestText, card] = await Promise.all([read(url), read(root + 'raw/' + revision + '/README.md')]);
  const manifest = matter.engines.yaml.parse(manifestText);
  const frameFiles = manifest.files.filter(file => file.kind === 'frames');
  const episodes = new Set(frameFiles.map(file => file.episode_uid)).size;
  const frames = frameFiles.reduce((sum, file) => sum + file.n_frames, 0);
  const byPath = new Map(manifest.files.map(file => [file.path, file]));
  const sample = 'sponge/sponge-s26266211-d3-e000';
  const sampleFrames = byPath.get('data/' + sample + '.parquet')?.n_frames;
  const sampleSteps = byPath.get('trajectories/' + sample + '.parquet')?.n_steps;
  const viewsAgree = ['front', 'wrist'].every(camera =>
    byPath.get('videos/' + camera + '/' + sample + '.mp4')?.n_frames === sampleFrames);
  const rule = card.split('\n').find(line => line.startsWith('| B, 12 cm for 4 s |')) ?? '';
  const counted = [...rule.matchAll(/([\d,]+)\/([\d,]+)/g)].map(match =>
    match.slice(1).map(value => Number(value.replaceAll(',', ''))));
  if (!sampleFrames || !sampleSteps || counted.length !== 3) throw new Error('The sponge files or three PG-T1 stage counts are missing.');
  const [[lifted], [held]] = counted;
  const print = n => n.toLocaleString('en-US');
  return { url, unit: 'frames in selected simulated grasps, paired camera frames, and PG-T1 stages',
    frames, episodes, sampleFrames, sampleSteps, lifted, held, viewsAgree,
    matches: episodes === frameFiles.length && episodes === manifest.counts.n_episodes && frames === manifest.counts.n_frames &&
      manifest.license === 'CC-BY-NC-4.0' && viewsAgree && counted.every(([, total]) => total === episodes) &&
      card.includes('successful grasps only') && body.includes(print(frames) + ' frames from ' + print(episodes) + ' successful simulated grasps') &&
      body.includes('front and wrist cameras each show ' + sampleFrames + ' frames') && body.includes('logged ' + sampleSteps + ' steps') &&
      body.includes(print(lifted) + ' reached 12 cm and ' + print(held) + ' held that height for four seconds') };
}

export async function checkWakeFields(body, read) {
  const url = 'https://huggingface.co/datasets/wake-inc/egocentric-100h/blob/35923b0fc580096905f7df16ee4359b37008965c/README.md#at-a-glance';
  const dom = new JSDOM(await read(url));
  try {
    const section = dom.window.document.getElementById('at-a-glance')?.closest('h2')?.nextElementSibling;
    const rows = new Map([...section?.querySelectorAll('tr') ?? []].map(row =>
      [...row.cells].slice(0, 2).map(cell => cell.textContent.replace(/\s+/g, ' ').trim())));
    const hours = rows.get('Hours');
    const episodes = rows.get('Episodes')?.match(/^(\d+) /)?.[1];
    const commercial = rows.get('Task categories')?.match(/Commercial ([\d.]+) h \((\d+)\)/);
    if (!hours || !episodes || !commercial) throw new Error('Check the hours, commercial subset and episode count in Wake’s release card.');
    return { url, unit: 'publisher-reported phone hours, commercial episodes and robot action fields',
      hours, episodes, commercialHours: commercial[1], commercialEpisodes: commercial[2],
      matches: rows.get('Hand tracking')?.includes('observation.state and action are zero-filled') === true &&
        rows.get('Robot actions') === 'Not included' && body.includes(url) && body.includes(hours + ' hours of head-mounted phone recordings') &&
        body.includes(commercial[1] + ' hours of commercial tasks across ' + commercial[2] + ' of the ' + episodes + ' episodes') &&
        body.includes('columns for robot state and action, but Wake says both contain zeros throughout') };
  } finally {
    dom.window.close();
  }
}

export async function checkBridgeCollection(body, read) {
  const record = DATASETS.find(row => row.id === 'bridgedata-v2');
  const dom = new JSDOM(await read(record.url));
  try {
    const heading = [...dom.window.document.querySelectorAll('h2')].find(h => h.textContent.trim() === 'Dataset Composition');
    const list = heading?.parentElement.querySelector('ul');
    const totals = [...list?.children ?? []];
    const trajectories = totals.find(li => /trajectories/i.test(li.firstChild?.textContent ?? ''));
    const counts = [...trajectories?.querySelectorAll('li') ?? []].map(li => li.textContent.trim());
    const quantity = (lines, pattern) => {
      const match = lines.map(line => line.match(pattern)).find(Boolean);
      if (!match) throw new Error('Missing BridgeData collection count for ' + pattern);
      return Number(match[1].replaceAll(',', ''));
    };
    const episodes = quantity([trajectories?.firstChild?.textContent.trim() ?? ''], /^([\d,]+) trajectories$/);
    const environments = quantity(totals.map(li => li.textContent.trim()), /^(\d+) environments$/);
    const teleoperated = quantity(counts, /^([\d,]+) teleoperated demonstrations$/);
    const scripted = quantity(counts, /^([\d,]+) rollouts from a scripted pick-and-place policy$/);
    const number = n => n.toLocaleString('en-US');
    return { url: record.url, unit: 'physical trajectories by collection method and environments for the whole dataset',
      episodes, environments, teleoperated, scripted, matches: teleoperated + scripted === episodes &&
        record.episodes === episodes && record.scenes === environments &&
        body.includes(number(episodes) + ' trajectories across ' + environments + ' environments') &&
        body.includes(number(teleoperated) + ' VR-teleoperated demonstrations and ' + number(scripted) + ' scripted pick-and-place runs') };
  } finally {
    dom.window.close();
  }
}

export async function checkBridgeStartingPositions(body, read) {
  const url = 'https://arxiv.org/html/2406.09246v3#A2.SS1.SSS2';
  const dom = new JSDOM(await read(url));
  try {
    const section = dom.window.document.getElementById('A2.SS1.SSS2');
    const paragraphs = [...section?.querySelectorAll('p') ?? []].map(p => p.textContent.replace(/\s+/g, ' '));
    const training = paragraphs.find(p => p.includes('all training demonstrations collected in this environment'));
    const evaluation = paragraphs.find(p => p.includes('only one task') && p.includes('at a fixed location above the sink'));
    const reach = evaluation?.match(/in all (\d+) other tasks/);
    if (!training || !reach) throw new Error('Check the original sink demonstrations and the OpenVLA starting positions in appendix B.1.2.');
    const originalTasks = [...training.matchAll(/“([^”]+)”/g)].map(match => match[1]);
    const reachingTasks = Number(reach[1]);
    const testTasks = reachingTasks + 1;
    return {
      url, unit: 'training tasks at one physical sink and evaluation tasks by gripper starting position',
      originalTasks, reachingTasks, testTasks,
      matches: originalTasks.length === 7 && originalTasks.includes('Put Carrot on Plate') &&
        originalTasks.includes('Put Eggplant into Pot') && training.includes('directly above the target object') &&
        evaluation.includes('Put Eggplant into Pot (Easy Version') &&
        body.includes('All seven tasks at this sink began with the gripper over its target') &&
        body.includes(reachingTasks + ' of their ' + testTasks + ' test tasks began at a fixed spot above the sink'),
    };
  } finally {
    dom.window.close();
  }
}

export async function checkRosettaPresses(body, read) {
  const url = 'https://arxiv.org/html/2611.41552v1#S4.T2';
  const dom = new JSDOM(await read(url));
  try {
    const doc = dom.window.document;
    doc.querySelectorAll('annotation').forEach(node => node.remove());
    const textAt = id => doc.getElementById(id)?.textContent.replace(/\s+/g, ' ').trim() ?? '';
    const load = textAt('S1.F1').match(/([\d.]+) N normal and ([\d.]+) N tangential/);
    const totals = textAt('S4.T2').match(/Total (\d+) units ([\d,]+)$/);
    const scores = textAt('S5').match(/Two further DIGIT units fail \(normal force R2 ([\d.]+) and ([−-][\d.]+) against ([\d.]+)\)/);
    if (!load || !totals || !scores) throw new Error('Check the Rosetta Touch ring load, trial total and held-out DIGIT results.');
    return { url, unit: 'applied newtons, physical presses and normal-force R² on three DIGIT units',
      normal: load[1], sideways: load[2], units: totals[1], presses: totals[2],
      originalScore: scores[3], replacementScores: scores.slice(1, 3),
      matches: body.includes('with ' + load[1] + ' N and sideways with ' + load[2] + ' N') &&
        body.includes(totals[2] + ' presses across ' + totals[1] + ' sensor units') &&
        body.includes('scored ' + scores[3] + ' on its original DIGIT unit and ' + scores[1] + ' and ' + scores[2] + ' on two others') };
  } finally {
    dom.window.close();
  }
}

export async function checkHeirSessions(article, read) {
  const repo = 'https://huggingface.co/datasets/Anonymous-HEIR123/HEIR-Dataset';
  const revision = 'e2151fb58fd500c225add36a3b0ef33c2caf3d71';
  const url = repo + '/resolve/' + revision + '/manifest.csv';
  const rows = csvParse(await read(url));
  const episodes = rows.reduce((sum, row) => sum + Number(row.episode_count), 0);
  const subtasks = rows.reduce((sum, row) => sum + Number(row.subtask_count), 0);
  const summary = await read(repo + '/raw/' + revision + '/README.md');
  return { url, sessions: rows.length, episodes, subtasks, unit: 'session files, requests and labelled execution subtasks',
    matches: new Set(rows.map(row => row.session_id)).size === rows.length &&
      rows.some(row => row.annotation_path === 'test/HEIR_S0004.json') && summary.includes('annotation-only release') &&
      article.includes(rows.length + ' session annotation files') && article.includes(episodes.toLocaleString('en-US') + ' requests') &&
      article.includes(subtasks.toLocaleString('en-US') + ' labelled robot subtasks') &&
      article.includes(repo + '/resolve/' + revision + '/heir_annotations.zip') };
}

export async function checkEpicNarration(article, read) {
  const url = 'https://raw.githubusercontent.com/epic-kitchens/epic-kitchens-100-annotations/ea8b40457a400c3fffa1c7f406ef3dc169cc2522/EPIC_100_train.csv';
  // The cited row and the header both fall in the first 256 KiB of this pinned file.
  const prefix = await read(url, { range: 'bytes=0-262143' });
  const row = csvParse(prefix.slice(0, prefix.lastIndexOf('\n'))).find(r => r.narration_id === 'P01_102_8');
  if (!row) throw new Error('Missing EPIC wash annotation');
  function seconds(stamp) {
    const [hours, minutes, seconds] = stamp.split(':').map(Number);
    return hours * 3600 + minutes * 60 + seconds;
  }
  const [at, start, end] = [row.narration_timestamp, row.start_timestamp, row.stop_timestamp].map(seconds);
  const duration = (end - start).toFixed(2);
  return { url, row: row.narration_id, action: row.narration, at, start, end, duration, unit: 'seconds on the recording',
    matches: row.narration === 'wash spatula' && article.includes(row.narration_id) &&
      article.includes(at.toFixed(2) + ' seconds') && article.includes('start at ' + start.toFixed(2)) &&
      article.includes('end at ' + end.toFixed(2)) && article.includes(duration + '-second interval') &&
      article.includes('/' + row.video_id + '.MP4#t=' + start + ',' + end) };
}

export async function checkTriRecordingHours(article, read) {
  const url = 'https://arxiv.org/html/2507.05331v1#S4.SS4';
  const dom = new JSDOM(await read(url));
  try {
    const section = dom.window.document.getElementById('S4.SS4');
    const text = section?.textContent.replace(/\s+/g, ' ') ?? '';
    const hours = Object.fromEntries([...text.matchAll(/TRI-Ramen-(Real|Sim|UMI)\s*[-(]\s*(\d+) hours/g)]
      .map(match => [match[1], Number(match[2])]));
    const external = Number(text.match(/(\d+) hours; OXE-Ramen/)?.[1]);
    const total = Number(text.match(/(\d+) hours of demonstration/)?.[1]);
    const marker = ROBOT_POINTS.find(p => p.id === 'tri-lbm');
    const row = article.split('\n').find(line => line.startsWith('| TRI Large Behavior Models |')) ?? '';
    return { url, hours, external, total, marker: marker?.magnitude, unit: 'recorded hours by source',
      matches: marker?.kind === 'robot' && marker.magnitude === hours.Real && total === hours.Real + hours.Sim + hours.UMI + external &&
        row.includes(total.toLocaleString('en-US') + ' hours in all') && row.includes(hours.Real + ' hours on its physical') &&
        row.includes(hours.Sim + ' in simulation') && row.includes(hours.UMI + ' with handheld') &&
        row.includes('about ' + external.toLocaleString('en-US') + ' hours') };
  } finally {
    dom.window.close();
  }
}

export async function checkRoboMindCounts(article, market, read) {
  const url = 'https://arxiv.org/html/2412.13877v3';
  const [paper, metadata] = await Promise.all([read(url), read(hf + 'x-humanoid-robomind/RoboMIND')]);
  const card = JSON.parse(metadata);
  const dom = new JSDOM(paper);
  try {
    const paragraph = [...dom.window.document.querySelectorAll('p')].map(p => p.textContent.replace(/\s+/g, ' '))
      .find(text => text.includes('motion trajectories from Franka Emika Panda'));
    const counts = {};
    for (const platform of ['Franka Emika Panda', 'Tien Kung', 'AgileX Cobot Magic', 'UR5e', 'simulation']) {
      const match = paragraph?.match(new RegExp('([\\d,]+)(?: motion trajectories)? from ' + platform));
      if (!match) throw new Error('Missing RoboMIND count for ' + platform);
      counts[platform] = Number(match[1].replaceAll(',', ''));
    }
    const { simulation, ...hardware } = counts;
    const physical = Object.values(hardware).reduce((sum, n) => sum + n, 0);
    const row = DATASETS.find(dataset => dataset.id === 'robomind');
    const physicalText = physical.toLocaleString('en-US');
    const simulatedText = simulation.toLocaleString('en-US');
    return { url, unit: 'successful trajectories by collection platform', counts, physical, cardRevision: card.sha,
      matches: [article, market].every(text => text.includes(physicalText) && text.includes(simulatedText)) &&
        row.episodesNote.includes(simulatedText) && row.license === null && card.cardData?.license === 'apache-2.0' && card.gated === 'auto' };
  } finally {
    dom.window.close();
  }
}

export async function checkAgiBotAttempts(article, read) {
  const dataset = 'agibot-world/AgiBotWorld2026';
  const url = hf + dataset;
  const release = JSON.parse(await read(url));
  if (!/^[a-f\d]{40}$/.test(release.sha)) throw new Error('AgiBot release revision unavailable');
  const tree = url + '/tree/' + release.sha + '/ReinforcementLearning/Home/';
  const tasks = ['task_12192', 'task_12190'];
  const kinds = await Promise.all(tasks.map(async task => JSON.parse(await read(tree + task))
    .filter(entry => entry.type === 'directory').map(entry => entry.path.split('/').at(-1)).sort()));
  return { url, revision: release.sha, unit: 'available trajectory folders by task', tasks: Object.fromEntries(tasks.map((t, i) => [t, kinds[i]])),
    matches: kinds[0].join('|') === 'ExpertDemonstration|HG-DAgger|Rollout' &&
      kinds[1].join('|') === 'ExpertDemonstration' && release.cardData?.license === 'cc-by-nc-sa-4.0' &&
      tasks.every(task => article.includes(dataset + '/tree/' + release.sha + '/ReinforcementLearning/Home/' + task)) };
}

export async function checkNestedSample(article, read) {
  const dataset = 'nvidia/PhysicalAI-Human-1M-100K';
  const revision = '7e312e654818d1e0d3ebec3b78e50ee833b429f8';
  const path = 'samples/lerobot/stereo_repair/meta/info.json';
  const repo = 'https://huggingface.co/datasets/' + dataset;
  const tree = hf + dataset + '/tree/' + revision;
  const url = 'https://datumrobotics.ai/d/nvidia__PhysicalAI-Human-1M-100K';
  const [checkPage, root, folders, manifest] = await Promise.all([
    read(url), read(tree), read(tree + '/samples/lerobot'), read(repo + '/resolve/' + revision + '/' + path),
  ]);
  const info = JSON.parse(manifest);
  const cameras = Object.keys(info.features).filter(key => info.features[key].dtype === 'video').sort();
  const samples = JSON.parse(folders).filter(entry => entry.type === 'directory').map(entry => entry.path);
  const rootPaths = JSON.parse(root).map(entry => entry.path);
  const dom = new JSDOM(checkPage);
  try {
    const doc = dom.window.document;
    for (const hidden of doc.querySelectorAll('script, style, template')) hidden.remove();
    const check = doc.body.textContent.replace(/\s+/g, ' ');
    // Datum replaces this page on each scan. Keep the scan date in the report
    // and compare the verdict with the nested sample independently of the date.
    const checkedOn = check.match(/Checked (\d{4}-\d{2}-\d{2})\b/)?.[1] ?? null;
    return { url, unit: 'recorded episodes, camera streams, frames and frames per second', checkedOn, revision, path, samples, cameras,
      frames: info.total_frames, episodes: info.total_episodes, fps: info.fps,
      matches: checkedOn !== null && checkedOn >= '2026-12-04' &&
        check.includes('meta/info.json is missing or unreadable (404)') &&
        check.includes('Episode count unavailable') && check.includes('No schema to read camera streams from') &&
        rootPaths.includes('samples') && !rootPaths.includes('meta') &&
        samples.length === 3 && samples.includes('samples/lerobot/stereo_repair') &&
        info.codebase_version === 'v3.0' && info.total_episodes === 1 &&
        cameras.join('|') === 'observation.images.main_left|observation.images.main_right' &&
        article.includes(repo + '/blob/' + revision + '/' + path) &&
        article.includes(info.total_frames.toLocaleString('en-US') + ' frames at ' + info.fps + ' Hz') &&
        article.includes('three LeRobot samples') && article.includes('two camera views') };
  } finally {
    dom.window.close();
  }
}

export async function checkCameraFault(article, read) {
  const selection = 'https://d2j8yqjgvx2cuf.cloudfront.net/20261001-c2a8ee64/data/';
  const episode = 'episode_factory_197_worker_022_0138';
  const url = selection + 'ep/' + episode + '.json';
  const [clipText, listText] = await Promise.all([read(url), read(selection + 'lists/egocentric100k.json')]);
  const clip = JSON.parse(clipText);
  const list = JSON.parse(listText);
  const row = list.find(item => item.episode_id === episode);
  const flag = clip.data_issues.find(issue => issue.counted && issue.category === 'camera_fault' && issue.severity === 'medium');
  const medium = list.filter(item => item.max_severity === 'medium').length;
  return { url, unit: 'reviewed clips, quality flags and seconds into the flagged recording', episode,
    reviewedClips: list.length, medium, flagSeconds: flag?.t_s, outcome: clip.completion.task_completed,
    matches: clip._meta.episode_id === episode && row?.file === episode + '.json' && row.max_severity === 'medium' &&
      flag?.verified_by === 'frames' && clip.completion.task_completed === null &&
      article.includes('at ' + flag.t_s + ' seconds') && article.includes('in ' + medium + ' of the ' + list.length + ' clips') &&
      article.includes('task outcome unassigned') && article.includes(url) &&
      article.includes('https://pantheon.inc/data-board/?ds=egocentric100k&ep=' + row.file) };
}
