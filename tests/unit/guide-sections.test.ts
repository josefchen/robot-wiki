import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { extractSections } from '@/lib/guide-sections';
import { SITE_URL } from '@/lib/site';

const url = SITE_URL + '/world-models/jepa/';
const source = { title: 'V-JEPA 2', url: 'https://arxiv.org/abs/2506.09985' };
const table = { title: 'Results', url: 'https://arxiv.org/html/2506.09985v1#S4.T2' };
const cite = '<span data-cite-id="paper"><sup>9</sup><span data-sidenote>Repeated source</span></span>';
function extract(html: string) {
  const dom = new JSDOM('<article>' + html + '</article>');
  try {
    return extractSections(dom.window.document.querySelector('article')!, url,
      id => id === 'paper' ? source : undefined);
  } finally {
    dom.window.close();
  }
}

describe('published guide sections', () => {
  it('uses the rendered heading anchor, preserves rows and keeps sources local and in order', () => {
    const result = extract(
      '<p>JEPA<span role="tooltip">definition</span>' + cite + '.</p>' +
      '<h2 id="results-1"><a href="#results-1">Results</a></h2>' +
      '<p>Cup trials' + cite + '.</p>' +
      '<div><table class="booktabs"><tr><th>Task</th><th>Cup</th></tr><tr><td>Grasp' + cite +
      '</td><td>13/20</td></tr></table></div>' +
      '<div><a class="ink-link" href="' + table.url + '">Results</a><button>Copy result</button></div>',
    );
    expect(result).toEqual([
      { title: 'Introduction', url, text: 'JEPA [1].', sources: [source] },
      { title: 'Results', url: url + '#results-1', text: 'Cup trials [1].\n\nTask | Cup\nGrasp [1] | 13/20', sources: [source, table] },
    ]);
  });

  it('reads the tables in a nested comparison without copying its controls', () => {
    const [section] = extract(
      '<div class="field-comparison"><div class="comparison-results"><select><option>All columns</option></select>' +
      '<div><table class="booktabs"><tr><th>Method</th><th>Trials</th></tr><tr><td>A<span class="block">real</span>' + cite +
      '</td><td>20</td></tr></table></div></div></div>',
    );
    expect(section.text).toBe('Method | Trials\nA real [1] | 20');
    expect(section.sources).toEqual([source]);
  });

  it('keeps the equation once and excludes hidden text, scripts and figure controls', () => {
    const [section] = extract(
      '<p>At <span class="katex"><annotation encoding="application/x-tex">T_p</annotation>Tp</span>' +
      '<span hidden>hidden content</span></p><script>bad()</script><figure><button>Play</button></figure>',
    );
    expect(section.text).toBe('At $T_p$');
    expect(section.sources).toEqual([]);
  });

  it('rejects untraceable sources and missing anchors', () => {
    expect(() => extract('<p><span data-cite-id="bad">1</span></p>')).toThrow('Missing source bad');
    expect(() => extract('<h2>No link</h2>')).toThrow('Missing section anchor');
  });
});
