import { createElement } from 'react';
import { fireEvent, render } from '@testing-library/react';
import { track } from '@vercel/analytics';
import { describe, expect, it, vi } from 'vitest';
import { AnonymousAnalytics, redactAnalyticsEvent } from '@/components/analytics/anonymous-analytics';
import { GELLO_UR5_PARTS_URL } from '@/data/teleop-rigs';
import { WORLDSIMPROBE_CALIBRATION_URL } from '@/data/article-questions';
import {
  allowIndexingForEnvironment,
  enableAnalyticsForEnvironment,
} from '@/lib/site';

vi.mock('@vercel/analytics', () => ({ track: vi.fn() }));
vi.mock('@vercel/analytics/next', () => ({ Analytics: () => null }));

describe('anonymous analytics', () => {
  it.each([
    ['/data-hardware/datasets/', 'https://rail-berkeley.github.io/bridgedata/', 'BridgeData project opened'],
    ['/world-models/generative-video/', WORLDSIMPROBE_CALIBRATION_URL, 'WorldSimProbe method opened'],
    ['/manipulation/knowledge-insulation/', 'https://arxiv.org/html/2505.23705v1#S6.F4.sf2', 'Knowledge insulation drawer test opened'],
    ['/classical/grasp-planning/', 'https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=509', 'Spatial force closure figure opened'],
    ['/classical/grasp-planning/', 'https://modernrobotics.northwestern.edu/nu-gm-book-resource/12-2-3-force-closure/#video-transcript', 'Grasp lecture opened'],
    ['/manipulation/diffusion-policy/', 'https://arxiv.org/html/2303.04137v5#A1.T8', 'Push-T experiment tables opened'],
  ])('counts a source opening from %s without sending link or visitor details', (article, source, name) => {
    const oldUrl = location.href;
    const { unmount } = render(createElement(AnonymousAnalytics));
    const link = document.createElement('a');
    const child = link.appendChild(document.createElement('span'));
    document.body.appendChild(link);
    vi.mocked(track).mockClear();
    try {
      link.href = source;
      history.replaceState(null, '', '/data-hardware/');
      fireEvent.click(child);
      history.replaceState(null, '', article + '?q=example#section');
      link.search = 'other=1';
      fireEvent.click(child);
      link.href = source + '-other';
      fireEvent.click(child);
      link.href = source;
      link.addEventListener('click', event => event.preventDefault(), { once: true });
      fireEvent.click(child);
      fireEvent.click(child);
      expect(vi.mocked(track).mock.calls).toEqual([[name]]);
    } finally {
      unmount();
      link.remove();
      history.replaceState(null, '', oldUrl);
      vi.mocked(track).mockClear();
    }
  });

  it('counts the specific UR5 source only on its article and sends only the event name', () => {
    const oldUrl = location.href;
    const { unmount } = render(createElement(AnonymousAnalytics));
    const link = document.createElement('a');
    link.target = '_blank';
    const child = link.appendChild(document.createElement('span'));
    document.body.appendChild(link);
    try {
      link.href = GELLO_UR5_PARTS_URL;
      history.replaceState(null, '', '/a-z/');
      fireEvent.click(child);
      history.replaceState(null, '', '/data-hardware/teleop-rigs/?q=private#parts');
      link.hash = 'another-parts-list';
      fireEvent.click(child);
      link.href = GELLO_UR5_PARTS_URL;
      expect(fireEvent.click(child)).toBe(true);
      unmount();
      fireEvent.click(child);
      expect(vi.mocked(track).mock.calls).toEqual([['GELLO UR5 parts list opened']]);
    } finally {
      link.remove();
      history.replaceState(null, '', oldUrl);
    }
  });
  it('removes query strings and fragments while preserving the event type', () => {
    expect(
      redactAnalyticsEvent({
        type: 'pageview',
        url: 'https://robot-wiki.com/search/?q=private+phrase#results',
      }),
    ).toEqual({
      type: 'pageview',
      url: 'https://robot-wiki.com/search/',
    });
  });

  it('resolves relative event URLs against the canonical origin', () => {
    expect(
      redactAnalyticsEvent({
        type: 'event',
        url: '/classical/kinematics/?source=newsletter',
      }),
    ).toEqual({
      type: 'event',
      url: 'https://robot-wiki.com/classical/kinematics/',
    });
  });

  it('rejects malformed and non-http URLs', () => {
    expect(
      redactAnalyticsEvent({ type: 'pageview', url: 'javascript:alert(1)' }),
    ).toBeNull();
    expect(
      redactAnalyticsEvent(
        { type: 'pageview', url: 'http://[invalid' },
        'also invalid',
      ),
    ).toBeNull();
  });
});

describe('deployment environment policy', () => {
  it('blocks indexing on Vercel previews but permits production and local builds', () => {
    expect(allowIndexingForEnvironment('preview')).toBe(false);
    expect(allowIndexingForEnvironment('production')).toBe(true);
    expect(allowIndexingForEnvironment('development')).toBe(true);
    expect(allowIndexingForEnvironment(undefined)).toBe(true);
  });

  it('enables analytics only in production', () => {
    expect(enableAnalyticsForEnvironment('production')).toBe(true);
    expect(enableAnalyticsForEnvironment('preview')).toBe(false);
    expect(enableAnalyticsForEnvironment('development')).toBe(false);
    expect(enableAnalyticsForEnvironment(undefined)).toBe(false);
  });
});
