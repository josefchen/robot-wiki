/**
 * The words of every explainer: its kicker, question headline, registered
 * takeaway, step texts in order, the concept its last step names, and its
 * self-check. Scenes read their step texts from here and the page serves them
 * as text, so each explainer can be read, searched and printed without WebGL.
 * It imports nothing, so Node scripts can load it as is.
 */
export type ExplainerWords = {
  kicker: string;
  question: string;
  takeaway: string;
  steps: readonly string[];
  /**
   * The closing line: `name` with its `term` linked to `href`, a section of the
   * article titled `article`. The link carries the concept's own name rather
   * than the article title, so the line adds no new word for the reader.
   */
  concept: { name: string; term: string; article: string; href: string };
  selfCheck: { q: string; a: string };
  /** For an explainer you can pull apart: its parts, as the parts list names them. */
  parts?: readonly string[];
};

export function conceptText({ name, term }: ExplainerWords['concept']) {
  const start = name.lastIndexOf(term);
  return { before: name.slice(0, start), after: name.slice(start + term.length) };
}

export const EXPLAINER_WORDS = {
  arm: {
    kicker: 'Robot anatomy · the arm',
    question: 'What is a robot arm made of?',
    takeaway:
      'Stretching the arm moves the weight of its links farther from the shoulder, so the shoulder lift needs more turning force.',
    steps: [
      'This small robot arm has six motors (highlighted), one at each joint, where the arm bends or turns.',
      'Pull it apart. Plastic parts and motors take turns, from the base to the gripper. Tap any part to see what it does.',
      'The base turns the arm sideways. Other joints lift parts against gravity. With the arm stretched out, which motor works hardest to stop it sagging?',
      'Tucking the arm brings its weight closer to the shoulder and reduces the effort needed to hold the kinematic chain still.',
    ],
    concept: {
      name: 'This chain of rigid parts and joints is called a kinematic chain',
      term: 'kinematic chain',
      article: 'Kinematics',
      href: '/classical/kinematics/#forward-kinematics-has-one-answer-found-by-multiplication',
    },
    selfCheck: {
      q: 'Which motor benefits most when you tuck this arm in?',
      a: 'The shoulder lift. The arm weighs the same in both poses, but its weight acts closer to the shoulder when folded.',
    },
    parts: [
      'Base', 'Base motor', 'Shoulder bracket', 'Shoulder lift motor', 'Upper arm', 'Elbow motor', 'Forearm',
      'Wrist bend motor', 'Wrist', 'Wrist turn motor', 'Fixed finger', 'Gripper motor', 'Moving finger',
    ],
  },
  humanoid: {
    kicker: 'Robot anatomy · the humanoid',
    question: 'Where do a humanoid robot\'s motors go?',
    takeaway:
      'The standard Unitree G1 uses 12 of its 23 joint motors in its legs, and the EDU version offers hands with seven motors each.',
    steps: [
      'A humanoid is shaped like us so it can use our doors, stairs and tools.',
      'This standard Unitree G1 has 23 joint motors. Guess which part of its body has the most.',
      'The legs carry the whole body, about 35 kilograms, and keep it from falling, so they get the strongest motors.',
      'The chest cover swings open: the battery and computer sit inside. One charge lasts only about two hours, which limits its working time.',
      'Each independent movement is a degree of freedom. The standard hands are fixed. Each optional hand on the G1 EDU has seven motors.',
    ],
    concept: {
      name: 'Each independent way a robot can move is called a degree of freedom',
      term: 'degree of freedom',
      article: 'Hardware Taxonomy',
      href: '/data-hardware/hardware-taxonomy/#count-the-joints-on-a-g1',
    },
    selfCheck: {
      q: 'What would the G1 need to keep working through an eight-hour shift?',
      a: 'Unitree lists about two hours per charge. Keeping this G1 running across a shift would require fresh batteries or time to recharge.',
    },
    parts: ['Legs', 'Arms', 'Waist', 'Hands', 'Torso and head'],
  },
  hand: {
    kicker: 'Robot anatomy · the hand',
    question: 'Why are robot hands so hard?',
    takeaway:
      'A human hand packs about 20 ways to move and dense touch into a small space; most robots use a simple two-finger clamp instead and lose most of that.',
    steps: [
      'Most robots hold things with a simple clamp: two fingers and one motor. It can only open and close.',
      'Your hand packs about 20 ways to move into a small space: each finger bends at three joints and swings sideways at the knuckle.',
      'A robot hand that copies yours can have a motor at every joint. This one has 16, where the clamp has one.',
      'Touch sensors in your fingertips help you notice a slip. The simple clamp in this scene has no fingertip sensors to detect one.',
      'A test: turn a held key a quarter turn, using only the fingers. Moving things within the hand is called dexterous manipulation.',
    ],
    concept: {
      name: 'Using the fingers to move an object within the hand is called dexterous manipulation',
      term: 'dexterous manipulation',
      article: 'Dexterity',
      href: '/frontier/dexterity/#in-hand-manipulation-separates-a-hand-from-a-gripper',
    },
    selfCheck: {
      q: 'Why do so many robots still use a two-finger clamp?',
      a: 'One motor is cheap, strong and reliable, and most jobs only need to pick something up and put it down. A hand needs many motors, many sensors and much harder control, so it pays off only where the fingers must do the work.',
    },
  },
  reaching: {
    kicker: 'Robot arms · reaching',
    question: 'How does a robot arm reach a cup?',
    takeaway:
      'The robot works backwards from where the hand must go to an angle for every joint, and some places it simply cannot reach.',
    steps: [
      'An arm only controls its joints. Turn the shoulder and the hand swings in an arc.',
      'Move the cup. The arm aims 2.5 cm above its rim. Which joint angles put the tip there?',
      'The cup moves to 56 cm straight ahead of the model origin. The base joint sits 3.9 cm along that line.',
      'Some places can be reached two ways: elbow up or elbow down. The faint arm shows the other way.',
      'Turning joints to see where the hand goes is forward kinematics. Working backwards from the hand to the joints is inverse kinematics.',
    ],
    concept: {
      name: 'Working backwards from the hand to the joints is called inverse kinematics',
      term: 'inverse kinematics',
      article: 'Kinematics',
      href: '/classical/kinematics/#inverse-kinematics-has-many-answers-or-none',
    },
    selfCheck: {
      q: 'Why can\'t you just tell a robot arm "put your hand here"?',
      a: 'Its motors only turn joints. Something has to work out the angle of every joint that puts the hand there, and sometimes no such angles exist.',
    },
  },
  upright: {
    kicker: 'Legged robots · balance',
    question: 'Why are two legs harder than four?',
    takeaway:
      'Foot placement determines where a stationary robot can balance, and taking a step changes that area.',
    steps: [
      'Every body has a balance point, where its weight is centered. The dot marks it on a robot dog and a humanoid.',
      'The shaded patch spans the feet on the ground. A stationary robot can balance when the spot straight below the dot lies inside it.',
      'Start with both robots standing still. The animation moves each balance point 18 centimetres forward.',
      'When walking, only some feet touch the ground. The patch shrinks, the spot often falls outside it, and each new step catches the fall.',
      'This patch is called the support polygon. Balance changes fast: one robot dog adjusts its legs 200 times a second to stay up.',
    ],
    concept: {
      name: 'The patch between the feet is called the support polygon',
      term: 'support polygon',
      article: 'Legged Locomotion Lineage',
      href: '/rl-sim2real/legged-locomotion/#a-gait-is-a-timing-pattern',
    },
    selfCheck: {
      q: 'What does the humanoid change by stepping forward?',
      a: 'Its front foot lands farther forward, so the support patch can cover its balance point again. A moving robot’s recovery also depends on its momentum.',
    },
  },
  flying: {
    kicker: 'Drones · flying',
    question: 'How does a drone steer with no wings or rudder?',
    takeaway:
      'Only by changing its four propeller speeds: speed up the back pair to tilt and fly forward, and speed up one spinning pair to turn.',
    steps: [
      'Four motors, a battery and a flight computer. Seen from above, two propellers spin clockwise and two counter-clockwise.',
      'A level drone hovers when the four propellers together push up as hard as gravity pulls down. More thrust starts a climb.',
      'Now fly forward. No propeller points forward, so something else has to push it that way.',
      'Each propeller twists the drone against its spin. Speed up the clockwise pair and their twist wins: the drone turns counter-clockwise.',
      'A gust tips it. The flight computer feels the tilt and resets the four speeds, often 400 times a second. This is attitude control.',
    ],
    concept: {
      name: 'Keeping the drone at a chosen tilt by constantly adjusting motor speeds is called attitude control',
      term: 'attitude control',
      article: 'Drones and Aerial Robotics',
      href: '/adjacent/drones/#the-autonomy-stack-on-a-flying-robot',
    },
    selfCheck: {
      q: 'Why do two propellers spin one way and two the other?',
      a: 'Each spinning propeller twists the drone the opposite way. With two each way the twists cancel, so it can hover without turning; speeding up one pair lets it turn on purpose.',
    },
    parts: ['Frame', 'Motors', 'Propellers', 'Battery', 'Flight computer'],
  },
  path: {
    kicker: 'Motion planning · finding a path',
    question: 'How does a robot get around obstacles?',
    takeaway:
      'It samples points, checks each short move for collisions and follows a branch if one reaches the goal.',
    steps: [
      'A robot\'s gripper must reach the can on the far shelf. Going straight there, it hits the shelf in between.',
      'Pick a random point. Step a short way toward it from the closest spot already reached. Keep the step only if it hits nothing.',
      'Repeat thousands of times. The kept steps form a tree. Some branches reach around the shelf, while others stop against it.',
      'When a branch reaches the goal, follow it back to the start. Then cut every corner where a straight shortcut is safe.',
      'Move the shelf. Does the previous path still fit? A rapidly-exploring random tree grows around the shelf in its new position.',
    ],
    concept: {
      name: 'Growing a tree of random safe steps is called a rapidly-exploring random tree',
      term: 'rapidly-exploring random tree',
      article: 'Motion planning',
      href: '/classical/motion-planning/#sampling-planners-grow-graphs-through-free-space',
    },
    selfCheck: {
      q: 'A box falls into the gripper\'s path. What does the robot do?',
      a: 'Update the obstacle positions and grow a new tree. The planner checks each short move against the new geometry. Its search can run out of samples before finding a way through.',
    },
  },
  grip: {
    kicker: 'Grasping · holding without slipping',
    question: 'Why do robots drop things?',
    takeaway:
      'A pinch holds when the fingers can support the weight and keep the block from turning with the friction their squeeze provides.',
    steps: [
      'The block weighs two newtons. Each plastic pad presses inward with five newtons. Level fingers each carry half the weight.',
      'The blue cone shows the directions a finger can push without sliding. More friction widens the cone. More squeeze lets the finger push harder.',
      'Tilt the gripper and one finger touches lower. Its upward friction must now carry extra load to keep the block from turning.',
      'Keep the 25° tilt and 5 N squeeze. Which surfaces can lift the 2 N block? Try ice, plastic and rubber.',
      'Can the 2 N block slip with the contact line inside both friction cones? Try a 12° tilt on plastic at 5 N per finger.',
    ],
    concept: {
      name: 'The cone of pushes a fingertip can make without sliding is called the friction cone',
      term: 'friction cone',
      article: 'Grasp planning',
      href: '/classical/grasp-planning/#a-fingertip-pushes-only-inside-its-friction-cone',
    },
    selfCheck: {
      q: 'The contact line fits inside both cones. Can the block still slip?',
      a: 'Yes. Each plastic pad squeezing with 5 N can supply 1.50 N of friction. Level fingers need 1 N each to lift the 2 N block. At a 12° tilt the lower finger needs 2.32 N to keep the block from turning, so it slips.',
    },
  },
  mug: {
    kicker: 'Scene representation · four ways to see a mug',
    question: 'What does a robot actually see?',
    takeaway:
      'It stores the world as dots, cubes, a skin or soft blobs, and each one trades detail against speed and memory.',
    steps: [
      'A depth camera also measures how far away each point is. Each point becomes a dot, but only on the side it sees.',
      'Cubes split space into a grid. Each box is either part of the mug or empty. Blocky, but simple.',
      'A mesh joins surface points into small flat triangles. Their shape helps the robot choose where its fingers could touch the mug.',
      'Soft blobs overlap into one surface. Each blob can also carry color, so together they can look like a photo.',
      'Same mug, four ways to store it. Each trades detail against speed and memory. These are scene representations.',
    ],
    concept: {
      name: 'These ways of storing the world are called scene representations',
      term: 'scene representations',
      article: 'Scene representation',
      href: '/classical/scene-representation/#each-format-answers-different-questions',
    },
    selfCheck: {
      q: 'Why might one robot keep the same mug both as cubes and as a skin?',
      a: 'A grid lookup tells you whether one cell contains part of the mug. Checking a whole arm means testing the space it sweeps. A mesh describes the surface in triangles, which helps the planner choose fingertip contacts.',
    },
  },
  whereami: {
    kicker: 'State estimation · knowing where you are',
    question: 'Does a robot know where it is?',
    takeaway:
      'A fresh landmark reading narrows the rover’s uncertainty, even when that particular reading moves its guess farther from the rover.',
    steps: [
      'It drives by counting wheel turns. The cloud grows with distance because the wheels can slip in either direction.',
      'Now its camera spots a landmark: a sign it already knows, at a known place on its map.',
      'A poorer camera shrinks the cloud less. The robot blends its own guess with the landmark\'s, trusting whichever has less doubt.',
      'This Kalman filter gets a fresh reading each time you look. Compare its shrinking cloud with the distance between the guess and the rover.',
    ],
    concept: {
      name: 'Blending a guess with imperfect readings, trusting whichever has less doubt, is called a Kalman filter',
      term: 'Kalman filter',
      article: 'State Estimation',
      href: '/classical/state-estimation/#the-kalman-filter-is-exact-for-linear-models',
    },
    selfCheck: {
      q: 'If the cloud shrinks, did this guess land closer to the rover?',
      a: 'It can land farther away. On the third sighting in this simulation, the cloud covers 67% of its previous area while the miss grows from 5.0 to 5.5 cm. The cloud describes uncertainty across runs.',
    },
  },
  puppeteer: {
    kicker: 'Robot learning · teleoperation',
    question: 'How do robots learn new tasks?',
    takeaway:
      'As a person steers the leader arm, the follower copies its joints and records the camera views and positions that make up a demonstration.',
    steps: [
      'Lower the leader hand to the block, 15 cm out and 1.7 cm high. Lift, then lower it at the circle, 27.5 cm out.',
      'Each dot marks a simulated sample. A real rig can save an image and joint readings together. Try recording while holding still.',
      'Each recorded run is a demonstration. The solo arm follows a scripted variation here. In a lab, a policy learns from many demonstrations.',
      'Steering a robot through a copy of itself is teleoperation. Learning to repeat the recordings on its own is imitation learning.',
    ],
    concept: {
      name: 'Steering a robot through a copy of itself is called teleoperation, and learning from the recordings is imitation learning',
      term: 'teleoperation',
      article: 'Teleoperation Rigs',
      href: '/data-hardware/teleop-rigs/#leader-arms-record-in-the-robots-own-joints',
    },
    selfCheck: {
      q: 'Why steer the robot with a second copy of the arm instead of a joystick?',
      a: 'The copy has the same joints, so each joint angle carries straight across. Moving it feels natural, and every recording is already written in the robot\'s own joint angles, ready to imitate.',
    },
  },
  worlds: {
    kicker: 'Robot learning · simulation',
    question: 'How do robots learn to walk without breaking?',
    takeaway:
      'Training on varied simulated floors can help a robot handle a new floor, and a hardware trial tests how much transfers.',
    steps: [
      'This animation illustrates training. Falls and restarts follow a script. In training, the learner uses the results of earlier attempts to change its next actions.',
      'Now run 4,096 copies at once on one computer. All their tries train one shared brain, so every fall teaches it.',
      'Make every world a little different: slippery or grippy ground, heavier bodies, random shoves. Shuffle to deal new worlds.',
      'One tile stands for a hardware test. Compare the two example walkers on a floor that differs from the one the first walker practiced on.',
      'Massively parallel simulation produces many attempts at once, and domain randomization varies their conditions. A hardware test checks what transfers.',
    ],
    concept: {
      name: 'Training thousands of copies at once is massively parallel simulation, and varying their worlds is domain randomization',
      term: 'massively parallel simulation',
      article: 'Massively Parallel Sim RL',
      href: '/rl-sim2real/parallel-sim-rl/#in-2021-physics-moved-onto-the-gpu',
    },
    selfCheck: {
      q: 'Why vary the worlds instead of building one perfect copy of the real one?',
      a: 'No copy is ever perfect: real ground, weight and bumps always differ a little. Practicing across those differences can help when the real floor falls within that range. A floor outside the practice range can still trip the robot.',
    },
  },
} as const satisfies Record<string, ExplainerWords>;

export type ExplainerId = keyof typeof EXPLAINER_WORDS;
