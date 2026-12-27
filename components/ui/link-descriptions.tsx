/**
 * What a page's links say to a screen reader beyond their own words: one
 * hidden line per link target, after the page's text, that each link names
 * in `aria-describedby`. A hidden element still describes, in every browser.
 */
export function LinkDescriptions({ entries }: { entries: readonly { id: string; text: string }[] }) {
  if (entries.length === 0) return null;
  return (
    <div hidden data-link-descriptions data-pagefind-ignore data-nosnippet>
      {entries.map(({ id, text }) => (
        <p key={id} id={id}>
          {text}
        </p>
      ))}
    </div>
  );
}
