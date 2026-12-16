import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { publishedModules } from '@/data/modules';

/**
 * Vercel matches redirect sources in strict mode, and `trailingSlash: true`
 * sends every request to its slash-ended form first. A source written as
 * `/old/page/:rest*` then never matches: strict mode refuses the bare
 * trailing slash. Sources end in `/(.*)` so the old page and everything
 * below it redirect.
 */
const require = createRequire(import.meta.url);
const { pathToRegexp } = require('next/dist/compiled/path-to-regexp') as {
  pathToRegexp: (source: string, keys: unknown[], options: object) => RegExp;
};
const strict = (source: string) => pathToRegexp(source, [], { strict: true, sensitive: true, delimiter: '/' });

type Redirect = { source: string; destination: string; permanent: boolean };
const { redirects = [] } = JSON.parse(readFileSync(join(process.cwd(), 'vercel.json'), 'utf8')) as {
  redirects?: Redirect[];
};
const routes = publishedModules().map(({ domain, slug }) => `/${domain}/${slug}/`);

describe('vercel.json redirects', () => {
  it.each(redirects.map((redirect) => [redirect.source, redirect] as const))(
    '%s reaches a published article from the slash-ended old address',
    (_, { source, destination, permanent }) => {
      expect(source).toMatch(/^\/[a-z0-9-]+\/[a-z0-9-]+\/\(\.\*\)$/);
      const old = source.slice(0, -'(.*)'.length);
      expect(strict(source).test(old)).toBe(true);
      expect(strict(source).test(`${old}section/`)).toBe(true);
      expect(routes).toContain(destination);
      expect(routes.filter((route) => strict(source).test(route))).toEqual([]);
      expect(permanent).toBe(true);
    },
  );
});
