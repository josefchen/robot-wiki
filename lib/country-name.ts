const REGION_NAMES = new Intl.DisplayNames(['en'], { type: 'region' });

/** Codes whose standard English name is longer than a place line needs. UK is the market map's own spelling of GB. */
const SHORT_REGION_NAMES: Readonly<Record<string, string>> = { HK: 'Hong Kong', UK: 'United Kingdom' };

/** The ISO 3166 code: the market map writes UK for GB, and files that join on a country need one code. */
export function isoCountry(code: string): string {
  return code === 'UK' ? 'GB' : code;
}

/** "United Kingdom" for "GB"; anything that is not a two-letter code passes through. */
export function countryName(code: string): string {
  if (!/^[A-Z]{2}$/.test(code)) return code;
  return SHORT_REGION_NAMES[code] ?? REGION_NAMES.of(code) ?? code;
}
