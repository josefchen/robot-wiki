import { NOW_AS_OF, type Development } from '@/data/now';
import { toCsv } from '@/lib/csv';
import { escapeXml, rssFeed } from '@/lib/feed';
import { developmentId, developmentsNewestFirst } from '@/lib/now';
import { NOW_PATH, NOW_TITLE } from '@/lib/now-page';
import { SITE_URL } from '@/lib/site';

function permalink(row: Development) {
  return `${SITE_URL}${NOW_PATH}#${developmentId(row)}`;
}

function htmlLink(url: string, label: string) {
  return `<a href="${escapeXml(url)}">${escapeXml(label)}</a>`;
}

// RSS descriptions carry HTML. Escape text here, then the whole HTML string as XML in rssFeed.
export function buildDevelopmentsFeed(): string {
  return rssFeed({
    title: NOW_TITLE,
    path: NOW_PATH,
    description: 'Robot research, field trials and company news, with the evidence and limits of each result.',
    lastBuildDate: NOW_AS_OF,
    items: developmentsNewestFirst().map(row => {
      const sources = [row, ...(row.alsoCited ?? [])].map(source =>
        htmlLink(source.sourceUrl, source.sourceTitle) + (source.sourceType === 'reported' ? ' (reported)' : ''),
      );
      return {
        title: row.what,
        date: row.date,
        category: row.area,
        url: permalink(row),
        description: [
          `<p>${escapeXml(row.means)}.</p>`,
          `<p>${escapeXml(row.doesNotMean)}.</p>`,
          `<p>${sources.join('<br>')}</p>`,
          row.reading ? `<p>${htmlLink(SITE_URL + row.reading.href, row.reading.label)}</p>` : '',
        ].join(''),
      };
    }),
  });
}

// One row per development, even when different sources support different parts of the claim.
function sourceSlots(rows: readonly Development[]): number[] {
  const extraSources = Math.max(0, ...rows.map(row => row.alsoCited?.length ?? 0));
  return Array.from({ length: extraSources + 1 }, (_, i) => i);
}

export function developmentsCsvColumns(rows = developmentsNewestFirst()): string[] {
  return [
    'date', 'area', 'finding', 'interpretation', 'limitation', 'permalink',
    'lesson', 'lesson_url',
    ...sourceSlots(rows).flatMap(i => [`source_${i + 1}_type`, `source_${i + 1}_title`, `source_${i + 1}_url`]),
  ];
}

export function buildDevelopmentsCsv(rows = developmentsNewestFirst()): string {
  const slots = sourceSlots(rows);
  const records = rows.map(row => {
    const sources = [row, ...(row.alsoCited ?? [])];
    return [
      row.date, row.area, row.what, row.means + '.', row.doesNotMean + '.', permalink(row),
      row.reading?.label ?? '', row.reading ? SITE_URL + row.reading.href : '',
      ...slots.flatMap(i => {
        const source = sources[i];
        return source ? [source.sourceType, source.sourceTitle, source.sourceUrl] : ['', '', ''];
      }),
    ];
  });
  return toCsv([developmentsCsvColumns(rows), ...records]);
}
