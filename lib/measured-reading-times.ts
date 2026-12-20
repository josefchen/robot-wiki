import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Reading times measured at build time against each article's rendered
 * `.prose` region (scripts/measure-reading-times.ts) and written to
 * data/reading-times.json. Storing the measured values in a data file is
 * what lets the exact rendered count reach the header at all: a Server
 * Component cannot render its own tree to markup (Next bans react-dom/
 * server here), and reading the value at render time means the HTML and
 * the RSC flight payload always agree, so hydration never reverts it.
 * Returns an empty map until the first measurement run; the template then
 * falls back to the MDX-source prose estimate (lib/reading-time.ts).
 */
type ReadingTimeRecord = Record<string, { words: number; minutes: number }>;
let cachedReadingTimes: ReadingTimeRecord | null = null;
export function readingTimes(): ReadingTimeRecord {
  if (cachedReadingTimes) return cachedReadingTimes;
  try {
    cachedReadingTimes = JSON.parse(
      readFileSync(join(process.cwd(), 'data', 'reading-times.json'), 'utf8'),
    ) as ReadingTimeRecord;
  } catch {
    cachedReadingTimes = {};
  }
  return cachedReadingTimes;
}
