import type { Metadata } from 'next';
import Link from 'next/link';
import { MeasurementChoice } from '@/components/analytics/measurement-choice';
import { POSTHOG } from '@/lib/measurement-config';
import { ENABLE_ANALYTICS } from '@/lib/site';
import { Breadcrumbs } from '@/components/article/breadcrumbs';
import { routeOpenGraph, routeTwitter } from '@/lib/og-cards';
import { webPageJsonLd } from '@/lib/structured-data';
import {
  STANDALONE_SEO_DESCRIPTIONS,
  STANDALONE_SEO_TITLES,
} from '@/lib/seo';

const title = 'Privacy';

export const metadata: Metadata = {
  title: STANDALONE_SEO_TITLES.privacy,
  description: STANDALONE_SEO_DESCRIPTIONS.privacy,
  robots: { index: false, follow: true },
  openGraph: routeOpenGraph(title),
  twitter: routeTwitter(title),
};

const heading = 'section-h2';
const prose = 'mt-4 font-serif text-base leading-[1.62] text-text';

export default function PrivacyPage() {
  return (
    <article data-page-frame="frame:narrow" className="mx-auto w-full max-w-[calc(65ch+4rem)] px-6 py-12 md:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: webPageJsonLd({
            path: '/privacy/',
            name: title,
            description: STANDALONE_SEO_DESCRIPTIONS.privacy,
          }),
        }}
      />
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: title }]} />
      <header data-pagefind-body>
        <h1 className="display-h1">
          Privacy
        </h1>
        <p className="mt-5 font-serif text-base leading-[1.62] text-text">
          Robot Wiki counts visits with Vercel Web Analytics. {POSTHOG
            ? 'Google Analytics and PostHog are optional.'
            : 'Google Analytics is optional.'} Change your choice for this browser at any time.
        </p>
        {ENABLE_ANALYTICS ? <MeasurementChoice settings both={!!POSTHOG} /> : null}
        <p className="mt-3 text-sm text-text-dim">
          Last updated <time dateTime="2026-12-20">December 20, 2026</time>
        </p>
      </header>

      <section aria-labelledby="collected-heading" className="mt-16">
        <h2 id="collected-heading" className={heading}>What Vercel counts</h2>
        <p className={prose}>
          Vercel hosts this site. Its cookie-free analytics count page views,
          referring sites, approximate regions, browser and device types. We strip
          query strings and fragments from page addresses.
        </p>
        <p className={prose}>
          Vercel also counts search result clicks and visits to selected papers,
          parts lists and project sites. Each action has a fixed name. The search
          words and selected search result addresses stay out of the events.
        </p>
        <p className={prose}>
          We count successful copies of the arm torque calculation and the
          results in the JEPA and Knowledge Insulation guides. Only a fixed
          event name identifies the example. The numbers you enter, the copied
          text and what you do with it stay private.
        </p>
      </section>

      <section aria-labelledby="google-heading" className="mt-16">
        <h2 id="google-heading" className={heading}>Optional {POSTHOG ? 'analytics' : 'Google Analytics'}</h2>
        <p className={prose}>
          If allowed, Google Analytics uses first-party cookies to recognize visits
          from this browser. We set a 90-day cookie lifetime. Google receives page
          addresses, the referring site, device and session information, and
          selected campaign labels such as the source of a newsletter link.
        </p>
        {POSTHOG ? (
          <p className={prose}>
            PostHog receives the page path, referring site, campaign labels and
            actions listed below. A random ID in this tab links actions until you
            close the tab or go 30 minutes without a recorded action. We do not
            record your screen or build a reader profile.{' '}
            <a href="https://posthog.com/privacy" className="ink-link">PostHog privacy policy</a>
          </p>
        ) : null}
        <p className={prose}>
          We count actions such as following a finding to a guide, using a figure,
          opening a source, copying a result or section link, or requesting a download.
          We also count empty searches and search errors. We exclude search
          terms, form contents and calculator settings. Advertising features are off.
        </p>
        <p className={prose}>
          The browser saves the choice locally. Declining stops {POSTHOG
            ? 'both tools and clears the tab ID and Google cookies.'
            : 'Google Analytics and clears its cookies.'} Earlier counts remain. After some internal
          clicks, this tab briefly stores the destination path to confirm arrival.
          It expires after 30 seconds. Read{' '}
          <a href="https://policies.google.com/technologies/partner-sites" className="ink-link">
            how Google uses data from partner sites
          </a>.
        </p>
      </section>

      <section aria-labelledby="purpose-heading" className="mt-16">
        <h2 id="purpose-heading" className={heading}>
          Purpose and questions
        </h2>
        <p className={prose}>
          The counts help us find broken links, choose lessons to improve
          and see which sources readers check. We never sell the data or use it for ads.
          Analytics is off on local and preview builds.
        </p>
        <p className="mt-4 font-sans text-sm leading-relaxed text-text-dim">
          Send questions through the corrections channel in our{' '}
          <Link
            data-brand-control-id="control:link-focus"
            href="/editorial-policy/"
            className="ink-link"
          >
            editorial policy
          </Link>
          .
        </p>
      </section>
    </article>
  );
}
