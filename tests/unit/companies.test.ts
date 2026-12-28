import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { COMPANIES } from '@/data/companies';
import { ROUNDS, ROUNDS_AS_OF } from '@/data/rounds';
import { UNITREE_PROFILE } from '@/data/company-profiles/unitree';
import { companySchema, companySegmentSchema } from '@/data/schemas/company';
import { MARKET_MAP_AS_OF } from '@/lib/market-map';

/**
 * Market-map data contract (plus the integrity gates the map
 * needs at the dataset layer): the shipped
 * `data/companies.ts` is a mechanical conversion of
 * data/market-map-companies.json. Count, segment distribution,
 * sources, confidence, and null-not-zero funding must match the source
 * snapshot. Unknown figures stay null; nothing is invented.
 *
 * No total is remembered here: the map grows as companies are added, so
 * every count is derived from the source file and compared with the
 * generated registry.
 */

const SOURCE_PATH = join(process.cwd(), 'data', 'market-map-companies.json');

function loadSource(): unknown[] {
  return JSON.parse(readFileSync(SOURCE_PATH, 'utf8')) as unknown[];
}

function segmentCounts(rows: ReadonlyArray<{ segment: string }>): Record<string, number> {
  return Object.fromEntries(
    companySegmentSchema.options.map((segment) => [
      segment,
      rows.filter((row) => row.segment === segment).length,
    ]),
  );
}

