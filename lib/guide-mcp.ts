import { createMcpHandler, McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod4';
import { buildGuideSearch, type GuideSearch } from './guide-search.ts';
import type { GuideLibrary } from './guide-sections.ts';
import { SITE_URL } from './site.ts';

const annotations = {
  readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false,
};
const hit = z.object({ id: z.string(), title: z.string(), url: z.string().url() });

function response<T extends Record<string, unknown>>(value: T) {
  return { structuredContent: value, content: [{ type: 'text' as const, text: JSON.stringify(value) }] };
}

function failure(text: string) {
  return { isError: true as const, content: [{ type: 'text' as const, text }] };
}

/** Share just the immutable search data across requests, never a client or transport. */
export function guideLoader(read: () => Promise<GuideLibrary>, ttlMs = 10 * 60 * 1000) {
  let pending: Promise<GuideSearch> | undefined;
  let expires = 0;
  return () => {
    if (!pending || Date.now() >= expires) {
      expires = Date.now() + ttlMs;
      pending = read().then(library => {
        if (library.version !== 1 || !library.guides.length) throw new Error('Missing guide library');
        return buildGuideSearch(library);
      }).catch(error => {
        pending = undefined;
        throw error;
      });
    }
    return pending;
  };
}

type Outcome = 'ok' | 'empty' | 'unavailable';
export function guideHandler(load: () => Promise<GuideSearch>, count: (tool: 'search' | 'fetch', outcome: Outcome) => void) {
  function server() {
    const mcp = new McpServer({
      name: 'robot-wiki', title: 'Robot Wiki', version: '1.0.0', websiteUrl: SITE_URL,
    }, { maxToolInputElements: 4, logger: {} });
    mcp.registerTool('search', {
      title: 'Search Robot Wiki',
      description: 'Find up to six robotics guide sections or beginner lessons by question, robot, method or arXiv ID. Fetch a result by id to read the evidence.',
      inputSchema: z.object({ query: z.string().trim().min(1).max(512) }),
      outputSchema: z.object({ results: z.array(hit) }),
      annotations,
    }, async ({ query }) => {
      const index = await load().catch(() => null);
      if (!index) {
        count('search', 'unavailable');
        return failure('Guide data is temporarily unavailable. Try again or open ' + SITE_URL + '/llms.txt');
      }
      const result = index.search(query);
      count('search', result.results.length ? 'ok' : 'empty');
      return response(result);
    });
    mcp.registerTool('fetch', {
      title: 'Read a Robot Wiki section',
      description: 'Read one search result with its section URL and text, plus review date and numbered sources where available. Check original papers for experimental conditions.',
      inputSchema: z.object({ id: z.string().trim().min(1).max(512) }),
      outputSchema: hit.extend({ text: z.string(), metadata: z.object({ reviewed: z.string().optional(), license: z.string() }) }),
      annotations,
    }, async ({ id }) => {
      const index = await load().catch(() => null);
      if (!index) {
        count('fetch', 'unavailable');
        return failure('Guide data is temporarily unavailable. Try again or open ' + SITE_URL + '/llms.txt');
      }
      const doc = index.fetch(id);
      count('fetch', doc ? 'ok' : 'empty');
      return doc ? response(doc) : failure('No such section. Use an id from a fresh Robot Wiki search.');
    });
    return mcp;
  }
  return createMcpHandler(server, {
    legacy: 'stateless', responseMode: 'json', maxRequestBodySize: 16384, logger: {},
  });
}
