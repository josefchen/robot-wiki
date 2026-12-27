import type { ExplainerId } from './words.ts';

/**
 * Where each explainer sits outside /how-robots-work/ (rule 12 of the 3D
 * curriculum). It is mounted once, in its home article (the
 * first the curriculum names for it), where that article first introduces
 * the concept, and every other home article the curriculum names links to it
 * at `/how-robots-work/#<id>`. `cue` is the sentence that ends the paragraph
 * just before the mount and points the reader at its one interaction.
 * tests/unit/explainer-mounts.test.ts holds content/ to this table.
 */
export type ExplainerMount = {
  /** `domain/slug` of the article that mounts the explainer. */
  article: string;
  /** The other home articles, which link to the explainer instead. */
  linkedFrom: readonly string[];
  /** The figure caption under the mount: one plain sentence, 25 words or fewer. */
  caption: string;
  cue: string;
  /**
   * One sentence or two for each still picture, shown in the article until the reader starts the 3D
   * scene. Only a lesson whose own steps ask for something a still cannot do needs them; the steps
   * take over once the scene runs, and /how-robots-work/ always shows the steps.
   */
  stills?: readonly string[];
};

export const EXPLAINER_MOUNTS = {
  arm: {
    article: 'data-hardware/hardware-taxonomy',
    linkedFrom: ['classical/kinematics'],
    caption: 'Stretching the arm moves its weight farther from the shoulder, so the shoulder lift must work harder.',
    cue: 'Pull the arm apart in the figure below, then guess which motor works hardest to hold it out straight.',
  },
  humanoid: {
    article: 'rl-sim2real/humanoid-wbc',
    linkedFrom: ['data-hardware/hardware-taxonomy'],
    caption: "On the standard Unitree G1, twelve of the twenty-three joint motors move the legs.",
    cue: "Tap a body region in the figure below to see how a humanoid's motors are shared between legs, arms and hands.",
  },
  hand: {
    article: 'frontier/dexterity',
    linkedFrom: [],
    caption: 'A hand moves in about 20 ways and feels touch, while most robots use a clamp that only opens and closes.',
    cue: 'Switch between the clamp and the hand in the figure below and try the same task with each.',
  },
  reaching: {
    article: 'classical/kinematics',
    linkedFrom: [],
    caption: "To reach a cup an arm must work out every joint's angle, and some spots stay out of reach.",
    cue: 'Turn the shoulder in the figure below, then move the cup and check which joint angles the model finds.',
    stills: [
      'An arm only controls its joints. Turn the shoulder and the hand swings in an arc.',
      'This cup is within reach. The model has found joint angles that hold the tip about 2.5 cm above the rim.',
      'This cup is out of reach. It stands over 52 cm from the base joint, and the links beyond that joint total under 48 cm.',
      'The arm can reach this cup two ways. The solid arm has its elbow low, and the faint arm has it high.',
      'Turning joints to see where the hand goes is forward kinematics. Working backwards from the hand to the joints is inverse kinematics.',
    ],
  },
  upright: {
    article: 'rl-sim2real/legged-locomotion',
    linkedFrom: ['rl-sim2real/humanoid-wbc'],
    caption: 'The same forward shift takes the standing humanoid past its front toes while the dog still has feet ahead of its weight.',
    cue: 'Push the dog and the humanoid in the figure below to see why fewer feet on the ground make balance harder.',
  },
  flying: {
    article: 'adjacent/drones',
    linkedFrom: [],
    caption: 'This quadcopter tilts to redirect the lift from its four propellers.',
    cue: 'Make the drone in the figure below climb, fly forward and turn, and watch its four propeller speeds change.',
  },
  path: {
    article: 'classical/motion-planning',
    linkedFrom: [],
    caption: 'The planner keeps collision-free steps and traces them backward from the goal to find a path.',
    cue: 'Move the shelf in the figure below to check whether the previous path still fits before the planner searches again.',
  },
  grip: {
    article: 'classical/grasp-planning',
    linkedFrom: [],
    caption: 'Compare the friction each pad can supply with the force needed to lift the block without turning it.',
    cue: 'Set the tilt in the figure below, then vary the squeeze to find when the same contacts can lift the block.',
  },
  mug: {
    article: 'classical/scene-representation',
    linkedFrom: [],
    caption: 'A robot can store a mug as dots, cubes, a skin or soft blobs, and each suits a different job.',
    cue: 'Step through the figure below to see one mug stored four ways.',
  },
  whereami: {
    article: 'classical/state-estimation',
    linkedFrom: [],
    caption: 'A fresh landmark reading narrows the rover’s cloud, even when its guess moves farther from the simulated position.',
    cue: 'Drive the robot in the figure below: its cloud of doubt grows as it moves and shrinks when it spots a landmark.',
  },
  puppeteer: {
    article: 'data-hardware/teleop-rigs',
    linkedFrom: ['manipulation/bc-foundations'],
    caption: 'A person steers a copy of the arm, the robot mirrors it, and every moment becomes an example to imitate.',
    cue: 'Move the leader hand in the figure below and record a movement to see how often the demonstration is sampled.',
  },
  worlds: {
    article: 'rl-sim2real/parallel-sim-rl',
    linkedFrom: ['rl-sim2real/sim2real-transfer'],
    caption: 'Many simulated robots can train one walking policy, and a test on a real floor reveals which skills transfer.',
    cue: 'Zoom out in the figure below to see thousands of copies of one robot practice at once, then shuffle their worlds.',
  },
} as const satisfies Record<ExplainerId, ExplainerMount>;
