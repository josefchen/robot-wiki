import { describe, expect, it } from 'vitest';
import { COMPANIES } from '@/data/companies';
import { ROUNDS, UK_EUROPE_2026_EARLIER, type FundingEvent } from '@/data/rounds';
import type { Company } from '@/data/schemas/company';
import { foldName, matchesFilter, parseInvestorFilter, serializeInvestorFilter } from '@/lib/investor-filter';
import {
  SAME_ROUND_DAYS,
  companySector,
  coverageSentence,
  filterNames,
  investorAnchor,
  investors,
  investorsPageLead,
  isInvestmentType,
  isSameRound,
  ledRounds,
  mapRoundUse,
  monthText,
  sectorOptions,
} from '@/lib/investors-page';
import { SECTOR_ORDER, canonicalInvestor } from '@/lib/rounds';
import { investorRows } from '@/lib/rounds-page';

const ROWS = [...ROUNDS, ...UK_EUROPE_2026_EARLIER];
const rounds = ledRounds();
const list = investors(rounds);
const investor = (name: string) => list.find((row) => row.name === name);
const company = (id: string) => COMPANIES.find((row) => row.id === id)!;
const usedAs = (use: string) => COMPANIES.filter((row) => mapRoundUse(row) === use);

describe('rounds that count', () => {
  it('takes every closed row with a named lead, and marks an announced one without counting it', () => {
    const listed = new Map(rounds.map((round) => [round.key, round]));
    for (const row of ROWS) {
      const named = row.leadInvestors.length > 0 && !row.leadUnconfirmed;
      expect(listed.has(row.key), row.key).toBe(named && (row.status === 'closed' || row.status === 'announced'));
      if (listed.has(row.key)) expect(listed.get(row.key)!.announced, row.key).toBe(row.status === 'announced');
    }
    for (const row of list) {
      expect(row.closed, row.name).toBe(row.rounds.filter((round) => !round.announced).length);
    }
    expect(investor('Stryker')).toMatchObject({ closed: 0, rounds: [{ company: 'CMR Surgical', announced: true }] });
    // One round signed and one closed.
    expect(investor('IDG Capital')).toMatchObject({
      closed: 1,
      rounds: [{ company: 'XPENG robotics business', announced: true }, { announced: false }],
    });
  });

  it('lists no firm for a round that its source says it only joined', () => {
    const leads = (key: string) => rounds.find((round) => round.key === key)?.leads;
    // The company names two joint leads; two telecom groups' funds joined them.
    expect(leads('company-deep-robotics')).toEqual(['CMB International', 'China Asset Management']);
    // EQT Ventures "participated", and AIDIN's two investors are "strategic".
    expect(leads('company-1x-technologies')).toBeUndefined();
    expect(leads('aidin-robotics-2026-09-04')).toBeUndefined();
    // Tether is a lead by a press report alone, and the record says so.
    expect(leads('company-neura-robotics')).toEqual(['Tether']);
    expect(company('neura-robotics').latestRound!.caveat!.text).toContain("NEURA's release names no lead; CoinDesk names Tether.");
  });

  it('counts the only investor a source names, as both tables say', () => {
    for (const [key, name] of [
      ['gravis-robotics-2026-08-17', 'SoftBank Group'],
      ['black-ai-2026-11-25', 'Incubate Fund'],
      ['company-righthand-robotics', 'Rockwell Automation'],
      ['company-sanctuary-ai', 'Zeon'],
      ['company-persona-ai', 'Daiwa House Group Growth Fund'],
    ]) {
      expect(rounds.find((round) => round.key === key)?.leads, key).toEqual([name]);
    }
  });

  it('leaves out talks, unconfirmed closes and doubtful leads', () => {
    for (const status of ['talks', 'unconfirmed'] as const) {
      expect(ROWS.some((row) => row.status === status && row.leadInvestors.length > 0), status).toBe(true);
    }
    // Two closes not confirmed, then a lead not confirmed.
    for (const name of ['DeepSeek', '8VC', 'Ant Group']) expect(investor(name), name).toBeUndefined();
    // The map names this lead from press; the rounds page marks it unconfirmed, and its row decides.
    expect(company('d-robotics').latestRound!.leadInvestors).toEqual(['Mirae Asset']);
    expect(investor('Mirae Asset')).toBeUndefined();
  });

  it('counts each round once for each lead', () => {
    expect(new Set(rounds.map((round) => round.key)).size).toBe(rounds.length);
    for (const round of rounds) expect(new Set(round.leads).size, round.key).toBe(round.leads.length);
    expect(list.reduce((sum, row) => sum + row.rounds.length, 0)).toBe(
      rounds.reduce((sum, round) => sum + round.leads.length, 0),
    );
  });
});

