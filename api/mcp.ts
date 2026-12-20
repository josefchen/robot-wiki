import { guideHandler, guideLoader } from '../lib/guide-mcp.ts';
import type { GuideLibrary } from '../lib/guide-sections.ts';
import { SITE_URL } from '../lib/site.ts';

// A single public, versioned snapshot. No request fields, cookies or credentials
// are forwarded to the origin, and the endpoint never follows a caller's URL.
const load = guideLoader(async () => {
  const result = await fetch(SITE_URL + '/agents/guides.json', {
    redirect: 'error', signal: AbortSignal.timeout(8000),
  });
  if (!result.ok) throw new Error('Guide export is unavailable');
  return await result.json() as GuideLibrary;
});
const handler = guideHandler(load, (tool, outcome) => {
  // Count tool operations separately from web visits. Keep free text out of logs.
  console.info('robot_wiki_mcp', { tool, outcome });
});

const endpoint = {
  async fetch(request: Request) {
    const origin = request.headers.get('origin');
    if (origin !== null && origin !== SITE_URL && origin !== 'https://chatgpt.com' && origin !== 'https://claude.ai') {
      return new Response(null, { status: 403 });
    }
    if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
    return handler.fetch(request);
  },
};

export default endpoint;
