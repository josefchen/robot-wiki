import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import GlossaryPage from '@/app/glossary/page';
import { articleOutline } from '@/lib/article-outline';
import { GLOSSARY, getTerm, glossaryTermsAlphabetical } from '@/data/glossary';
import { glossaryTermSchema } from '@/data/schemas/glossary';
import { getCitation } from '@/data/citations';
import { modules } from '@/data/modules';
import { inlineTermIds } from '@/lib/glossary';
import { moduleBody } from '@/lib/references';
import { glossaryMatcher } from '@/lib/rehype-glossary-links.mjs';

describe('glossaryTermSchema', () => {
  const valid = {
    id: 'action-chunking',
    term: 'action chunking',
    definition:
      'Predicting a sequence of future actions in one inference instead of a single action per timestep.',
    citations: ['act-aloha-2023'],
  };

  it('accepts a fully cited definition', () => {
    expect(glossaryTermSchema.safeParse(valid).success).toBe(true);
  });

  it('REJECTS a definition with no citation id (uncited definitions are banned)', () => {
    const result = glossaryTermSchema.safeParse({ ...valid, citations: [] });
    expect(result.success).toBe(false);
  });

  it('rejects a missing citations field entirely', () => {
    const withoutCitations: Record<string, unknown> = { ...valid };
    delete withoutCitations.citations;
    expect(glossaryTermSchema.safeParse(withoutCitations).success).toBe(false);
  });

  it('rejects a non-kebab-case id', () => {
    expect(
      glossaryTermSchema.safeParse({ ...valid, id: 'Action Chunking' }).success,
    ).toBe(false);
  });

  it('rejects an empty term or definition', () => {
    expect(glossaryTermSchema.safeParse({ ...valid, term: '' }).success).toBe(false);
    expect(
      glossaryTermSchema.safeParse({ ...valid, definition: '' }).success,
    ).toBe(false);
  });
});

describe('GLOSSARY coverage', () => {
  // Raised batch by batch as terms land; the target is 25+.
  it('covers the recurring jargon: at least 25 cited terms', () => {
    expect(GLOSSARY.length).toBeGreaterThanOrEqual(25);
  });

  it('covers the recurring jargon harvested from published articles', () => {
    const required = [
      'knowledge-insulation',
      'real-time-chunking',
      'hierarchical-policy',
      'open-x-embodiment',
      'teleoperation',
      'success-rate',
      'ppo',
      'parallel-simulation',
      'reward-shaping',
      'whole-body-control',
      'legged-locomotion',
      'mpc',
    ];
    for (const id of required) {
      expect(getTerm(id), `missing glossary term ${id}`).toBeDefined();
    }
  });

  it('every entry passes the schema', () => {
    for (const term of GLOSSARY) {
      const result = glossaryTermSchema.safeParse(term);
      expect(result.success, `${term.id}: ${result.error?.message ?? ''}`).toBe(true);
    }
  });

  it('term ids are unique', () => {
    const ids = GLOSSARY.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every cited source resolves to the citation registry', () => {
    for (const term of GLOSSARY) {
      expect(term.citations.length).toBeGreaterThan(0);
      for (const id of term.citations) {
        expect(getCitation(id), `${term.id} cites unknown source ${id}`).toBeDefined();
      }
    }
  });

  it('definitions are real sentences, not placeholders', () => {
    for (const term of GLOSSARY) {
      expect(term.definition.length).toBeGreaterThan(40);
      expect(term.definition.trim().endsWith('.')).toBe(true);
      expect(term.definition.toLowerCase()).not.toContain('tbd');
    }
  });

  it('glossaryTermsAlphabetical sorts by display term', () => {
    const sorted = glossaryTermsAlphabetical();
    const names = sorted.map((t) => t.term);
    expect([...names].sort((a, b) => a.localeCompare(b))).toEqual(names);
    expect(sorted).toHaveLength(GLOSSARY.length);
  });

  it('getTerm resolves by id and returns undefined for unknown ids', () => {
    expect(getTerm(GLOSSARY[0].id)?.id).toBe(GLOSSARY[0].id);
    expect(getTerm('no-such-term')).toBeUndefined();
  });
});

