'use client';

import { useEffect } from 'react';
import { track } from '@vercel/analytics';
import { WORLDSIMPROBE_CALIBRATION_URL } from '@/data/article-questions';
import { GELLO_UR5_PARTS_URL } from '@/data/teleop-rigs';
import {
  Analytics,
  type BeforeSendEvent,
} from '@vercel/analytics/next';

/**
 * Vercel's page-view event normally carries the current URL. Robot Wiki's
 * internal search uses `?q=...`, which can contain text a visitor did not
 * intend to disclose. Reduce every event URL to origin + pathname before it
 * leaves the browser and reject non-http URLs entirely.
 */
export function redactAnalyticsEvent(
  event: BeforeSendEvent,
  baseUrl = 'https://robot-wiki.com',
): BeforeSendEvent | null {
  try {
    const url = new URL(event.url, baseUrl);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    return { ...event, url: `${url.origin}${url.pathname}` };
  } catch {
    return null;
  }
}

export function AnonymousAnalytics() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || !(event.target instanceof Element)) return;
      const article = location.pathname.replace(/\/$/, '');
      const href = event.target.closest('a[href]')?.getAttribute('href');
      if (article === '/data-hardware/teleop-rigs' && href === GELLO_UR5_PARTS_URL) {
        track('GELLO UR5 parts list opened');
      } else if (article === '/data-hardware/datasets' && href === 'https://rail-berkeley.github.io/bridgedata/') {
        track('BridgeData project opened');
      } else if (article === '/world-models/generative-video' && href === WORLDSIMPROBE_CALIBRATION_URL) {
        track('WorldSimProbe method opened');
      } else if (article === '/manipulation/diffusion-policy' && href === 'https://arxiv.org/html/2303.04137v5#A1.T8') {
        track('Push-T experiment tables opened');
      } else if (article === '/manipulation/knowledge-insulation' && href === 'https://arxiv.org/html/2505.23705v1#S6.F4.sf2') {
        track('Knowledge insulation drawer test opened');
      } else if (article === '/classical/grasp-planning' && href === 'https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=509') {
        track('Spatial force closure figure opened');
      } else if (article === '/classical/grasp-planning' && href === 'https://modernrobotics.northwestern.edu/nu-gm-book-resource/12-2-3-force-closure/#video-transcript') {
        track('Grasp lecture opened');
      }
    }
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  return <Analytics beforeSend={redactAnalyticsEvent} />;
}
