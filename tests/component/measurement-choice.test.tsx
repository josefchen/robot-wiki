import { readFileSync, readdirSync } from 'node:fs';
import Link from 'next/link';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ReaderMeasurement, MeasurementChoice } from '@/components/analytics/measurement-choice';
import {
  MEASUREMENT_ID, PREFERENCE_KEY, arrival, linkAction, markArrival, pageContext, readerAction,
} from '@/lib/reader-analytics';

import { postHogConfig } from '@/lib/posthog';

vi.mock('next/navigation', () => ({ usePathname: () => '/now/' }));

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  sessionStorage.clear();
  localStorage.clear();
});

describe('reader measurement', () => {
  it('keeps approved campaign codes but omits private inputs, fragments and referrer paths', () => {
    const landing = pageContext(
      'https://robot-wiki.com/search/?q=secret&utm_medium=social&utm_source=x&utm_campaign=payback&utm_term=secret#private',
      'Search for secret',
      'https://example.org/user?key=secret',
    );
    expect(landing).toEqual({
      page_location: 'https://robot-wiki.com/search/?utm_source=x&utm_medium=social&utm_campaign=payback',
      page_title: 'Search | Robot Wiki',
      page_referrer: 'https://example.org/',
    });
    expect(pageContext('https://robot-wiki.com/?utm_campaign=private', 'Wiki', 'about:blank'))
      .toEqual({ page_location: 'https://robot-wiki.com/', page_title: 'Wiki', page_referrer: '' });
  });

  it('does not load Google on a first visit or after declining', () => {
    render(<><ReaderMeasurement /><MeasurementChoice /></>);
    expect(document.querySelector('iframe')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('off');
    fireEvent.click(screen.getByRole('button', { name: 'Decline' }));
    expect(localStorage.getItem(PREFERENCE_KEY)).toBe('decline');
    expect(document.querySelector('iframe')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('off');
  });

  it('asks nothing outside the privacy page', () => {
    expect(readFileSync('app/layout.tsx', 'utf8')).toContain('<ReaderMeasurement');
    const asks = ['app', 'components', 'content'].flatMap((dir) =>
      readdirSync(dir, { recursive: true, encoding: 'utf8' })
        .filter((file) => /\.(tsx?|mdx)$/.test(file))
        .map((file) => `${dir}/${file}`)
        .filter((file) => readFileSync(file, 'utf8').includes('MeasurementChoice')));
    expect(asks).toEqual(['app/privacy/page.tsx', 'components/analytics/measurement-choice.tsx']);
  });

  it('loads only on consent, counts a figure once, and stops on withdrawal', async () => {
    render(<>
      <ReaderMeasurement />
      <MeasurementChoice />
      <div data-figure-frame="demo"><input type="range" aria-label="Cycle time" /></div>
    </>);
    fireEvent.click(screen.getByRole('button', { name: 'Allow' }));
    const frame = await waitFor(() => {
      const f = document.querySelector('iframe')!;
      expect(f).toBeTruthy();
      return f;
    });
    // Simulate loading the empty local document. Never fetch a vendor script in tests.
    frame.contentDocument!.open();
    frame.contentDocument!.write('<html><head></head><body></body></html>');
    frame.contentDocument!.close();
    fireEvent.load(frame);
    expect(frame.contentDocument!.querySelector('script')?.src).toContain(MEASUREMENT_ID);
    const range = screen.getByRole('slider');
    fireEvent.input(range, { target: { value: '70' } });
    fireEvent.input(range, { target: { value: '85' } });
    readerAction('section_copied');
    window.dispatchEvent(new CustomEvent('wiki:action', { detail: 'secret' }));
    const data = (frame.contentWindow as Window & { dataLayer: IArguments[] }).dataLayer;
    expect(data.filter(x => x[0] === 'event').map(x => x[1]))
      .toEqual(['page_view', 'figure_used', 'section_copied']);
    fireEvent.click(screen.getByRole('button', { name: 'Decline' }));
    expect(document.querySelector('iframe')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('off');
  });

  it('keeps the capture endpoint fixed and excludes personal keys and missing regions', () => {
    const token = 'phc_intercepted_test_project_only';
    expect(postHogConfig(token, 'eu')).toEqual({ token, region: 'eu' });
    expect(postHogConfig('phx_private_key_not_for_the_browser', 'us')).toBeNull();
    expect(postHogConfig(token, 'https://example.org/')).toBeNull();
    expect(postHogConfig(token)).toBeNull();
    expect(postHogConfig('', 'us')).toBeNull();
  });

  it('requires fresh consent, shares only allowlisted fields and clears the tab ID', () => {
    const send = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('fetch', send);
    const config = postHogConfig('phc_intercepted_test_project_only', 'eu');
    localStorage.setItem(PREFERENCE_KEY, 'allow');
    const old = location.href;
    history.replaceState(null, '', '/now/?q=private&utm_source=x&utm_campaign=unapproved#private');
    try {
      render(<>
        <ReaderMeasurement posthog={config} />
        <MeasurementChoice both />
        <div data-article-body="" />
      </>);
      expect(send).not.toHaveBeenCalled();
      expect(document.querySelector('iframe')).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: 'Allow' }));
      readerAction('source_open');
      window.dispatchEvent(new CustomEvent('wiki:action', { detail: 'private' }));
      expect(send).toHaveBeenCalledTimes(2);
      const [url, request] = send.mock.calls[0];
      expect(url).toBe('https://eu.i.posthog.com/i/v0/e/');
      expect(request).toMatchObject({ credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true });
      expect(request.body).not.toMatch(/private|unapproved/);
      const first = JSON.parse(request.body);
      expect(first).toMatchObject({
        event: '$pageview', api_key: config!.token,
        properties: { $process_person_profile: false, $geoip_disable: true, wiki_guide: true, utm_source: 'x' },
      });
      expect(JSON.parse(send.mock.calls[1][1].body))
        .toMatchObject({ event: 'source_open', distinct_id: first.distinct_id });
      fireEvent.click(screen.getByRole('button', { name: 'Decline' }));
      readerAction('source_open');
      expect(send).toHaveBeenCalledTimes(2);
      expect(sessionStorage.length).toBe(0);
      fireEvent.click(screen.getByRole('button', { name: 'Allow' }));
      expect(JSON.parse(send.mock.calls[2][1].body).distinct_id).not.toBe(first.distinct_id);
    } finally {
      history.replaceState(null, '', old);
    }
  });

  it('preserves a prior decline when PostHog becomes available', () => {
    localStorage.setItem(PREFERENCE_KEY, 'decline');
    render(<MeasurementChoice both />);
    expect(screen.getByRole('status')).toHaveTextContent('off');
    expect(screen.getByRole('button', { name: 'Decline' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('confirms a native result navigation only once, on the intended page', () => {
    const anchor = document.createElement('a');
    anchor.href = '/now/?q=private#item';
    const old = location.href;
    try {
      expect(markArrival('search_result_open', anchor)).toBe(true);
      expect(JSON.stringify(sessionStorage)).not.toContain('private');
      expect(arrival()).toBeUndefined();
      markArrival('search_result_open', anchor);
      history.replaceState(null, '', '/now/');
      expect(arrival()).toBe('search_result_open');
      expect(arrival()).toBeUndefined();
    } finally {
      history.replaceState(null, '', old);
    }
  });

  it('recognizes only the intended links within the archive and bibliography', () => {
    const { container } = render(<div>
      <div id="what-changed"><div data-now-row="">
        <a href="#item">Date</a>
        <Link href="/guide/#item">Guide</Link>
        <a href="https://example.org/">Evidence</a>
      </div></div>
      <a href="/now/developments.csv">Research</a>
      <a href="/examples/compare-sites.xlsx">Worksheet</a>
      <a data-download-references="" href="/guide/references.json">Library</a>
      <a href="https://example.org/">Other</a>
    </div>);
    expect([...container.querySelectorAll('a')].map(linkAction)).toEqual([
      undefined, 'news_to_guide', 'source_open', 'developments_requested',
      'worksheet_requested', 'references_requested', undefined,
    ]);
  });
});
