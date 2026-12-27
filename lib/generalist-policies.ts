/**
 * Structured data for the generalist-policies release timeline. Unit-tested in
 * tests/unit/generalist-policies.test.ts.
 *
 * Release months come from the primary sources (arXiv submission months,
 * dated lab blogs, press announcements). Where only a month is verifiable,
 * `released` stays month-precision; no invented days.
 *
 * Provenance tiers record the source format selected for each timeline entry,
 * not a measure of independent scrutiny or an inventory of all available work:
 *   paper: a public arXiv report
 *   docs:  repository release notes
 *   blog:  a lab blog
 *   press: company announcement; technical disclosure varies by source
 */

export type ProvenanceTier = 'paper' | 'docs' | 'blog' | 'press';

export interface GeneralistRelease {
  /** Stable id, also used as the component's selection state. */
  id: string;
  /** Display name. */
  name: string;
  /** Lab or company behind the release. */
  org: string;
  /** Release date, YYYY-MM (month precision: no invented days). */
  released: string;
  /** Human-readable release date for labels. */
  dateLabel: string;
  /** True for a listed checkpoint, false for explicitly limited or planned access, null when no download was found. */
  openWeights: boolean | null;
  /** What the sources say about access or company use. Required when no download was found. */
  weightsNote?: string;
  /** How the release is documented. */
  provenance: ProvenanceTier;
  /** One-line capability annotation shown on selection. */
  capability: string;
  /** True for pi-line entries shown as cross-reference context. */
  context?: boolean;
  /** Citation registry id (data/citations.ts) backing this entry. */
  citationId: string;
  /** Separate publisher evidence for access when the dated source is a different document. */
  accessCitationId?: string;
}

