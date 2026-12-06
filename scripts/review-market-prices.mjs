import { JSDOM } from 'jsdom';
import { CITATIONS } from '../data/citations.ts';
import { COMPANIES } from '../data/companies.ts';
import { GELLO_UR5_PARTS_URL, TELEOP_RIGS } from '../data/teleop-rigs.ts';
import { DEVELOPMENTS } from '../data/now.ts';
import { DATA_ORDERS, MINIMUM_RECORDED_HOURS, orderTotal } from '../lib/data-price-ladder.ts';
import { paperRows } from './review-action-evidence.mjs';

const categories = [
  ['Robot teleoperation', 'Robot Teleoperation'], ['Hands and touch', 'Hands & Tactile'],
  ['Motion capture', 'Motion Capture'], ['Handheld gripper', 'Handheld Gripper'], ['Egocentric video', 'Egocentric Video'],
];
const dollars = text => Number(text.replaceAll(',', ''));

export async function checkWeldingExamples(body, read) {
  const url = CITATIONS.find(entry => entry.id === 'persona-welder-interview-2026').url;
  const company = COMPANIES.find(entry => entry.id === 'persona-ai');
  const agreement = company.sources.find(source => source.url.includes('no=1030800')).url;
  const [interviewHtml, agreementHtml] = await Promise.all([read(url), read(agreement)]);
  const interview = new JSDOM(interviewHtml);
  const issuer = new JSDOM(agreementHtml);
  try {
    const answers = [...interview.window.document.querySelectorAll('article p')].map(p => p.textContent);
    const seam = answers.find(text => text.includes('fillet welding'));
    const release = issuer.window.document.querySelector('section.article_column')?.textContent ?? '';
    return { url, agreement, unit: 'customer-specific weld endpoint and scope of the shipyard agreement',
      matches: Boolean(seam?.includes('welding the seam all the way to the end') &&
        seam.includes('Japan and Singapore') && seam.includes('a certain gap is sometimes left') &&
        answers.some(text => text.includes('collect data at actual welding sites')) &&
        release.includes('조선소 현장에서 축적된 데이터') && release.includes('현장 테스트') &&
        body.includes('some jobs in Japan and Singapore call for a gap') && body.includes('/market-map/#company-persona-ai') &&
        company.sources.some(source => source.url === url) && company.deployments.some(text => text.includes('develop and test a shipyard welding robot'))) };
  } finally {
    interview.window.close();
    issuer.window.close();
  }
}

export async function checkQualifiedMinutes(body, read) {
  const url = 'https://memories.ai/upload-app#rewards';
  const dom = new JSDOM(await read(url));
  try {
    const wallet = dom.window.document.getElementById('rewards');
    const task = [...(wallet?.querySelectorAll('strong') ?? [])].find(label => label.textContent.trim() === 'Film a recipe');
    const rewardedInCoins = [...dom.window.document.querySelectorAll('p')].some(paragraph =>
      /Coins for every qualified minute/i.test(paragraph.textContent));
    const row = task?.parentElement?.parentElement;
    const minutes = Number(row?.querySelector('small')?.textContent.match(/(\d+) qualified min/i)?.[1]);
    const coins = Number(row?.querySelector('b')?.textContent);
    const illustrative = wallet?.textContent.includes('Example amounts.') === true;
    return { url, unit: 'example coins per qualifying minute of a recipe recording', minutes, coins, illustrative, rewardedInCoins,
      matches: rewardedInCoins && Number.isFinite(coins) && minutes > 0 && illustrative &&
        body.includes(`example wallet credits ${coins} coins for ${minutes} qualifying minutes`) &&
        body.includes('time the recorder spent setting up, filming and uploading') };
  } finally {
    dom.window.close();
  }
}

