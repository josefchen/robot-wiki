import matter from 'gray-matter';
import { describe, expect, it } from 'vitest';
import { questionsForArticles } from '@/data/article-questions';
import { articleOutline } from '@/lib/article-outline';
import { buildLlmsFullTxt, type LlmsArticle } from '@/lib/llms';
import { articlePassages } from '@/lib/llms-passages';
import { registryLlmsInput } from '@/lib/llms-registry';

const input = registryLlmsInput();
const full = buildLlmsFullTxt(input);

describe('question sources in llms-full.txt', () => {
  it('resolves every published outline fragment to the corresponding passage in source order', () => {
    for (const article of input.articles) {
      const { content } = matter(article.source);
      const { sections, forFragment } = articlePassages(content);
      const outline = articleOutline(content);
      expect(sections, article.slug).toHaveLength(outline.length);
      for (const [index, heading] of outline.entries()) {
        expect(forFragment(heading.id), `${article.slug}#${heading.id}`).toBe(sections[index]);
      }
    }
  });

  it('connects the published answers to their primary sources, preserving the selected source versions', () => {
    const ids = [
      ['enav-perseverance-2026'], ['asap-2025'], ['openvla-2024'], ['pace-2026'],
      ['zhang-chunking-exploration-2025', 'act-aloha-2023'],
      ['helix-2025'], ['openpi-repo-2024'],
      ['gello-assembly-guide', 'gello-2023'], ['trossen-widowx-ai-2026', 'trossen-wxai-docs-2026'],
      ['knowledge-insulation-paper-2025'], ['worldsimprobe-2026'], ['veo-world-simulator-2025', 'worldgym-2025'],
      ['hauser-planar-kinematics'], ['modern-robotics-2017', 'hauser-planar-inverse'],
      ['legato-2025'],
      ['roboticscenter-seller-terms', 'ay-robots-sourcing', 'ay-robots-earnings'],
      ['libero-plus-cvpr-2026'],
      ['robot-harness-study-2026', 'orchestrating-policies-2026'],
      ['aa-robotics-2026', 'aa-robotics-astra-2026', 'six-easy-tasks-2026', 'six-easy-runs-2026'],
      ['clock-memory-2026', 'robomme-2026'], ['knowing-when-to-yield-2026'], ['duobench-2026'],
    ];
    const questions = questionsForArticles(input.articles);
    // A reader that only downloads the start of the digest can still follow every question.
    const sourceGuide = full.slice(0, full.indexOf('\n## '));
    expect(questions).toHaveLength(ids.length);
    for (const [i, { href, label }] of questions.entries()) {
      const block = sourceGuide.split(`Sources for [${label}](${input.siteUrl}${href})\n`)[1]
        .split(/\n(?:Sources for |\[All references for this article\])/)[0];
      for (const id of ids[i]) {
        const source = input.citation(id)!;
        const note = `${input.siteUrl}${href.split('#')[0]}#ref-${id}`;
        expect(block).toContain(`- [${source.label}](${note}). [${source.title}](${source.url})`);
      }
      expect(full).toContain(`[All references for this article](${input.siteUrl}${href.split('#')[0]}#references-heading)`);
    }
  });

  it('keeps the LIBERO-Plus answer on the published table, separate from the earlier preprint', () => {
    const guide = full.slice(0, full.indexOf('\n## '));
    const block = guide.split('Sources for [Does 95% success on LIBERO')[1].split('[All references for this article]')[0];
    expect(block).toContain('OpenVLA-OFT scored 56.4% and UniVLA 1.8%');
    expect(block).toContain('46.2% to 31.9%');
    expect(block).toContain('CVPR_2026_paper.pdf#page=5');
    expect(block).not.toContain('59.7%');
    expect(block).not.toContain('arxiv.org/abs/2510.13626');
  });

  it('separates simulated cross-robot transfer from the human demonstrations used on Panda', () => {
    const guide = full.slice(0, full.indexOf('\n## '));
    const block = guide.split('Sources for [What did LEGATO transfer between robots?]')[1].split('[All references for this article]')[0];
    expect(block).toMatch(/robot-to-robot test ran in simulation.*physical Panda arm.*human demonstrations.*16 of 20/);
    expect(block).toContain('https://arxiv.org/html/2411.03682v3#S4.SS5');
    expect(full.split('## Learning Across Robots\n')[1].split('\n## ')[0]).toMatch(/16 of 20.*13 of 20.*14 of 20/);
  });

  it('distinguishes the calculated position from the joint limit in the two arm answers', () => {
    const guide = full.slice(0, full.indexOf('\n## '));
    const forward = guide.split('Sources for [How do you calculate the hand position')[1].split('Sources for [')[0];
    const inverse = guide.split('Sources for [Can a robot reach the same cup')[1].split('[All references for this article]')[0];
    expect(forward).toContain('1.30 units right');
    expect(forward).toContain('Kinematics.html#Canonical-examples');
    expect(inverse).toContain('−14.9°');
    expect(inverse).toContain('InverseKinematics.html#2R-manipulator');
  });

  it('keeps task points and binary outcomes beside their own sources in the article digest', () => {
    const facts = full.split('\n## Agentic Robotics\n')[1].split('\n## ')[0].split('\n');
    expect(facts).toContainEqual(expect.stringMatching(/AA-Robotics.*96 points out of 100.*79.*ArtificialAnlys\/status/));
    expect(facts).toContainEqual(expect.stringMatching(/Bottle trials 10 and 17.*120 attempts.*robocurve\.org\/all-runs/));
  });

  it('keeps the base weights and the DROID example beside the openpi table link', () => {
    const guide = full.slice(0, full.indexOf('\n## '));
    const block = guide.split('Sources for [Which Physical Intelligence models can I download?]')[1]
      .split('[All references for this article]')[0];
    expect(block).toContain('pi05_base');
    expect(block).toContain('pi05_droid');
    expect(block).toContain('[Base model checkpoints in openpi](https://github.com/Physical-Intelligence/openpi#base-models)');
  });

  it('cites the seller agreement, dataset fee and payout terms separately', () => {
    const market = input.articles.find((article) => article.slug === 'data-market')!;
    const guide = buildLlmsFullTxt({ ...input, articles: [market] });
    const block = guide.split('Sources for [What share')[1].split('[All references for this article]')[0];
    expect(block.split('\n').filter((line) => line.startsWith('- ['))).toHaveLength(3);
    expect(block).toContain('https://www.roboticscenter.ai/marketplace/sell');
    expect(block).toContain('https://www.ay-robots.com/data-sourcing');
    expect(block).toContain('https://www.ay-robots.com/compute-for-data');
    expect(block).not.toContain('Robotics Data is a Broken Business');
    const source = market.source.replace('<Cite id="roboticscenter-seller-terms" />', '');
    expect(() => buildLlmsFullTxt({ ...input, articles: [{ ...market, source }] })).toThrow(/question source .* missing from/);
  });

  const chunking = input.articles.find((a) => a.slug === 'action-chunking')!;
  it('pairs the execution horizon with Zhang’s tool-hanging figure rather than the ACT curve', () => {
    const guide = full.slice(0, full.indexOf('\n## '));
    const block = guide.split('Sources for [If a robot predicts 16 moves')[1].split('[All references for this article]')[0];
    expect(block).toMatch(/predict 16 and execute just one.*tool-hanging simulation.*36%.*62%.*44%/);
    expect(block).toContain('https://arxiv.org/html/2507.09061v5#S3.F5');
    expect(block).not.toContain('pace-2026');
  });
  const arms = input.articles.find((a) => a.slug === 'research-arms-compared')!;

  it('prints the current reach from the selected row next to each manufacturer source', () => {
    const store = input.citation('trossen-widowx-ai-2026')!.url;
    const manual = input.citation('trossen-wxai-docs-2026')!.url;
    const table = `${input.siteUrl}/data-hardware/research-arms-compared/#mechanics`;
    expect(full).toContain([
      'WidowX AI reach', '',
      '| Manufacturer source | Reported reach | Original URL |', '| --- | --- | --- |',
      `| Store page | 700 mm | ${store} |`, `| Technical specifications | 769 mm | ${manual} |`, '',
      `Robot Wiki comparison table — ${table}`,
    ].join('\n'));

    const render = (source: string) => buildLlmsFullTxt({ ...input, articles: [{ ...arms, source }] });
    const cell = '700 mm (store), 769 mm (docs)';
    const changed = arms.source.replace(cell, '0.8 m (docs), 710 mm (store)');
    expect(render(changed)).toContain(`| Store page | 710 mm | ${store} |\n| Technical specifications | 0.8 m | ${manual} |`);
    expect(() => render(arms.source.replace(cell, '700 mm'))).toThrow(/cannot pair/);
    expect(() => render(arms.source.replace('<Cite id="trossen-wxai-docs-2026" />', ''))).toThrow(/cannot pair/);
  });

  const article = (source: string): LlmsArticle => ({
    ...chunking,
    source: [
      '---',
      'citations: [pace-2026, asap-2025, zhang-chunking-exploration-2025, act-aloha-2023]',
      '---',
      'A timing study asks when to plan again.',
      '## Can chunks limit error?',
      'The separate execution study <Cite id="zhang-chunking-exploration-2025" /> and ACT <Cite id="act-aloha-2023" />.',
      source,
    ].join('\n\n'),
  });
  const section = '## Chunk size trades error against reaction time';

  it('keeps cited sources from that passage only, skips sample code and prints a repeated source once', () => {
    const fixture = article([
      '```md', section, '<Cite id="asap-2025" />', '````',
      '~~~md', section, '<Cite id="asap-2025" />', '~~~~',
      section, 'The study <Cite id="pace-2026" /> is cited twice <Cite id=\'pace-2026\' />.',
      'An example of markup is `<Cite id="asap-2025" />`.',
      '##', 'An untitled section cites <Cite id="asap-2025" />.',
      '## A different experiment', 'Another lab <Cite id="asap-2025" />.',
    ].join('\r\n'));
    const block = buildLlmsFullTxt({ ...input, articles: [fixture] }).split('Sources for ')[1];
    expect(block.match(/2606\.00537v3/g)).toHaveLength(1);
    expect(block).not.toContain(input.citation('asap-2025')!.url);
  });

  it('reports a missing passage or unresolved citation and omits the section from other articles', () => {
    const render = (body: string) => buildLlmsFullTxt({ ...input, articles: [article(body)] });
    expect(() => render('## Elsewhere\nNo study here.')).toThrow(/no cited source/);
    // A short delimiter inside a longer fence makes the legacy rail miss the real heading.
    const ambiguous = ['````md', '```', '````', section, 'A study <Cite id="pace-2026" />.'];
    expect(() => render(ambiguous.join('\r\n'))).toThrow(/no cited source/);
    expect(() => render(section + '\nA study <Cite id="unknown" />.')).toThrow(/unresolved citation "unknown"/);
    const other = { ...article(section + '\nNothing to cite.'), slug: 'unlisted-article' };
    expect(buildLlmsFullTxt({ ...input, articles: [other] })).not.toContain('Sources for ');
  });

  it('binds repeated titles to the exact anchor, including suffixes shared with lower-level headings', () => {
    const body = ['### Same', '## Same', 'First.', '## Same', 'Second.'].join('\n');
    const { forFragment } = articlePassages(body);
    expect(forFragment('same')).toBeUndefined();
    expect(forFragment('same-1')?.lines).toEqual(['## Same', 'First.']);
    expect(forFragment('same-2')?.lines).toEqual(['## Same', 'Second.']);
  });
});
