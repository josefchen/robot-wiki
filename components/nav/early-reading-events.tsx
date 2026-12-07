'use client';

import { useServerInsertedHTML } from 'next/navigation';
import { useRef } from 'react';

// A reader can activate the bibliography or a native picture link while the
// article is still loading. Both listeners belong in the initial document.
const AUTHOR_TOGGLE_SCRIPT =
  '(()=>{if(window.__rwAuthorToggleBound)return;window.__rwAuthorToggleBound=true;document.addEventListener("click",function(event){var node=event.target&&event.target.closest&&event.target.closest("[data-author-toggle]");if(!node)return;var id=node.getAttribute("data-author-toggle");if(!id)return;var pending=window.__rwAuthorToggle||(window.__rwAuthorToggle={});pending[id]=(pending[id]||0)+1;},true);})();';

const PAPER_HISTORY_SCRIPT = `
(() => {
  if (window.__rwPaperHistoryBound) return;
  window.__rwPaperHistoryBound = true;
  function retainReturn() {
    window.__rwReturningPaperLink = history.state?.robotWikiPaperLink;
  }
  if (performance.getEntriesByType('navigation')[0]?.type === 'back_forward') retainReturn();
  window.addEventListener('pageshow', event => {
    if (event.persisted) retainReturn();
  });
  // A reference can be several screens from the sentence that cited it.
  // Save only links that actually navigate; a phone's first tap opens a note.
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element && event.target.closest('.cite-mark a, a[data-cite-reference-link]');
    if (!link || !link.hash.startsWith('#ref-') || link.href === location.href) return;
    const note = link.closest('.cite')?.querySelector('[data-sidenote]');
    if (!note) return;
    const source = { page: location.href, reference: link.href, note: note.id };
    history.replaceState({ ...history.state, robotWikiCitation: source }, '');
  });
  window.addEventListener('hashchange', event => {
    const source = history.state?.robotWikiCitation;
    if (!source || source.page !== event.newURL || source.reference !== event.oldURL) return;
    const mark = document.getElementById(source.note)?.closest('.cite')?.querySelector('.cite-mark a');
    if (!mark) return;
    mark.focus({ preventScroll: true });
    mark.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
  });
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const selector = 'a[data-full-size-figure]';
    const link = event.target instanceof Element && event.target.closest(selector);
    if (!link || link.target || link.hasAttribute('download')) return;
    const index = Array.from(document.querySelectorAll(selector)).indexOf(link);
    const saved = { page: location.href, file: link.href, index };
    history.replaceState({ ...history.state, robotWikiPaperLink: saved }, '');
  }, true);
})();`;

export function EarlyReadingEvents() {
  const inserted = useRef(false);
  useServerInsertedHTML(() => {
    if (inserted.current) return null;
    inserted.current = true;
    return <script dangerouslySetInnerHTML={{ __html: AUTHOR_TOGGLE_SCRIPT + PAPER_HISTORY_SCRIPT }} />;
  });
  return null;
}
