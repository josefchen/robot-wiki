/**
 * Ids of the text that describes a citation or a glossary term to a screen
 * reader. That text never sits in the sentence that holds the link, where a
 * search engine, a copy or a text extractor would read it as part of the
 * sentence. A numbered citation is described by the title and byline of its
 * References entry. A glossary term, and a citation on a page without
 * References, is described by a hidden line after the page's own text
 * (components/ui/link-descriptions.tsx).
 */
export const referenceTitleId = (citationId: string) => `ref-${citationId}-title`;
export const referenceBylineId = (citationId: string) => `ref-${citationId}-byline`;
export const citationDescriptionId = (citationId: string) => `citation-${citationId}`;
export const termDescriptionId = (termId: string) => `definition-${termId}`;