export async function checkShiftPayUnits(body, read) {
  const programs = CITATIONS.find(entry => entry.id === 'shift-home-workplace-terms-2026').url;
  const reporting = CITATIONS.find(entry => entry.id === 'carrazana-cleaner-pay-2026').url;
  const customers = CITATIONS.find(entry => entry.id === 'shift-nyc-cleaning-terms-2026').url;
  const [terms, story, consent] = await Promise.all([read(programs), read(reporting), read(customers)]);
  const dom = new JSDOM(terms), article = new JSDOM(story), booking = new JSDOM(consent);
  try {
    const home = dom.window.document.getElementById('home-recording')?.textContent ?? '';
    const workplace = dom.window.document.getElementById('workplace-recording')?.textContent ?? '';
    const report = article.window.document.querySelector('article')?.textContent ?? '';
    const household = booking.window.document.querySelector('article')?.textContent ?? '';
    const rate = report.match(/housecleaners are contractors, who Shift says are paid \$(\d+) an hour/i)?.[1];
    if (!rate) throw new Error('The reported contractor cleaning rate needs a new reading.');
    return { url: programs, reporting, customers, unit: 'cleaning hours, individual home clips and accepted workplace hours', cleaningUSD: Number(rate),
      matches: home.includes('single price for the whole recording') && home.includes('payable when you accept the purchase offer') &&
        workplace.includes('sole proprietor') && workplace.includes('rate per accepted hour of footage') &&
        household.includes('free or discounted') && household.includes('inform any other adults present') &&
        household.includes('dataset made available to others') && household.includes('remove it from datasets already shared is limited') &&
        body.includes('customer must tell other adults present') && body.includes('Once Shift shares the dataset, removal is limited') &&
        body.includes('$' + rate + ' per hour of cleaning') && body.includes('one price for the whole clip') &&
        body.includes('when the contributor accepts the offer') && body.includes('direct workplace program receives a rate per accepted hour') };
  } finally {
    dom.window.close();
    article.window.close();
    booking.window.close();
  }
}

export async function checkClipRemoval(body, read) {
  const url = CITATIONS.find(entry => entry.id === 'motion56-clip-removal-2026').url;
  const dom = new JSDOM(await read(url));
  try {
    const main = dom.window.document.querySelector('main');
    const decision = [...main.querySelectorAll('li')].find(item => item.textContent.includes('If we uphold your request'))?.textContent ?? '';
    const removal = [...main.querySelectorAll('p')].find(p => p.textContent.includes('stop further licensing'))?.textContent ?? '';
    return {
      url, unit: 'future licences, a previous buyer’s copy and a trained model',
      matches: decision.includes('remove the content from our library and from future licences') &&
        decision.includes('Where our licence agreements allow') && decision.includes('delete their copies') &&
        removal.includes('may not be technically possible to remove the influence of a single item') &&
        body.includes('If Motion56 upholds an objection, it removes the clip from future licences') &&
        body.includes('delete its copy if their agreement allows') && body.includes('may still influence a model already trained on it'),
    };
  } finally {
    dom.window.close();
  }
}

export async function checkDataFarmCosts(body, read) {
  const url = 'https://arxiv.org/html/2611.05320v1#S6.T4';
  const rows = await paperRows(read, url);
  const meanIndex = rows.findIndex(row => row[0] === 'Mean');
  const tasks = rows.slice(2, meanIndex);
  if (rows[0]?.at(-1) !== 'Per hour of data' || rows[1]?.at(-1) !== '1 h/task' || tasks.length !== 5 ||
      tasks.some(row => !row.slice(-2).every(value => /^\d+$/.test(value)))) {
    throw new Error('Check the per-hour cost columns and five task rows in DataFarm table 4.');
  }
  const mean = column => Math.round(tasks.reduce((sum, row) => sum + Number(row.at(column)), 0) / tasks.length);
  const first = mean(-1);
  const further = mean(-2);
  const drawer = tasks.find(row => row[0] === 'Pull drawer')?.at(-1);
  const towel = tasks.find(row => row[0] === 'Fold towel')?.at(-1);
  const prose = body.replaceAll('\\$', '$');
  return { url, unit: 'calculated USD per synchronized hour for a new task and for further episodes', first, further, drawer, towel,
    matches: Number(rows[meanIndex].at(-1)) === first && Number(rows[meanIndex].at(-2)) === further &&
      prose.includes('$' + first + ' for the first generated hour of a task, $' + further + ' per further hour on average') &&
      prose.includes('For the drawer the authors calculate $' + drawer + ' for that hour. Folding the towel costs $' + towel) };
}

