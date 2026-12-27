import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { COMPANIES } from '@/data/companies';
import { COMPANY_LOGO_IDS } from '@/data/company-logos';
import { IMAGES } from '@/data/images';
import { LOGO_IMAGES, PENDING_LOGO_IMAGES } from '@/data/logo-images';
import { companyLogoIds, getCompanyLogo } from '@/data/logos';

/**
 * The market-map client reads data/logos.ts, not data/images.ts. These
 * checks keep the slim lookup honest against the full registry and keep
 * every company.logo, and every logo the market pages look up by company
 * name (data/company-logos.ts), pointed at a real mark.
 */

const repoRoot = join(import.meta.dirname, '../..');

describe('market-map logo lookup', () => {
  it('stays in lockstep with logo-images.ts and IMAGES, with pending marks kept out of IMAGES', () => {
    const slimIds = companyLogoIds().sort();
    const logoIds = LOGO_IMAGES.map((image) => image.id).sort();
    const pendingIds = PENDING_LOGO_IMAGES.map((image) => image.id).sort();
    const imageLogoIds = IMAGES.filter((image) =>
      image.file.startsWith('/images/logos/'),
    )
      .map((image) => image.id)
      .sort();
    expect(slimIds).toEqual([...logoIds, ...pendingIds].sort());
    expect(imageLogoIds).toEqual(logoIds);
    for (const id of pendingIds) expect(logoIds, id).not.toContain(id);

    for (const image of [...LOGO_IMAGES, ...PENDING_LOGO_IMAGES]) {
      expect(getCompanyLogo(image.id)).toEqual({
        file: image.file,
        width: image.width,
        height: image.height,
      });
    }
  });

  it('keeps every raster mark light: the market map loads about a hundred at once', () => {
    const heavy = companyLogoIds()
      .map((id) => getCompanyLogo(id)!.file)
      .filter((file) => /\.(png|webp|jpe?g)$/.test(file))
      .map((file) => ({ file, bytes: readFileSync(join(repoRoot, 'public', file)).length }))
      .filter(({ bytes }) => bytes > 40_000);
    expect(heavy).toEqual([]);
  });

  it('covers every company.logo and every logo looked up by name, and nothing else', () => {
    const used = [
      ...new Set([
        ...COMPANIES.map((company) => company.logo).filter(
          (id): id is string => id !== null,
        ),
        ...Object.values(COMPANY_LOGO_IDS),
      ]),
    ].sort();
    expect(companyLogoIds().sort()).toEqual(used);
  });

  it('registers the official marks the named companies carry', () => {
    const ids = new Set(companyLogoIds());
    expect(ids.has('boston-dynamics-logo')).toBe(true);
    expect(ids.has('applied-intuition-logo')).toBe(true);
    expect(ids.has('symbotic-logo')).toBe(true);
    const boston = COMPANIES.find((company) => company.id === 'boston-dynamics');
    const applied = COMPANIES.find(
      (company) => company.id === 'applied-intuition',
    );
    const symbotic = COMPANIES.find((company) => company.id === 'symbotic');
    expect(boston?.logo).toBe('boston-dynamics-logo');
    expect(applied?.logo).toBe('applied-intuition-logo');
    expect(symbotic?.logo).toBe('symbotic-logo');
    for (const company of COMPANIES) {
      if (company.logo !== null) expect(ids.has(company.logo), company.id).toBe(true);
    }
  });

  it('keeps CompanyLogo off the full image registry', () => {
    const source = readFileSync(
      join(repoRoot, 'components/market-map/company-logo.tsx'),
      'utf8',
    );
    expect(source).toMatch(/from '@\/data\/logos'/);
    expect(source).not.toMatch(/from '@\/data\/images'/);
  });
});
