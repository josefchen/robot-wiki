import { z } from 'zod';
import { isoDateSchema, slugSchema } from './shared.ts';

/**
 * A short company profile (/companies/<slug>/) for a company with no
 * filing-based profile. The page pairs the market map's record for the
 * company (data/market-map-companies.json) with a summary of what the
 * wiki's articles report about its robots, models and results, and lists
 * the articles that cover it.
 *
 * Rules every brief follows:
 * - `lead` is one sentence without its closing full stop; the page header
 *   ends it on `asOf`.
 * - `summary` is one to three paragraphs, 40 to 300 words in all. A company
 *   the articles say little about gets a short summary, never padding.
 * - Every sentence of the summary ends with one or more citation ids in
 *   double brackets, "[[id]]". Each id is in data/citations.ts, and an
 *   article already cites it for the same fact.
 * - No en or em dashes, no "you", no questions, no outside links.
 */

const DASHES = /[–—]/;

export const companyBriefSchema = z.object({
  /** The route segment: /companies/<slug>/. */
  slug: slugSchema,
  /** The market map's id for the company. */
  companyId: z.string().min(1),
  /** The search title, at most 47 characters: the layout appends " | Robot Wiki". It starts with the company name. */
  title: z.string().min(1).max(47),
  /** The meta description, 70 to 155 characters, naming the company. */
  description: z.string().min(70).max(155),
  lead: z
    .string()
    .min(1)
    .refine((value) => !/[.!?]$/.test(value.trim()), 'the lead has no closing full stop')
    .refine((value) => !DASHES.test(value), 'no en or em dashes'),
  /** The day the summary's sources were last read, ISO YYYY-MM-DD. */
  asOf: isoDateSchema,
  summary: z
    .array(z.string().min(1).refine((value) => !DASHES.test(value), 'no en or em dashes'))
    .min(1)
    .max(3),
});

export type CompanyBrief = z.infer<typeof companyBriefSchema>;
