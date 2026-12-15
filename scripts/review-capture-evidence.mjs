import { JSDOM } from 'jsdom';
import { CITATIONS } from '../data/citations.ts';
import { HARDWARE } from '../data/hardware.ts';

const source = id => CITATIONS.find(entry => entry.id === id).url;
const hardware = id => HARDWARE.find(entry => entry.id === id);
const money = (value, cents = 0) => '$' + value.toLocaleString('en-US', { minimumFractionDigits: cents, maximumFractionDigits: 2 });

export async function checkCaptureViews(body, read) {
  const url = source('human-archive-hard3-2026');
  const dom = new JSDOM(await read(url));
  try {
    const doc = dom.window.document;
    const table = [...doc.querySelectorAll('table')].find(t => t.rows[0].textContent.includes('Success after grasp'));
    const columns = [...table.rows[0].cells].map(cell => cell.textContent.trim());
    const trials = Number(doc.querySelector('.metric-def')?.textContent.match(/of (\d+) trials per model/)?.[1]);
    function counts(model) {
      const row = [...table.rows].find(tr => tr.cells[0].textContent.trim() === model);
      const count = label => trials * parseFloat(row.cells[columns.indexOf(label)].textContent) / 100;
      return { completed: count('Task success'), grasped: count('Grasped') };
    }
    const head = counts('Head camera'), wrist = counts('Head + wrist cameras');
    const gain = wrist.completed - head.completed;
    const relative = Math.round(100 * gain / head.completed);
    return { url, unit: 'physical attempts per camera setup, full completions and grasps', trials, head, wrist,
      matches: trials > 0 && body.includes('finished ' + head.completed + ' of ' + trials + ' physical attempts') &&
        body.includes('finished ' + wrist.completed + ' of ' + trials) && body.includes(gain + ' more completions per ' + trials) &&
        body.includes(relative + '% relative') && body.includes('(' + wrist.grasped + ' versus ' + head.grasped + ')') };
  } finally {
    dom.window.close();
  }
}

export async function checkDoneSignals(body, read) {
  const url = source('mecka-wetlabs-three-2026');
  const dom = new JSDOM(await read(url));
  try {
    const doc = dom.window.document;
    const sentences = [...doc.querySelectorAll('p, li')].map(p => p.textContent.replace(/\s+/g, ' '));
    const attempts = sentences.find(s => /graded [\d,]+ attempts/.test(s))?.match(/graded ([\d,]+) attempts/)?.[1];
    const result = sentences.find(s => s.includes('full successes among'))?.match(/counted (\d+) full successes among the (\d+) runs/);
    if (!result || !attempts) throw new Error('Human grades or the number of attempts could not be read');
    const full = Number(result[1]), stopped = Number(result[2]);
    return { url, unit: 'physical attempts, stops declared by the controller, and stops graded complete by humans', attempts, stopped, full,
      matches: body.includes(attempts + ' physical attempts') && body.includes('“done” on ' + stopped + ' runs') &&
        body.includes(full + ' full successes among those ' + stopped) && body.includes((stopped - full) + ' incomplete runs') };
  } finally {
    dom.window.close();
  }
}

export async function checkArmOrders(body, read) {
  const widow = hardware('widowx-ai'), kit = hardware('so-arm101-pro-unassembled'), assembled = hardware('so-arm101-pro-assembled');
  const url = widow.url + '.js';
  const [variants, bundleHtml, assembledHtml] = await Promise.all([url, kit.url, assembled.url].map(read));
  const prices = new Map(JSON.parse(variants).variants.map(v => [v.title, v.price / 100]));
  const base = prices.get('Base'), leader = prices.get('Leader'), follower = prices.get('Follower');
  if (![base, leader, follower].every(Number.isFinite)) throw new Error('The three named WidowX order variants could not be read');
  const bundle = JSDOM.fragment(bundleHtml), doc = JSDOM.fragment(assembledHtml);
  const button = [...bundle.querySelectorAll('button')].find(b => b.textContent.includes('Selected Options'));
  const selected = button?.parentElement?.textContent ?? '';
  const parts = [...selected.matchAll(/x\s*(\d+)\s*\$\s*([\d.]+)/gi)];
  if (parts.length !== 3 || !['Servo Motor Kit', '3D Printed Parts', 'USB Camera'].every(label => selected.includes(label))) {
    throw new Error('The default servo, printed parts and camera selections could not be read');
  }
  const total = parts.reduce((cents, [, quantity, price]) => cents + Number(quantity) * Math.round(Number(price) * 100), 0) / 100;
  const product = [...doc.querySelectorAll('script[type="application/ld+json"]')].map(s => JSON.parse(s.textContent)).find(j => j['@type'] === 'Product');
  const offers = new Map(product.offers.offers.map(o => [o.name, o.price]));
  const china = offers.get('China Warehouse'), germany = offers.get('Germany Warehouse'), us = offers.get('United States Warehouse');
  const pair = (Math.round(leader * 100) + Math.round(follower * 100)) / 100;
  const paragraph = body.split('**What comes in the box?**')[1]?.split('\n\n').slice(0, 2).join(' ').replaceAll('\\$', '$') ?? '';
  return { url, additionalSources: [kit.url, assembled.url], unit: 'USD per selected build, assembled warehouse pair and individual arm variant',
    base, leader, follower, pair, total, warehouses: Object.fromEntries(offers), matches:
      base === widow.priceUsd && [leader, follower].every(value => widow.priceNote.includes(money(value))) &&
      total === kit.priceUsd && parts.every(([, , price]) => kit.priceNote.includes(money(Number(price), 2)) || kit.priceNote.includes(money(Number(price)) + ' ')) &&
      china === germany && china === assembled.priceUsd && us === assembled.priceMaxUsd && doc.textContent.includes('includes both the leader and follower arms') &&
      [base, leader, follower, china, us].every(value => paragraph.includes(money(value))) && paragraph.includes(money(pair, 2)) &&
      paragraph.includes(money(total, 2)) && total > china && paragraph.includes(money(total - china, 2) + ' above') };
}

export async function checkArmParts(body, read) {
  const so = hardware('so-101-self-build'), koch = hardware('koch-v1-1');
  const urls = [so, koch].map(row => 'https://raw.githubusercontent.com/' + new URL(row.url).pathname.slice(1) + '/HEAD/README.md');
  const [soList, kochList] = await Promise.all(urls.map(read));
  function total(list, heading) {
    const section = list.split(/^#{1,6} /m).find(block => block.toLowerCase().startsWith(heading.toLowerCase() + '\n'));
    const match = section?.match(/^\|\s*Total\s*\|(?:\s*(?:---)?\s*\|)?\s*\$([\d,.]+)/mi);
    if (!match) throw new Error('US parts total missing for ' + heading);
    return Number(match[1].replaceAll(',', ''));
  }
  const one = total(soList, 'Parts for One Follower Arm:'), both = total(soList, 'Parts For Two Arms (Follower and Leader Setup):');
  const leader = total(kochList, 'Leader Arm'), follower = total(kochList, 'Follower Arm');
  const article = body.replaceAll('\\$', '$');
  return { url: urls[0], additionalSources: [urls[1]], unit: 'US parts totals for a follower, a leader and a pair', one, both, leader, follower,
    matches: one === so.priceUsd && so.priceNote.includes(money(both)) && leader + follower === koch.priceUsd &&
      article.includes('one follower at ' + money(one)) && article.includes('together at ' + money(both)) &&
      article.includes(money(leader) + ' for the leader and ' + money(follower) + ' for the follower') };
}
