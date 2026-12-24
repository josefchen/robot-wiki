import { readFileSync, realpathSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();
const MATH_CSS = resolve(ROOT, 'components/article/math.css');

/** The KaTeX package rehype-katex resolves, wherever npm placed it. */
const renderer = createRequire(createRequire(resolve(ROOT, 'package.json')).resolve('rehype-katex'));

describe('article math stylesheet', () => {
  it('is the one the article renderer was built for', () => {
    const imported = /@import '([^']*katex\.min\.css)'/.exec(readFileSync(MATH_CSS, 'utf8'))?.[1];
    expect(imported).toBeDefined();
    const loaded = realpathSync(resolve(dirname(MATH_CSS), imported!));
    expect(loaded).toBe(realpathSync(renderer.resolve('katex/dist/katex.min.css')));
  });

  it('sizes the classes the renderer writes for a subscript', async () => {
    const katex = await import(/* @vite-ignore */ renderer.resolve('katex'));
    const html: string = (katex.default ?? katex).renderToString('x_t');
    const classes = /class="([^"]*reset-size6 size3[^"]*)"/.exec(html)![1].split(' ');
    const css = readFileSync(renderer.resolve('katex/dist/katex.min.css'), 'utf8');
    expect(css).toContain(`.${classes[0]}.reset-size6.size3{font-size:.7em}`);
  });
});
