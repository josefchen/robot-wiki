import type { Company } from '../data/schemas/company.ts';
import type { GlossaryTerm } from '../data/schemas/glossary.ts';
import { getCompanyLogo } from '../data/logos.ts';
import { COMPANIES_PATH, COMPANIES_TITLE } from './company-pages.ts';
import { companyShortName } from './market-map.ts';
import { CONTENT_LICENSE_URL, personJsonLd, publisherJsonLd, serializeJsonLd } from './seo.ts';
import { SITE_DISPLAY_NAME, SITE_URL } from './site.ts';

/**
 * JSON-LD for the fixed routes that are not articles or hubs. Every exported
 * page carries at least one node (the build's SEO check fails otherwise), so
 * each fixed route names what it is in schema.org terms.
 */

const WEBSITE_REF = { '@id': `${SITE_URL}/#website` } as const;

export function glossaryTermUrl(id: string): string {
  return `${SITE_URL}/glossary/#${id}`;
}

/** The glossary as one DefinedTermSet, each term anchored at its own id. */
export function glossaryJsonLd(
  terms: ReadonlyArray<Pick<GlossaryTerm, 'id' | 'term' | 'definition'>>,
): string {
  const setId = `${SITE_URL}/glossary/#defined-term-set`;
  return serializeJsonLd({
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    '@id': setId,
    url: `${SITE_URL}/glossary/`,
    name: `${SITE_DISPLAY_NAME} glossary`,
    inLanguage: 'en',
    isPartOf: WEBSITE_REF,
    hasDefinedTerm: terms.map((term) => ({
      '@type': 'DefinedTerm',
      '@id': glossaryTermUrl(term.id),
      url: glossaryTermUrl(term.id),
      name: term.term,
      description: term.definition,
      inDefinedTermSet: { '@id': setId },
    })),
  });
}

/**
 * A company's canonical link: its own site, or its card on the map when the
 * registry records no website.
 */
export function companyUrl(company: Pick<Company, 'id' | 'website'>): string {
  return company.website ?? `${SITE_URL}/market-map/#company-${company.id}`;
}

export function companyLogoUrl(
  company: Pick<Company, 'logo'>,
): string | undefined {
  const asset = company.logo ? getCompanyLogo(company.logo) : undefined;
  return asset ? `${SITE_URL}${asset.file}` : undefined;
}

/** The market map as an ItemList with one Organization per company. */
export function marketMapJsonLd(
  companies: ReadonlyArray<Pick<Company, 'id' | 'name' | 'website' | 'logo'>>,
): string {
  return serializeJsonLd({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': `${SITE_URL}/market-map/#companies`,
    url: `${SITE_URL}/market-map/`,
    name: 'Robotics and embodied-AI companies',
    numberOfItems: companies.length,
    itemListElement: companies.map((company, index) => {
      const logo = companyLogoUrl(company);
      return {
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'Organization',
          name: company.name,
          url: companyUrl(company),
          ...(logo ? { logo } : {}),
        },
      };
    }),
  });
}

/** The company hub: a collection page whose items are the company pages it links to. */
export function companyListJsonLd(
  rows: ReadonlyArray<{ name: string; href: string }>,
  description: string,
): string {
  const url = `${SITE_URL}${COMPANIES_PATH}`;
  return serializeJsonLd({
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${url}#collection`,
    url,
    name: COMPANIES_TITLE,
    description,
    inLanguage: 'en',
    isPartOf: WEBSITE_REF,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: rows.length,
      itemListElement: rows.map((row, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: row.name,
        url: `${SITE_URL}${row.href}`,
      })),
    },
  });
}

/** The 3D playground is a browser application, free to use. */
export function playgroundJsonLd(description: string): string {
  return serializeJsonLd({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    '@id': `${SITE_URL}/playground/#application`,
    url: `${SITE_URL}/playground/`,
    name: '3D Kinematics Playground',
    description,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript and WebGL.',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    isPartOf: WEBSITE_REF,
  });
}

/** The interactive 3D explainers: a learning resource, not an article. */
export function howRobotsWorkJsonLd(description: string): string {
  return serializeJsonLd({
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    '@id': `${SITE_URL}/how-robots-work/#explainers`,
    url: `${SITE_URL}/how-robots-work/`,
    name: 'How robots work',
    description,
    learningResourceType: 'Interactive explainer',
    interactivityType: 'active',
    inLanguage: 'en',
    isAccessibleForFree: true,
    isPartOf: WEBSITE_REF,
  });
}

