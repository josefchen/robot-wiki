import type { Metadata } from 'next';
import Link from 'next/link';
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
          Robot Wiki uses Vercel Web Analytics to see which pages are read
          and how readers find them. It measures anonymous, aggregate traffic
          only, with no advertising identifiers and no profile of you across
          sites.
        </p>
        <p className="mt-3 text-sm text-text-dim">
          Last updated <time dateTime="2026-12-20">December 20, 2026</time>
        </p>
      </header>

      <section aria-labelledby="collected-heading" className="mt-16">
        <h2 id="collected-heading" className={heading}>
          What is measured
        </h2>
        <p className={prose}>
          Each page view records the page path, the referring site, an
          approximate region, the browser, operating system and device type,
          and the time. Query strings and fragments are removed before
          anything is sent, so what you type into site search is never
          recorded.
        </p>
        <p className={prose}>
          On the search page we count how often readers open a result,
          reach a citing chapter from a paper title, or follow a link to
          an original source. The category is the only
          detail recorded about the selection. Your search words and the
          chosen link are excluded.
        </p>
        <p className={prose}>
          In the Teleoperation Rigs article, we count openings of the GELLO
          UR5 controller parts list. In Major Datasets, we count openings
          of the BridgeData authors’ project page. The 3D models guide and file register
          also count openings of the UR3e CAD file page. The Generative Video
          World Models article counts openings of WorldSimProbe’s action
          calibration test. In Diffusion Policy, we count openings of the
          authors’ Push-T experiment tables. In Knowledge Insulation, we
          count openings of the paper’s drawer test. Grasp Planning counts
          openings of Lynch and Park’s force-closure lecture and their spatial
          grasp figure separately. Each count uses a
          fixed event name and carries no additional details about the click.
        </p>
        <p className={prose}>
          We count successful copies of the arm torque calculation and the
          results in the JEPA and Knowledge Insulation guides. Only a fixed
          event name identifies the example. The numbers you enter, the copied
          text and what you do with it stay private.
        </p>
      </section>

      <section aria-labelledby="excluded-heading" className="mt-16">
        <h2 id="excluded-heading" className={heading}>
          What is excluded
        </h2>
        <p className={prose}>
          No names, email addresses, account identifiers, search terms or
          form contents are sent. The site has no user accounts, advertising
          pixels or Google Analytics. Analytics is off on preview and local
          builds.
        </p>
      </section>

      <section aria-labelledby="purpose-heading" className="mt-16">
        <h2 id="purpose-heading" className={heading}>
          Purpose and questions
        </h2>
        <p className={prose}>
          The totals show which links into the site are broken and which
          articles to update first. They are never sold or used for
          advertising. Vercel processes them as the site&apos;s host and
          analytics provider.
        </p>
        <p className="mt-4 font-sans text-sm leading-relaxed text-text-dim">
          Questions go through the same channel as corrections; see the{' '}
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