export const GENERALIST_RELEASES: readonly GeneralistRelease[] = [
  {
    id: 'helix',
    name: 'Helix',
    org: 'Figure',
    released: '2025-02',
    dateLabel: 'Feb 2025',
    openWeights: null,
    weightsNote: 'Helix builds on an open model that Figure does not name. Figure gives no download for Helix itself.',
    provenance: 'blog',
    capability:
      'A large model works out the task. A small, faster one turns that into movements of the wrists, fingers, torso and head.',
    citationId: 'helix-2025',
  },
  {
    id: 'gemini-robotics-1',
    name: 'Gemini Robotics 1.0',
    org: 'Google DeepMind',
    released: '2025-03',
    dateLabel: 'Mar 2025',
    openWeights: null,
    weightsNote: 'DeepMind named Apptronik as a partner. The launch says nothing about releasing the weights of the model that moves the robot.',
    accessCitationId: 'gemini-robotics-blog-2025',
    provenance: 'paper',
    capability:
      'The first of the family. It extends Google’s Gemini 2.0 from understanding a scene to moving a robot.',
    citationId: 'gemini-robotics-2025',
  },
  {
    id: 'gr00t-n1',
    name: 'GR00T N1',
    org: 'NVIDIA',
    released: '2025-03',
    dateLabel: 'Mar 2025',
    openWeights: true,
    weightsNote: 'The license on this version bars commercial use.',
    provenance: 'paper',
    capability:
      'NVIDIA’s first GR00T joins a model that reads images and text to a part that outputs movements. It has 2 billion parameters.',
    citationId: 'gr00t-n1-2025',
    accessCitationId: 'gr00t-n1-checkpoint-2025',
  },
  {
    id: 'agibot-go1',
    name: 'AgiBot GO-1',
    org: 'AgiBot',
    released: '2025-03',
    dateLabel: 'Mar 2025 report',
    openWeights: true,
    weightsNote: 'The license bars commercial use. The report appeared on March 10 and the weights on September 19, 2025.',
    provenance: 'paper',
    capability:
      'GO-1 learns a representation of movement from consecutive video frames, so it can train on human video without action labels.',
    citationId: 'agibot-world-2025',
    accessCitationId: 'agibot-world-repo',
  },
  {
    id: 'pi05-context',
    name: 'π0.5',
    org: 'Physical Intelligence',
    released: '2025-04',
    dateLabel: 'Apr 2025 paper',
    openWeights: true,
    weightsNote: 'The weights followed in September 2025. Whether Apache 2.0 or Google’s Gemma terms cover them is unsettled. Neither bars commercial use.',
    provenance: 'paper',
    capability:
      'Co-training on varied data helped the policy carry out household tasks in homes it had never seen.',
    context: true,
    citationId: 'pi05-2025',
    accessCitationId: 'openpi-repo-2024',
  },
  {
    id: 'gemini-robotics-15',
    name: 'Gemini Robotics 1.5',
    org: 'Google DeepMind',
    released: '2025-09',
    dateLabel: 'Sep 2025 announcement',
    openWeights: false,
    weightsNote: 'DeepMind offered the robot policy to selected partners. Developers could access the separate ER 1.5 reasoning model through the Gemini API.',
    provenance: 'blog',
    capability:
      'The policy can reason in words between actions and transfer motions across robot bodies. The technical report followed on October 2.',
    citationId: 'gemini-robotics-15-blog-2025',
  },
  {
    id: 'pi06-context',
    name: 'π0.6',
    org: 'Physical Intelligence',
    released: '2025-11',
    dateLabel: 'Nov 2025',
    openWeights: null,
    weightsNote: 'The company’s public catalog, openpi, stops at π0.5.',
    provenance: 'blog',
    capability:
      'The model uses separate training signals for language and movement so learning actions can preserve its visual and language skills.',
    context: true,
    citationId: 'pi06-model-card-2025',
    accessCitationId: 'openpi-repo-2024',
  },
  {
    id: 'helix-02',
    name: 'Helix 02',
    org: 'Figure',
    released: '2026-01',
    dateLabel: 'Jan 2026',
    openWeights: null,
    weightsNote: 'The January 27, 2026 announcement gives no download or license.',
    provenance: 'blog',
    capability:
      'Adds a learned controller for the whole body, trained in simulation and on over 1,000 hours of human motion, Figure says.',
    citationId: 'helix-02-2026',
  },
  {
    id: 'skild-brain',
    name: 'Skild Brain',
    org: 'Skild AI',
    released: '2026-01',
    dateLabel: 'Jan 2026 announcement',
    openWeights: null,
    weightsNote: 'The January 14, 2026 funding announcement gives no download or license.',
    provenance: 'press',
    capability:
      'Skild says one model runs many robot bodies. The announcement describes its training data and leaves out how the model works.',
    citationId: 'skild-series-c-2026',
  },
  {
    id: 'gen-1',
    name: 'GEN-1',
    org: 'Generalist AI',
    released: '2026-04',
    dateLabel: 'Apr 2026',
    openWeights: null,
    weightsNote: 'The April 2, 2026 post gives no download or license.',
    provenance: 'blog',
    capability:
      'Learned first from half a million hours recorded from people. Generalist reports 99% average success on three tasks, after about 1 hour of robot data each.',
    citationId: 'generalist-gen1-2026',
  },
  {
    id: 'gr00t-n17',
    name: 'GR00T N1.7',
    org: 'NVIDIA',
    released: '2026-04',
    dateLabel: 'Apr 2026',
    openWeights: true,
    weightsNote: 'Companies may use it commercially, on the terms of the NVIDIA Open Model License.',
    provenance: 'docs',
    capability:
      'Learned from robot data and 20,000 hours of first-person video of people. It writes movements as relative hand motion.',
    citationId: 'isaac-gr00t-repo-2026',
    accessCitationId: 'gr00t-n17-checkpoint-2026',
  },
  {
    id: 'agibot-go2',
    name: 'AgiBot GO-2',
    org: 'AgiBot',
    released: '2026-04',
    dateLabel: 'Apr 2026 announcement',
    openWeights: null,
    weightsNote: 'The announcement gives no download or license.',
    provenance: 'press',
    capability:
      'A slower part plans a sequence of actions and a faster part follows it while watching the scene.',
    citationId: 'agibot-go2-2026',
  },
  {
    id: 'pi07-context',
    name: 'π0.7',
    org: 'Physical Intelligence',
    released: '2026-04',
    dateLabel: 'Apr 2026',
    openWeights: null,
    weightsNote: 'The company’s public catalog, openpi, stops at π0.5.',
    provenance: 'blog',
    capability:
      'Follows richer instructions, such as notes on speed or a picture of the next goal.',
    context: true,
    citationId: 'pi07-2026',
    accessCitationId: 'openpi-repo-2024',
  },
  {
    id: 'gemini-robotics-2',
    name: 'Gemini Robotics 2',
    org: 'Google DeepMind',
    released: '2026-07',
    dateLabel: 'Jul 2026',
    openWeights: false,
    weightsNote: 'The models that move robots go to early-access partners. ER 2, which plans but does not move a robot, is open to any developer in preview.',
    provenance: 'blog',
    capability:
      'One trained model runs both the Apollo 2 humanoid, from feet to fingertips, and two Franka arms.',
    citationId: 'gemini-robotics-2-2026',
  },
  {
    id: 'skild-s1',
    name: 'Skild S1',
    org: 'Skild AI',
    released: '2026-08',
    dateLabel: 'Aug 2026',
    openWeights: null,
    weightsNote: 'The S1 report gives no download.',
    provenance: 'blog',
    capability: 'Skild showed the model one demonstration video of an unfamiliar task. Its score counts completed steps, and a person could help after a failure.',
    citationId: 'skild-s1-2026',
  },
  {
    id: 'gen-15',
    name: 'GEN-1.5',
    org: 'Generalist AI',
    released: '2026-08',
    dateLabel: 'Aug 2026',
    openWeights: null,
    weightsNote: 'Generalist’s own post is the only source here.',
    provenance: 'blog',
    capability: 'Shown one demonstration of 3 to 12 seconds, it averaged 59% success over ten tasks, Generalist reports.',
    citationId: 'gen-1-5-2026',
  },
  {
    id: 'helix-25',
    name: 'Helix 2.5',
    org: 'Figure',
    released: '2026-09',
    dateLabel: 'Sep 2026',
    openWeights: null,
    weightsNote: 'Figure’s own post is the only source here.',
    provenance: 'blog',
    capability: 'Figure reports that it finished 237 of 420 tries at three chores in 30 homes it had never seen.',
    citationId: 'helix-2-5-2026',
  },
  {
    id: 'agibot-go3-preview',
    name: 'AgiBot GO-3 Preview',
    org: 'AgiBot',
    released: '2026-10',
    dateLabel: 'Oct 2026 preview',
    openWeights: false,
    weightsNote: 'On October 29 AgiBot announced a preview and promised a release by the end of 2026.',
    provenance: 'press',
    capability:
      'One model understands the task, predicts what happens next and outputs movements. AgiBot says it ranks first on three benchmarks.',
    citationId: 'agibot-go3-preview-2026',
  },
  {
    id: 'gr00t-2',
    name: 'GR00T 2',
    org: 'NVIDIA',
    released: '2026-11',
    dateLabel: 'Nov 2026',
    openWeights: false,
    weightsNote: 'On December 1 NVIDIA said early access was still to come.',
    provenance: 'blog',
    capability:
      'Predicts video of the scene along with the movements. NVIDIA reports 40% success on 50 tasks new to the robot, and 95% after five demonstrations each.',
    citationId: 'gr00t-2-2026',
    accessCitationId: 'gr00t-2-december-access-2026',
  },
  {
    id: 'gemini-robotics-2-5',
    name: 'Gemini Robotics 2.5',
    org: 'Google DeepMind',
    released: '2026-11',
    dateLabel: 'Nov 2026',
    openWeights: false,
    weightsNote: 'It goes to DeepMind’s robotics partners, from November 10, 2026.',
    provenance: 'blog',
    capability:
      'DeepMind reports 96% success packing car parts in order with Apollo 2 humanoids, in a trial with Mercedes-Benz. It gives no number of tries.',
    citationId: 'gemini-robotics-2-5-2026',
  },
  {
    id: 'praxis-1',
    name: 'Praxis-1',
    org: 'Runway',
    released: '2026-11',
    dateLabel: 'Nov 2026 weights',
    openWeights: true,
    weightsNote: 'The Apache 2.0 license allows commercial use. Runway introduced the model in September and released its weights in November. The download requires accepting the model host’s access conditions.',
    provenance: 'blog',
    capability: 'The version linked here runs a Franka arm with a Robotiq gripper. The base version must be trained for a robot first.',
    citationId: 'runway-praxis-1-open-2026',
    accessCitationId: 'praxis-1-droid-card-2026',
  },
  {
    id: 'gen-16',
    name: 'GEN-1.6',
    org: 'Generalist AI',
    released: '2026-12',
    dateLabel: 'Dec 2026',
    openWeights: null,
    weightsNote: 'Generalist’s own post is the only source here.',
    provenance: 'blog',
    capability: 'Generalist says its first training took one day and 1.4% of the computing that GEN-1.5 needed.',
    citationId: 'gen-1-6-2026',
  },
  {
    id: 'pi1-context',
    name: 'π1',
    org: 'Physical Intelligence',
    released: '2026-12',
    dateLabel: 'Dec 2026',
    openWeights: null,
    weightsNote: 'The company’s public catalog, openpi, stops at π0.5.',
    provenance: 'blog',
    capability:
      'Got halfway through tasks that take an expert operator about 7 minutes, Physical Intelligence reports.',
    context: true,
    citationId: 'pi1-blog-2026',
    accessCitationId: 'openpi-repo-2024',
  },
];

