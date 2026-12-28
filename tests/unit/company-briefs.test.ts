import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SITEMAP_STANDALONE_PATHS } from '@/app/sitemap';
import dates from '@/data/content-dates.json' with { type: 'json' };
import { COMPANIES } from '@/data/companies';
import { COMPANY_BRIEFS } from '@/data/company-briefs';
import { COMPANY_BRIEF_MATCH_TERMS } from '@/data/company-briefs/match-terms';
import { getCitation } from '@/data/citations';
import { publishedModules } from '@/data/modules';
import { companyBriefSchema } from '@/data/schemas/company-brief';
import {
  articleProse,
  articleProseOnly,
  articlesLead,
  briefArticles,
  briefSources,
  companyBrief,
  isCompanyBriefSlug,
  sentenceEndsWithCitation,
  summaryCitationIds,
  summaryParts,
  summaryPlainText,
  summarySentences,
  summaryWordCount,
  termMentions,
} from '@/lib/company-brief-page';
import {
  companiesInGuide,
  companiesInProse,
  companyPageHrefForName,
  companyPageHrefs,
  companyPageSlugs,
} from '@/lib/company-page-links';
import { COMPANY_BRIEF_PATHS, briefCompany, briefHeadTerm, companyPagePath } from '@/lib/company-pages';
import { COMPANY_PROFILES } from '@/lib/company-profile-page';
import { ROUTE_SOURCES } from '@/lib/content-dates';
import { registryLlmsInput } from '@/lib/llms-registry';
import { SITE_CARD_DESTINATIONS } from '@/lib/og-card-matrix';
import { ROUTE_SEO_PROFILES } from '@/lib/seo-profiles';

const SLUGS = [
  'figure-ai',
  'tesla-optimus',
  'agility-robotics',
  'apptronik',
  'boston-dynamics',
  'physical-intelligence',
  'nvidia',
  'skild-ai',
  '1x',
  'agibot',
  'galbot',
  'fourier',
  'ubtech',
];

const articleKeys = (slug: string) => briefArticles(companyBrief(slug)).map((article) => `${article.domain}/${article.slug}`);

describe('the brief registry', () => {
  it('holds the thirteen briefs, each slug once, none a filing-based profile', () => {
    expect(COMPANY_BRIEFS.map((brief) => brief.slug)).toEqual(SLUGS);
    expect(SLUGS).not.toContain('unitree');
    for (const profile of COMPANY_PROFILES) expect(isCompanyBriefSlug(profile.slug), profile.slug).toBe(false);
    expect(() => companyBrief('unitree')).toThrow();
  });

  it('parses every brief with the schema', () => {
    for (const brief of COMPANY_BRIEFS) {
      const parsed = companyBriefSchema.safeParse(brief);
      expect(parsed.success, `${brief.slug}: ${parsed.error?.message}`).toBe(true);
    }
  });

  it('names a market-map company that exists, one brief per company', () => {
    const ids = COMPANY_BRIEFS.map((brief) => brief.companyId);
    expect(new Set(ids).size).toBe(ids.length);
    for (const brief of COMPANY_BRIEFS) {
      expect(COMPANIES.some((company) => company.id === brief.companyId), brief.slug).toBe(true);
    }
  });

  it('leads the search title with the company name and states it in the description', () => {
    for (const brief of COMPANY_BRIEFS) {
      const term = briefHeadTerm(brief);
      expect(brief.title.startsWith(term), `${brief.slug}: "${brief.title}"`).toBe(true);
      expect(brief.description.toLowerCase(), brief.slug).toContain(term.toLowerCase());
    }
    expect(briefHeadTerm(companyBrief('tesla-optimus'))).toBe('Tesla');
  });
});

