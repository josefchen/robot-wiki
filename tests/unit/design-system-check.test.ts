import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import registry from '@/data/type-roles.json';
import { scanDesignSource, withoutComments } from '@/lib/design-system-check';

const sizes = registry.textSizes.map(({ px }) => px);
const scan = (path: string, text: string) => scanDesignSource(path, text, sizes);
const rules = (path: string, text: string) => scan(path, text).map(({ rule }) => rule);

const PAGE = 'app/example/page.tsx';
const CSS = 'app/globals.css';

describe('design-system check', () => {
  it('passes on the repository as it stands', () => {
    const run = spawnSync(process.execPath, ['scripts/check-design-system.ts'], { encoding: 'utf8' });
    expect(run.stderr).toBe('');
    expect(run.status).toBe(0);
  });

  it.each([
    ['a utility off the ladder', PAGE, '<div className="flex mt-5 gap-4" />', 'spacing'],
    ['a responsive utility', PAGE, '<div className="sm:gap-x-10" />', 'spacing'],
    ['a negative margin', PAGE, '<div className="-mt-1.5" />', 'spacing'],
    ['an arbitrary length', PAGE, '<div className="py-[7px]" />', 'spacing'],
    ['a rem length', PAGE, '<div className="mt-[1.25rem]" />', 'spacing'],
    ['a style-sheet length', CSS, '.a {\n  padding: 14px 32px;\n}', 'spacing'],
    ['a hex color', PAGE, `<div style={{ color: '#ff0000' }} />`, 'color'],
    ['a color function', 'components/ui/example.tsx', `const c = 'rgba(0, 0, 0, 0.4)';`, 'color'],
    ['a color utility', PAGE, '<div className="bg-[#eef]" />', 'color'],
    ['a color in a rule', CSS, '.a { color: #3b6ea8; }', 'color'],
    ['a pill', PAGE, '<a className="rounded-full px-4" />', 'radius'],
    ['a rounded card', 'components/interactive/example.tsx', '<a className="rounded-[7px]" />', 'radius'],
    ['a rounded rule', CSS, '.a { border-radius: 4px; }', 'radius'],
    ['an unregistered size', PAGE, '<p className="text-[13.5px]" />', 'type-size'],
    ['a named size', PAGE, '<p className="md:text-3xl" />', 'type-size'],
    ['a size in a rule', CSS, '.a { font-size: 15.5px; }', 'type-size'],
    ['a native disclosure', PAGE, '<details><summary className="py-2">More</summary></details>', 'disclosure'],
  ])('fails on %s', (_name, path, text, rule) => {
    expect(rules(path, text)).toEqual([rule]);
  });

  it('names the file, the line and a fix', () => {
    expect(scan(PAGE, '<div>\n  <p className="mt-5" />\n</div>')).toEqual([
      { file: PAGE, line: 2, rule: 'spacing', found: 'mt-5 (20 px)', fix: 'use 16 or 24 px' },
    ]);
  });

  it.each([
    ['ladder steps, nudges, zero and auto', PAGE, '<div className="mt-16 gap-0.5 p-px m-0 mx-auto -mb-px px-[2px]" />'],
    ['other utilities with numbers', PAGE, '<div className="min-h-11 w-5 grid-cols-7 top-5 leading-5 scroll-mt-20" />'],
    ['fluid lengths', CSS, '.a { padding-top: clamp(56px, 8vw, 128px); margin-left: calc(100% - 7px); }'],
    ['a token declaration', CSS, ':root {\n  --paper: #fafaf8;\n  --line: rgba(28, 28, 26, 0.14);\n}'],
    ['links and references', PAGE, `<a href="#add" /><a href={'#bed'} /><g fill="url(#fade)" />`],
    ['character entities', PAGE, '<p>It&#8217;s fine</p>'],
    ['comments', PAGE, '// mt-5 and #fff\n/* rounded-full\n text-[17.5px] */'],
    ['a dot', 'components/motion/example.tsx', '<i className="inline-block size-2 rounded-full" />'],
    ['a code block', PAGE, '<pre className="rounded-[var(--code-radius)]" />'],
    ['type relative to its text', PAGE, '<sup className="text-[0.7em]" />'],
    ['color utilities named text', PAGE, '<p className="text-text-dim text-left" />'],
    ['a figure drawing\'s own spacing', 'components/interactive/example.tsx', '<div className="gap-1.5" />'],
    ['the frozen explainers', 'components/explainers/explainers.css', '.a { margin: 7px; font-size: 28px; border-radius: 2px; }'],
    ['the disclosure itself', 'components/ui/fold.tsx', '<summary />'],
  ])('allows %s', (_name, path, text) => {
    expect(scan(path, text)).toEqual([]);
  });

  it('keeps line numbers when it drops comments', () => {
    const source = '/* one\ntwo */\nconst a = "https://example.org";';
    expect(withoutComments(source).split('\n')).toHaveLength(3);
    expect(withoutComments(source)).toContain('https://example.org');
  });
});
