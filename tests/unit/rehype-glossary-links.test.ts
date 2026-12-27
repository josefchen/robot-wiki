import { readFileSync } from 'node:fs';
import { evaluate } from '@mdx-js/mdx';
import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as runtime from 'react/jsx-runtime';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { describe, expect, it } from 'vitest';
import { GLOSSARY } from '@/data/glossary';
import rehypeGlossaryLinks, { glossaryNames } from '@/lib/rehype-glossary-links.mjs';

// The linking rules are tested on a fixed set of terms, so the cases do not
// change meaning whenever the glossary gains or renames an entry; the real
// registry is checked separately below.
const terms = [
  { id: 'behavior-cloning', term: 'behavior cloning' },
  { id: 'world-model', term: 'world model' },
  { id: 'teleoperation', term: 'teleoperation' },
  { id: 'imitation-learning', term: 'imitation learning' },
  { id: 'dagger', term: 'DAgger' },
  { id: 'ppo', term: 'PPO' },
  { id: 'end-effector', term: 'end effector' },
  { id: 'point-cloud', term: 'point cloud' },
  { id: 'operational-design-domain', term: 'operational design domain (ODD)' },
];
const registry = GLOSSARY.map(({ id, term }) => ({ id, term }));

type Terms = Array<{ id: string; term: string; guide?: string }>;

async function html(source: string, glossary: Terms = terms, path?: string): Promise<string> {
  const { default: Content } = await evaluate({ value: source, path }, {
    ...runtime,
    remarkPlugins: [remarkGfm, remarkMath],
    rehypePlugins: [[rehypeKatex, { strict: false }], [rehypeGlossaryLinks, { terms: glossary }]],
  });
  return renderToStaticMarkup(
    createElement(Content, {
      components: {
        Term: ({ id, children }: { id: string; children?: ReactNode }) =>
          createElement('span', { 'data-term-id': id }, children),
        Cite: ({ id }: { id: string }) => createElement('cite', null, id),
      },
    }),
  );
}

const links = (markup: string) =>
  [...markup.matchAll(/<a href="\/glossary\/#([^"]+)" data-glossary-term="\1">([^<]+)<\/a>/g)].map(
    ([, id, text]) => `${id}:${text}`,
  );

