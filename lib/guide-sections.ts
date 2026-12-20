export interface SectionSource {
  title: string;
  url: string;
}

export interface GuideSection {
  title: string;
  url: string;
  text: string;
  sources: SectionSource[];
}

export interface Guide {
  title: string;
  url: string;
  reviewed: string;
  sections: GuideSection[];
}

export interface GuideLibrary {
  version: 1;
  license: string;
  guides: Guide[];
}

function text(node: Element) {
  return node.textContent.replace(/\s+/g, ' ').trim();
}

/** Read the static article, never the menus, tooltips or state of interactive controls.
 * Section-local citation numbers refer to sources in this same JSON object. */
export function extractSections(
  body: Element,
  url: string,
  citation: (id: string) => SectionSource | undefined,
): GuideSection[] {
  const sections: GuideSection[] = [];
  let section: GuideSection = { title: 'Introduction', url, text: '', sources: [] };

  function finish() {
    if (section.text) sections.push(section);
  }

  function sourceNumber(ref: SectionSource) {
    const index = section.sources.findIndex(source => source.url === ref.url);
    return index < 0 ? section.sources.push({ title: ref.title, url: ref.url }) : index + 1;
  }

  function block(node: Element): string {
    for (const mark of node.querySelectorAll('[data-cite-id]')) {
      const id = mark.getAttribute('data-cite-id')!;
      const ref = citation(id);
      if (!ref) throw new Error('Missing source ' + id + ' on ' + section.url);
      mark.replaceWith(' [' + sourceNumber(ref) + ']');
    }
    for (const math of node.querySelectorAll('.katex')) {
      const tex = math.querySelector('annotation[encoding="application/x-tex"]');
      if (tex) math.replaceWith('$' + tex.textContent + '$');
    }
    node.querySelectorAll('[role="tooltip"], [data-sidenote], .sr-only, button, script, [hidden]').forEach(el => el.remove());
    // A table cell may put a label or a qualification on a second line.
    for (const line of node.querySelectorAll('br, span.block')) line.before(' ');
    for (const a of node.querySelectorAll('a[href^="https://"]')) {
      a.replaceWith(text(a) + ' (' + a.getAttribute('href') + ')');
    }
    if (node.matches('table')) {
      return [...node.querySelectorAll('tr')].map(row => [...row.cells].map(text).join(' | ')).join('\n');
    }
    if (node.matches('ul, ol')) return [...node.children].map(item => '- ' + text(item)).join('\n');
    return text(node);
  }

  for (const child of body.children) {
    if (child.matches('h2')) {
      finish();
      if (!child.id) throw new Error('Missing section anchor on ' + url);
      section = { title: text(child), url: url + '#' + child.id, text: '', sources: [] };
      continue;
    }
    const blocks = child.matches('p, ul, ol, blockquote, h3, h4, .katex-display, table')
      ? [child] : child.querySelectorAll('table.booktabs');
    if (!blocks.length) {
      // The result controls link to exact tables and figures outside the paragraphs.
      for (const anchor of child.querySelectorAll(':scope > a.ink-link[href^="https://"]')) {
        sourceNumber({ title: text(anchor), url: anchor.getAttribute('href')! });
      }
      continue;
    }
    for (const node of blocks) {
      const value = block(node);
      if (value) section.text += (section.text ? '\n\n' : '') + value;
    }
  }
  finish();
  return sections;
}
