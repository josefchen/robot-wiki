import { CONTENT_LICENSE_URL } from '@/lib/seo';

const linkProps = { className: 'ink-link', 'data-brand-control-id': 'control:link-focus' } as const;

/** Where the companies' figures come from and how to reuse them, under the map and the table. */
export function MarketDataNote() {
  return (
    <p className="mt-12 max-w-prose text-base leading-relaxed text-text">
      Figures come from company statements, filings and press reports. Each company&apos;s details list them with the day
      they were read, and one{' '}
      <a {...linkProps} href="/company-sources.json">
        file of all sources (JSON)
      </a>{' '}
      holds the same links. You may reuse the data under{' '}
      <a {...linkProps} href={CONTENT_LICENSE_URL}>
        CC BY 4.0
      </a>
      : credit Robot Wiki with a link.
    </p>
  );
}