export type OpenFilter = 'all' | 'open' | 'closed' | 'undisclosed';

export function releaseWeightState(release: GeneralistRelease): Exclude<OpenFilter, 'all'> {
  return release.openWeights === null ? 'undisclosed' : release.openWeights ? 'open' : 'closed';
}

export function releaseWeightLabel(release: GeneralistRelease): string {
  return release.openWeights === null ? 'no download found' : release.openWeights ? 'downloadable' : 'restricted or planned';
}

export function filterReleases(filter: OpenFilter): GeneralistRelease[] {
  if (filter === 'all') return [...GENERALIST_RELEASES];
  return GENERALIST_RELEASES.filter((release) => releaseWeightState(release) === filter);
}

/** Blog and press tiers are company communications with no external check. */
export function isVendorReported(release: GeneralistRelease): boolean {
  return release.provenance === 'blog' || release.provenance === 'press';
}

/** Short legend/readout label for a provenance tier. */
export function provenanceLabel(tier: ProvenanceTier): string {
  switch (tier) {
    case 'paper':
      return 'paper (arXiv)';
    case 'docs':
      return 'repo release notes';
    case 'blog':
      return 'lab blog, vendor-reported';
    case 'press':
      return 'press release, vendor-reported';
  }
}

/** Publication formats in legend order. */
export const PROVENANCE_TIERS: readonly ProvenanceTier[] = [
  'paper',
  'docs',
  'blog',
  'press',
];