export async function checkKonveryCapacity(body, read) {
  const url = CITATIONS.find(entry => entry.id === 'konvery-shift-recordings-2026').url;
  const edition = new URL(url);
  let html;
  try {
    html = await read(url);
  } catch (error) {
    const transient = error instanceof TypeError || error.name === 'TimeoutError' || (error.status >= 500 && error.status < 600);
    if (!transient || edition.hostname !== 'm.cls.cn') throw error;
    edition.hostname = 'www.cls.cn';
    try {
      html = await read(edition.href);
    } catch (alternateError) {
      throw new Error(`${url}: ${error.message}. ${edition.href}: ${alternateError.message}`, { cause: alternateError });
    }
  }
  const dom = new JSDOM(html);
  try {
    const paragraph = [...dom.window.document.querySelectorAll('p')].find(p => p.textContent.includes('设备数量和人员采集时间'));
    const estimate = paragraph?.textContent.match(/月度约([\d.]+)万小时的生产能力/);
    if (!estimate) throw new Error('Monthly capacity estimate based on device count and staff time is missing');
    const monthlyHours = Number(estimate[1]) * 10000;
    const passage = body.split('\n').find(line => line.includes('<Cite id="konvery-shift-recordings-2026"')) ?? '';
    const printed = passage.match(/collection capacity at about ([\d,]+) hours a month from device counts and staff time/);
    return { url, verifiedUrl: edition.href, unit: 'estimated hours of collection capacity per month', monthlyHours,
      matches: Number.isSafeInteger(monthlyHours) && monthlyHours > 0 && monthlyHours === Number(printed?.[1].replaceAll(',', '')) };
  } finally {
    dom.window.close();
  }
}

export async function checkGelloParts(body, read) {
  const url = GELLO_UR5_PARTS_URL;
  const dom = new JSDOM(await read(url));
  try {
    const totals = {};
    let model;
    for (const node of dom.window.document.querySelectorAll('h1,h2,h3,h4,table')) {
      if (node.tagName !== 'TABLE') {
        model = node.textContent.trim().match(/^Bill of Materials \(([^)]+)\)$/)?.[1];
        continue;
      }
      if (!model) continue;
      const rows = [...node.rows].map(row => [...row.cells].map(cell => cell.textContent.trim()));
      const money = str => Math.round(Number(str?.replace(/[$,\s]/g, '')) * 100);
      const items = rows.filter(row => row[1] && /^\$?\s*\d/.test(row[4]));
      const listed = money(rows.find(row => row[0] === 'Total')?.[4]);
      const total = items.reduce((sum, row) => sum + money(row[4]), 0);
      const linesAgree = items.every(row => money(row[2]) * Number(row[3]) === money(row[4]));
      totals[model] = { parts: items.length, dollars: listed / 100, matches: items.length > 0 && total === listed && linesAgree };
      model = undefined;
    }
    const passages = {
      UR5: 'totals $AMOUNT at the authors', xArm: '$AMOUNT in purchased parts for xArm',
      Franka: '$AMOUNT for Franka', 'YAM Passive': 'lists $AMOUNT in hardware', 'YAM Active': 'lists $AMOUNT <Cite',
    };
    const prose = body.replaceAll('\\$', '$');
    const matches = Object.entries(passages).every(([name, phrase]) => {
      const row = totals[name];
      return row?.matches && prose.includes(phrase.replace('AMOUNT', row.dollars.toLocaleString('en-US', { minimumFractionDigits: 2 })));
    }) && totals.UR5.dollars === TELEOP_RIGS.find(rig => rig.id === 'gello').costUsd;
    return { url, totals, unit: 'USD of purchased hardware per controller at the recorded prices', matches };
  } finally {
    dom.window.close();
  }
}

