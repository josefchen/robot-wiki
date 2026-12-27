import type { ModuleRegistryEntry } from '../data/modules.ts';
import { formatLongDate } from './dates.ts';
import { AUTHOR_NAME } from './identity.ts';
import { SITE_DISPLAY_NAME, SITE_URL } from './site.ts';

/**
 * How a paper, thesis or course page cites a guide. A guide keeps changing,
 * so both forms carry the date of the revision and not only its year.
 */
type CitedGuide = {
  entry: Pick<ModuleRegistryEntry, 'domain' | 'slug' | 'title'>;
  /** The "Updated" day the guide's own header prints, as ISO `YYYY-MM-DD`. */
  updated: string;
};

const [GIVEN, FAMILY] = AUTHOR_NAME.split(' ');

function guideUrl({ domain, slug }: CitedGuide['entry']): string {
  return `${SITE_URL}/${domain}/${slug}/`;
}

export function guideCitationText({ entry, updated }: CitedGuide): string {
  const title = /[.?!]$/.test(entry.title) ? entry.title : `${entry.title}.`;
  return `${FAMILY}, ${GIVEN[0]}. (${updated.slice(0, 4)}). ${title} ${SITE_DISPLAY_NAME}. Updated ${formatLongDate(updated)}. ${guideUrl(entry)}`;
}

/** Characters LaTeX reads as commands in running text. */
function latexText(text: string): string {
  return text.replace(/[&%$#_]/g, (character) => `\\${character}`);
}

export function guideBibtex({ entry, updated }: CitedGuide): string {
  const year = updated.slice(0, 4);
  return [
    `@misc{robotwiki-${entry.slug}-${year},`,
    `  author       = {${FAMILY}, ${GIVEN}},`,
    `  title        = {{${latexText(entry.title)}}},`,
    `  year         = {${year}},`,
    `  howpublished = {${SITE_DISPLAY_NAME}},`,
    `  url          = {${guideUrl(entry)}},`,
    `  note         = {Updated ${updated}}`,
    '}',
  ].join('\n');
}
