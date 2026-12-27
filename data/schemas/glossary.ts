import { z } from 'zod';
import { slugSchema } from './shared.ts';

/**
 * Glossary entry. Every jargon term wrapped in <Term id="..."/> in MDX
 * resolves to one of these, and the /glossary page renders the same records,
 * so the inline definition and the glossary entry can never drift apart
 *
 * `citations` requires at least one citation-registry id: an uncited
 * definition is exactly the confident-sounding filler this wiki exists to
 * avoid, so it fails validation here rather than at review time.
 */
export const glossaryTermSchema = z.object({
  id: slugSchema,
  /** Display name, lowercase except proper nouns ("action chunking"). */
  term: z.string().min(1),
  /** One source of truth for the meaning, written from the cited source. */
  definition: z.string().min(1),
  /** Citation registry ids backing the definition. At least one, always. */
  citations: z.array(slugSchema).min(1),
  /**
   * The guide about this exact term ("/manipulation/action-chunking/"), when
   * there is one. Automatic links in the articles go there, and the glossary
   * entry links to it. Set it only when the guide's first sentence defines
   * the term by name; a guide about a wider or narrower subject is not a
   * match. tests/unit/glossary.test.ts checks each opening.
   */
  guide: z.string().regex(/^\/[a-z0-9-]+\/[a-z0-9-]+\/$/).optional(),
});

export type GlossaryTerm = z.infer<typeof glossaryTermSchema>;
