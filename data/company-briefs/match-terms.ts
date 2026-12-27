/**
 * The words that name each company or its products in article prose, keyed
 * by company page slug. lib/company-brief-page.ts reads every published
 * article with them to list "Articles that cover <company>" at build time,
 * so no brief keeps a hand-written article list. lib/company-page-links.ts
 * reads them the other way, for the companies a guide names.
 *
 * Matching rules (lib/company-brief-page.ts termMentions):
 * - A term matches whole and case-sensitively: "Figure" is the company,
 *   "figure" is not, and "Helix" does not match inside "HelixClockwork".
 * - Only prose counts: front matter, imports, code, URLs, JSX tags and
 *   table header rows are masked first, so a "| Figure |" column head
 *   (a number) is not the company.
 * - `except` lists phrases that contain a term but name something else
 *   (Meta's Digit 360 sensor, Baidu's Apollo Go, ByteDance's GR-1). They
 *   are masked before the terms are counted.
 *
 * tests/unit/company-briefs.test.ts holds every company page to an entry here
 * and pins the articles a few of the terms must find or leave out.
 */
export interface BriefMatchTerms {
  /** The company's names and its products' names, as articles write them. */
  terms: readonly string[];
  /** Phrases that contain a term but name another company's product or thing. */
  except?: readonly string[];
}

export const COMPANY_BRIEF_MATCH_TERMS: Readonly<Record<string, BriefMatchTerms>> = {
  'figure-ai': { terms: ['Figure', 'Helix'] },
  // Not "Tesla" alone: the autonomous-vehicles article names Tesla's cars.
  'tesla-optimus': { terms: ['Optimus', 'Tesla Bot'] },
  'agility-robotics': { terms: ['Agility', 'Digit'], except: ['Digit 360'] },
  'apptronik': { terms: ['Apptronik', 'Apollo'], except: ['Apollo Go', 'flew on Apollo'] },
  'boston-dynamics': {
    terms: ['Boston Dynamics', 'Atlas', 'Spot'],
    // A data-collection rig and World Labs' scene builder.
    except: ['Atlas Capture', 'Atlas builds splats'],
  },
  'physical-intelligence': { terms: ['Physical Intelligence', 'π', 'π0', 'π₀', 'openpi'] },
  'nvidia': { terms: ['NVIDIA', 'Nvidia', 'GR00T', 'Isaac', 'Jetson', 'Cosmos'] },
  'skild-ai': { terms: ['Skild'] },
  '1x': { terms: ['1X', 'NEO'] },
  'agibot': { terms: ['AgiBot', 'AGIBOT', 'Zhiyuan Robotics', 'GO-1'] },
  'galbot': { terms: ['Galbot', 'GraspVLA'] },
  'fourier': {
    terms: ['Fourier', 'GR-1', 'GR-3'],
    // The mathematics, and ByteDance's GR-1 to GR-3 video-pretrained policies.
    except: ['Fourier transform', 'Fourier feature', 'Fourier series', "ByteDance's GR-1", 'GR-1 and GR-2', 'GR-3 switched', 'RoboCasa GR-1 Tabletop'],
  },
  'ubtech': { terms: ['UBTECH', 'UBTech', 'Walker S'] },
  // Not "G1" or "H1" alone: Galbot sells a G1 too.
  'unitree': { terms: ['Unitree'] },
};
