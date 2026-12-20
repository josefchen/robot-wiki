import { DOMAIN_META, publishedModules } from '@/data/modules';
import { CHANGES_PATH, changeRows } from '@/lib/changes-page';
import { articleDateModified, articleDatePublished } from '@/lib/content-dates';
import { moduleDatePublished } from '@/lib/module-source';
import { HOME_SEO_DESCRIPTION } from '@/lib/seo';
import { SITE_URL } from '@/lib/site';

export function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function rssDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00.000Z`).toUTCString();
}

type Item = {
  title: string;
  url: string;
  description: string;
  date: string;
  category?: string;
  guid?: string;
};

export function rssFeed(channel: {
  title: string;
  path: string;
  description: string;
  lastBuildDate: string;
  items: Item[];
}): string {
  const link = SITE_URL + channel.path;
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escapeXml(channel.title)}</title>`,
    `    <link>${link}</link>`,
    `    <description>${escapeXml(channel.description)}</description>`,
    '    <language>en</language>',
    `    <lastBuildDate>${rssDate(channel.lastBuildDate)}</lastBuildDate>`,
    `    <atom:link href="${link}feed.xml" rel="self" type="application/rss+xml" />`,
    ...channel.items.flatMap(({ title, url, guid, description, category, date }) => [
      '    <item>',
      `      <title>${escapeXml(title)}</title>`,
      `      <link>${escapeXml(url)}</link>`,
      `      <guid isPermaLink="${guid === undefined}">${escapeXml(guid ?? url)}</guid>`,
      `      <description>${escapeXml(description)}</description>`,
      ...(category ? [`      <category>${escapeXml(category)}</category>`] : []),
      `      <pubDate>${rssDate(date)}</pubDate>`,
      '    </item>',
    ]),
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}

// The feed carries the dates each article's meta tags and JSON-LD carry: an
// item's pubDate is its datePublished, and lastBuildDate is the newest
// dateModified among the items.
export function buildFeed(): string {
  const entries = publishedModules()
    .map((entry, registryIndex) => ({
      entry,
      registryIndex,
      published: articleDatePublished(
        entry.domain,
        entry.slug,
        moduleDatePublished(entry.domain, entry.slug),
      ),
      modified: articleDateModified(entry.domain, entry.slug),
    }))
    .sort(
      (a, b) =>
        b.published.localeCompare(a.published) ||
        a.registryIndex - b.registryIndex,
    );

  const lastBuildDate = entries
    .map(({ modified }) => modified)
    .reduce((newest, date) => (date > newest ? date : newest));
  return rssFeed({
    title: 'Robot Wiki',
    path: '/',
    description: HOME_SEO_DESCRIPTION,
    lastBuildDate,
    items: entries.map(({ entry, published }) => ({
      title: entry.title,
      url: `${SITE_URL}/${entry.domain}/${entry.slug}/`,
      description: entry.summary,
      category: DOMAIN_META[entry.domain].name,
      date: published,
    })),
  });
}

export function buildChangesFeed(): string {
  const rows = changeRows();
  return rssFeed({
    title: 'Robot Wiki article updates',
    path: CHANGES_PATH,
    description: 'Editor’s notes on new articles and revisions to existing guides.',
    lastBuildDate: rows[0].date,
    items: rows.map(({ title, date, note, href }) => ({
      title,
      date,
      description: note,
      url: SITE_URL + href,
      // One note per article per UTC day. Inserting a note must not republish older items.
      guid: `${SITE_URL}${href}#update-${date}`,
    })),
  });
}
