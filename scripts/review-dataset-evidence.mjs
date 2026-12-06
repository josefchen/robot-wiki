import { JSDOM } from 'jsdom';
import { DATASETS } from '../data/datasets.ts';

const hf = 'https://huggingface.co/api/datasets/';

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
