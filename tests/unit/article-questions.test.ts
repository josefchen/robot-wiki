import matter from 'gray-matter';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import AzIndexPage from '@/app/a-z/page';
import { ARTICLE_QUESTIONS_HEADING, questionsForArticles } from '@/data/article-questions';
import { getCitation } from '@/data/citations';
import { articleOutline } from '@/lib/article-outline';
import { buildLlmsFullTxt, buildLlmsTxt } from '@/lib/llms';
import { registryLlmsInput } from '@/lib/llms-registry';
import { inlineCitationIds, resolveReferences } from '@/lib/references';

const input = registryLlmsInput();
const questions = questionsForArticles(input.articles);

describe('article question directory', () => {
  it('serves the same questions and destinations in reading order on the index and in llms.txt', () => {
    const index = new DOMParser().parseFromString(renderToStaticMarkup(AzIndexPage()), 'text/html');
    const section = index.querySelector('nav[aria-labelledby="article-questions"]')!;
    expect(section.querySelector('h2')?.textContent).toBe(ARTICLE_QUESTIONS_HEADING);
    const links = [...section.querySelectorAll('li > a:first-child')].map((a) => ({
      label: a.textContent, href: a.getAttribute('href'),
    }));
    expect(links).toEqual(questions.map(({ label, href }) => ({ label, href })));
    expect(links.map(({ label }) => label)).toEqual([
      expect.stringMatching(/Mars rovers/), expect.stringMatching(/humanoids.*whole-body/),
      expect.stringMatching(/cite.*OpenVLA/), expect.stringMatching(/PACE.*moves/),
      expect.stringMatching(/predicts 16 moves/),
      expect.stringMatching(/System 1 and System 2/), expect.stringMatching(/Physical Intelligence.*download/),
      expect.stringMatching(/GELLO.*cost/),
      expect.stringMatching(/robot arms reach.*return to the same spot/),
      expect.stringMatching(/knowledge insulation.*training steps.*clear a table/),
      expect.stringMatching(/test whether a video world model responds/),
      expect.stringMatching(/world model.*best on a real robot/),
      expect.stringMatching(/hand position of a two-link robot arm/),
      expect.stringMatching(/same cup with its elbow up or down/),
      expect.stringMatching(/LEGATO transfer between robots/),
      expect.stringMatching(/share of a robot dataset sale/),
      expect.stringMatching(/95% success on LIBERO.*camera view/),
      expect.stringMatching(/robot-use agent do/),
      expect.stringMatching(/GPT-6\.3 Astra.*96 points.*2 of 120/),
      expect.stringMatching(/robot counts pickups/),
      expect.stringMatching(/asking a person for help/),
      expect.stringMatching(/two thirds of its cube handoffs/),
      expect.stringMatching(/torque does a robot arm/),
      expect.stringMatching(/MIT Cheetah/),
      expect.stringMatching(/grasp a cup 80%/),
      expect.stringMatching(/language following with knowledge insulation/),
    ]);
    const machineSection = buildLlmsTxt(input).split(`## ${ARTICLE_QUESTIONS_HEADING}\n\n`)[1].split('\n\n')[0];
    expect(machineSection.split('\n')).toEqual(links.map(({ label, href }, i) => {
      const source = section.querySelectorAll('li')[i].querySelector('a + a');
      const example = source ? ` · [${source.textContent}](${source.getAttribute('href')})` : '';
      return `- [${label}](${input.siteUrl}${href})${example}`;
    }));
    const source = section.querySelector('a[href*="eval_gr00t_so100.py"]');
    expect(source?.getAttribute('href')).toContain('1184da1013ceb359f8b0e1801280ae12347396df/');
    const chapter = input.articles.find(article => article.slug === 'hierarchical')!;
    const fullGuide = buildLlmsFullTxt({...input, articles: [chapter]});
    expect(fullGuide.split('\n')).toContain(`[${source?.textContent}](${source?.getAttribute('href')})`);
  });

  it('pairs the humanoid transfer answer with the original task results in the full guide', () => {
    const chapter = input.articles.find(article => article.slug === 'humanoid-wbc')!;
    const lines = buildLlmsFullTxt({ ...input, articles: [chapter] }).split('\n');
    expect(lines).toContain(questions.find(({ href }) => href.startsWith('/rl-sim2real/humanoid-wbc/'))?.answerExcerpt);
    expect(lines).toContain('[HumanPlus results by task](https://arxiv.org/html/2406.10454v1#S8.T5)');
    const answerStart = lines.findIndex(line => line.startsWith('Sources for [How do humanoids'));
    expect(lines[answerStart + 2]).toContain('#ref-humanplus-2024');
    expect(lines[answerStart + 3]).toContain('#ref-asap-2025');
  });

  it.each([
    ['bimanual-manipulation', '2606.11901v2#A1.T4'],
  ])('links the %s answer to the table used for its trial counts', (slug, table) => {
    const chapter = input.articles.find(article => article.slug === slug)!;
    const [question] = questionsForArticles([chapter]);
    const url = `https://arxiv.org/html/${table}`;
    expect(question.source?.url).toBe(url);
    const guide = buildLlmsFullTxt({ ...input, articles: [chapter] });
    const passage = guide.split(`Sources for [${question.label}]`)[1].split('\n\n')[0];
    expect(passage).toContain(question.answerExcerpt);
    expect(passage).toContain(`[${question.source?.label}](${url})`);
  });

  it('lands each question on a published article heading or a cited paper', () => {
    for (const { href } of questions) {
      const [path, fragment] = href.split('#');
      const article = input.articles.find(({ domain, slug }) => path === `/${domain}/${slug}/`)!;
      const { content, data } = matter(article.source);
      const headings = articleOutline(content).map(({ id }) => id);
      const references = resolveReferences(data.citations, inlineCitationIds(content), getCitation)
        .filter(({ furtherReading }) => !furtherReading)
        .map(({ citation }) => `ref-${citation.id}`);
      expect([...headings, ...references], href).toContain(fragment);
    }
  });

  it('drops question links when their articles leave the published registry', () => {
    const articles = input.articles.filter(({ slug }) => slug !== 'vla-models');
    expect(questionsForArticles(articles)).toHaveLength(questions.length - 1);
    expect(buildLlmsTxt({ ...input, articles })).not.toContain('#ref-openvla-2024');
    expect(buildLlmsTxt({ ...input, articles: [] })).not.toContain(ARTICLE_QUESTIONS_HEADING);
  });
});