describe('the summary', () => {
  it('runs 40 to 300 words, citation tokens not counted', () => {
    for (const brief of COMPANY_BRIEFS) {
      const words = summaryWordCount(brief);
      expect(words, brief.slug).toBeGreaterThanOrEqual(40);
      expect(words, brief.slug).toBeLessThanOrEqual(300);
    }
  });

  it('ends every sentence on one or more citations', () => {
    for (const brief of COMPANY_BRIEFS) {
      for (const paragraph of brief.summary) {
        for (const sentence of summarySentences(paragraph)) {
          expect(sentenceEndsWithCitation(sentence), `${brief.slug}: ${sentence}`).toBe(true);
        }
      }
    }
  });

  it('cites only ids in the citation registry, in well-formed tokens', () => {
    for (const brief of COMPANY_BRIEFS) {
      const ids = summaryCitationIds(brief);
      expect(ids.length, brief.slug).toBeGreaterThan(0);
      for (const id of ids) expect(getCitation(id), `${brief.slug}: ${id}`).toBeDefined();
      for (const paragraph of brief.summary) {
        expect(summaryPlainText(paragraph), brief.slug).not.toMatch(/\[\[|\]\]/);
      }
    }
  });

  it('numbers each source once, by its first citation', () => {
    for (const brief of COMPANY_BRIEFS) {
      const sources = briefSources(brief);
      expect(sources.map((source) => source.id)).toEqual([...new Set(summaryCitationIds(brief))]);
      expect(sources.map((source) => source.number)).toEqual(sources.map((_, index) => index + 1));
    }
    const figure = briefSources(companyBrief('figure-ai'));
    expect(figure[0].id).toBe('helix-2025');
  });

  it('splits a paragraph into text and citation runs, in order', () => {
    expect(summaryParts('One fact. [[a-2025]] Two facts. [[b-2024]] [[c-2023]]')).toEqual([
      { kind: 'text', text: 'One fact.' },
      { kind: 'cite', ids: ['a-2025'] },
      { kind: 'text', text: ' Two facts.' },
      { kind: 'cite', ids: ['b-2024', 'c-2023'] },
    ]);
  });

  it('finds a sentence that has no citation, and is not fooled by abbreviations or decimals', () => {
    expect(summarySentences('Figure raised $1.5 billion. [[a]] It ships robots. Nobody cites this. [[b]]')).toEqual([
      'Figure raised $1.5 billion. [[a]]',
      'It ships robots.',
      'Nobody cites this. [[b]]',
    ]);
    expect(summarySentences('Tesla, Inc. sells in the U.S. Army bases. [[a]] Musk said "no." [[b]]')).toEqual([
      'Tesla, Inc. sells in the U.S. Army bases. [[a]]',
      'Musk said "no." [[b]]',
    ]);
    expect(sentenceEndsWithCitation('It ships robots.')).toBe(false);
    expect(sentenceEndsWithCitation('It ships robots [[a]].')).toBe(true);
    expect(sentenceEndsWithCitation('It ships robots. [[a]] [[b]]')).toBe(true);
  });
});

describe('articles that cover the company', () => {
  it('gives every company page its match terms, and no terms to a company without a page', () => {
    expect(Object.keys(COMPANY_BRIEF_MATCH_TERMS).sort()).toEqual([...companyPageSlugs()].sort());
  });

  it('lists at least one published article for every brief, most mentions first', () => {
    const published = new Set(publishedModules().map((entry) => `${entry.domain}/${entry.slug}`));
    for (const brief of COMPANY_BRIEFS) {
      const articles = briefArticles(brief);
      expect(articles.length, brief.slug).toBeGreaterThan(0);
      for (const article of articles) {
        expect(published.has(`${article.domain}/${article.slug}`)).toBe(true);
        expect(article.href).toBe(`/${article.domain}/${article.slug}/`);
        expect(article.mentions).toBeGreaterThan(0);
      }
      const mentions = articles.map((article) => article.mentions);
      expect(mentions).toEqual([...mentions].sort((a, b) => b - a));
    }
  });

  it('finds the articles that name the company and leaves out other things with its words', () => {
    expect(articleKeys('figure-ai')).toContain('frontier/competing-theses');
    // "| Figure |" heads a column of numbers there.
    expect(articleKeys('figure-ai')).not.toContain('adjacent/surgical');
    expect(articleKeys('tesla-optimus')).toContain('frontier/dexterity');
    expect(articleKeys('tesla-optimus')).not.toContain('adjacent/autonomous-vehicles');
    // Meta's Digit 360 sensor.
    expect(articleKeys('agility-robotics')).not.toContain('frontier/dexterity');
    expect(articleKeys('agility-robotics')).toContain('data-hardware/industrial-deployment');
    // The Apollo spacecraft and Baidu's Apollo Go.
    expect(articleKeys('apptronik')).not.toContain('classical/state-estimation');
    expect(articleKeys('apptronik')).not.toContain('adjacent/autonomous-vehicles');
    expect(articleKeys('apptronik')).toContain('manipulation/comparison-matrix');
    // World Labs' Atlas.
    expect(articleKeys('boston-dynamics')).not.toContain('world-models/generative-sim');
    expect(articleKeys('physical-intelligence')[0]).toBe('manipulation/pi-line');
    // ByteDance's GR-1 to GR-3.
    expect(articleKeys('fourier')).not.toContain('world-models/generative-video');
    expect(articleKeys('fourier')).toContain('rl-sim2real/sim2real-transfer');
    // Weave's laundry robots Isaac 0 and Isaac 1, not NVIDIA's simulator.
    expect(articleKeys('nvidia')).not.toContain('manipulation/deformable-objects');
    expect(articleKeys('nvidia')).not.toContain('adjacent/home-robots');
    expect(articleKeys('nvidia')).toContain('rl-sim2real/robot-simulators');
  });

  it('matches whole words, case-sensitively, in prose only', () => {
    const figure = { terms: ['Figure', 'Helix'] };
    expect(termMentions('Figure reports. Figure’s Helix 02.', figure)).toBe(3);
    expect(termMentions('a figure, HelixClockwork, <Figure src="x"/>, /figure/', figure)).toBe(0);
    expect(termMentions('Meta’s Digit 360 and Agility’s Digit', { terms: ['Digit'], except: ['Digit 360'] })).toBe(1);
    expect(termMentions('π0.5 and π*0.6 and π₀ and 2π', { terms: ['π', 'π0', 'π₀'] })).toBe(3);
    const body = [
      "import { HelixClockwork } from '@/components/interactive/helix-clockwork';",
      'import {',
      '  Figure,',
      "} from '@/components/figure';",
      '| Measure | Figure |',
      '| --- | --- |',
      '| Units | Figure 03 |',
      '`Figure` in code, https://figure.ai/Figure',
    ].join('\n');
    expect(termMentions(articleProseOnly(body), figure)).toBe(1);
  });

  it('says how many articles there are and in what order', () => {
    expect(articlesLead(0, 'Galbot')).toBe('No published article names Galbot or its products yet.');
    expect(articlesLead(1, 'Galbot')).toBe('One published article names Galbot or its products.');
    expect(articlesLead(3, 'Galbot')).toBe(
      '3 published articles name Galbot or its products, those that name them most often first.',
    );
  });
});

