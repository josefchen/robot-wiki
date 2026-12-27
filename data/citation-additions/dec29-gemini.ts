/**
 * Google's own GitHub files behind the access and price rows of the Gemini
 * Robotics guide. Same schema and author-field policy as data/citations.ts:
 * every entry was opened and checked against the page it names, and the comment
 * above it holds the words that support it.
 */
import type { Citation } from '../schemas/citation.ts';

export const ADDITIONS: Citation[] = [
  // "Deprecated (auto-routes to `gemini-4-carbon` effective December 15, 2026)", of gemini-4-argon.
  // gemini-4-hydrogen, under "Active Legacy Models (migration recommended)", to gemini-helium: "Faster, more
  // token-efficient successor at the same list price ($1.50/$7.50)". "Previous fast general-purpose model (prefer
  // `gemini-helium` for new migrations)". Last changed 18 December 2026.
  {
    id: 'gemini-api-migration-2026',
    title: 'Migration Reference, Gemini API skill',
    authors: ['Google'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'google-gemini/gemini-skills on GitHub',
    url: 'https://github.com/google-gemini/gemini-skills/blob/f4f25e3c8b55af599231b0a00f97dfd56d031cb2/skills/gemini-api-dev/references/migration.md',
    type: 'docs',
  },
  // "Gemini 4 Hydrogen: Fast, cost-efficient model in the Gemini 4 series—available on both the free and paid tiers".
  {
    id: 'gemini-cookbook-2026',
    title: 'Gemini API Cookbook',
    authors: ['Google'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'google-gemini/cookbook on GitHub',
    url: 'https://github.com/google-gemini/cookbook/blob/4236ed1d47fba0f47971193eeaf76c24cf31543e/README.md',
    type: 'docs',
  },
  // "It interprets visual data, performs spatial and temporal reasoning, plans multi-step tasks, and orchestrates
  // robots and tools." The setup cell asks for a GEMINI_API_KEY. Sections: "Point to objects", "read instruments",
  // and "a mock API that can be used for a simple pick-and-place operation".
  {
    id: 'gemini-robotics-er2-notebook-2026',
    title: 'Gemini Quickstart: Gemini Robotics ER 2',
    authors: ['Google'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'google-gemini/robotics-samples on GitHub',
    url: 'https://github.com/google-gemini/robotics-samples/blob/c51cbab6e6efffff8738ecf9ce41ba85034d9654/Getting%20Started/gemini_robotics_er.ipynb',
    type: 'docs',
  },
  // "Most of the functionality requires you to join Gemini Robotics Trusted Tester Program to use." "Trusted Testers
  // can access the Gemini Robotics On Device model from SDK v2.4.1." Read at the commit of 2 December 2026.
  {
    id: 'gemini-robotics-sdk-2026',
    title: 'Safari SDK: the SDK for Google DeepMind Gemini Robotics models',
    authors: ['Google DeepMind'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'google-deepmind/gemini-robotics-sdk on GitHub',
    url: 'https://github.com/google-deepmind/gemini-robotics-sdk/blob/dd774d1b23ab517398c059b19cbf275bf47f3b4b/README.md',
    type: 'docs',
  },
];
