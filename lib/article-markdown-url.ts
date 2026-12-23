import { SITE_URL } from './site.ts';

export const MARKDOWN_MEDIA_TYPE = 'text/markdown; charset=utf-8';

/** Sibling of an article HTML path: /domain/slug/ → /domain/slug.md */
export function articleMarkdownPath(domain: string, slug: string): string {
  return `/${domain}/${slug}.md`;
}

export function articleMarkdownUrl(domain: string, slug: string, siteUrl: string = SITE_URL): string {
  return `${siteUrl}${articleMarkdownPath(domain, slug)}`;
}

export function articleCanonicalUrl(domain: string, slug: string, siteUrl: string = SITE_URL): string {
  return `${siteUrl}/${domain}/${slug}/`;
}