describe('the market map’s deals', () => {
  it('sorts every recorded type into an investment round or another deal', () => {
    const types = [...new Set(COMPANIES.flatMap((row) => row.latestRound?.type ?? []))];
    // A type the map has not used before lands here: decide what it is, then add it to one side.
    expect(types.filter((type) => !isInvestmentType(type)).sort()).toEqual([
      'Acquisition',
      'Acquisition (controlling stake)',
      'Divestiture',
      'Hiring and licensing deal',
      'IPO',
      'Primary and secondary share sale',
      'Public offering',
      'SPAC merger',
      'Share placement',
    ]);
  });

  it('reads the kind of deal from its type, never from a name', () => {
    for (const type of ['Seed', 'Pre-seed', 'Series A', 'Pre-Series B', 'Series B+', 'Series D-2 extension', 'Pre-A', 'Pre-IPO', 'Strategic', 'Strategic investment', 'Equity investment', null]) {
      expect(isInvestmentType(type), String(type)).toBe(true);
    }
    for (const type of ['Strategic acquisition', 'Asset purchase', 'Merger', 'Take-private', 'Secondary sale']) {
      expect(isInvestmentType(type), type).toBe(false);
    }
  });

  it('never lists a buyer as an investor for what it bought', () => {
    const bought = usedAs('not an investment');
    expect(bought.length).toBeGreaterThan(10);
    const cards = new Set(rounds.map((round) => round.key));
    for (const row of bought) expect(cards.has(`company-${row.id}`), row.id).toBe(false);
    for (const name of ['Hyundai Motor Group', 'Symbotic', 'Serve Robotics', 'Mobileye', 'Picea Robotics', 'Churchill Capital Corp XI', 'Skild AI', 'Caterpillar', 'Meta']) {
      expect(bought.some((row) => row.latestRound!.leadInvestors.includes(name)), name).toBe(true);
      expect(investor(name), name).toBeUndefined();
    }
    // SoftBank bought two of the map's companies and invested in others.
    expect(investor('SoftBank Group')!.rounds.map((round) => round.company)).not.toContain('ABB Robotics');
    expect(investor('SoftBank Group')!.rounds.map((round) => round.company)).toContain('Skild AI');
  });

  it('leaves out a deal that its record marks as not closed', () => {
    expect(usedAs('not closed').map((row) => row.id)).toEqual(['wonik-robotics']);
    // Only these deals have no stated type; each one's sources call it a raise.
    expect(usedAs('counted').filter((row) => row.latestRound!.type === null).map((row) => row.id)).toEqual([
      'mind-robotics', 'sanctuary-ai', 'persona-ai', 'dexterity', 'ambirobotics', 'astribot', 'booster-robotics',
    ]);
  });

  it('gives every company a sector in the rounds data’s terms', () => {
    for (const row of COMPANIES) expect(SECTOR_ORDER, row.id).toContain(companySector(row));
    expect(() => companySector({ id: 'x', segment: 'vertical-applications', subSegment: 'space' })).toThrow('space');
  });
});

