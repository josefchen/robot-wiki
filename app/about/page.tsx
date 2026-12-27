import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs, breadcrumbJsonLd } from '@/components/article/breadcrumbs';
import { SiteStatement } from '@/components/site-statement';
import { IntentLink } from '@/components/ui/intent-link';
import { DOMAIN_META } from '@/data/modules';
import { ABOUT_STATEMENT, PUBLIC_IDENTITY } from '@/lib/identity';
import { learningPaths } from '@/lib/learning-paths';
import { routeOpenGraph, routeTwitter } from '@/lib/og-cards';
import {
  STANDALONE_SEO_DESCRIPTIONS,
  STANDALONE_SEO_TITLES,
} from '@/lib/seo';
import { webPageJsonLd } from '@/lib/structured-data';

const title = 'About';

export const metadata: Metadata = {
  title: STANDALONE_SEO_TITLES.about,
  description: STANDALONE_SEO_DESCRIPTIONS.about,
  openGraph: routeOpenGraph(title),
  twitter: routeTwitter(title),
};

const sectionHeading = 'section-h2';
const prose = 'mt-4 font-serif text-base leading-[1.62] text-text';
const inlineLink =
  'ink-link';

/**
 * Scope, reading guidance and citation conventions: the text the home page
 * carried before it became a front page. The scope statement names domains
 * by their sidebar display names and states its exclusions as plain fact.
 */
export default function AboutPage() {
  const paths = learningPaths();
  return (
    <article data-page-frame="frame:narrow" className="sheet sheet-prose sheet-masthead">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: breadcrumbJsonLd([
            { label: 'Home', href: '/' },
            { label: title, href: '/about/' },
          ]),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: webPageJsonLd({
            type: 'AboutPage',
            path: '/about/',
            name: `${title} ${PUBLIC_IDENTITY}`,
            description: ABOUT_STATEMENT,
          }),
        }}
      />
      <Breadcrumbs variant="eyebrow" items={[{ label: 'Home', href: '/' }, { label: title }]} />
      <header data-pagefind-body>
        <h1 className="display-h1">
          {title} {PUBLIC_IDENTITY}
        </h1>
        <p
          data-about-scope
          className="page-lead"
        >
          <SiteStatement text={ABOUT_STATEMENT} /> It runs from{' '}
          {DOMAIN_META.manipulation.name} and{' '}
          {DOMAIN_META['world-models'].name} to the{' '}
          {DOMAIN_META.classical.name} underneath. The Market Map and the
          Robotics now page record the industry as sourced data; investment
          advice is excluded.
        </p>
      </header>

      <section aria-labelledby="reading-heading" data-pagefind-body className="mt-16">
        <h2 id="reading-heading" className={sectionHeading}>
          Reading the wiki
        </h2>
        <p className={prose}>
          Each article stands alone, but within a domain later articles
          assume the earlier ones. Start with{' '}
          <IntentLink
            data-brand-control-id="control:link-focus"
            href="/manipulation/action-chunking/"
            className={inlineLink}
          >
            Action Chunking (ACT and ALOHA)
          </IntentLink>
          , which shows the format every article follows.
        </p>
        <p className={prose}>
          The one prerequisite is fluency in machine learning. Where an
          article needs a classical result, it links to the article that
          derives it. Terms are defined where they first appear and collected
          in the{' '}
          <IntentLink
            data-brand-control-id="control:link-focus"
            href="/glossary/"
            className={inlineLink}
          >
            glossary
          </IntentLink>
          .
        </p>
        <p className={prose}>
          Technical claims trace to cited evidence. Each citation links to
          its source, and every article ends with a reference list. Sources
          range from research papers to company documentation and labeled
          community estimates; the kind of source tells you how far to trust
          a claim. Where researchers disagree, the article says who holds
          which view.
        </p>
      </section>

      <section aria-labelledby="paths-heading" data-pagefind-body className="mt-16">
        <h2 id="paths-heading" className={sectionHeading}>
          Reading paths
        </h2>
        {paths.map((path) => (
          <section
            key={path.id}
            aria-labelledby={`reading-path-${path.id}`}
            className="mt-8"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 id={`reading-path-${path.id}`} className="font-display text-lg font-semibold leading-snug text-text">
                <IntentLink data-brand-control-id="control:link-focus" href={path.hub} className="hover:underline">
                  {path.title}
                </IntentLink>
              </h3>
              {path.minutes && (
                <span className="whitespace-nowrap font-sans text-sm tabular-nums text-text-dim">
                  <span className="sr-only">Estimated reading time </span>{path.minutes} min
                </span>
              )}
            </div>
            <IntentLink
              href={path.example.href}
              data-brand-control-id="control:link-focus"
              className="ink-link mt-2 inline-block font-sans text-base leading-relaxed"
            >
              {path.example.question}
            </IntentLink>
            <ol className="mt-3 list-decimal space-y-2 pl-6 font-sans text-base text-text marker:tabular-nums marker:text-text-dim">
              {path.entries.map((entry) => (
                <li key={`${entry.domain}/${entry.slug}`}>
                  <IntentLink
                    data-brand-control-id="control:link-focus"
                    href={`/${entry.domain}/${entry.slug}/`}
                    className="ink-link"
                  >
                    {entry.title}
                  </IntentLink>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </section>

      <p className="mt-12 font-sans text-sm leading-relaxed text-text-dim">
        To report an error, see the{' '}
        <Link
          data-brand-control-id="control:link-focus"
          href="/editorial-policy/"
          className={inlineLink}
        >
          editorial policy
        </Link>
        . Every image license is listed in the{' '}
        <Link
          data-brand-control-id="control:link-focus"
          href="/credits/"
          className={inlineLink}
        >
          credits
        </Link>
        .
      </p>
    </article>
  );
}
