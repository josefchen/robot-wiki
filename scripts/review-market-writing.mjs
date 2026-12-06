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
  ['XDOF', 'https://www.xdof.ai/sitemap.xml', '/blog/'],
];

// Retain all new titles. A title such as "Shovels become miners" can introduce
// evidence about data buyers without mentioning the word data.
export async function checkMarketWriting(previous, at, read) {
  return Promise.all(publishers.map(async ([publisher, index, prefix, format]) => {
    const lastVerified = previous?.find(p => p.index === index)?.lastVerified ?? null;
    let dom;
    try {
      const html = format === 'html';
      dom = new JSDOM(await read(index), { contentType: html ? 'text/html' : 'text/xml' });
      const entries = [];
      for (const node of dom.window.document.querySelectorAll(html ? 'article' : 'item, url')) {
        const headline = node.querySelector(html ? 'h3 a[href]' : 'title');
        const href = html ? headline?.getAttribute('href') : node.querySelector('link, loc')?.textContent.trim();
        if (!href) continue;
        const url = new URL(href, index);
        if (url.origin !== new URL(index).origin || !url.pathname.startsWith(prefix)) continue;
        const date = html ? node.querySelector('time')?.getAttribute('datetime') : node.querySelector('pubDate, lastmod')?.textContent;
        entries.push({ url: url.href, title: headline?.textContent.trim() || null, dateInIndex: date?.trim() || null });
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
