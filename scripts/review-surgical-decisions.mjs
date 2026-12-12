import { JSDOM } from 'jsdom';

// The decision date and the company's announcement date can differ. Read the
// FDA record for the current article entry, then look for later decisions.
export async function checkSurgicalDecisions(body, read) {
  const rows = [
    { name: 'Hugo', applicant: 'Covidien, LLC', number: 'K261444', cite: 'fda-hugo-general-2026', row: 'Medtronic Hugo' },
    { name: 'Versius', applicant: 'Cmr Surgical Limited', number: 'K261252', cite: 'fda-versius-plus-gynecology-2026', row: 'CMR Versius' },
  ];
  const dom = new JSDOM(body.match(/<table[^>]*>[\s\S]*?<\/table>/)?.[0] ?? '');
  try {
    const decisions = await Promise.all(rows.map(async device => {
      const url = new URL('https://api.fda.gov/device/510k.json');
      url.search = new URLSearchParams({ search: 'device_name:' + device.name, sort: 'decision_date:desc', limit: '25' });
      const index = JSON.parse(await read(url.href));
      const records = index.results.filter(record => record.applicant.toLowerCase() === device.applicant.toLowerCase());
      const cited = records.find(record => record.k_number === device.number && record.decision_code === 'SESE');
      if (!cited) throw new Error('FDA decision missing for ' + device.number);
      const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
        .format(new Date(cited.decision_date));
      const row = [...dom.window.document.querySelectorAll('tbody tr')].find(tr => tr.querySelector('th')?.textContent === device.row);
      const td = row?.querySelector('td');
      const sentence = td?.querySelector('cite[id="' + device.cite + '"]')?.previousSibling?.textContent ?? '';
      const latest = records.filter(record => record.decision_date > cited.decision_date).map(record => record.k_number);
      return { device: device.name, url: url.href, number: cited.k_number, date, latest, matches: sentence.includes(date) && latest.length === 0 };
    }));
    return { unit: 'FDA decision dates for Hugo and Versius Plus, with newer records flagged', decisions, matches: decisions.every(d => d.matches) };
  } finally {
    dom.window.close();
  }
}

// Figure 6 scores each subtask on tissue. Figure 3 counts complete runs on a pad.
export async function checkSutureTrials(body, read) {
  const url = 'https://arxiv.org/html/2604.21017v3';
  const dom = new JSDOM(await read(url));
  try {
    const doc = dom.window.document;
    doc.querySelectorAll('annotation').forEach(node => node.remove());
    const paragraphs = [...doc.querySelectorAll('article p')].map(p => p.textContent.replace(/\s+/g, ' '));
    const tissue = paragraphs.find(text => text.includes('skin-on pork belly'));
    const padSetup = paragraphs.find(text => text.includes('phantom silicone pad'));
    const endToEnd = paragraphs.find(text => text.includes('full end-to-end task completion, finishing'));
    const caption = doc.getElementById('Sx3.F6')?.querySelector('figcaption')?.textContent.replace(/\s+/g, ' ') ?? '';
    const counts = caption.match(/across (\d+) subtasks.*?=\s*(\d+) per subtask.*?=\s*(\d+) total/i);
    const average = caption.match(/average success rate of [≈\s]*(\d+)%/);
    const successes = endToEnd?.match(/finishing (\d+)\/(\d+) trials \((\d+)%\)/);
    if (!counts || !average || !successes || !tissue?.includes('ex vivo') || !padSetup?.includes('SutureBot')) {
      throw new Error('Missing Open-H trial counts or materials for one of the two experiments');
    }
    const [tasks, perTask, attempts] = counts.slice(1).map(Number);
    const [finished, trials, percent] = successes.slice(1).map(Number);
    const row = body.split('\n').find(line => line.startsWith('| GR00T-H (')) ?? '';
    const pad = body.split(/\n\s*\n/).find(line => line.includes('SutureBot task')) ?? '';
    return {
      url, unit: 'ex vivo attempts per subtask and complete SutureBot runs on a silicone pad',
      tasks, perTask, attempts, approximatePercent: Number(average[1]), finished, trials, percent,
      matches: tasks * perTask === attempts && 100 * finished / trials === percent &&
        row.includes('excised pig tissue') && row.includes('About ' + average[1] + ' percent') &&
        row.includes(tasks + ' subtasks, with ' + perTask + ' attempts each') && row.includes(attempts + ' attempts in total') &&
        pad.includes('on a silicone pad') && pad.includes('in ' + finished + ' of ' + trials + ' trials'),
    };
  } finally {
    dom.window.close();
  }
}