describe('companies a guide names', () => {
  const ON_HOLD = ['manipulation/knowledge-insulation', 'world-models/jepa', 'data-hardware/actuators-and-motors'];
  const guides = publishedModules().map(({ domain, slug }) => ({ domain, slug, key: `${domain}/${slug}` }));

  it('links no company on one mention, and none by its products alone', () => {
    const linked = (prose: string) => companiesInProse(prose).map(({ name }) => name);
    expect(linked('NVIDIA trains GR00T.')).toEqual(['NVIDIA']);
    expect(linked('NVIDIA funds a lab.')).toEqual([]);
    // Two products, and nothing that says whose they are.
    expect(linked('GR00T runs on Jetson. π0 and π0.5 do not. Atlas and Spot walk.')).toEqual([]);
    expect(linked('Tesla shows Optimus. Optimus walks.')).toEqual(['Tesla (Optimus)']);
    expect(linked('Tesla cars drive. Tesla also sells them.')).toEqual([]);
    // Another thing with the company's name does not name the company.
    expect(linked('A Fourier transform of the GR-3 data, then of the GR-1 data.')).toEqual([]);
  });

  it('prints the name of every company a guide links', () => {
    /** The first word of the company's name, in the cases guides write it. */
    const printed = (prose: string, name: string) => {
      const word = name.split(' ')[0];
      return new RegExp(`\\b${word}\\b`, word === word.toUpperCase() ? 'i' : '').test(prose);
    };
    let links = 0;
    for (const { domain, slug, key } of guides) {
      for (const { name } of companiesInGuide(domain, slug)) {
        links += 1;
        expect(printed(articleProse(domain, slug), name), `${key}: ${name}`).toBe(true);
      }
    }
    expect(links).toBeGreaterThan(100);
    const names = (key: string) => {
      const [domain, slug] = key.split('/');
      return companiesInGuide(domain, slug).map(({ name }) => name);
    };
    // Eleven mentions of π0 and π0.5 and their maker never named.
    expect(names('data-hardware/lerobot')).not.toContain('Physical Intelligence');
    // The maker named, with its models mentioned again.
    expect(names('manipulation/action-chunking')).toContain('Physical Intelligence');
    // NVIDIA, for the graphics card cuRobo needs, and its Isaac Lab Mimic.
    expect(names('classical/kinematics')).toEqual(['NVIDIA']);
    // One fine-tuned π0.5.
    expect(names('classical/perception')).toEqual([]);
    expect(names('manipulation/deformable-objects')).not.toContain('NVIDIA');
    expect(names('adjacent/home-robots')).not.toContain('NVIDIA');
    expect(names('frontier/robotics-in-2026')).not.toContain('NVIDIA');
  });

  it('links a company only from guides its own page lists', () => {
    for (const brief of COMPANY_BRIEFS) {
      const path = companyPagePath(brief.slug);
      const linking = guides
        .filter(({ domain, slug }) => companiesInGuide(domain, slug).some(({ href }) => href === path))
        .map(({ key }) => key);
      const listed = briefArticles(brief).filter(({ mentions }) => mentions > 1);
      const listedKeys = listed.map(({ domain, slug }) => `${domain}/${slug}`);
      for (const key of linking) expect(listedKeys, brief.slug).toContain(key);
    }
  });

  it('names each company as its page does, the most mentioned first', () => {
    expect(companiesInGuide('frontier', 'quadruped-robots')).toEqual([
      { name: 'Boston Dynamics', href: '/companies/boston-dynamics/' },
      { name: 'Unitree Robotics', href: '/companies/unitree/' },
    ]);
    expect(companiesInGuide('adjacent', 'drones')).toEqual([]);
  });

  it('leaves the guides on hold as they are', () => {
    for (const key of ON_HOLD) {
      expect(guides.some((guide) => guide.key === key), key).toBe(true);
      const [domain, slug] = key.split('/');
      expect(companiesInGuide(domain, slug), key).toEqual([]);
    }
  });
});

