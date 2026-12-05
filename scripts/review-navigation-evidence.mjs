import { JSDOM } from 'jsdom';
import { DEVELOPMENTS } from '../data/now.ts';
import { paperRows } from './review-action-evidence.mjs';

export async function checkLightNav(body, read, story = DEVELOPMENTS.find(row => row.id === 'lightnav-nine-skills')) {
  const url = 'https://www.lightorigins.com/en/blog/lightnav-0.5';
  const dom = new JSDOM(await read(url));
  try {
    const document = dom.window.document;
    const tables = [...document.querySelectorAll('table')];
    const table = tables.find(table => table.rows[0]?.cells[1]?.textContent.trim() === 'Route following');
    if (!table) throw new Error('The nine-skill LightWorld-Bench table is missing.');
    const labels = [...table.rows[0].cells].map(cell => cell.textContent.trim());
    if (labels.length !== 11 || labels.at(-1) !== 'Average') throw new Error('LightWorld-Bench skill columns changed.');
    const results = ['LightNav-0', 'LightNav-0.5'].map(model => {
      const row = [...table.rows].find(row => row.cells[0].textContent.trim() === model);
      if (!row || row.cells.length !== labels.length) throw new Error('Incomplete skill row for ' + model);
      const values = [...row.cells].slice(1).map(cell => {
        const value = cell.textContent.trim();
        if (!/^\d+(\.\d+)?$/.test(value) || Number(value) > 100) throw new Error('Invalid skill rate for ' + model);
        return Number(value);
      });
      const reported = values.pop();
      const skills = Object.fromEntries(values.map((value, i) => [labels[i + 1], value]));
      const mean = Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(1));
      return { model, skills, mean, reported, matches: reported === mean && body.includes(mean + '% for ' + model) &&
        story?.means.includes(mean + '%') };
    });
    const skills = results[1].skills;
    const sourceDescribesMap = /turn-by-turn directions of a third-party map service/i.test(document.body.textContent);
    return { url, unit: 'unweighted mean of nine simulated skill success percentages', results,
      sourceDescribesMap, matches: story?.sourceUrl === url && results.every(row => row.matches) &&
        body.includes('coordinate navigation scored ' + skills['Coordinate navigation'] + '%') &&
        body.includes('area search scored ' + skills['Area search'] + '%') &&
        sourceDescribesMap && body.includes('third-party map service') && body.includes(url) };
  } finally {
    dom.window.close();
  }
}

export async function checkFrontierStops(body, read, story = DEVELOPMENTS.find(row => row.id === 'frontier-stop-check')) {
  const url = 'https://arxiv.org/html/2611.40343v1#S4.T2';
  const [header, ...rows] = await paperRows(read, url);
  if (!header?.[1]?.startsWith('SR') || !header?.[2]?.startsWith('SPL')) throw new Error('Stopping metrics changed.');
  const results = ['no_stop_chain', 'Full'].map(method => {
    const row = rows.find(row => row[0] === method);
    if (!row || !/^\d+\.\d+$/.test(row[1]) || !/^0\.\d+$/.test(row[2])) throw new Error('Invalid stopping row for ' + method);
    const success = Number(row[1]);
    const spl = Number(row[2]);
    const printed = method === 'Full' ? success + '% and ' + spl : success + '% success and ' + spl + ' SPL';
    return { method, success, spl, matches: body.includes(printed) && story?.means.includes(success + '%') };
  });
  const difference = Number((results[1].success - results[0].success).toFixed(1));
  return { url, unit: 'HM3Dv1 success percentage and success weighted by path length', results, difference,
    matches: story?.sourceUrl === url && body.includes(url) && body.includes(difference + ' percentage points') &&
      results.every(row => row.matches) };
}

export async function checkParkourCourses(body, read, story = DEVELOPMENTS.find(row => row.id === 'visir-stepping-stones')) {
  const url = 'https://arxiv.org/html/2611.39105v2#S7.T7';
  const html = await read(url);
  const [header, methods, ...rows] = await paperRows(() => html, url);
  const overall = rows.pop();
  if (!html.includes('five trials on each terrain') || header.join('|') !== 'Type|Terrain|SR (%)' ||
      methods.join('|') !== 'PitW*|ViSiR-Parkour' || rows.length !== 12 || overall?.[0] !== 'Overall') {
    throw new Error('Check the methods, hardware-trial denominator and terrain rows in table VII.');
  }
  const trialsPerCourse = 5;
  const courses = rows.map(row => {
    const [terrain, ...rates] = row.slice(-3);
    if (rates.length !== 2 || rates.some(value => !/^(0|20|40|60|80|100)$/.test(value))) {
      throw new Error('Unexpected five-trial success rate at ' + terrain);
    }
    return { terrain, finishes: rates.map(value => Number(value) * trialsPerCourse / 100) };
  });
  const total = trialsPerCourse * courses.length;
  const finishes = methods.map((_, i) => courses.reduce((sum, course) => sum + course.finishes[i], 0));
  const stones = courses.find(course => course.terrain === 'Single-column stepping stones');
  const summary = finishes.map(count => count + ' of ' + total);
  return { url, unit: 'completed physical crossings, five trials per course and method', courses, finishes, total,
    matches: story?.sourceUrl === url && body.includes(url) && summary.every(text => body.includes(text) && story.means.includes(text)) &&
      finishes.every((count, i) => (100 * count / total).toFixed(1) === overall[i + 1]) &&
      stones?.finishes.every(count => body.includes(count + ' of 5')) === true };
}