export async function checkBuildVideoQuote(body, read) {
  const url = CITATIONS.find(entry => entry.id === 'build-egocentric-shop-2026').url;
  const dom = new JSDOM(await read(url));
  try {
    const rows = [...dom.window.document.querySelectorAll('table tbody tr')];
    function price(label) {
      const row = rows.find(tr => tr.cells[0]?.textContent.startsWith(label));
      const amount = row?.querySelector('[data-label="1M hours"]')?.textContent.match(/^\s*(?:\+\s*)?\$([\d.]+)\s*$/);
      if (!amount) throw new Error('Missing one-million-hour price for ' + label);
      return Number(amount[1]);
    }
    const stereo = price('Raw stereo');
    const head = price('Head pose');
    const hand = price('3D hand pose');
    const captions = price('Dense captions');
    const total = stereo + head + hand + captions;
    const passage = body.split('\n\n').find(p => p.includes('<Cite id="build-egocentric-shop-2026"')) ?? '';
    const printed = passage.replaceAll('\\$', '$');
    return { url, unit: 'USD per video hour at the one-million-hour order tier', stereo, head, hand, captions, total,
      matches: printed.includes('one-million-hour tier') && printed.includes('stereo video at $' + stereo + ' per hour') &&
        printed.includes('head pose at $' + head) && printed.includes('3D hand pose at $' + hand) &&
        printed.includes('dense captions at $' + captions) && printed.includes('$' + total + ' per video hour') };
  } finally {
    dom.window.close();
  }
}

export async function checkPerceptronTimeline(body, read) {
  const url = CITATIONS.find(entry => entry.id === 'perceptron-egocentric-prices-2026').url;
  const dom = new JSDOM(await read(url));
  try {
    const tables = [...dom.window.document.querySelectorAll('table')];
    const prices = tables.find(t => t.querySelector('caption')?.textContent.includes('list prices per hour of video'));
    const timeline = [...(prices?.rows ?? [])].find(tr => tr.cells[0]?.textContent.includes('Subtask timeline'));
    const amount = timeline?.cells[1]?.textContent.trim().match(/^\$(\d+)$/);
    if (!amount) throw new Error('Missing subtask timeline in the Perceptron list price table');
    const passage = body.split('\n\n').find(p => p.includes('<Cite id="perceptron-egocentric-prices-2026"')) ?? '';
    return { url, unit: 'USD for a subtask timeline per hour of supplied video', price: Number(amount[1]),
      matches: passage.includes('already has footage') && passage.includes('\\$' + amount[1] + ' per video hour for a timeline of subtasks') };
  } finally {
    dom.window.close();
  }
}

export async function checkEgoHomePlate(body, read) {
  const card = CITATIONS.find(entry => entry.id === 'egohome-release-2026').url;
  const rawCard = card.replace('/blob/', '/raw/');
  const url = card.replace('/blob/', '/resolve/').replace('README.md', 'data/test/metadata.jsonl');
  // The pinned first record is 174 KB. The following rows describe other clips.
  const [firstRows, terms] = await Promise.all([read(url, { range: 'bytes=0-262143' }), read(rawCard)]);
  const clip = JSON.parse(firstRows.split('\n', 1)[0]);
  const first = clip.subtasks[0];
  const passage = body.split('\n\n').find(p => p.includes('<Cite id="egohome-release-2026"')) ?? '';
  return { url, unit: 'human-reviewed placement endpoint in seconds from clip start', clip: clip.file_name,
    start: first.start, end: first.end, matches: first.start === 0 && first.label === 'placing teal plate on cabinet shelf' &&
      passage.includes('places a teal plate on a shelf in the first ' + first.end.toFixed(2) + ' seconds') &&
      passage.includes(card.replace('README.md', 'data/test/' + clip.file_name)) &&
      terms.includes('including commercial organizations, may use EgoHome to evaluate models and publish the results') &&
      terms.includes('training commercial models on it, are not permitted') && passage.includes('excludes commercial model training') };
}