describe('one round in both files', () => {
  const card = (type: string | null, date: string | null, name = 'Acme', aka: string[] = []) =>
    ({ name, aka, latestRound: { type, date } }) as unknown as Company;
  const row = (values: Partial<FundingEvent>) =>
    ({ company: 'Acme', round: 'Series A', date: '2026-10-01', datePrecision: 'day', ...values }) as FundingEvent;

  it('matches one company on the round’s type or on a date within 45 days', () => {
    expect(isSameRound(card('Series A', '2026-01-01'), row({}))).toBe(true);
    expect(isSameRound(card('Seed', '2026-08-17'), row({}))).toBe(true);
    expect(SAME_ROUND_DAYS).toBe(45);
    expect(isSameRound(card('Seed', '2026-08-16'), row({}))).toBe(false);
    // A month can mean any of its days.
    expect(isSameRound(card('Seed', '2026-12-15'), row({ date: '2026-10', datePrecision: 'month' }))).toBe(true);
    expect(isSameRound(card('Seed', '2026-12-16'), row({ date: '2026-10', datePrecision: 'month' }))).toBe(false);
    // Two unstated types are not one type.
    expect(isSameRound(card(null, '2025-01-01'), row({ round: 'not disclosed' }))).toBe(false);
    expect(isSameRound(card(null, null), row({ round: 'not disclosed' }))).toBe(false);
  });

  it('matches a company under any of its names and no other company', () => {
    expect(isSameRound(card('Series A', null, 'AgiBot', ['Zhiyuan Robotics']), row({ company: 'AgiBot (Zhiyuan Robotics)' }))).toBe(true);
    expect(isSameRound(card('Series A', null, 'Beta', ['ACME']), row({}))).toBe(true);
    expect(isSameRound(card('Series A', null, 'Acme Robotics'), row({}))).toBe(false);
    // A product line in brackets is not a name of the company.
    expect(isSameRound(card('Series A', null, 'Meta (Robotics)'), row({ company: 'Robotics' }))).toBe(false);
  });

  it('keeps the rounds-page row and drops the card', () => {
    const inBoth = usedAs('on the rounds page').map((entry) => entry.id);
    expect(inBoth).toEqual(expect.arrayContaining(['agile-robots', 'zipline', 'foundry-robotics', 'humanoid-uk', 'automata']));
    for (const id of inBoth) expect(rounds.some((round) => round.key === `company-${id}`), id).toBe(false);
    expect(rounds.filter((round) => round.company === 'Zipline').map((round) => round.key)).toEqual(['zipline-2026-11-05']);
    // Two real rounds of one company stay two.
    expect(isSameRound(card('Seed', '2025-07-01', 'Genesis AI'), row({ company: 'Genesis AI', date: '2026-11-17' }))).toBe(false);
  });
});

describe('investors', () => {
  it('counts the spellings of one firm together and keeps other firms apart', () => {
    expect(canonicalInvestor('Eclipse Ventures')).toBe('Eclipse');
    expect(canonicalInvestor('Lightspeed')).toBe('Lightspeed Venture Partners');
    for (const row of list) expect(canonicalInvestor(row.name), row.name).toBe(row.name);
    expect(investor('Eclipse')!.rounds.map((round) => round.company)).toEqual(['Genesis AI', 'Wayve']);
    for (const name of ['HSG', 'Sequoia Capital', 'PeakXV', 'Andreessen Horowitz', 'a16z Speedrun', 'Valor Equity Partners', 'Valor Atreides AI Fund']) {
      expect(investor(name), name).toBeDefined();
    }
  });

  it('puts most closed rounds first, then the newest round, then the name', () => {
    const newest = (row: (typeof list)[number]) => row.rounds[0].date!.date.slice(0, 7);
    for (const [index, row] of list.slice(1).entries()) {
      const before = list[index];
      expect(before.closed, row.name).toBeGreaterThanOrEqual(row.closed);
      if (before.closed === row.closed) expect(newest(before) >= newest(row), row.name).toBe(true);
    }
    expect(list[0].closed).toBeGreaterThan(list.at(-1)!.closed);
  });

  it('gives each investor a stable id of its own', () => {
    expect(investorAnchor('Khosla Ventures')).toBe('investor-khosla-ventures');
    expect(investorAnchor('Índico Capital Partners')).toBe('investor-indico-capital-partners');
    expect(investorAnchor("JPMorganChase's Strategic Investment Group")).toBe('investor-jpmorganchases-strategic-investment-group');
    expect(() => investorAnchor('红杉')).toThrow('row id');
    expect(new Set(list.map((row) => row.id)).size).toBe(list.length);
    for (const row of list) expect(row.id).toMatch(/^investor-[a-z0-9]+(?:-[a-z0-9]+)*$/);
  });

  it('has a row for every investor the rounds page names, with at least its rounds', () => {
    for (const row of investorRows(1)) {
      const here = investor(row.investor);
      expect(here, row.investor).toBeDefined();
      expect(here!.rounds.map((round) => round.key)).toEqual(expect.arrayContaining(row.companies.map((entry) => entry.key)));
    }
  });

  it('prints amounts as announced, with the source’s hedge', () => {
    const amount = (key: string) => rounds.find((round) => round.key === key)!.amount;
    expect(amount('se3-2026-11-12')).toBe('EUR 27.04M');
    expect(amount('xpeng-robotics-2026-08-24')).toBe('over $900M');
    expect(amount('sunrising-ai-2026-11-30')).toBe('Several hundred million yuan');
    expect(amount('olivaw-2026-12-03')).toBe('not disclosed');
    expect(amount('company-saronic')).toBe('$1.75B');
    expect(amount('company-figure-ai')).toBe('over $1B');
    expect(amount('company-righthand-robotics')).toBe('not disclosed');
    // A round that includes debt says so, from either file.
    expect(amount('formic-2026-10')).toBe('$50M with debt');
    expect(amount('sunrise-robotics-2026-12-01')).toBe('$40M with debt');
    expect(amount('reliable-robotics-2026-10-20')).toBe('$115M with debt');
    expect(amount('port-2026-11-10')).toBe('EUR 14.5M with debt');
    expect(amount('company-mujin')).toBe('$233M with debt');
    for (const { key, record, amount: text } of rounds) {
      if ('row' in record) expect(text.endsWith(' with debt'), key).toBe(record.row.includesDebt === true);
    }
  });

  it('dates each round to its month', () => {
    expect(monthText({ date: { date: '2026-11-12', datePrecision: 'day' } })).toBe('Nov 2026');
    expect(monthText({ date: { date: '2026-07', datePrecision: 'month' } })).toBe('Jul 2026');
    expect(monthText({ date: null })).toBe('not disclosed');
  });

  it('says how many and what the list leaves out', () => {
    const announced = rounds.filter((round) => round.announced).length;
    expect(announced).toBeGreaterThan(0);
    // A round that has not closed is not among the rounds led.
    expect(investorsPageLead(list, rounds)).toBe(
      `${list.length} investors and the robotics funding rounds they led or co-led: ${rounds.length - announced} closed and ${announced} announced`,
    );
    expect(coverageSentence()).toContain('rounds since July 2026, UK and European rounds of 2026');
    expect(coverageSentence()).toContain('Firms that joined a round without leading it are left out, and so are rounds whose source names no lead.');
    expect(coverageSentence()).toMatch(/not of everything a firm has done\.$/);
    // The first half of the claim: no other row of the rounds file is older.
    expect(ROUNDS.every((row) => row.date >= '2026-07')).toBe(true);
  });
});