describe('rehype-glossary-links', () => {
  it('links the first prose mention of each term, and only the first', async () => {
    const markup = await html('Behavior cloning fits a policy. Behavior cloning compounds error.\n\n- A world model predicts.\n- World models dream.');
    expect(links(markup)).toEqual(['behavior-cloning:Behavior cloning', 'world-model:world model']);
  });

  it('links several first mentions in one sentence, in reading order', async () => {
    expect(links(await html('Teleoperation feeds imitation learning and DAgger.'))).toEqual([
      'teleoperation:Teleoperation', 'imitation-learning:imitation learning', 'dagger:DAgger',
    ]);
  });

  it('skips headings, quoted titles, code, math, tables and captions', async () => {
    const markup = await html([
      '## Behavior cloning',
      '',
      '| Term |\n| --- |\n| PPO |',
      '',
      '“Behavior Cloning from Observation” used `PPO` and $PPO$.',
      '',
      'Behavior cloning then met PPO.',
    ].join('\n'));
    expect(links(markup)).toEqual(['behavior-cloning:Behavior cloning', 'ppo:PPO']);
    expect(markup).toContain('<h2>Behavior cloning</h2>');
  });

  it('counts an authored Term as the first mention and adds nothing for it', async () => {
    const markup = await html('A <Term id="dagger">DAgger</Term> loop. DAgger again.');
    expect(links(markup)).toEqual([]);
    expect(markup).toContain('<span data-term-id="dagger">DAgger</span>');
  });

  it('links a plain mention that comes before the authored Term', async () => {
    const markup = await html('DAgger first. Later a <Term id="dagger">DAgger</Term> trigger.');
    expect(links(markup)).toEqual(['dagger:DAgger']);
  });

  it('leaves a mention inside another link alone and links the next one', async () => {
    const markup = await html('[behavior cloning](/manipulation/bc-foundations/) and then behavior cloning.');
    expect(links(markup)).toEqual(['behavior-cloning:behavior cloning']);
    expect(markup).toContain('<a href="/manipulation/bc-foundations/">behavior cloning</a>');
  });

  it('matches plurals and hyphenated forms, and capital-only names only in capitals', async () => {
    expect(links(await html('Two end-effectors and point clouds.'))).toEqual([
      'end-effector:end-effectors', 'point-cloud:point clouds',
    ]);
    expect(links(await html('An odd result inside the ODD.'))).toEqual(['operational-design-domain:ODD']);
  });

  it('reads abbreviated names as the full name, the name before the parenthesis and the abbreviation', () => {
    expect(glossaryNames('operational design domain (ODD)')).toEqual([
      'operational design domain (ODD)', 'operational design domain', 'ODD',
    ]);
  });

  it('links every registry term from a plain mention of its own name', async () => {
    const misses: string[] = [];
    for (const { id, term } of registry) {
      const first = links(await html(`Here ${term} is mentioned.`, registry))[0];
      if (!first?.startsWith(`${id}:`)) misses.push(`${id} ("${term}") -> ${first ?? 'no link'}`);
    }
    expect(misses).toEqual([]);
  });

  it('is wired into the MDX pipeline with the whole glossary registry', () => {
    const config = readFileSync('next.config.ts', 'utf8');
    expect(config).toContain("path.join(process.cwd(), 'lib/rehype-glossary-links.mjs')");
    expect(config).toContain('{ terms: GLOSSARY.map(({ id, term, guide }) => ({ id, term, ...(guide && { guide }) })) }');
  });
});

describe('terms with their own guide', () => {
  const guided = [
    { id: 'behavior-cloning', term: 'behavior cloning', guide: '/manipulation/bc-foundations/' },
    { id: 'dagger', term: 'DAgger' },
  ];
  const targets = (markup: string) =>
    [...markup.matchAll(/<a href="([^"]+)" data-glossary-term="[^"]+">([^<]+)<\/a>/g)].map(
      ([, href, text]) => `${text} -> ${href}`,
    );

  it('links to the guide, and to the glossary for a term without one', async () => {
    const source = 'Behavior cloning drifts, and DAgger corrects it.';
    expect(targets(await html(source, guided, '/repo/content/rl-sim2real/offline-rl.mdx'))).toEqual([
      'Behavior cloning -> /manipulation/bc-foundations/',
      'DAgger -> /glossary/#dagger',
    ]);
  });

  it('never links a guide to itself', async () => {
    const source = 'Behavior cloning drifts.';
    expect(targets(await html(source, guided, '/repo/content/manipulation/bc-foundations.mdx'))).toEqual([
      'Behavior cloning -> /glossary/#behavior-cloning',
    ]);
  });

  it('adds no second link after an authored link from the name to the guide', async () => {
    const linked = '[Behavior cloning](/manipulation/bc-foundations/#data) came first. Behavior cloning drifts.';
    expect(targets(await html(linked, guided))).toEqual([]);
    // A link to another page does not take the term's place.
    const elsewhere = '[Behavior cloning](/manipulation/action-chunking/) came first. Behavior cloning drifts.';
    expect(targets(await html(elsewhere, guided))).toEqual(['Behavior cloning -> /manipulation/bc-foundations/']);
  });

  it('sends the term to the glossary when another link on the page goes to its guide', async () => {
    const definition = ['Behavior cloning -> /glossary/#behavior-cloning'];
    const before = '[Copying a driver](/manipulation/bc-foundations) came first. Behavior cloning drifts.';
    expect(targets(await html(before, guided))).toEqual(definition);
    const after = 'Behavior cloning drifts.\n\n## Next\n\nRead [how copying works](/manipulation/bc-foundations/#data).';
    expect(targets(await html(after, guided))).toEqual(definition);
  });
});