export async function checkScoredAttempts(body, read) {
  const url = CITATIONS.find(entry => entry.id === 'xdof-ember-protocol-2026').url;
  const dom = new JSDOM(await read(url));
  try {
    const report = [...dom.window.document.querySelectorAll('p')].map(p => p.textContent).join(' ').replace(/\s+/g, ' ');
    const trials = report.match(/(\d+) tasks times (\d+) trials/);
    const finished = report.match(/actually complete only ([\d.]+)% of the time/);
    if (!trials || !finished) throw new Error('The trial protocol or completion denominator changed');
    const passage = body.split('### What does a lab buy when it pays for a test?')[1]?.split('\n##')[0] ?? '';
    return {
      url, unit: 'scheduled trials per task and completed tasks among model-declared finishes',
      tasks: Number(trials[1]), trialsPerTask: Number(trials[2]), percentCompleteWhenDeclared: Number(finished[1]),
      matches: passage.includes(trials[2] + ' attempts per task') &&
        passage.includes('Only ' + finished[1] + '% of the runs they ended that way met the task goal') &&
        report.includes('evaluated five frontier models') && passage.includes('five models in its October report'),
    };
  } finally {
    dom.window.close();
  }
}

export async function checkIndexPayout(body, read) {
  const url = CITATIONS.find(c => c.id === 'figure-index-contributions').url;
  const dom = new JSDOM(await read(url));
  try {
    const counters = new Map([...dom.window.document.querySelectorAll('dt')]
      .map(label => [label.textContent.trim(), label.nextElementSibling?.textContent.trim()]));
    const videos = counters.get('Video Uploads')?.match(/^([\d.]+)M$/)?.[1];
    const payout = counters.get('Paid to Contributors')?.match(/^\$([\d.]+)M$/)?.[1];
    if (!videos || !payout) throw new Error('Figure Index counter labels, units or scale changed');
    const passage = body.split('\n\n').find(p => p.includes('<Cite id="figure-index-contributions"'))?.replaceAll('\\$', '$') ?? '';
    return { url, unit: 'millions of video uploads and millions of US dollars paid to contributors', videos, payout,
      matches: passage.includes(videos + ' million video uploads') && passage.includes('$' + payout + ' million paid to contributors') };
  } finally {
    dom.window.close();
  }
}

export async function checkPaidDelivery(body, read, story = DEVELOPMENTS.find(d => d.id === 'flipside-paid-household-video')) {
  const url = CITATIONS.find(c => c.id === 'nexscient-home-video-2026').url;
  const dom = new JSDOM(await read(url));
  try {
    const paragraphs = [...dom.window.document.querySelectorAll('p')].map(p => p.textContent.replace(/\s+/g, ' ').trim());
    const statement = paragraphs.find(p => p.startsWith('Between January and August 2026, Flipside AI')) ?? '';
    const hours = statement.match(/annotated more than ([\d,]+) hours of egocentric video, all of which was accepted and paid for by the customer/i)?.[1];
    if (!hours) throw new Error('The supplier’s completed and paid delivery could not be identified');
    const passage = body.split('\n\n').find(p => p.includes('<Cite id="nexscient-home-video-2026"')) ?? '';
    return { url, unit: 'lower bound on hours accepted and paid for, January through August 2026', hours,
      matches: passage.includes('accepted and paid for more than ' + hours + ' hours') && passage.includes('January through August 2026') &&
        story?.sourceUrl === url && story.what.includes('paid delivery of more than ' + hours + ' hours') };
  } finally {
    dom.window.close();
  }
}