describe('the filter', () => {
  const entries = list.map((row) => ({
    name: row.name,
    names: filterNames(row),
    sectors: row.rounds.map((round) => round.sector as string),
  }));
  const found = (query: string, sector = '') =>
    entries.filter((entry) => matchesFilter(entry, { query, sector })).map((entry) => entry.name);

  it('finds an investor by name, by another spelling and by its companies', () => {
    expect(found('B Capital')).toEqual(['B Capital']);
    expect(found('  khosla ')).toEqual(['Khosla Ventures']);
    expect(found('a16z')).toEqual(['Andreessen Horowitz', 'a16z Speedrun']);
    expect(found('indico')).toEqual(['Índico Capital Partners']);
    expect(found('Apptronik').sort()).toEqual(['B Capital', 'Google']);
    // The map's other name for Ambi Robotics.
    expect(found('ambidextrous')).toEqual(['Tiger Global', 'Bow Capital']);
    const ebrd = ['European Bank for Reconstruction and Development (EBRD)'];
    expect(found('european bank for reconstruction')).toEqual(ebrd);
    expect(found('EBRD')).toEqual(ebrd);
    expect(found('')).toHaveLength(list.length);
    // One name ends where the next begins.
    expect(foldName('  Índico   Capital ')).toBe('indico capital');
    expect(matchesFilter({ names: 'alpha\nbeta', sectors: [] }, { query: 'alpha beta', sector: '' })).toBe(false);
  });

  it('narrows to a sector, alone and with a name', () => {
    for (const { value } of sectorOptions(rounds)) expect(found('', value).length, value).toBeGreaterThan(0);
    expect(found('softbank', 'humanoids')).toEqual(['SoftBank Group']);
    expect(found('softbank', 'lab-automation')).toEqual([]);
  });

  it('survives a trip through the address and ignores a sector the page does not have', () => {
    const sectors = SECTOR_ORDER as readonly string[];
    for (const filter of [{ query: 'B Capital', sector: 'humanoids' }, { query: 'a & b=c', sector: '' }, { query: '', sector: '' }]) {
      expect(parseInvestorFilter(serializeInvestorFilter(filter), sectors)).toEqual(filter);
    }
    expect(serializeInvestorFilter({ query: '', sector: '' })).toBe('');
    expect(parseInvestorFilter('?sector=cars', sectors)).toEqual({ query: '', sector: '' });
  });
});