describe('registry membership', () => {
  const paths = COMPANY_BRIEFS.map((brief) => companyPagePath(brief.slug));

  it('serves every brief from the company route', () => {
    expect(COMPANY_BRIEF_PATHS).toEqual(paths);
    // app/companies/[slug]/page.tsx generateStaticParams serves these.
    const slugs = companyPageSlugs();
    expect(slugs).toEqual([...COMPANY_PROFILES.map((profile) => profile.slug), ...SLUGS]);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('lists every brief in the sitemap, llms.txt and the site-card matrix, after the Unitree profile', () => {
    const at = SITEMAP_STANDALONE_PATHS.indexOf('/companies/unitree/');
    expect(SITEMAP_STANDALONE_PATHS.slice(at + 1, at + 1 + paths.length)).toEqual(paths);
    const llmsPages = registryLlmsInput().pages.map((page) => page.path);
    const destinations: readonly string[] = SITE_CARD_DESTINATIONS;
    for (const path of paths) {
      expect(llmsPages, path).toContain(path);
      expect(destinations, path).toContain(path);
    }
  });

  it('gives every brief a search profile from the brief', () => {
    for (const brief of COMPANY_BRIEFS) {
      expect(ROUTE_SEO_PROFILES[companyPagePath(brief.slug)]).toEqual({
        title: brief.title,
        headTerm: briefHeadTerm(brief),
        description: brief.description,
        queries: [],
      });
    }
  });

  it('dates every brief from sources that exist, with a recorded date', () => {
    for (const brief of COMPANY_BRIEFS) {
      const path = companyPagePath(brief.slug);
      const sources = ROUTE_SOURCES[path];
      expect(sources, path).toContain(`data/company-briefs/${brief.slug}.ts`);
      for (const source of sources) expect(existsSync(join(process.cwd(), source)), source).toBe(true);
      expect(dates.routes, path).toHaveProperty([path]);
    }
  });

  it('links every company page from the market map sheet and the public tables', () => {
    const hrefs = companyPageHrefs();
    expect(hrefs['unitree-robotics']).toBe('/companies/unitree/');
    for (const brief of COMPANY_BRIEFS) expect(hrefs[briefCompany(brief).id]).toBe(companyPagePath(brief.slug));
    expect(Object.keys(hrefs)).toHaveLength(COMPANY_PROFILES.length + COMPANY_BRIEFS.length);
    // Public tables print their own names for some of them.
    expect(companyPageHrefForName('Tesla')).toBe('/companies/tesla-optimus/');
    expect(companyPageHrefForName('UBTech Robotics')).toBe('/companies/ubtech/');
    expect(companyPageHrefForName('NVIDIA')).toBe('/companies/nvidia/');
    expect(companyPageHrefForName('Unitree Robotics')).toBe('/companies/unitree/');
    expect(companyPageHrefForName('Intuitive Surgical')).toBeUndefined();
  });
});
