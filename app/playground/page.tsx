import type { Metadata } from 'next';
import { PlaygroundCanvas } from '@/components/three/playground-canvas';
import { routeOpenGraph, routeTwitter } from '@/lib/og-cards';
import { materialAttributes } from '@/lib/site-materials';
import { playgroundJsonLd } from '@/lib/structured-data';
import {
  STANDALONE_SEO_DESCRIPTIONS,
  STANDALONE_SEO_TITLES,
} from '@/lib/seo';

const title = '3D Kinematics Playground';

export const metadata: Metadata = {
  title: STANDALONE_SEO_TITLES.playground,
  description: STANDALONE_SEO_DESCRIPTIONS.playground,
  // Full card blocks restated: a route-level object replaces the
  // layout's for the same key (no deep merge). og:title is the plain
  // page title so the card matches the rendered h1
  // instead of the templated '| Robot Wiki' document title.
  openGraph: routeOpenGraph(title),
  twitter: routeTwitter(title),
};

export default function PlaygroundPage() {
  return (
    <div
      data-page-frame="frame:playground"
      className="sheet sheet-wide sheet-masthead"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: playgroundJsonLd(STANDALONE_SEO_DESCRIPTIONS.playground),
        }}
      />
      {/* data-pagefind-body scoped to the heading and the description:
          Pagefind excludes every page that declares no body region once
          one page declares one, so this route needed its own.
          The playground below carries live readouts
          that change on every interaction and are not prose. */}
      {/* The playground representative surface declares its material. */}
      <div
        data-pagefind-body
        {...materialAttributes('paper')}
        className="material-paper"
      >
        <h1
          data-tektur-role="page-h1"
          className="font-display-page display-h1"
        >
          3D Kinematics Playground
        </h1>
        <p className="page-lead max-w-[44rem]!">
          Pose the SO-101, a small open-source robot arm, one joint at a time,
          or click the floor and watch it work out how to reach. Record a few
          poses and play them back as one smooth motion.
        </p>
      </div>

      <section aria-label="3D robot playground" className="mt-12">
        <PlaygroundCanvas />
      </section>

      <p className="mt-12 max-w-[68ch] text-[13px] leading-relaxed text-text-dim">
        Model: the SO-101 arm from{' '}
        <a
          data-brand-control-id="control:link-focus"
          href="https://github.com/TheRobotStudio/SO-ARM100"
          target="_blank"
          rel="noopener"
          className="ink-link"
        >
          TheRobotStudio/SO-ARM100
        </a>{' '}
        (Apache-2.0), loaded from its URDF. Everything runs in your browser.
      </p>
    </div>
  );
}
