/** After npm run build, run node scripts/check-guide-tools.ts. Use --live for production. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { guideHandler, guideLoader } from '../lib/guide-mcp.ts';
import { SITE_URL } from '../lib/site.ts';

const cases = [
  ['How many actions did Diffusion Policy execute before replanning on the physical Push-T robot?',
    'diffusion-policy/#the-robot-replans', '8 of each 16', 'UR5 arm 6', '2303.04137'],
  ['What scored 80 percent in V-JEPA 2 robot cup experiments and how many goal images were used?',
    'jepa/#what-scored-80-percent', '16/20', '13/20', '#S4.T2', '#A2.F14'],
  ['Why did MIT Cheetah use a low gear ratio in its leg actuator?',
    '#why-mit-cheetah-used-a-low-gear-ratio', '5.8 to 1', 'inertia', '#page=9'],
  ['How much torque to hold a 1kg payload on a 40 cm arm?',
    '#robot-arm-torque-calculator', '4.905', '0.981', 'openstax.org'],
  ['GELLO UR5 parts cost', '#gello-copies-the-arm-in-printed-parts', '272.18'],
  ['How many steps of training did knowledge insulation save?', '#insulation-trains-faster', '7.5 times', '2505.23705'],
  ['What does JEPA mean?', '/world-models/jepa/', 'joint-embedding predictive architecture'],
  ['How does a robot arm reach a cup?', '/how-robots-work/#reaching', 'joint angles'],
  ['Learn robotics', '/how-robots-work/#arm', 'gripper'],
  ['Robot learning', '/manipulation/robot-learning-roadmap/', 'curriculum'],
] as const;

const live = process.argv.includes('--live');
const local = live ? undefined : guideHandler(
  guideLoader(async () => JSON.parse(readFileSync('out/agents/guides.json', 'utf8'))),
  () => {},
);
const client = new Client({ name: 'robot-wiki-check', version: '1.0.0' });
try {
  const transport = new StreamableHTTPClientTransport(new URL('/api/mcp/', SITE_URL),
    local ? { fetch: (url, init) => local.fetch(new Request(url, init)) } : {});
  await client.connect(transport);
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map(t => t.name).sort(), ['fetch', 'search']);
  for (const [query, fragment, ...terms] of cases) {
    const search = await client.callTool({ name: 'search', arguments: { query } });
    assert(!search.isError, query);
    const { results } = search.structuredContent as { results: { id: string; url: string }[] };
    const hit = results[0];
    assert(hit?.url.includes(fragment), query + ' → ' + hit?.url);
    const fetch = await client.callTool({ name: 'fetch', arguments: { id: hit.id } });
    assert(!fetch.isError, query);
    const doc = fetch.structuredContent as { url: string; text: string };
    assert.equal(doc.url, hit.url);
    for (const term of terms) assert(doc.text.includes(term), hit.url + ' missing ' + term);
    console.log('OK', query, hit.url);
  }
  console.log(live ? 'Production' : 'Local', cases.length, 'search and fetch pairs passed');
} finally {
  await client.close();
  await local?.close();
}
