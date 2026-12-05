import { JSDOM } from 'jsdom';
import { CITATIONS } from '../data/citations.ts';
import { DATA_ORDERS, MINIMUM_RECORDED_HOURS, orderTotal } from '../lib/data-price-ladder.ts';

const categories = [
  ['Robot teleoperation', 'Robot Teleoperation'], ['Hands and touch', 'Hands & Tactile'],
  ['Motion capture', 'Motion Capture'], ['Handheld gripper', 'Handheld Gripper'], ['Egocentric video', 'Egocentric Video'],
];
const dollars = text => Number(text.replaceAll(',', ''));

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
  return { unit: 'seller-defined billing terms', results, matches: results.every(result => result.matches) };
}