describe('COMPANIES data', () => {
  it('validates every row against the company schema', () => {
    const parsed = z.array(companySchema).safeParse(COMPANIES);
    expect(parsed.success).toBe(true);
    if (!parsed.success) {
      console.error(parsed.error.issues.slice(0, 12));
    }
  });

  it('is a non-empty population that validates against the schema in the source file too', () => {
    const source = loadSource();
    expect(source.length).toBeGreaterThan(0);
    expect(z.array(companySchema).safeParse(source).success).toBe(true);
  });

  it('matches the source source count and segment distribution', () => {
    const source = loadSource() as Array<{ segment: string }>;
    expect(COMPANIES).toHaveLength(source.length);

    const counts = segmentCounts(COMPANIES);
    expect(counts).toEqual(segmentCounts(source));
    // Every segment the map draws holds at least one company, and every
    // company sits in one of them.
    for (const [segment, count] of Object.entries(counts)) {
      expect(count, `segment ${segment} is empty`).toBeGreaterThan(0);
    }
    const sum = Object.values(counts).reduce((a, b) => a + b, 0);
    expect(sum).toBe(COMPANIES.length);
  });

  it('gives every row at least one https source URL and a confidence level', () => {
    for (const company of COMPANIES) {
      expect(
        company.sources.length,
        `${company.id} has no sources`,
      ).toBeGreaterThan(0);
      expect(['high', 'medium', 'low']).toContain(company.confidence);
      for (const source of company.sources) {
        expect(source.url).toMatch(/^https:\/\//);
        expect(source.title.length).toBeGreaterThan(0);
        expect(source.asOf).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    }
  });

  it('keeps unknown funding as null and never uses 0 as a sentinel', () => {
    for (const company of COMPANIES) {
      expect(
        company.totalRaisedUsd,
        `${company.id} totalRaisedUsd must not be 0`,
      ).not.toBe(0);
      if (company.totalRaisedUsd !== null) {
        expect(company.totalRaisedUsd).toBeGreaterThan(0);
      }
      if (company.latestRound) {
        expect(
          company.latestRound.amountUsd,
          `${company.id} latestRound.amountUsd must not be 0`,
        ).not.toBe(0);
        expect(
          company.latestRound.valuationUsd,
          `${company.id} latestRound.valuationUsd must not be 0`,
        ).not.toBe(0);
      }
    }
  });

  it('has unique kebab-case ids', () => {
    const ids = COMPANIES.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
  });

  it('carries aka through from the source source', () => {
    const source = loadSource() as Array<{ id: string; aka: string[] }>;
    const sourceAka = new Map(source.map((row) => [row.id, row.aka]));
    for (const company of COMPANIES) {
      expect(company.aka, `${company.id} aka`).toEqual(sourceAka.get(company.id));
    }
    const pi = COMPANIES.find((c) => c.id === 'physical-intelligence');
    // ['Pi', 'π'] -> ['π'] on 2026-10-19: its sources use "Pi" only for the
    // Pi0 model and the Pi API, never as a name for the company.
    expect(pi?.aka).toEqual(['π']);
  });

  it('matches the source JSON row-for-row without invented fields', () => {
    const source = loadSource() as Array<Record<string, unknown>>;
    expect(COMPANIES.map((c) => c.id)).toEqual(source.map((c) => c.id));
    for (let i = 0; i < COMPANIES.length; i += 1) {
      expect(COMPANIES[i], `row ${source[i]?.id}`).toEqual(source[i]);
    }
  });

  it('spot-checks Figure, Skild, and Unitree against verified source facts', () => {
    const figure = COMPANIES.find((c) => c.id === 'figure-ai');
    expect(figure, 'missing figure-ai').toBeDefined();
    expect(figure?.name).toBe('Figure AI');
    expect(figure?.latestRound?.type).toBe('Series C');
    // $1B -> null on 2026-10-19: Figure's own post says the round "exceeded
    // more than $1 billion", a floor, so the amount is not disclosed and the
    // floor moves to a visible caveat on the card.
    expect(figure?.latestRound?.amountUsd).toBeNull();
    expect(figure?.absent['round.amountUsd']?.state).toBe('not-disclosed');
    expect(figure?.latestRound?.caveat?.text).toMatch(/exceeded \$1B/);
    expect(figure?.latestRound?.valuationUsd).toBe(39_000_000_000);
    expect(figure?.latestRound?.date).toBe('2025-09-16');
    expect(figure?.sources.some((s) => s.url.includes('figure.ai/news/series-c'))).toBe(
      true,
    );

    const skild = COMPANIES.find((c) => c.id === 'skild-ai');
    expect(skild, 'missing skild-ai').toBeDefined();
    expect(skild?.latestRound?.type).toBe('Series C');
    expect(skild?.latestRound?.amountUsd).toBe(1_400_000_000);
    // $14B -> null on 2026-10-19: TechCrunch, citing Bloomberg, says the
    // round values Skild "at more than $14 billion", a floor, so the
    // valuation is not disclosed and the floor is a visible caveat.
    expect(skild?.latestRound?.valuationUsd).toBeNull();
    expect(skild?.latestRound?.caveat?.text).toMatch(/more than \$14 billion/);
    expect(skild?.latestRound?.date).toBe('2026-01-14');
    // TechCrunch quotes the CEO saying the company has raised "more than
    // $2 billion to date" — a lower bound, not a precise total. The
    // source row correctly leaves totalRaisedUsd null rather than
    // inventing 2e9 or summing the disclosed rounds.
    expect(skild?.totalRaisedUsd).toBeNull();
    expect(
      skild?.sources.some((s) =>
        s.url.includes('techcrunch.com/2026/01/14/robotic-software-maker-skild-ai'),
      ),
    ).toBe(true);

    const unitree = COMPANIES.find((c) => c.id === 'unitree-robotics');
    expect(unitree, 'missing unitree-robotics').toBeDefined();
    expect(unitree?.status).toBe('public');
    expect(unitree?.latestRound?.type).toBe('IPO');
    // Priced 2026-08-06 at 150.8 yuan/share: 6.1B yuan raise at ~61B yuan
    // valuation (Reuters via CNBC, fetched 2026-08-18; USD at the article's
    // own 6.7488 rate, matching its printed $9.04B valuation). The old
    // $618M/2026-08-10 snapshot was the pre-pricing approval figure carried
    // by a since-dead Caixin URL.
    expect(unitree?.latestRound?.amountUsd).toBe(904_000_000);
    // The round is dated by the listing (SSE announcement, 18 Aug 2026), as
    // on the company's profile and the rounds page, not by the pricing.
    expect(unitree?.latestRound?.date).toBe('2026-08-19');
    expect(unitree?.latestRound?.valuationUsd).toBe(9_040_000_000);
    // The rounded press figures (5,500 humanoids, 30,000+ quadrupeds, ~33% share) stay out.
    // The card gives the prospectus's own counts, the same ones as Unitree's page, and cites it.
    expect(unitree?.description).not.toMatch(/5,500|30,000|33%|profitable since 2025/);
    expect(unitree?.deployments.join(' ')).not.toMatch(/5,500|30,000\+|~33%/);
    const units = (line: string) => UNITREE_PROFILE.units.find((row) => row.line === line && row.year === 2025);
    expect(unitree?.deployments).toEqual([
      `${units('humanoid')?.shipped.toLocaleString('en-US')} humanoids shipped and ${units('quadruped')?.sold.toLocaleString('en-US')} quadrupeds sold in 2025 (prospectus)`,
    ]);
    expect(unitree?.sources.map((s) => s.url)).toContain(units('humanoid')?.sourceUrl);
    expect(unitree?.confidence).toBe('medium');
  });

  it('carries website and logo through from the source source', () => {
    // A company added before its mark is fetched carries logo null; the
    // card then falls back to its name. Website and logo are carried through
    // from the source rows unchanged.
    const source = loadSource() as Array<{ id: string; website: string | null; logo: string | null }>;
    const sourceRow = new Map(source.map((row) => [row.id, row]));
    for (const company of COMPANIES) {
      expect(company.logo, `${company.id} logo`).toBe(sourceRow.get(company.id)?.logo);
      expect(company.website, `${company.id} website`).toBe(sourceRow.get(company.id)?.website);
    }
    // ari.bot and tars.bot are a domain for sale and a parked lander, never
    // the companies' sites, and monarchtractor.com stopped serving after
    // Caterpillar bought Monarch's assets, so those websites stay null.
    const site = (id: string) => COMPANIES.find((company) => company.id === id)?.website;
    expect(site('assured-robot-intelligence')).toBeNull();
    expect(site('tars-robotics')).toBeNull();
    expect(site('k-scale-labs')).toBeNull();
    expect(site('monarch-tractor')).toBeNull();
    expect(COMPANIES.find((company) => company.id === 'monarch-tractor')?.absent.website?.state).toBe('not-applicable');
    expect(site('foundry-robotics')).toBe('https://foundryrobotics.ai');
    expect(site('wonik-robotics')).toBe('https://wonikrobotics.com');
    expect(COMPANIES.some((company) => /ari\.bot|tars\.bot|foundryrobotics\.com/.test(company.website ?? ''))).toBe(false);
    const nvidia = COMPANIES.find((company) => company.id === 'nvidia-robotics');
    expect(nvidia?.website).toBe('https://www.nvidia.com');
    expect(nvidia?.logo).toBe('nvidia-logo');
    const skild = COMPANIES.find((company) => company.id === 'skild-ai');
    expect(skild?.website).toBe('https://www.skild.ai');
    expect(skild?.logo).toBe('skild-ai-logo');
    const boston = COMPANIES.find((company) => company.id === 'boston-dynamics');
    const applied = COMPANIES.find(
      (company) => company.id === 'applied-intuition',
    );
    expect(boston?.logo).toBe('boston-dynamics-logo');
    expect(applied?.logo).toBe('applied-intuition-logo');
    const kscale = COMPANIES.find((company) => company.id === 'k-scale-labs');
    expect(kscale?.website).toBeNull();
    expect(kscale?.logo).toBe('k-scale-labs-logo');
  });

  it('keeps Covariant\'s unknown funding fields null', () => {
    const covariant = COMPANIES.find((c) => c.id === 'covariant');
    // 'acquired' -> 'private' on 2026-10-19: Amazon hired the founders and
    // licensed the models without buying the company, which TechCrunch says
    // continues under its own CEO; Amazon invested nothing, so the deal has
    // no lead investor (n/a).
    expect(covariant?.status).toBe('private');
    expect(covariant?.latestRound?.type).toBe('Hiring and licensing deal');
    expect(covariant?.latestRound?.leadInvestors).toEqual([]);
    expect(covariant?.absent['round.leadInvestors']?.state).toBe('not-applicable');
    expect(covariant?.totalRaisedUsd).toBeNull();
    expect(covariant?.latestRound?.amountUsd).toBeNull();
    expect(covariant?.latestRound?.valuationUsd).toBeNull();
  });

  it('is never behind the rounds page on a closed round', () => {
    const plain = (name: string) => name.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]/g, '');
    let checked = 0;
    for (const round of ROUNDS) {
      if (round.status !== 'closed') continue;
      const company = COMPANIES.find((row) => [row.name, ...row.aka].map(plain).includes(plain(round.company)));
      if (!company) continue;
      const date = company.latestRound?.date ?? '';
      // A row dated to a month says no more than that the round fell in it.
      expect(date.slice(0, round.date.length) >= round.date, `${company.id}: ${date} against ${round.date}`).toBe(true);
      checked += 1;
    }
    expect(checked).toBeGreaterThan(8);
    // The map prints this day as the end of the rounds it was compared with.
    expect(MARKET_MAP_AS_OF).toBe(ROUNDS_AS_OF);
  });
});
