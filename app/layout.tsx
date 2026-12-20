import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { preload } from 'react-dom';
import { Geist, Geist_Mono } from 'next/font/google';
import { POSTHOG } from '@/lib/measurement-config';
import { ReaderMeasurement, MeasurementChoice } from '@/components/analytics/measurement-choice';
import { AnonymousAnalytics } from '@/components/analytics/anonymous-analytics';
import { EarlyReadingEvents } from '@/components/nav/early-reading-events';
import { SiteShell } from '@/components/nav/site-shell';
import {
  ALLOW_INDEXING,
  ENABLE_ANALYTICS,
  SITE_DISPLAY_NAME,
  SITE_URL,
} from '@/lib/site';
import {
  AUTHOR_NAME,
  AUTHOR_PROFILE_URL,
  PUBLIC_DESCRIPTOR,
  PUBLIC_IDENTITY,
} from '@/lib/identity';
import { routeOpenGraph, routeTwitter } from '@/lib/og-cards';
import { HOME_SEO_TITLE } from '@/lib/seo';
import './globals.css';

// The three first-party roles of the Pantheon standard, all under the SIL
// Open Font License: DM Sans for the display H1, section heads and the
// wordmark; Geist for body, interface and captions; Geist Mono for numerals,
// code and tabular readouts. Geist and Geist Mono are variable families, so
// one file covers every weight in use. DM Sans is used at 400 (the H1) and
// 600 (heads) from the two bundled web subsets. The Tektur files under public/fonts stay for the offline OG
// renderer only and are not referenced from this layout.
const geist = Geist({
  variable: '--font-geist',
  subsets: ['latin'],
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  referrer: 'strict-origin',
  // The '%s | Robot Wiki' template must stay in lockstep with
  // SITE_TITLE_SUFFIX in lib/search.ts, which strips the site name off
  // Pagefind result titles; the default is the SEO home title while the
  // site-level description stays the locked descriptor.
  title: {
    default: HOME_SEO_TITLE,
    template: `%s | ${PUBLIC_IDENTITY}`,
  },
  description: PUBLIC_DESCRIPTOR,
  // The site name as a browser and search engine reads it off any route.
  applicationName: PUBLIC_IDENTITY,
  // Author identity: declared once in the root layout so
  // every route inherits meta[name=author] (a route-level metadata object
  // replaces only the keys it declares; authors is never overridden).
  // The value must stay byte-identical with the footer occurrence and the
  // /credits occurrence, so it imports from lib/identity.ts.
  authors: [{ name: AUTHOR_NAME, url: AUTHOR_PROFILE_URL }],
  creator: AUTHOR_NAME,
  // './' resolves against each route's own pathname, so every page gets a
  // route-correct canonical and og:url on the apex origin.
  alternates: {
    canonical: './',
    types: {
      'application/rss+xml': [
        { title: 'Robot Wiki articles', url: `${SITE_URL}/feed.xml` },
        { title: 'Robotics now', url: `${SITE_URL}/now/feed.xml` },
        { title: 'Robot Wiki article updates', url: `${SITE_URL}/changes/feed.xml` },
      ],
    },
  },
  openGraph: {
    // routeOpenGraph re-declares type/url/siteName and the build-time PNG
    // site card; routes that declare their own
    // openGraph object replace this block, no deep merge.
    ...routeOpenGraph(SITE_DISPLAY_NAME),
    description: PUBLIC_DESCRIPTOR,
    locale: 'en_US',
  },
  // summary_large_image: the card is the 1.91:1 asset above, not a small
  // square thumbnail.
  twitter: {
    ...routeTwitter(SITE_DISPLAY_NAME),
    description: PUBLIC_DESCRIPTOR,
  },
  // Site-wide robots guard, driven by ALLOW_INDEXING in lib/site.ts (the
  // single switch). Search engines may use the preview limits below when
  // rendering richer result snippets; /search and /404 pin route-level
  // noindex directives independently.
  robots: ALLOW_INDEXING
    ? {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          'max-image-preview': 'large',
          'max-snippet': -1,
          'max-video-preview': -1,
        },
      }
    : { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  preload('/fonts/dm-sans/DM-Sans-4.004-latin.woff2', {
    as: 'font',
    type: 'font/woff2',
    crossOrigin: 'anonymous',
  });

  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable}`}
    >
      <body>
        <EarlyReadingEvents />
        {/* The skip link is the shell's first tab stop and the shell has to
            be able to take it out of the tab order while the mobile drawer
            holds focus, so SiteShell mounts it as its own first child. */}
        <SiteShell>
          {ENABLE_ANALYTICS ? <MeasurementChoice both={!!POSTHOG} /> : null}
          {children}
        </SiteShell>
        {ENABLE_ANALYTICS ? <ReaderMeasurement posthog={POSTHOG} /> : null}
        {ENABLE_ANALYTICS ? <AnonymousAnalytics /> : null}
      </body>
    </html>
  );
}
