// @vitest-environment node
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import api from '../../api/mcp';
import { guideHandler, guideLoader } from '../../lib/guide-mcp';
import { buildGuideSearch } from '../../lib/guide-search';
import type { GuideLibrary } from '../../lib/guide-sections';
import { SITE_URL } from '../../lib/site';

const endpoint = SITE_URL + '/api/mcp/';
const path = '/world-models/jepa/';
const id = path + '#what-scored-80-percent';
const library: GuideLibrary = {
  version: 1,
  license: 'https://creativecommons.org/licenses/by/4.0/',
  guides: [{
    title: 'How JEPA Plans a Robot Move',
    url: SITE_URL + path,
    reviewed: '2026-12-16',
    sections: [
      { title: 'Introduction', url: SITE_URL + path, text: 'JEPA predicts features.', sources: [] },
      {
        title: 'What scored 80 percent?', url: SITE_URL + id, text: 'The robot completed 16 of 20 cup pick-and-place trials [1].',
        sources: [{ title: 'Table 2', url: 'https://arxiv.org/html/2506.09985v1#S4.T2' }],
      },
    ],
  }],
};

afterEach(() => { vi.restoreAllMocks(); });

describe('Robot Wiki MCP', () => {
  it('negotiates with an SDK client and returns a citable section using both compatible representations', async () => {
    const read = vi.fn(async () => library);
    const log = vi.fn();
    const service = guideHandler(guideLoader(read), log);
    const client = new Client({ name: 'guide-reader', version: '1.0.0' });
    try {
      await client.connect(new StreamableHTTPClientTransport(new URL(endpoint), {
        fetch: (url, init) => service.fetch(new Request(url, init)),
      }));
      const { tools } = await client.listTools();
      expect(tools.map(t => t.name).sort()).toEqual(['fetch', 'search']);
      expect(tools.every(t => t.annotations?.readOnlyHint && t.outputSchema)).toBe(true);
      expect(read).not.toHaveBeenCalled();
      const result = await client.callTool({ name: 'search', arguments: { query: 'V-JEPA 2 cup goal images' } });
      expect(result.structuredContent).toHaveProperty('results.0', { id, url: SITE_URL + id, title: expect.any(String) });
      expect(result.content).toEqual([{ type: 'text', text: JSON.stringify(result.structuredContent) }]);
      const doc = await client.callTool({ name: 'fetch', arguments: { id } });
      expect(doc.structuredContent).toMatchObject({ id, url: SITE_URL + id, text: expect.stringContaining('16 of 20') });
      expect(doc.structuredContent).toHaveProperty('text', expect.stringContaining('https://arxiv.org/html/2506.09985v1#S4.T2'));
      expect(doc.content).toEqual([{ type: 'text', text: JSON.stringify(doc.structuredContent) }]);
      const miss = await client.callTool({ name: 'fetch', arguments: { id: 'https://other.invalid/' } });
      expect(miss.isError).toBe(true);
      expect(read).toHaveBeenCalledTimes(1);
      expect(log.mock.calls).toEqual([['search', 'ok'], ['fetch', 'ok'], ['fetch', 'empty']]);
    } finally {
      await client.close();
      await service.close();
    }
  });

  it('supports existing 2025 clients, rejects cross-site writes and limits request bodies', async () => {
    const request = (body: string, origin?: string) => api.fetch(new Request(endpoint, {
      method: 'POST', body, headers: {
        accept: 'application/json, text/event-stream', 'content-type': 'application/json',
        ...(origin ? { origin } : {}),
      },
    }));
    const init = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {
      protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'test', version: '1' },
    } });
    expect((await request(init, 'https://other.invalid')).status).toBe(403);
    expect((await request(' '.repeat(16385))).status).toBe(413);
    expect((await api.fetch(new Request(endpoint))).status).toBe(405);
    expect(await (await request(init)).text()).toContain('"protocolVersion":"2025-11-25"');
  });

  it('shares a load, retries after an error and can refresh', async () => {
    const read = vi.fn(async () => library).mockRejectedValueOnce(new Error('offline'));
    const load = guideLoader(read);
    await expect(load()).rejects.toThrow('offline');
    const [a, b] = await Promise.all([load(), load()]);
    expect(a).toBe(b);
    expect(read).toHaveBeenCalledTimes(2);
    const refresh = guideLoader(read, 0);
    expect(await refresh()).not.toBe(await refresh());
  });

  it('distinguishes a lesson from a guide and never invents a reference', () => {
    const db = buildGuideSearch(library);
    expect(db.search('learn robotics').results[0].url).toBe(SITE_URL + '/how-robots-work/#arm');
    expect(db.search('What does JEPA mean?').results[0].id).toBe(path);
    expect(db.fetch(path)?.text).toContain('No sources were extracted');
    expect(db.search('nonsense_xyzzy').results).toEqual([]);
    expect(db.fetch('../data')).toBeUndefined();
  });

  it('ends a lesson with the current name of the guide it leads to', () => {
    const kinematics = {
      title: 'Robot Kinematics', url: SITE_URL + '/classical/kinematics/', reviewed: '2026-12-24',
      sections: [{ title: 'Introduction', url: SITE_URL + '/classical/kinematics/', text: 'Joint angles.', sources: [] }],
    };
    const db = buildGuideSearch({ ...library, guides: [...library.guides, kinematics] });
    expect(db.fetch('/how-robots-work/#arm')?.text)
      .toContain('Further reading: Robot Kinematics ' + SITE_URL + '/classical/kinematics/#');
  });
});
