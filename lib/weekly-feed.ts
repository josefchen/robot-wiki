import { escapeXml, rssFeed } from '@/lib/feed';
import { SITE_URL } from '@/lib/site';
import { weeklyEditions } from '@/lib/weekly';
import { WEEKLY_PATH, WEEKLY_TITLE } from '@/lib/weekly-paths';

/**
 * One item per finished week. A feed reader keeps the first copy of an item
 * it sees, so a week in progress waits until its Sunday has been checked.
 */
export function buildWeeklyFeed(): string {
  const editions = weeklyEditions().filter(({ complete }) => complete);
  return rssFeed({
    title: WEEKLY_TITLE,
    path: WEEKLY_PATH,
    description: 'The week in robotics: the findings that mattered, what each one does not show, and what to read next.',
    lastBuildDate: editions[0].to,
    items: editions.map(({ dates, to, href, lead }) => ({
      title: `Robotics, ${dates}`,
      date: to,
      url: SITE_URL + href,
      description: lead
        .map((row) => `<p>${escapeXml(row.what)} ${escapeXml(row.means)}. ${escapeXml(row.doesNotMean)}.</p>`)
        .join(''),
    })),
  });
}
