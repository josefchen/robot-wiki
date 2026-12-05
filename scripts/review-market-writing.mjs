import { JSDOM } from 'jsdom';

const publishers = [
  ['Slow Ventures', 'https://snailmail.slow.co/sitemap.xml', '/p/'],
  ['Sam Lessin', 'https://wlessin.com/sitemap.xml', '/newsletters/'],
  ['Core Matter', 'https://read.corematter.com/feed', '/p/'],
  ['Essence Venture Capital', 'https://essencevc.beehiiv.com/sitemap.xml', '/p/'],
  ['Stellaris Venture Partners', 'https://www.stellarisvp.com/sitemap.xml', '/blog/'],
];

// Retain all new titles. A title such as "Shovels become miners" can introduce
// evidence about data buyers without mentioning the word data.
export async function checkMarketWriting(previous, at, read) {
  return Promise.all(publishers.map(async ([publisher, index, prefix]) => {
    const lastVerified = previous?.find(p => p.index === index)?.lastVerified ?? null;
    let dom;
    try {
      dom = new JSDOM(await read(index), { contentType: 'text/xml' });
      const entries = [];
      for (const node of dom.window.document.querySelectorAll('item, url')) {
        const href = node.querySelector('link, loc')?.textContent.trim();
        if (!href) continue;
        const url = new URL(href);
        if (url.origin !== new URL(index).origin || !url.pathname.startsWith(prefix)) continue;
        entries.push({ url: url.href, title: node.querySelector('title')?.textContent.trim() || null,
          dateInIndex: node.querySelector('pubDate, lastmod')?.textContent.trim() || null });
      }
      if (!entries.length) throw new Error('No article links found in the publisher index');
      const prior = new Map(lastVerified?.entries.map(entry => [entry.url, entry]));
      const changes = lastVerified ? entries.filter(entry => {
        const old = prior.get(entry.url);
        return !old || old.title !== entry.title || old.dateInIndex !== entry.dateInIndex;
      }) : [];
      return { publisher, index, status: lastVerified ? 'checked' : 'baseline', changes, lastVerified: { at, entries } };
    } catch (error) {
      return { publisher, index, status: 'unverified', detail: error.message, lastVerified };
    } finally {
      dom?.window.close();
    }
  }));
}
