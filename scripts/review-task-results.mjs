import { JSDOM } from 'jsdom';
import { CITATIONS } from '../data/citations.ts';
import { GR2_RESULTS } from '../lib/wbc-decomposition.ts';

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
