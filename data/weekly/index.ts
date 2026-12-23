/**
 * The weekly editions at /weekly/<week>/, one module per ISO week, newest
 * first. An edition stores only an editor's choice: which findings from
 * data/now.ts matter most that week, by id and in order, and what they say
 * when read together and which guides to open next. Its dates, its other
 * findings and the guides that changed are derived in lib/weekly.ts from
 * data/now.ts and data/updates.ts, so no fact is written twice.
 *
 * Add an edition once the week holds three findings worth leading with; a
 * quiet week has no edition. tests/unit/weekly.test.ts holds every edition
 * to its week. A correction to a finding belongs in data/now.ts and reaches
 * the edition by itself.
 *
 * Runtime imports carry explicit .ts extensions: scripts load this file
 * under plain node.
 */
import { WEEK_2026_51 } from './2026-w51.ts';
import { WEEK_2026_52 } from './2026-w52.ts';

export type WeeklyEdition = {
  /** The ISO 8601 week, `2026-w51`: Monday to Sunday, UTC. */
  week: string;
  /** Three to seven ids from DEVELOPMENTS, the most important first. */
  lead: readonly string[];
  /**
   * At most three short paragraphs that join the findings. Every claim links
   * the finding it rests on: `[linked words](finding-id)`.
   */
  meaning: readonly string[];
  /** Three to five guides, each with one sentence on why it helps this week. */
  read: readonly { guide: `${string}/${string}`; why: string }[];
};

export const WEEKLY_EDITIONS: readonly WeeklyEdition[] = [WEEK_2026_52, WEEK_2026_51];
