/**
 * Holds source to the parts of docs/design.md a script can judge: the
 * spacing ladder, color tokens, square corners, registered text sizes and
 * the one disclosure. The rules live in lib/design-system-check.ts.
 *
 *   node scripts/check-design-system.ts
 *
 * Exempt paths are listed in lib/design-system-check.ts, each with its reason.
 * Exit code 1 lists every violation with its fix.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import registry from '../data/type-roles.json' with { type: 'json' };
import { scanDesignSource } from '../lib/design-system-check.ts';

const ROOT = join(fileURLToPath(import.meta.url), '..', '..');

const files = ['app', 'components'].flatMap((directory) =>
  readdirSync(join(ROOT, directory), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.(?:tsx?|css)$/.test(entry.name))
    .map((entry) => relative(ROOT, join(entry.parentPath, entry.name)).split(sep).join('/')),
).sort();

const sizes = registry.textSizes.map(({ px }) => px);
const violations = files.flatMap((file) => scanDesignSource(file, readFileSync(join(ROOT, file), 'utf8'), sizes));

for (const { file, line, rule, found, fix } of violations) {
  console.error(`design system: ${file}:${line} ${rule}: ${found}; ${fix}`);
}
console.log(`design system: ${violations.length ? 'FAIL' : 'ok'}; ${violations.length} violations in ${files.length} files`);
process.exitCode = violations.length || files.length === 0 ? 1 : 0;
