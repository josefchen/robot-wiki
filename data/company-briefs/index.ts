/**
 * The short company profiles ("briefs"), one module per company, served at
 * /companies/<slug>/ beside the filing-based profiles in
 * data/company-profiles/. Every registry that lists routes (the sitemap,
 * the search profiles, the content dates, the card matrix, the link
 * validator) derives its brief entries from this list.
 *
 * The briefs are typed against data/schemas/company-brief.ts and parsed in
 * tests/unit/company-briefs.test.ts, not here, so a page that renders one
 * does not bundle zod.
 *
 * Runtime imports carry explicit .ts extensions: this file is loaded by
 * plain node (scripts/generate-content-dates.ts, scripts/validate-content.ts)
 * as well as by Vitest and Next.js.
 */
import type { CompanyBrief } from '../schemas/company-brief.ts';
import { ONE_X_BRIEF } from './1x.ts';
import { AGIBOT_BRIEF } from './agibot.ts';
import { AGILITY_ROBOTICS_BRIEF } from './agility-robotics.ts';
import { APPTRONIK_BRIEF } from './apptronik.ts';
import { BOSTON_DYNAMICS_BRIEF } from './boston-dynamics.ts';
import { FIGURE_AI_BRIEF } from './figure-ai.ts';
import { FOURIER_BRIEF } from './fourier.ts';
import { GALBOT_BRIEF } from './galbot.ts';
import { NVIDIA_BRIEF } from './nvidia.ts';
import { PHYSICAL_INTELLIGENCE_BRIEF } from './physical-intelligence.ts';
import { SKILD_AI_BRIEF } from './skild-ai.ts';
import { TESLA_OPTIMUS_BRIEF } from './tesla-optimus.ts';
import { UBTECH_BRIEF } from './ubtech.ts';

export type { CompanyBrief } from '../schemas/company-brief.ts';

export const COMPANY_BRIEFS: readonly CompanyBrief[] = [
  FIGURE_AI_BRIEF,
  TESLA_OPTIMUS_BRIEF,
  AGILITY_ROBOTICS_BRIEF,
  APPTRONIK_BRIEF,
  BOSTON_DYNAMICS_BRIEF,
  PHYSICAL_INTELLIGENCE_BRIEF,
  NVIDIA_BRIEF,
  SKILD_AI_BRIEF,
  ONE_X_BRIEF,
  AGIBOT_BRIEF,
  GALBOT_BRIEF,
  FOURIER_BRIEF,
  UBTECH_BRIEF,
];
