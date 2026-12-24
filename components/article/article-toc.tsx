'use client';

import { useEffect, useRef, useState } from 'react';
import { FoldMarker } from '@/components/ui/fold';
import type { OutlineItem } from '@/lib/article-outline';

type ArticleTocProps = {
  /** The server outline: every H2 with its rehype-slug id. */
  items: readonly OutlineItem[];
  /** The id of the body start, linked as "Introduction". */
  startId: string;
};

const ARTICLE_HEADINGS = '[data-article-body] h2[id], [data-prose-column] > section > h2[id]';

/**
 * The article's contents: a sticky left rail from 1200px and a "Contents"
 * disclosure at the head of the body below that. Plain Geist, muted, with
 * the section being read in ink (aria-current="location").
 *
 * The server outline is the prerendered list, so the rail works without
 * script. After hydration the rail re-reads the rendered headings, which
 * are the ids the links must hit.
 */
export function ArticleToc({ items: initial, startId }: ArticleTocProps) {
  const [items, setItems] = useState<readonly OutlineItem[]>(initial);
  const [current, setCurrent] = useState<string | null>(null);
  const rail = useRef<HTMLElement>(null);

  useEffect(() => {
    // Read once the hydrated body has painted, from a frame callback rather
    // than the effect body, so the rail never renders twice in one commit.
    const frame = requestAnimationFrame(() => {
      const rendered = [...document.querySelectorAll<HTMLElement>(ARTICLE_HEADINGS)].map(
        (heading) => ({
          id: heading.id,
          text: (heading.getAttribute('aria-label') ?? heading.textContent ?? '').trim(),
        }),
      );
      const same =
        rendered.length === initial.length &&
        rendered.every((item, index) => item.id === initial[index].id);
      if (!same && rendered.length > 0) setItems(rendered);
    });
    return () => cancelAnimationFrame(frame);
  }, [initial]);

  useEffect(() => {
    const target = document.querySelector<HTMLElement>(':target');
    const body = document.querySelector('[data-article-body]');
    if (!target?.closest('.article-references, [data-section]') || !body) return;
    // A figure above an incoming reference can change height as it becomes
    // interactive. Keep the linked text clear of the fixed header until the
    // reader takes control of the page.
    const observer = new ResizeObserver(() => {
      const top = target.getBoundingClientRect().top;
      const inset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
      if (top >= -window.innerHeight && top < inset - 1) {
        target.scrollIntoView({ block: 'start', inline: 'nearest', behavior: 'instant' });
      }
    });
    observer.observe(body);
    const events = ['pointerdown', 'wheel', 'keydown', 'hashchange'] as const;
    function release() {
      observer.disconnect();
      for (const event of events) window.removeEventListener(event, release, true);
    }
    for (const event of events) window.addEventListener(event, release, { capture: true, passive: true });
    return release;
  }, [initial]);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const line = Math.min(window.innerHeight * 0.3, 220);
      let active = startId;
      for (const item of items) {
        const heading = document.getElementById(item.id);
        if (heading && heading.getBoundingClientRect().top <= line) active = item.id;
      }
      setCurrent(active);
      // Keep the current link visible within a long desktop outline.
      // Scrolling the page here would move the sentence being read.
      const nav = rail.current;
      if (!nav || nav.scrollHeight <= nav.clientHeight) return;
      const link = nav.querySelector(`a[href="#${CSS.escape(active)}"]`)?.getBoundingClientRect();
      if (!link) return;
      const bounds = nav.getBoundingClientRect();
      if (link.top < bounds.top + 3) nav.scrollTop += Math.floor(link.top - bounds.top - 3);
      else if (link.bottom > bounds.bottom - 3) nav.scrollTop += Math.ceil(link.bottom - bounds.bottom + 3);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [items, startId]);

  if (items.length === 0) return null;

  const entries = [{ id: startId, text: 'Introduction' }, ...items];
  const list = (
    <ol>
      {entries.map((item) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            aria-current={current === item.id ? 'location' : undefined}
            data-brand-control-id="control:link-focus"
          >
            {item.text}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div data-article-rail data-pagefind-ignore>
      <nav aria-label="Contents" className="article-toc" ref={rail}>
        {list}
      </nav>
      <details className="article-contents">
        <summary data-brand-control-id="control:secondary-action">
          <FoldMarker />
          Contents
        </summary>
        <nav aria-label="Contents">{list}</nav>
      </details>
    </div>
  );
}
