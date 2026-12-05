import { JSDOM } from 'jsdom';
import { DEVELOPMENTS } from '../data/now.ts';
import { paperRows } from './review-action-evidence.mjs';

export async function checkRoboLineTurns(body, read, story = DEVELOPMENTS.find(row => row.id === 'roboline-speaker-turn')) {
  const url = 'https://arxiv.org/html/2612.06297v1#S3.T1';
  const rows = await paperRows(read, url);
  const row = rows.find(cells => cells[0] === 'RoboLINE (Ours)');
  if (!row || !rows[0].at(-1)?.includes('Social-MP3D Zero-shot') ||
      rows[1].slice(-2).join('|') !== 'w/o timed Look|w/ timed Look' ||
      ![6, 8].every(index => rows[2][index]?.startsWith('SR'))) {
    throw new Error('RoboLINE comparison conditions or success-rate column changed.');
  }
  const rates = [row[6], row[8]].map(cell => cell.match(/^(\d+\.\d+)\s*±/)?.[1]);
  if (rates.some(rate => !rate)) throw new Error('RoboLINE paired success rates could not be read.');
  const [withoutTurn, withTurn] = rates.map(rate => rate + '%');
  return { url, unit: 'mean Social-MP3D zero-shot navigation success in simulation, percent without and with timed turns', rates,
    matches: body.includes(url) && story?.sourceUrl === url &&
      body.includes(withoutTurn + ' without timed turns to ' + withTurn + ' with them') &&
      story.means.includes(withoutTurn + ' without timed turns and ' + withTurn + ' with them') };
}

export async function checkCrossformerFlight(transfer, datasets, read) {
  const url = 'https://arxiv.org/html/2408.11812v1';
  const dom = new JSDOM(await read(url));
  try {
    const doc = dom.window.document;
    const setup = doc.getElementById('S4.SS0.SSS0.Px1.p1.1')?.textContent.split('Tello Quadcopter').at(-1) ?? '';
    const table = doc.getElementById('A4.T3');
    const rows = [...(table?.querySelectorAll('tr') ?? [])];
    const row = rows.find(tr => tr.cells[0]?.textContent.trim() === 'Tello Quadcopter' && tr.cells[1]?.textContent.trim() === 'Cornering');
    const value = row?.cells[row.cells.length - 1]?.textContent.trim().match(/^([\d.]+)\s*\((\d+)\)$/);
    if (!value) throw new Error('CrossFormer Tello cornering row or trial count changed.');
    const locations = Number(setup.match(/evaluate in (\d+) locations/i)?.[1]);
    const trials = Number(value[2]);
    const sourceScope = /do not train on quadcopter data/.test(setup) && /2-D relative waypoints/.test(setup) &&
      /static height/.test(setup) && /one trial per location and policy/.test(setup) &&
      /proportion of subgoals reached/.test(table.textContent) && rows[0]?.cells[rows[0].cells.length - 1]?.textContent.trim() === 'CrossFormer';
    const rowInGuide = datasets.split('\n').find(line => line.startsWith('| CrossFormer |')) ?? '';
    const guideScope = /held-out flight test/.test(rowInGuide) && /no quadcopter training data/.test(transfer) &&
      /three locations, with one flight per location for each policy/i.test(transfer) && /fraction of intermediate destinations reached/.test(transfer);
    return { url, unit: 'held-out quadcopter, navigation subgoals and trials per policy', locations, trials,
      fractionOfSubgoals: Number(value[1]), sourceScope, guideScope, matches: locations === 3 && trials === locations && sourceScope && guideScope };
  } finally {
    dom.window.close();
  }
}

export async function checkTiltedHeading(body, read, story = DEVELOPMENTS.find(row => row.id === 'isaaclab-tilted-heading')) {
  const source = body.match(/https:\/\/github\.com\/isaac-sim\/IsaacLab\/blob\/([0-9a-f]{40})\/(source\/[^)#\s]+\/test_navigation_geometry\.py)/);
  if (!source) throw new Error('Missing pinned Isaac Lab navigation test.');
  const url = 'https://raw.githubusercontent.com/isaac-sim/IsaacLab/' + source[1] + '/' + source[2];
  const test = (await read(url)).split('def test_navigation_heading(')[1]?.split('\ndef ')[0];
  const pose = test?.match(/pose = torch\.tensor\(\[([^\]]+)\]/)?.[1].split(',').map(Number);
  const forward = test?.match(/assert_close\(heading, torch\.tensor\(\[([^\]]+)\]/)?.[1].split(',').map(Number);
  if (!test?.includes('(XYZW)') || pose?.length !== 7 || forward?.length !== 2 || ![...pose, ...forward].every(Number.isFinite)) {
    throw new Error('Upstream heading test changed its pose or expected direction.');
  }
  const [x, y, z, w] = pose.slice(3);
  const projected = [1 - 2 * (y * y + z * z), 2 * (x * y + w * z)];
  const yaw = Math.atan2(projected[1], projected[0]);
  const vectorLength = Math.hypot(x, y, z);
  const vectorZ = 2 * Math.atan2(vectorLength, w) * z / vectorLength;
  const degrees = radians => Number((radians * 180 / Math.PI).toFixed(1));
  const centimeters = Math.round(100 * Math.hypot(Math.cos(yaw) - Math.cos(vectorZ), Math.sin(yaw) - Math.sin(vectorZ)));
  const tilted = body.match(/^\| Facing south, rolled 90° \| ([−-]?[\d.]+)° \| ([−-]?[\d.]+)° \|$/m);
  const printed = (tilted?.slice(1) ?? []).map(value => Number(value.replace('−', '-')));
  const matches = Math.abs(Math.hypot(x, y, z, w) - 1) < 1e-8 && projected.every((v, i) => Math.abs(v - forward[i]) < 1e-8) &&
    printed[0] === degrees(yaw) && printed[1] === degrees(vectorZ) && body.includes(centimeters + ' cm') &&
    story?.sourceUrl.endsWith('/' + source[1]) && story.means.includes(Math.round(Math.abs(degrees(yaw - vectorZ))) + ' degrees');
  return { url, unit: 'tilted map heading, rotation-vector component and one-meter endpoint separation', projected,
    expectedForward: forward, yawDegrees: degrees(yaw), vectorZDegrees: degrees(vectorZ), centimeters, printed, matches };
}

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