export function compareOrders(document, body) {
  const offers = [];
  for (const card of document.querySelectorAll('article')) {
    const input = card.querySelector('input[type="number"]');
    if (!input) continue;
    const listing = card.querySelector('h4')?.textContent.trim();
    const rate = card.textContent.match(/\$([\d,]+)\s*\/\s*hour\s*·\s*(\d+)\s*h minimum\s*Hours\s*\$([\d,]+)/i);
    if (!listing || !rate || !input.min || Number(input.min) !== Number(rate[2])) {
      throw new Error('The seller changed a dataset order or its billing unit: ' + listing);
    }
    let group = card.parentElement;
    while (group && !group.querySelector('h3')) group = group.parentElement;
    offers.push({ listing, group: group?.querySelector('h3')?.textContent.trim(),
      perHour: dollars(rate[1]), minimum: Number(rate[2]), total: dollars(rate[3]) });
  }
  const expectedCount = Number(body.match(/lists (\d+) datasets in five categories/)?.[1]);
  const orders = DATA_ORDERS.map(order => {
    const source = offers.find(offer => offer.listing === order.listing);
    return { listing: order.listing, source, matches: source?.perHour === order.hourlyUsd &&
      source.minimum === MINIMUM_RECORDED_HOURS && source.total === orderTotal(order.hourlyUsd) };
  });
  const ranges = categories.map(([label, group]) => {
    const rates = offers.filter(offer => offer.group === group).map(offer => offer.perHour);
    const row = body.split('\n').find(line => line.startsWith('| ' + label + ' |'));
    const printed = [...(row ?? '').matchAll(/\$([\d,]+)/g)].map(value => dollars(value[1]));
    const source = rates.length ? [Math.min(...rates), Math.max(...rates)] : [];
    return { group, listings: rates.length, source, printed, matches: printed.length === 2 &&
      source.length === 2 && printed.every((value, i) => value === source[i]) };
  });
  return { listings: offers.length, expectedCount, orders, ranges, matches: offers.length === expectedCount &&
    new Set(offers.map(offer => offer.listing)).size === expectedCount &&
    offers.every(offer => offer.minimum === MINIMUM_RECORDED_HOURS && offer.total === offer.minimum * offer.perHour) &&
    ranges.reduce((n, range) => n + range.listings, 0) === offers.length &&
    orders.every(order => order.matches) && ranges.every(range => range.matches) };
}

export async function checkMarketPrices(body, readPublic) {
  const url = CITATIONS.find(citation => citation.id === 'roboticscenter-marketplace').url;
  const html = await readPublic(url);
  const dom = new JSDOM(html);
  try {
    return { url, unit: 'dataset listings, recorded hours and minimum order prices in US dollars',
      ...compareOrders(dom.window.document, body) };
  } finally {
    dom.window.close();
  }
}

