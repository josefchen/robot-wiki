/**
 * ISO weeks and the weekly editions' routes, for the registries that list
 * routes: the sitemap, the search profiles, the content dates, the card
 * matrix and the link validator. An edition added to data/weekly/index.ts
 * joins all of them at once.
 *
 * Runtime imports carry explicit .ts extensions and no @/ alias: scripts
 * load the registries under plain node.
 */
import { WEEKLY_EDITIONS } from '../data/weekly/index.ts';
import { formatLongDate } from './dates.ts';

export const WEEKLY_PATH = '/weekly/';
export const WEEKLY_TITLE = 'Robotics by week';

const DAY_MS = 86_400_000;
const isoDay = (time: number) => new Date(time).toISOString().slice(0, 10);

export type WeekSpan = {
  /** Monday and Sunday, `YYYY-MM-DD`. */
  from: string;
  to: string;
};

/** The Monday and Sunday of an ISO 8601 week written `2026-w51`. */
export function weekSpan(week: string): WeekSpan {
  const match = /^(\d{4})-w(\d{2})$/.exec(week);
  if (!match) throw new Error(`${week} is not an ISO week such as 2026-w51`);
  const [year, number] = [Number(match[1]), Number(match[2])];
  // 4 January always falls in week 1.
  const fourth = Date.UTC(year, 0, 4);
  const firstMonday = fourth - ((new Date(fourth).getUTCDay() + 6) % 7) * DAY_MS;
  const monday = firstMonday + (number - 1) * 7 * DAY_MS;
  // The Thursday of a week names its year, so week 53 of a 52-week year fails here.
  if (number < 1 || new Date(monday + 3 * DAY_MS).getUTCFullYear() !== year) {
    throw new Error(`${year} has no ISO week ${number}`);
  }
  return { from: isoDay(monday), to: isoDay(monday + 6 * DAY_MS) };
}

/** "14 to 20 December 2026", "30 November to 6 December 2026". */
export function formatWeek({ from, to }: WeekSpan): string {
  const [day, month] = formatLongDate(from).split(' ');
  const end = formatLongDate(to);
  return end.includes(` ${month} `) ? `${day} to ${end}` : `${day} ${month} to ${end}`;
}

export function weeklyEditionPath(week: string): `/weekly/${string}/` {
  return `/weekly/${week}/`;
}

/** Every edition's route, newest first. */
export const WEEKLY_EDITION_PATHS: readonly `/weekly/${string}/`[] = WEEKLY_EDITIONS.map(({ week }) =>
  weeklyEditionPath(week),
);
