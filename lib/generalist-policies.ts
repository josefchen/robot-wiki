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
  /** True for a listed checkpoint, false for explicitly limited or planned access, null for unverified. */
  openWeights: boolean | null;
  /** Source-scoped note required for an unknown availability value. */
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
    weightsNote: 'The February 2025 announcement says Helix builds on an open-weight vision-language model, without naming it. Figure gives no download for the trained Helix controller.',
    provenance: 'blog',
    capability:
      'S2 represents the task. S1 uses that representation, camera images and joint positions to control the wrists, fingers, torso and head.',
    citationId: 'helix-2025',
  },
  {
    id: 'gemini-robotics-1',
    name: 'Gemini Robotics 1.0',
    org: 'Google DeepMind',
    released: '2025-03',
    dateLabel: 'Mar 2025',
    openWeights: null,
    weightsNote: 'DeepMind named Apptronik as a partner. The trusted-tester offer covered the separate ER reasoning model. The launch did not specify a weight release for the robot policy.',
    accessCitationId: 'gemini-robotics-blog-2025',
    provenance: 'paper',
    capability:
      'March 2025 report: Gemini Robotics builds on Gemini Robotics-ER; the family extends Gemini 2.0 from embodied reasoning to robot actions.',
    citationId: 'gemini-robotics-2025',
  },
  {
    id: 'gr00t-n1',
    name: 'GR00T N1',
    org: 'NVIDIA',
    released: '2025-03',
    dateLabel: 'Mar 2025',
    openWeights: true,
    provenance: 'paper',
    capability:
      'The N1 paper pairs a vision-language model with a flow-matching action head and links a public 2-billion-parameter checkpoint.',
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
    weightsNote: 'The report appeared on March 10. The project released the GO-1 weights on September 19, 2025.',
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
    weightsNote: 'Physical Intelligence lists the checkpoint release in September 2025. Its catalog also offers a version tuned for DROID.',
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
    weightsNote: 'The openpi checkpoint catalog lists models through π0.5. A download for π0.6 is unverified.',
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
    weightsNote: "Trained Helix 02 weight-release and licensing terms are not disclosed in the January 27, 2026 announcement.",
    provenance: 'blog',
    capability:
      "Figure reports S0, a 10M-parameter learned whole-body controller at 1 kHz, using over 1,000 hours of retargeted human motion and simulation training.",
    citationId: 'helix-02-2026',
  },
  {
    id: 'skild-brain',
    name: 'Skild Brain',
    org: 'Skild AI',
    released: '2026-01',
    dateLabel: 'Jan 2026 announcement',
    openWeights: null,
    weightsNote: "Weight-download and licensing terms are not disclosed in the January 14, 2026 Series C announcement.",
    provenance: 'press',
    capability:
      "January 14, 2026 Series C: $1.4 billion raised at over $14 billion valuation. Omni-bodied capability is a company assertion. The announcement describes four training-data sources, not a full runtime architecture.",
    citationId: 'skild-series-c-2026',
  },
  {
    id: 'gen-1',
    name: 'GEN-1',
    org: 'Generalist AI',
    released: '2026-04',
    dateLabel: 'Apr 2026',
    openWeights: null,
    weightsNote: 'The April 2, 2026 post gives no weight download or licensing terms.',
    provenance: 'blog',
    capability:
      'Trained from scratch on half a million hours of real-world data with no robot data in pretraining; Generalist reports 99% average success on three tasks where GEN-0 reached 64%, with about 1 hour of robot data each.',
    citationId: 'generalist-gen1-2026',
  },
  {
    id: 'gr00t-n17',
    name: 'GR00T N1.7',
    org: 'NVIDIA',
    released: '2026-04',
    dateLabel: 'Apr 2026',
    openWeights: true,
    provenance: 'docs',
    capability:
      'N1.7 README: a Cosmos-Reason2-2B backbone, actions written as relative hand motion, and 20K hours of EgoScale human video in pretraining. Code is Apache 2.0; weights carry the NVIDIA Open Model License.',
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
    weightsNote: "Trained GO-2 weight availability and licensing are not established by the inspected announcement; no closed-weight conclusion is drawn.",
    provenance: 'press',
    capability:
      "A slower System 2 writes structured action sequences and a faster System 1 follows them using live observations; AgiBot gives no numerical rates.",
    citationId: 'agibot-go2-2026',
  },
  {
    id: 'pi07-context',
    name: 'π0.7',
    org: 'Physical Intelligence',
    released: '2026-04',
    dateLabel: 'Apr 2026',
    openWeights: null,
    weightsNote: 'The openpi checkpoint catalog lists models through π0.5. A download for π0.7 is unverified.',
    provenance: 'blog',
    capability:
      'Multimodal prompting with metadata, control modes, and generated subgoals; a lab PDF, no arXiv paper. Covered in The Pi Line.',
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
    weightsNote: "The July 30 announcement provides AI Studio/private-preview access for ER 2 and early-access partnerships for VLA/On-Device; weight downloads and licensing terms are not disclosed.",
    provenance: 'blog',
    capability:
      "July 30, 2026 announcement: VLA whole-body control; one checkpoint on Apollo 2 with SharpaWave, Apollo 2 with Inspire, and Franka Duo with Robotiq. Separate ER 2 and On-Device 2 roles.",
    citationId: 'gemini-robotics-2-2026',
  },
  {
    id: 'skild-s1',
    name: 'Skild S1',
    org: 'Skild AI',
    released: '2026-08',
    dateLabel: 'Aug 2026',
    openWeights: null,
    weightsNote: 'The S1 report describes the experiment and gives no checkpoint download.',
    provenance: 'blog',
    capability: 'Skild showed the model one demonstration video of an unfamiliar task. Its evaluation credited completed steps and allowed a person to help after a failure.',
    citationId: 'skild-s1-2026',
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
      'AgiBot says GO-3 Preview joins task understanding, future-state prediction and action generation in one architecture, WRAM, and ranks first on the RoboDojo, RoboTwin and RoboColiseum benchmarks.',
    citationId: 'agibot-go3-preview-2026',
  },
  {
    id: 'gr00t-2',
    name: 'GR00T 2',
    org: 'NVIDIA',
    released: '2026-11',
    dateLabel: 'Nov 2026',
    openWeights: false,
    weightsNote: 'On December 1 NVIDIA said early access was forthcoming. The research page lists December for code and links training data. A download for the trained policy is unverified.',
    provenance: 'blog',
    capability:
      'A world action model: one diffusion transformer predicts future video and actions together. NVIDIA reports 40% zero-shot success on 50 tasks new to the target robot, and 95% after five demonstrations each.',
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
    weightsNote: 'Rolling out to robotics partners from November 10, 2026; weight downloads and licensing terms are not disclosed.',
    provenance: 'blog',
    capability:
      'DeepMind reports 30% to 100% higher success than earlier baselines, depending on the task, and 96% success kitting parts with Apollo 2 humanoids in a Mercedes-Benz proof of concept.',
    citationId: 'gemini-robotics-2-5-2026',
  },
  {
    id: 'praxis-1',
    name: 'Praxis-1',
    org: 'Runway',
    released: '2026-11',
    dateLabel: 'Nov 2026 weights',
    openWeights: true,
    weightsNote: 'Runway introduced Praxis-1 in September and released its weights in November. It offers the DROID checkpoint for a Franka arm with a Robotiq gripper. The download requires accepting the model host’s access conditions.',
    provenance: 'blog',
    capability: 'The base checkpoint needs a robot-specific action head and training. Runway used the DROID version for its RoboLab-120 simulation.',
    citationId: 'runway-praxis-1-open-2026',
    accessCitationId: 'praxis-1-droid-card-2026',
  },
];

export type OpenFilter = 'all' | 'open' | 'closed' | 'undisclosed';

export function releaseWeightState(release: GeneralistRelease): Exclude<OpenFilter, 'all'> {
  return release.openWeights === null ? 'undisclosed' : release.openWeights ? 'open' : 'closed';
}

export function releaseWeightLabel(release: GeneralistRelease): string {
  return release.openWeights === null ? 'unverified' : release.openWeights ? 'downloadable' : 'restricted or planned';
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
