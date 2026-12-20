/**
 * Local lookup key only. A pasted address is never fetched or offered as
 * a link. Preserve path case and identifiers such as ?v= and ?ID=, which
 * distinguish different resources on a single host.
 */
export function sourceAddress(query: string): string | undefined {
  const raw = query.trim();
  const doi = /^(?:doi:\s*)?(10\.\d{4,9}\/[^\s?#]+)$/i.exec(raw);
  const address = doi ? 'https://doi.org/' + doi[1] : raw;
  if (!/^https?:\/\/[^\s\\]+$/i.test(address)) return;
  let url: URL;
  try {
    url = new URL(address);
  } catch {
    return;
  }
  if (url.username || url.password) return;
  url.protocol = 'https:';
  url.hash = '';
  if (['doi.org', 'dx.doi.org'].includes(url.host)) {
    url.host = 'doi.org';
    url.pathname = url.pathname.toLowerCase();
    url.search = '';
  } else {
    for (const key of Array.from(url.searchParams.keys())) {
      if (/^(?:utm_.+|fbclid|gclid)$/i.test(key)) url.searchParams.delete(key);
    }
    url.searchParams.sort();
  }
  url.pathname = url.pathname.replace(/\/+$/, '');
  return url.href;
}