export async function checkQuoteTerms(body, readPublic) {
  const checks = [
    {
      id: 'exylos-pricing-2026', label: 'Custom quote per accepted hour',
      statements: [/does not publish a universal hourly rate/i, /an accepted hour is one hour of delivered data/i],
      printed: [/per accepted hour/i, /project/i],
    },
    {
      id: 'unidata-datarade-egocentric', label: 'Catalog volume and starting purchase price',
      statements: [/4,050.hour egocentric video dataset/i, /starts at USD\s?30,000 per purchase/i],
      printed: [/4,050 hours/i, /\$30,000/, /one-off licen[sc]e|per purchase/i],
    },
    {
      id: 'fan-egocentric-prices-2026', label: 'Low-end footage sale prices and collector pay in China',
      statements: [/最低售价从300-500元\/小时暴跌至15-20元\/小时/, /一线工人的报酬[^。]*?最低甚至只有5元\/小时/],
      printed: [/lowest selling prices for first-person footage at RMB 15 to 20 per hour/i,
        /reported RMB 300 to 500/i, /workers received as little as RMB 5 per hour/i],
    },
    {
      id: 'kinetic-data-licence-2026', label: 'Who can sell the recordings and who can sell a trained model',
      statements: [/one Buyer only \(exclusive\) or to any number of Buyers \(non-exclusive\)/i,
        /Buyer owns the Models it trains/i, /allow the reconstruction of the Dataset or a substantial part of it/i,
        /Redistribution and resale.{0,90}(?:prohibited|not permitted)/i],
      printed: [/sell to more than one buyer/i, /sell a model it trained/i, /cannot reproduce the dataset/i, /cannot resell the recordings/i],
    },
    {
      id: 'fofo-construction-order-2026', label: 'Firm construction-data order and optional later orders',
      statements: [/firm purchase commitment of US\$1\.0 million/i,
        /full payment by January 15, 2027, subject to acceptance of each batch/i,
        /may issue purchase orders[^.]*?further US\$2\.0 million/i],
      printed: [/ordered \$1 million/i, /payment due by 15 January 2027 if the buyer accepts each batch/i,
        /\$3 million ceiling includes up to \$2 million of optional orders/i],
    },
  ];
  const prose = body.replaceAll('\\$', '$').replaceAll('*', '');
  const paragraphs = prose.split(/\n\s*\n/);
  const results = await Promise.all(checks.map(async ({ id, label, statements, printed }) => {
    const url = CITATIONS.find(citation => citation.id === id).url;
    const dom = new JSDOM(await readPublic(url));
    try {
      for (const el of dom.window.document.querySelectorAll('script, style, template, noscript')) el.remove();
      const text = dom.window.document.body.textContent.replace(/\s+/g, ' ');
      const evidence = statements.map(statement => text.match(statement)?.[0] ?? null);
      const cited = paragraphs.find(paragraph => paragraph.includes(`<Cite id="${id}"`)) ?? '';
      return { label, url, evidence, matches: evidence.every(Boolean) && printed.every(term => term.test(cited)) };
    } finally {
      dom.window.close();
    }
  }));
  return { unit: 'seller quotes and buyer order terms', results, matches: results.every(result => result.matches) };
}

// The stored demo output lets readers change the review cutoff without rerunning a model.
export async function checkReviewScores(body, read) {
  const citation = CITATIONS.find(source => source.id === 'eventual-daft-review-2026');
  const match = citation?.url.match(/^https:\/\/github\.com\/(Eventual-Inc\/daft-physical-ai)\/blob\/([a-f0-9]{40})\/(examples\/rewards\/demo\.md)$/);
  if (!match) throw new Error('Expected Eventual’s versioned walkthrough');
  const url = 'https://raw.githubusercontent.com/' + match.slice(1).join('/');
  const source = await read(url);
  const cutoff = Number(source.match(/\["robometer_success"\]\[-1\] < ([\d.]+)/)?.[1]);
  const episodes = [...source.matchAll(/^ep(\d+) \((.+)\):\s+progress = \[([^\]]+)\]\s+success\s+= ([\d.]+) \(final frame\)/gm)]
    .map(([, id, task, progress, score]) => ({ id: Number(id), task, frames: progress.split(',').length, score: Number(score) }));
  const section = body.split('### Which clips need review?')[1]?.split('\n##')[0] ?? '';
  const bowl = episodes.find(e => e.task.includes('white bowl'));
  const pudding = episodes.find(e => e.task.includes('chocolate pudding'));
  const flagged = episodes.filter(e => e.score < cutoff);
  const lowerCutoff = Number(section.match(/Try a cutoff of ([\d.]+)\./)?.[1]);
  const retained = episodes.filter(e => e.score < lowerCutoff);
  return { url, unit: 'episodes selected for human review by their final simulated success scores', cutoff, lowerCutoff,
    episodes, flagged: flagged.map(e => e.id), retained: retained.map(e => e.id),
    matches: episodes.length === 5 && episodes.every(e => e.frames === 8) && section.includes('eight frames from each of five simulated LIBERO episodes') &&
      section.includes('below ' + cutoff.toFixed(2) + ' flagged two placements') && flagged.length === 2 &&
      flagged.includes(bowl) && flagged.includes(pudding) && section.includes('white bowl scored ' + bowl.score.toFixed(2)) &&
      section.includes('chocolate pudding scored ' + pudding.score.toFixed(2)) &&
      lowerCutoff > 0 && lowerCutoff < cutoff && retained.length === 1 && retained[0] === pudding &&
      section.includes('Only the pudding stays on the review list') };
}
