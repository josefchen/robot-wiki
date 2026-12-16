/**
 * Editor's notes on what changed in an article, shown under "Latest" on
 * home. Newest first. The lead editor adds a row when a change is worth
 * naming; an article without a row still appears under "Latest" by the date
 * git records for it (data/content-dates.json), with no note.
 *
 * - `date`: the calendar day of the change in UTC, `YYYY-MM-DD`.
 * - `domain`, `slug`: a published article.
 * - `note`: one plain line of 10 words or fewer saying what changed, with no
 *   dash and nothing the home wording screen refuses. A number in a note
 *   must be one the article itself cites.
 *
 * tests/unit/home-updates.test.ts holds every row to this.
 */
export type ArticleUpdate = {
  date: string;
  domain: string;
  slug: string;
  note: string;
};

export const ARTICLE_UPDATES: readonly ArticleUpdate[] = [
  { date: '2026-12-16', domain: 'data-hardware', slug: 'data-market', note: 'Rewritten around prices, collector pay, sellers and licenses.' },
  { date: '2026-12-16', domain: 'data-hardware', slug: 'open-source-robotics', note: 'Rewritten as an overview of open releases and their licenses.' },
  { date: '2026-12-12', domain: 'frontier', slug: 'agentic-robotics', note: 'Explains why two physical robot tests score Astra differently.' },
  { date: '2026-12-12', domain: 'frontier', slug: 'zero-shot-and-one-shot', note: 'Counts simulated pours generated from one physical demonstration.' },
  { date: '2026-12-12', domain: 'data-hardware', slug: 'data-market', note: 'Asks which recording could explain a leaking bottle.' },
  { date: '2026-12-12', domain: 'data-hardware', slug: 'open-source-robotics', note: 'Checks how a side camera helps with blocked views.' },
  { date: '2026-12-12', domain: 'frontier', slug: 'generalization', note: 'Distinguishes prediction error from success on a robot.' },
  { date: '2026-12-06', domain: 'manipulation', slug: 'knowledge-insulation', note: 'Shows which training signals still reach the backbone.' },
  { date: '2026-12-06', domain: 'rl-sim2real', slug: 'sim2real-transfer', note: 'Checks simulated floor readings and two physical training comparisons.' },
  { date: '2026-12-06', domain: 'data-hardware', slug: 'open-source-robotics', note: 'Traces how high a simulated gripper lifted a sponge.' },
  { date: '2026-12-06', domain: 'data-hardware', slug: 'data-market', note: 'Checks where a collection glove recorded contact.' },
  { date: '2026-12-05', domain: 'classical', slug: 'testing-robot-navigation', note: 'Scores two routes and traces an outdoor demo’s directions.' },
  { date: '2026-12-05', domain: 'adjacent', slug: 'autonomous-vehicles', note: 'Explains how a driving planner learns to recover.' },
  { date: '2026-12-05', domain: 'manipulation', slug: 'bc-foundations', note: 'Compares deliberate failures in training with a robot’s test results.' },
  { date: '2026-12-05', domain: 'rl-sim2real', slug: 'testing-a-digital-twin', note: 'Checks how long simulated wheel readings take.' },
  { date: '2026-12-05', domain: 'manipulation', slug: 'comparison-matrix', note: 'Links trained policies to their robots and simulation tasks.' },
  { date: '2026-12-05', domain: 'manipulation', slug: 'action-chunking', note: 'Checks when two implementations of ACT ask for another prediction.' },
  { date: '2026-12-05', domain: 'classical', slug: 'perception', note: 'Checks what a passing depth estimate buys at the gripper.' },
  { date: '2026-12-05', domain: 'manipulation', slug: 'foundation-models', note: 'Compares showing a robot one example with updating its weights.' },
  { date: '2026-12-05', domain: 'manipulation', slug: 'generalist-policies', note: 'Explains when a person could help in Skild’s step score.' },
  { date: '2026-12-05', domain: 'rl-sim2real', slug: 'legged-locomotion', note: 'Measures the ankle motion of an independently built humanoid.' },
  { date: '2026-12-05', domain: 'world-models', slug: 'jepa', note: 'Compares cup and box grasps in two labs.' },
  { date: '2026-12-05', domain: 'data-hardware', slug: 'datasets', note: 'Counts camera views and physical attempts separately.' },
  { date: '2026-12-05', domain: 'data-hardware', slug: 'robojev-success-detection', note: 'Recounts which failed robot attempts the video judge accepted.' },
  { date: '2026-12-05', domain: 'data-hardware', slug: 'open-source-robotics', note: 'Adds a school robot simulator and a grasp controller.' },
  { date: '2026-12-05', domain: 'frontier', slug: 'dexterity', note: 'Compares two ORCA hands with different fingertip sensing.' },
  { date: '2026-12-05', domain: 'data-hardware', slug: 'hardware-taxonomy', note: 'Separates ORCA print files from bought fingertip sensors.' },
  { date: '2026-12-05', domain: 'manipulation', slug: 'hierarchical', note: 'Traces a missed broom grasp through a simulated retry.' },
  { date: '2026-12-05', domain: 'manipulation', slug: 'testing-a-student-policy', note: 'Compares the student and teacher on two simulated arms.' },
  { date: '2026-12-05', domain: 'data-hardware', slug: 'data-market', note: 'Compares three dataset orders with the same recording length.' },
  { date: '2026-12-05', domain: 'classical', slug: 'calibration', note: 'Tests which wrist turns reveal the camera mount.' },
  { date: '2026-12-05', domain: 'classical', slug: 'lighting-and-robot-vision', note: 'Shows why Curiosity photographed the ground at twilight.' },
  { date: '2026-12-05', domain: 'frontier', slug: 'zero-shot-and-one-shot', note: 'Compares motion tracking on two unfamiliar simulated humanoids.' },
  { date: '2026-12-05', domain: 'data-hardware', slug: 'industrial-deployment', note: 'Counts lines per worker-hour and times a module swap.' },
  { date: '2026-12-05', domain: 'rl-sim2real', slug: 'sim2real-transfer', note: 'Counts drawer closures and the drives behind simulated views.' },
  { date: '2026-12-04', domain: 'classical', slug: 'lighting-and-robot-vision', note: 'Compares what two cameras saw when the room dimmed.' },
  { date: '2026-12-04', domain: 'manipulation', slug: 'rl-finetuning', note: 'Works out what a failed doll pickup can teach.' },
  { date: '2026-12-04', domain: 'classical', slug: 'active-perception-in-clutter', note: 'Follows a hidden can and measures what moved around it.' },
  { date: '2026-12-04', domain: 'classical', slug: 'perception', note: 'Compares the same camera tilt at two distances.' },
  { date: '2026-12-04', domain: 'data-hardware', slug: 'teleop-rigs', note: 'Counts which robots got help from a shared operator.' },
  { date: '2026-12-04', domain: 'rl-sim2real', slug: 'choosing-robot-training-data', note: 'Compares training examples using real cube stacks.' },
  { date: '2026-12-04', domain: 'world-models', slug: 'latent-dynamics', note: 'Shows how error grows at each imagined step.' },
  { date: '2026-12-04', domain: 'rl-sim2real', slug: 'testing-a-digital-twin', note: 'Checks a simulator against measured pulls on an apple.' },
  { date: '2026-12-04', domain: 'data-hardware', slug: 'scoring-task-progress', note: 'Recovers an unfinished packing trial from its score.' },
  { date: '2026-12-04', domain: 'frontier', slug: 'zero-shot-and-one-shot', note: 'Counts demonstrations and physical attempts on unfamiliar tasks.' },
  { date: '2026-12-04', domain: 'frontier', slug: 'dexterity', note: 'Compares exploratory insertions with and without wrist force readings.' },
  { date: '2026-12-04', domain: 'rl-sim2real', slug: 'sim2real-transfer', note: 'Tests a reconstructed drawer against real demonstrations.' },
  { date: '2026-12-04', domain: 'data-hardware', slug: 'industrial-deployment', note: 'Distinguishes stone carving labor hours from total production time.' },
  { date: '2026-12-04', domain: 'data-hardware', slug: 'data-bottleneck', note: 'Explains recorded hours and sampled training data on Dexter.' },
  { date: '2026-12-04', domain: 'manipulation', slug: 'instruction-following', note: 'Tests whether a robot followed a changed request.' },
  { date: '2026-12-04', domain: 'classical', slug: 'kinematics', note: 'Proves why the arm cannot reach the far cup.' },
  { date: '2026-12-04', domain: 'world-models', slug: 'model-based-robot-learning', note: 'Shows when two commands should leave a block still.' },
  { date: '2026-12-04', domain: 'manipulation', slug: 'vla-models', note: 'Shows when the first action words become a move.' },
  { date: '2026-12-04', domain: 'classical', slug: 'calibration', note: 'Shows why a late frame can match the hand.' },
  { date: '2026-12-04', domain: 'adjacent', slug: 'autonomous-vehicles', note: 'Explains what Waymo’s freeway recall counted.' },
  { date: '2026-12-04', domain: 'rl-sim2real', slug: 'motion-retargeting', note: 'Explains how a foot crossing can count as zero.' },
  { date: '2026-12-04', domain: 'data-hardware', slug: 'evaluation-crisis', note: 'Compares two policies whose confidence intervals overlap.' },
  { date: '2026-12-04', domain: 'frontier', slug: 'reliability-gap', note: 'Explains which failed runs count when timing a monitor’s alarm.' },
  { date: '2026-12-04', domain: 'data-hardware', slug: 'robot-learning-stack', note: 'Explains why a run records its scorer version.' },
  { date: '2026-11-20', domain: 'data-hardware', slug: 'data-market', note: 'Compares seller fees and a reported robot data sale.' },
  { date: '2026-11-20', domain: 'rl-sim2real', slug: 'motion-retargeting', note: 'New page comparing six motion retargeters, with code licences.' },
  { date: '2026-11-15', domain: 'data-hardware', slug: 'research-arms-compared', note: 'New page comparing eleven research arms on control and software.' },
  { date: '2026-11-14', domain: 'data-hardware', slug: 'data-market', note: 'New article on what an hour of robot data costs.' },
  { date: '2026-11-14', domain: 'frontier', slug: 'reliability-gap', note: "Adds the F.02 fleet's retirement to the BMW row." },
  { date: '2026-11-14', domain: 'data-hardware', slug: 'industrial-deployment', note: "Adds the F.02 retirement; Optimus row follows Tesla's Q3 letter." },
  { date: '2026-11-14', domain: 'manipulation', slug: 'diffusion-policy', note: 'States the 46.9% as a relative gain in success.' },
  { date: '2026-11-14', domain: 'frontier', slug: 'bear-case', note: "Names Crunchbase's $18.8B by late June in the funding heading." },
  { date: '2026-11-14', domain: 'frontier', slug: 'safety-and-assurance', note: 'Adds Inspect Robots and the implied-harm study of π0.5.' },
  { date: '2026-11-14', domain: 'manipulation', slug: 'pi-line', note: 'Says the 52% Robot Olympics average covers 11 attempted tasks.' },
  { date: '2026-11-14', domain: 'world-models', slug: 'generative-video', note: 'RISE now shows 85 to 95% success on three tasks.' },
  { date: '2026-11-14', domain: 'data-hardware', slug: 'data-bottleneck', note: "Says Sunday's 90% is the glove-to-robot conversion rate." },
  { date: '2026-11-14', domain: 'data-hardware', slug: 'datasets', note: 'Renames the 50,000-hour corpus to Open-HumanWAM-50K.' },
  { date: '2026-11-14', domain: 'data-hardware', slug: 'evaluation-crisis', note: 'Dates the RoboDojo figures to the July 2026 paper.' },
  { date: '2026-11-14', domain: 'world-models', slug: 'model-based-robot-learning', note: "Adds RISE's real-task success, 35 points above the best baseline." },
  { date: '2026-11-14', domain: 'frontier', slug: 'competing-theses', note: 'Marks the Mercedes-Benz kitting result as a proof of concept.' },
  { date: '2026-11-14', domain: 'manipulation', slug: 'foundation-models', note: 'Calls the Mercedes-Benz pilot a proof of concept.' },
  { date: '2026-11-14', domain: 'manipulation', slug: 'generalist-policies', note: 'Credits the 85.6% RoboLab-120 score to Gemini 4 Argon.' },
  { date: '2026-11-14', domain: 'manipulation', slug: 'hierarchical', note: "Describes Apple's AMP1 as a harness around a generalist model." },
  { date: '2026-11-14', domain: 'manipulation', slug: 'vla-models', note: 'Names the models behind the AMP1 and top VLA scores.' },
  { date: '2026-11-14', domain: 'frontier', slug: 'dexterity', note: 'Matches the touch and hand figures to their sources.' },
  { date: '2026-11-12', domain: 'frontier', slug: 'bear-case', note: 'Updated with third quarter funding, filings and skeptic statements.' },
  { date: '2026-11-12', domain: 'adjacent', slug: 'autonomous-vehicles', note: 'Shorter, with third quarter robotaxi mileage and a recall query.' },
  { date: '2026-11-12', domain: 'data-hardware', slug: 'hardware-taxonomy', note: 'Prices rechecked, with humanoid production and new tactile models.' },
  { date: '2026-11-12', domain: 'frontier', slug: 'safety-and-assurance', note: 'Adds the ISO 13482 revision and new EU dates.' },
  { date: '2026-11-12', domain: 'classical', slug: 'motion-planning', note: 'Adds GPU planners and the corrected optimality proof.' },
  { date: '2026-11-12', domain: 'world-models', slug: 'taxonomy', note: 'Rewritten for newcomers, with the November world model releases.' },
  { date: '2026-11-12', domain: 'manipulation', slug: 'vla-models', note: 'Now explains what a model does each time it runs.' },
  { date: '2026-11-12', domain: 'rl-sim2real', slug: 'humanoid-wbc', note: "Explains motion tracking first, then this year's three designs." },
  { date: '2026-11-12', domain: 'frontier', slug: 'reliability-gap', note: 'Adds autumn deployment records and a worked compounding example.' },
];
