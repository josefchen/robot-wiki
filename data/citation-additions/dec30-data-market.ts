/**
 * Primary sources for the December 2026 revision of the guide to the robot data market. Same schema and
 * author-field policy as data/citations.ts: every entry was opened and checked against the page it names, and the
 * comment above it holds the words that support it.
 */
import type { Citation } from '../schemas/citation.ts';

export const ADDITIONS: Citation[] = [
  // Cost section, read in the source of the deployed page (xiwen1/PyRUA-DataFarm at 28bae11, 4 November 2026).
  // Table, US dollars per episode averaged over N=1,000 episodes of one task: stack cups 0.96, weigh apple 0.91,
  // beat drum 0.28, pull drawer 0.54, fold towel 1.45, mean 0.83; "Teleop., N. America" 2.86 an episode, 290 an
  // hour; "Teleop., China, quote" 1.16 and 117. Note: "estimated with Claude Opus 5.5, the labour of teleoperated
  // collection (operator, supervision and review, post-processing; no robot, venue, or setup), $190–520 per usable
  // hour across our assumptions". No wage is given. Real robot, "a dual-arm PiPER", five tasks, farm data against as
  // many teleoperated episodes: 93 and 84 of 100 in the original scene, 87 and 46 of 100 under an "unseen
  // tablecloth + coloured light". "One calibration episode in, real-ready robot data out."
  {
    id: 'pyrua-datafarm-costs-2026',
    title: 'PyRUA-DataFarm project page: cost',
    authors: ['Kewei Zhang', 'Juncheng Ma', 'Guodong Lv', 'Duomin Wang', 'Feixiang Ruan', 'Ruiyang Si', 'Chuanrui Zhang', 'Yuxuan Chen', 'Hao Chen', 'Yichen Liu', 'Yintianrun Zhang', 'Yufan Deng', 'Enze Xie', 'Daquan Zhou'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'Peking University and NVIDIA, November 2026',
    url: 'https://xiwen1.github.io/PyRUA-DataFarm/#cost',
    type: 'docs',
  },
  // Read in the site's source (github/choosealicense.com, _licenses/apache-2.0.txt). Permissions: commercial-use,
  // modifications, distribution, patent-use, private-use. Conditions: include-copyright ("A copy of the license and
  // copyright notice must be included with the licensed material"), document-changes ("Changes made to the licensed
  // material must be documented").
  {
    id: 'choosealicense-apache-2-0',
    title: 'Apache License 2.0',
    authors: ['GitHub'],
    year: 'n.d.',
    accessedOn: '2026-12-27',
    venue: 'Choose a License',
    url: 'https://choosealicense.com/licenses/apache-2.0/',
    type: 'docs',
  },
  // "The MiniMax-H3 model license restricts some uses of generated outputs (including training other AI models) and
  // some territories. Review it before rendering training data with H3". The README names MiniMax-H3 as the default
  // renderer and says: "check it for your use."
  {
    id: 'pyrua-datafarm-notices-2026',
    title: 'PyRUA-DataFarm: Notices',
    authors: ['DAGroup-PKU'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'DAGroup-PKU/PyRUA-Lean, NOTICE.md (GitHub)',
    url: 'https://github.com/DAGroup-PKU/PyRUA-Lean/blob/bf52b633065d6b083aa6b339b175c5dc59313e00/NOTICE.md',
    type: 'docs',
  },
];
