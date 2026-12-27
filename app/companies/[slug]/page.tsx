import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { PageTrail } from '@/components/article/breadcrumbs';
import { PageHeader } from '@/components/data-page/page-header';
import {
  HoldersTable,
  LinesTable,
  ListingTable,
  ModelProductSpecs,
  ProductsTable,
  RegionsTable,
  ResultsTable,
  SecurityTable,
  SoftwareTable,
  TimelineTable,
} from '@/components/company-profile/profile-tables';
import { SubHeading } from '@/components/company-profile/profile-parts';
import { CompanyBriefPage } from '@/components/company-brief/brief-page';
import { ModelViewer } from '@/components/model-viewer/model-viewer';
import { MODELS_3D } from '@/data/models-3d';
import { briefCompany, companyBrief, isCompanyBriefSlug } from '@/lib/company-brief-page';
import { companyForPage, companyPageSlugs } from '@/lib/company-page-links';
import { COMPANIES_LABEL, COMPANIES_PATH } from '@/lib/company-pages';
import {
  PROFILE_SECTIONS,
  companyProfile,
  companyProfilePath,
  holdersLead,
  profileLead,
  sectionLeads,
  securityRecords,
  timelineEvents,
  type ProfileSectionId,
} from '@/lib/company-profile-page';
import { routeOpenGraph, routeTwitter } from '@/lib/og-cards';
import { ROBOTS_IN_3D_PATH, licenceUrl, modelBlockId, modelViewerProps } from '@/lib/robots-in-3d-page';
import { routeSeoProfile } from '@/lib/seo-profiles';
import { materialAttributes } from '@/lib/site-materials';
import { COMPANY_PAGE_SECTION } from '@/lib/site-sections';
import { companyEntity, webPageJsonLd } from '@/lib/structured-data';

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams(): Array<{ slug: string }> {
  return companyPageSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  // The page's h1: the profile's company, or the brief's market-map name.
  const name = isCompanyBriefSlug(slug) ? briefCompany(companyBrief(slug)).name : companyProfile(slug).company.name;
  const seo = routeSeoProfile(companyProfilePath(slug));
  return {
    title: seo.title,
    description: seo.description,
    // Full card blocks restated: a route-level object replaces the layout's
    // for the same key. og:title is the rendered h1.
    openGraph: routeOpenGraph(name),
    twitter: routeTwitter(name),
  };
}

function Section({
  id,
  lead,
  children,
}: {
  id: ProfileSectionId;
  lead: string;
  children: ReactNode;
}) {
  const section = PROFILE_SECTIONS.find((candidate) => candidate.id === id)!;
  // Unnamed, so no landmark: a table region here borrows this heading, and two
  // regions with one name fail landmark-unique.
  return (
    <section id={id} data-profile-section={id} className="mt-16 scroll-mt-24">
      <h2 id={`${id}-heading`} className="section-h2">
        {section.title}
      </h2>
      <p className="section-lead mt-3">{lead}</p>
      {children}
    </section>
  );
}

export default async function CompanyProfilePage({ params }: { params: Params }) {
  const { slug } = await params;
  const path = companyProfilePath(slug);
  const seo = routeSeoProfile(path);
  if (isCompanyBriefSlug(slug)) return <CompanyBriefPage brief={companyBrief(slug)} description={seo.description} />;
  const profile = companyProfile(slug);
  const leads = sectionLeads(profile);
  const modelProducts = profile.products.filter((product) => product.viewerModelId);
  return (
    <div
      data-page-frame="frame:map"
      className="sheet sheet-wide sheet-masthead"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: webPageJsonLd({
            path,
            name: profile.company.name,
            description: seo.description,
            lastReviewed: profile.asOf,
            // This page draws its figures from filings, not from the map's
            // record, so the map's other names, mark and country are not on it.
            mainEntity: companyEntity(path, companyForPage(path), { printsRecord: false }),
          }),
        }}
      />
      <PageTrail
        items={[
          { label: 'Home', href: '/' },
          { label: COMPANIES_LABEL, href: COMPANIES_PATH },
          { label: profile.company.name, href: path },
        ]}
      />
      <div data-pagefind-body {...materialAttributes('paper')} className="material-paper">
        <PageHeader
          title={profile.company.name}
          lead={profileLead(profile)}
          asOf={profile.asOf}
          section={COMPANY_PAGE_SECTION}
          anchors={PROFILE_SECTIONS.map((section) => ({ id: section.id, label: section.title }))}
        />

        {modelProducts.map((product) => {
          const model = MODELS_3D.find((entry) => entry.id === product.viewerModelId);
          if (!model || model.maker !== profile.company.name) throw new Error(`Invalid maker model for ${slug}/${product.id}`);
          return (
            <div key={model.id} className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)] lg:gap-12">
              <ModelViewer {...modelViewerProps(model)} />
              <div className="lg:pt-4">
                <ModelProductSpecs profile={profile} product={product} />
                <p className="mt-6 text-[14px] leading-relaxed text-text-dim">
                  {model.maker} model file<br />
                  <a className="ink-link break-all" href={`${model.repository}/blob/${model.commit}/${model.sourcePath}/${model.urdfFile}`}>
                    {model.urdfFile}
                  </a><br />
                  <a className="ink-link" href={licenceUrl(model)}>{model.licence.name}</a>
                  {' · '}
                  <a className="ink-link" href={`${ROBOTS_IN_3D_PATH}#${modelBlockId(model)}`}>Model details</a>
                </p>
              </div>
            </div>
          );
        })}

        <Section id="products" lead={leads.products}>
          <ProductsTable profile={profile} labelledBy="products-heading" />
        </Section>

        <Section id="money" lead={leads.money}>
          <SubHeading id="results-heading">Results</SubHeading>
          <ResultsTable profile={profile} labelledBy="results-heading" />
          <SubHeading id="lines-heading">Units and revenue by product line</SubHeading>
          <LinesTable profile={profile} labelledBy="lines-heading" />
          <SubHeading id="regions-heading">Share of revenue by market</SubHeading>
          <RegionsTable profile={profile} labelledBy="regions-heading" />
          <SubHeading id="listing-heading">Listing</SubHeading>
          <ListingTable profile={profile} labelledBy="listing-heading" />
          <SubHeading id="holders-heading">Shareholders</SubHeading>
          <p className="mt-2 max-w-[44rem] font-sans text-[14px] leading-[1.55] text-text-dim">{holdersLead(profile)}</p>
          <HoldersTable profile={profile} labelledBy="holders-heading" />
        </Section>

        <Section id="timeline" lead={leads.timeline}>
          <TimelineTable profile={profile} rows={timelineEvents(profile)} labelledBy="timeline-heading" />
        </Section>

        <Section id="software-and-data" lead={leads['software-and-data']}>
          <SoftwareTable profile={profile} labelledBy="software-and-data-heading" />
        </Section>

        <Section id="security" lead={leads.security}>
          <SecurityTable profile={profile} rows={securityRecords(profile)} labelledBy="security-heading" />
        </Section>
      </div>
    </div>
  );
}
