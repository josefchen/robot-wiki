import MiniSearch from 'minisearch';
import { EXPLAINER_WORDS } from '../components/explainers/words.ts';
import { questionsForArticles } from '../data/article-questions.ts';
import type { GuideLibrary } from './guide-sections.ts';
import { SITE_URL } from './site.ts';
import { wikiSearchSubject } from './wiki-search-subject.ts';

const fillers = new Set('a an and are as at be by can did do does for from how i in is it its many mean of on or the this to was were what when where which why with'.split(' '));

function terms(value: string) {
  return (value.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter(word => !fillers.has(word));
}

export function buildGuideSearch(library: GuideLibrary) {
  const index = new MiniSearch({
    fields: ['heading', 'guide', 'question', 'text', 'papers'],
    tokenize: terms,
  });
  const documents = new Map<string, {
    id: string;
    title: string;
    url: string;
    text: string;
    metadata: { reviewed?: string; license: string };
  }>();
  const exact = new Map<string, string>();
  const phrase = (q: string) => terms(q).join(' ');
  // Name the guide a lesson leads to as its page does today.
  const guideTitles = new Map(library.guides.map(({ title, url }) => [new URL(url).pathname, title]));
  for (const [key, lesson] of Object.entries(EXPLAINER_WORDS)) {
    const id = '/how-robots-work/#' + key;
    const { question: title, concept, steps } = lesson;
    const guide = guideTitles.get(concept.href.split('#')[0]) ?? concept.article;
    const text = steps.join('\n') + '\n\nFurther reading: ' + guide + ' ' + SITE_URL + concept.href;
    documents.set(id, { id, title, url: SITE_URL + id, text, metadata: { license: library.license } });
    index.add({ id, heading: title, guide: 'How robots work', question: '', text, papers: '' });
    exact.set(phrase(title), id);
    if (key === 'arm') {
      for (const alias of ['learn robotics', 'robotics for beginners', 'learn robotics without hardware']) {
        exact.set(phrase(alias), id);
      }
    }
  }
  for (const guide of library.guides) {
    const [, domain, slug] = new URL(guide.url).pathname.split('/');
    const questions = questionsForArticles([{ domain, slug }]);
    for (const section of guide.sections) {
      const { url, sources, text } = section;
      if (!url.startsWith(SITE_URL + '/') || !text) throw new Error('Unusable guide section');
      const id = url.slice(SITE_URL.length);
      if (url === guide.url) {
        exact.set(phrase(slug), id);
        exact.set(phrase(guide.title), id);
        if (slug === 'robot-learning-roadmap') exact.set('robot learning', id);
      }
      const title = url === guide.url ? guide.title : guide.title + ' — ' + section.title;
      const question = questions.filter(q => q.href === id)
        .flatMap(q => [q.label, ...(q.searchPhrases ?? [])]).join(' ');
      const references = sources.map((s, i) => '[' + (i + 1) + '] ' + s.title + ' ' + s.url);
      documents.set(id, {
        id, title, url,
        text: references.length ? text + '\n\nSources\n' + references.join('\n')
          : text + '\n\nNo sources were extracted for this section.',
        metadata: { reviewed: guide.reviewed, license: library.license },
      });
      index.add({
        id, heading: section.title, guide: guide.title, question, text,
        papers: sources.map(s => s.url.match(/arxiv\.org\/(?:abs|html|pdf)\/([\d.]+)/)?.[1]).join(' '),
      });
    }
  }

  return {
    search(query: string) {
      const subject = wikiSearchSubject(query);
      const key = phrase(subject);
      const preferred = exact.get(key) ?? exact.get(key.replace(/^robot(ic|ics)? /, ''));
      const hits = index.search(subject, {
        boost: { heading: 3, question: 3, guide: 3, papers: 3 },
      });
      // Rank passages covering more of the question ahead of isolated high-scoring words.
      const score = (hit: typeof hits[number]) => hit.score * Math.sqrt(hit.queryTerms.length);
      hits.sort((a, b) => score(b) - score(a));
      const ids = new Set<string>(preferred ? [preferred] : []);
      for (const hit of hits) {
        if (score(hit) < score(hits[0]) / 5) break;
        ids.add(hit.id);
        if (ids.size === 6) break;
      }
      const results = [...ids].map(key => {
        const { id, title, url } = documents.get(key)!;
        return { id, title, url };
      });
      return { results };
    },
    // Resolve only IDs in this snapshot. Never accept a URL or file path to load.
    fetch(id: string) {
      return documents.get(id);
    },
  };
}

export type GuideSearch = ReturnType<typeof buildGuideSearch>;