describe('terms with their own guide', () => {
  const guided = GLOSSARY.filter((term) => term.guide);

  it.each(guided.map((term) => [term.id, term] as const))(
    '%s: the guide opens by naming the exact term',
    (_id, term) => {
      const source = readFileSync(join(process.cwd(), 'content', `${term.guide!.slice(1, -1)}.mdx`), 'utf8');
      const paragraph = moduleBody(source)
        .split(/\n\s*\n/)
        .map((block) => block.trim())
        .find((block) => block && !/^(?:import |<(?:Image|div|span)\b)/.test(block))!;
      const sentence = paragraph
        .replace(/<[^>]+>/g, '')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .split(/(?<=[.?!])\s/)[0];
      // "vision-language-action (VLA) model" names the term with its
      // abbreviation in the middle; "(SLAM)" names it by the abbreviation.
      const readings = [sentence, sentence.replace(/\s*\([^)]*\)/g, '')];
      const named = readings.some((text) =>
        glossaryMatcher(term.term).some((matcher) => text.search(matcher!) >= 0));
      expect(named, `${term.guide} opens: ${sentence}`).toBe(true);
    },
  );

  it('gives each guide to one term', () => {
    const guides = guided.map((term) => term.guide);
    expect(new Set(guides).size).toBe(guides.length);
  });

  it('shows the guide on the glossary entry, by its title', () => {
    const page = new DOMParser().parseFromString(renderToStaticMarkup(GlossaryPage()), 'text/html');
    for (const term of GLOSSARY) {
      const links = [...page.getElementById(term.id)!.querySelectorAll('a')]
        .filter((link) => link.textContent!.startsWith('Guide: '));
      const guide = modules.find((m) => `/${m.domain}/${m.slug}/` === term.guide);
      expect(links.map((link) => link.textContent)).toEqual(guide ? [`Guide: ${guide.title}`] : []);
      if (guide) expect(links[0].getAttribute('href')?.replace(/\/?$/, '/')).toBe(term.guide);
    }
  });
});

describe('inlineTermIds', () => {
  it('parses paired and self-closing Term elements, deduped in first-use order', () => {
    const body =
      'A <Term id="covariate-shift">covariate shift</Term> appears, then ' +
      '<Term id="action-chunking" /> and <Term id=\'covariate-shift\'>again</Term>.';
    expect(inlineTermIds(body)).toEqual(['covariate-shift', 'action-chunking']);
  });

  it('ignores Term syntax inside code spans and fenced code blocks', () => {
    const body = [
      'Real <Term id="forward-kinematics">forward kinematics</Term> here.',
      '`<Term id="fake-inline" />`',
      '```',
      '<Term id="fake-fenced" />',
      '```',
    ].join('\n');
    expect(inlineTermIds(body)).toEqual(['forward-kinematics']);
  });
});

describe('inline term ids across published articles', () => {
  it('every <Term> used in a published module resolves to a glossary entry', () => {
    const published = modules.filter((m) => m.status === 'published');
    expect(published.length).toBeGreaterThan(0);
    for (const m of published) {
      const source = readFileSync(
        join(process.cwd(), 'content', m.domain, `${m.slug}.mdx`),
        'utf8',
      );
      for (const id of inlineTermIds(moduleBody(source))) {
        expect(getTerm(id), `${m.domain}/${m.slug} uses unknown term "${id}"`).toBeDefined();
      }
    }
  });
});

it.each([
  {
    id: 'inverse-kinematics', label: 'How does a robot arm reach a cup?',
    route: '/classical/kinematics', fragment: 'inverse-kinematics-has-many-answers-or-none',
    sourceId: 'modern-robotics-2017', sourceUrl: 'https://hades.mech.northwestern.edu/index.php/Modern_Robotics',
  },
  {
    id: 'whole-body-control', label: 'Which controllers ran on real humanoids?',
    route: '/rl-sim2real/humanoid-wbc', fragment: 'trackers-reached-real-humanoids-in-2024',
    sourceId: 'h2o-2024', sourceUrl: 'https://arxiv.org/abs/2403.04436',
  },
  {
    id: 'action-chunking', label: 'Which moves can the robot still change?',
    route: '/manipulation/action-chunking', fragment: 'overlapping-chunks-are-averaged-or-inpainted',
    sourceId: 'act-aloha-2023', sourceUrl: 'https://arxiv.org/abs/2304.13705',
  },
])('links $id to its worked section and keeps its original source', ({ id, label, route, fragment, sourceId, sourceUrl }) => {
  const rendered = new DOMParser().parseFromString(renderToStaticMarkup(GlossaryPage()), 'text/html');
  const entry = rendered.getElementById(id)!;
  const term = getTerm(id)!;
  expect(entry.querySelector('[data-glossary-definition]')?.textContent).toBe(term.definition);
  const link = Array.from(entry.querySelectorAll('a')).find((anchor) => anchor.textContent === label)!;
  expect(link.pathname.replace(/\/$/, '')).toBe(route);
  expect(link.hash).toBe('#' + fragment);
  const source = readFileSync(join(process.cwd(), 'content', route.slice(1) + '.mdx'), 'utf8');
  expect(articleOutline(moduleBody(source)).map((heading) => heading.id)).toContain(fragment);
  const sources = Array.from(entry.querySelectorAll('ul a'), (anchor) => anchor.getAttribute('href'));
  expect(term.citations).toContain(sourceId);
  expect(getCitation(sourceId)!.url).toBe(sourceUrl);
  expect(sources).toContain(sourceUrl);
  expect(sources).toEqual(term.citations.map((citation) => getCitation(citation)!.url));
});
