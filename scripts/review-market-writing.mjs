import { JSDOM } from 'jsdom';

const publishers = [
  ['Slow Ventures', 'https://snailmail.slow.co/sitemap.xml', '/p/'],
  ['Yoni Rechtman (99% Derisible)', 'https://99d.substack.com/feed', '/p/'],
  ['Shelby Newsad (Compound)', 'https://shelbyann.substack.com/feed', '/p/'],
  ['Sam Lessin', 'https://wlessin.com/sitemap.xml', '/newsletters/'],
  ['Core Matter', 'https://read.corematter.com/feed', '/p/'],
  ['Field Motion', 'https://www.fieldmotion.ai/sitemap-blog.xml', '/blog/'],
  ['Perceptron', 'https://www.perceptron.inc/sitemap.xml', '/blog/'],
  ['Essence Venture Capital', 'https://essencevc.beehiiv.com/sitemap.xml', '/p/'],
  ['Stellaris Venture Partners', 'https://www.stellarisvp.com/sitemap.xml', '/blog/'],
  ['Kinetic Blocks', 'https://www.kineticblocks.com/newsletter', '/newsletter/', 'html'],
  ['Mecka', 'https://www.mecka.ai/sitemap.xml', '/blog/'],
  ['Mecka announcements', 'https://www.mecka.ai/news', null, 'announcements'],
  ['XDOF', 'https://www.xdof.ai/sitemap.xml', '/blog/'],
];

// Mecka links some announcements directly to a founder's post or a publication.
// Those destinations never appear in the blog sitemap.
function announcementLinks(document, index) {
  const entries = [];
  for (const link of document.querySelectorAll('main a[href]')) {
    if (link.querySelector('.kind')?.textContent.trim() !== 'Announcement') continue;
    const title = link.querySelector('h2, h3')?.textContent.trim();
    const dateInIndex = link.querySelector('time')?.getAttribute('datetime');
    const url = new URL(link.getAttribute('href'), index);
    if (title && dateInIndex && url.protocol === 'https:') entries.push({ url: url.href, title, dateInIndex });
  }
  return entries;
}

function articleLinks(document, index, prefix, html) {
  const entries = [];
  for (const node of document.querySelectorAll(html ? 'article' : 'item, url')) {
    const headline = node.querySelector(html ? 'h3 a[href]' : 'title');
    const href = html ? headline?.getAttribute('href') : node.querySelector('link, loc')?.textContent.trim();
    if (!href) continue;
    const url = new URL(href, index);
    if (url.origin !== new URL(index).origin || !url.pathname.startsWith(prefix)) continue;
    const date = html ? node.querySelector('time')?.getAttribute('datetime') : node.querySelector('pubDate, lastmod')?.textContent;
    entries.push({ url: url.href, title: headline?.textContent.trim() || null, dateInIndex: date?.trim() || null });
  }
  return entries;
}

// Retain all new titles. A title such as "Shovels become miners" can introduce
// evidence about data buyers without mentioning the word data.
export async function checkMarketWriting(previous, at, read) {
  return Promise.all(publishers.map(async ([publisher, index, prefix, format]) => {
    const lastVerified = previous?.find(p => p.index === index)?.lastVerified ?? null;
    let dom;
    try {
      const announcements = format === 'announcements';
      const html = format === 'html' || announcements;
      dom = new JSDOM(await read(index), { contentType: html ? 'text/html' : 'text/xml' });
      const entries = announcements
        ? announcementLinks(dom.window.document, index)
        : articleLinks(dom.window.document, index, prefix, html);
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
