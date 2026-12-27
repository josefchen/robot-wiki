/**
 * Public brand identity (docs/design.md). Capital `R`, capital `W`,
 * one literal space, no hyphen, no terminal punctuation; the descriptor's
 * terminal period is part of the descriptor. Every public lockup, metadata
 * title, site name, and descriptor surface imports these rather than
 * restating them, because the assertions compare byte equality.
 *
 * These are display identity only. The repository slug, the production
 * domain `robot-wiki.com`, the generated card path `/og/robot-wiki.png`,
 * and `robot-atlas-trajectory` are technical identifiers and stay
 * unchanged.
 */
export const PUBLIC_IDENTITY = 'Robot Wiki';
export const PUBLIC_DESCRIPTOR =
  'Citation-first encyclopedia of modern robot learning.';

/**
 * Site identity, as the author wrote it on 2026-08-20. Do not
 * reword, embellish, or paraphrase these strings: the author name must stay
 * byte-identical after whitespace collapse wherever it renders
 * (meta[name=author] and the site footer on every route, the home page,
 * /about and /credits), so every surface imports these constants
 * instead of restating the string.
 */
export const AUTHOR_NAME = 'Josef Chen';
export const AUTHOR_HANDLE = '@josefchen';
/**
 * What the site is and who writes it, in one sentence. Home and /about/ print
 * it with the author's name linked, and the structured data of each page
 * repeats it word for word, so a reader and a search engine read the same
 * thing.
 */
export const HOME_STATEMENT =
  `${PUBLIC_IDENTITY} is a free robotics encyclopedia written and maintained by ${AUTHOR_NAME}.`;
export const ABOUT_STATEMENT =
  `${PUBLIC_IDENTITY} is a cited encyclopedia of modern robot learning, written and maintained by ${AUTHOR_NAME}.`;
/** Where /credits/ says who the author is. */
export const AUTHOR_BIO_PATH = '/credits/#about-heading';
/** The bio's wording as the author revised it on 2026-10-15 (a full sentence in the first person). */
export const AUTHOR_BIO =
  'I spent three years building and deploying robots at KAIKAKU (acquired by REEF)';
/**
 * External author profile. Verified to resolve 200 on 2026-08-20 and used
 * as the anchor around the author name.
 */
export const AUTHOR_PROFILE_URL = 'https://github.com/josefchen';
/**
 * Source repository, linked from the footer on every route.
 */
export const REPOSITORY_URL = 'https://github.com/josefchen/robot-wiki';

/** Public correction form. The form itself lives in the source repository. */
export const CONTENT_CORRECTION_URL =
  `${REPOSITORY_URL}/issues/new?template=content-correction.yml`;

export function contentCorrectionUrl(articleTitle: string): string {
  const url = new URL(CONTENT_CORRECTION_URL);
  url.searchParams.set('title', `content correction: ${articleTitle}`);
  return url.toString();
}