/** A plain WebPage node for a fixed route that is neither list nor app. */
export function webPageJsonLd({
  path,
  name,
  description,
  type = 'WebPage',
  lastReviewed,
  mainEntity,
}: {
  path: string;
  name: string;
  description?: string;
  type?: 'WebPage' | 'AboutPage' | 'SearchResultsPage';
  /** The day the page says its facts were last read, ISO YYYY-MM-DD. */
  lastReviewed?: string;
  mainEntity?: object;
}): string {
  return serializeJsonLd({
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${SITE_URL}${path}#webpage`,
    url: `${SITE_URL}${path}`,
    name,
    ...(description ? { description } : {}),
    ...(lastReviewed ? { lastReviewed } : {}),
    ...(mainEntity ? { mainEntity } : {}),
    inLanguage: 'en',
    isPartOf: WEBSITE_REF,
  });
}

/**
 * A downloadable table as a schema.org Dataset, which is what Google Dataset
 * Search reads. The page carries it beside its own node, and the
 * distribution is the CSV the page links to.
 */
export function datasetJsonLd({
  path,
  csvPath,
  name,
  description,
  dateModified,
  columns,
  temporalCoverage,
}: {
  path: string;
  csvPath: string;
  name: string;
  description: string;
  dateModified: string;
  columns: readonly string[];
  temporalCoverage?: string;
}): string {
  return serializeJsonLd({
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    '@id': `${SITE_URL}${path}#dataset`,
    url: `${SITE_URL}${path}`,
    name,
    description,
    dateModified,
    ...(temporalCoverage ? { temporalCoverage } : {}),
    variableMeasured: [...columns],
    inLanguage: 'en',
    isAccessibleForFree: true,
    license: CONTENT_LICENSE_URL,
    creator: { '@id': `${SITE_URL}/#organization`, '@type': 'Organization', name: SITE_DISPLAY_NAME, url: `${SITE_URL}/` },
    distribution: [{
      '@type': 'DataDownload',
      encodingFormat: 'text/csv',
      contentUrl: `${SITE_URL}${csvPath}`,
    }],
    isPartOf: WEBSITE_REF,
  });
}

/**
 * The company a profile is about, from its market-map row. A row named for a
 * product line ("Tesla (Optimus)") gives the company's own name, and none of
 * the row's other names, which are the product's. `printsRecord` says the
 * page shows the map's record, which holds the other names, the mark and the
 * country.
 */
export function companyEntity(
  path: string,
  company: Pick<Company, 'name' | 'aka' | 'website' | 'logo' | 'founded' | 'hq'>,
  { printsRecord }: { printsRecord: boolean },
): object {
  const name = companyShortName(company.name);
  const alternateName = printsRecord && name === company.name ? company.aka : [];
  const logo = printsRecord ? companyLogoUrl(company) : undefined;
  return {
    '@type': 'Organization',
    '@id': `${SITE_URL}${path}#company`,
    name,
    ...(alternateName.length > 0 ? { alternateName } : {}),
    ...(company.website ? { url: company.website } : {}),
    ...(logo ? { logo } : {}),
    ...(company.founded ? { foundingDate: String(company.founded) } : {}),
    address: {
      '@type': 'PostalAddress',
      ...(company.hq.city ? { addressLocality: company.hq.city } : {}),
      ...(printsRecord ? { addressCountry: company.hq.country } : {}),
    },
  };
}

/**
 * A weekly edition as an article. `asOf` is the date its lead ends on. A
 * finished week is published under that date, as in the list of editions and
 * the feed; a week in progress has no publication date yet.
 */
export function weeklyEditionJsonLd({
  path,
  title,
  description,
  asOf,
  complete,
}: {
  path: string;
  title: string;
  description: string;
  asOf: string;
  complete: boolean;
}): string {
  const url = `${SITE_URL}${path}`;
  return serializeJsonLd({
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: title,
    description,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    author: personJsonLd(),
    publisher: publisherJsonLd(),
    ...(complete ? { datePublished: asOf } : {}),
    dateModified: asOf,
    inLanguage: 'en',
    isAccessibleForFree: true,
    isPartOf: WEBSITE_REF,
  });
}
