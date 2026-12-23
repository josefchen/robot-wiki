/**
 * Static MDX table rows, kept in .ts so Node postbuild can load them
 * without parsing the table components' JSX.
 */
export const ACTION_SPACE_COLUMNS = [
  'Requirement',
  'Action command',
  'What the controller handles',
] as const;

export const ACTION_SPACE_ROWS = [
  [
    'Single-arm imitation on fixed hardware',
    'Joint positions or velocities',
    'Tracking and joint limits',
  ],
  [
    'Transfer across different arms',
    'Relative tool motion (Cartesian deltas)',
    'Inverse kinematics, frames and singularities',
  ],
  [
    'Contact compliance',
    'Cartesian impedance targets',
    'Fast force or torque controller',
  ],
  [
    'Dynamic locomotion or dexterity',
    'Torque or residual torque',
    'Dynamics, rate and safety',
  ],
  [
    'Slow semantic manipulation',
    'Chunked Cartesian actions',
    'Replanning and stale chunks',
  ],
  [
    'Language-model output head',
    'Tokenized chunks',
    'Quantization and decode latency',
  ],
] as const;

export const SIM_VS_MODEL_COLUMNS = ['Property', 'Physics simulator', 'Learned world model'] as const;

export const SIM_VS_MODEL_ROWS = [
  [
    'Where the motion comes from',
    'equations and measured parameters',
    'recorded examples of what happened next',
  ],
  [
    'Actions never tried before',
    'broad, wherever the modeled mechanics hold',
    'reliable mainly close to the training data',
  ],
  [
    'What a program can read',
    'exact positions, forces and contacts',
    'a compressed internal state or generated images',
  ],
  [
    'Debugging',
    'inspect parameters and constraints',
    'only indirectly, by probing errors and sensitivity',
  ],
  [
    'Appearance',
    'hand-built 3D models and renderers',
    'learned from images or video',
  ],
  [
    'Adapting to a new robot or scene',
    'measure new parameters or edit the model',
    'fine-tune on new recordings',
  ],
  [
    'Typical failure',
    'wrong assumptions or parameters',
    'predictions that ignore the action, drift or show things that are not there',
  ],
  [
    'Computing pattern',
    'many small, cheap time steps',
    'large neural network calls',
  ],
] as const;

export const WORLD_MODEL_COST_COLUMNS = [
  'What is compared',
  'Text model, 8 billion parameters (Llama 3 8B)',
  'Latent world model (V-JEPA 2-AC)',
  'Video world model (Cosmos Predict)',
  'Captured 3D scene (Gaussian splatting)',
] as const;

export const WORLD_MODEL_COST_ROWS = [
        [
          'Memory for the model',
          'About 16 GB at 16 bits per weight (8 billion weights at 2 bytes each), about 5 GB at 4 bits per weight; both are estimates',
          'About 2.6 GB at 16 bits per weight, an estimate from the stated 1 billion encoder and 0.3 billion predictor parameters',
          '32.5 to 56.4 GB of graphics memory for Predict2 Video2World (2 to 14 billion parameters); the Predict1 14B model card lists over 80 GB with its prompt-rewriting model moved off the GPU',
          'None: the scene is stored data, not a trained network',
        ],
        [
          'Memory used while running',
          'A cache of everything read so far, about 128 KB per token, or word piece (estimate from 32 layers and 8 key-value heads of 128 numbers each)',
          'Image features, actions and arm poses from the current and earlier steps',
          'Compressed video plus a cache of earlier frames, growing with clip length',
          'The splats themselves: 0.3 to 0.7 GB per scene on average across the test datasets',
        ],
        [
          'Fits on one graphics card',
          'Yes, a 24 GB card holds the 16 GB of 16-bit weights (estimate)',
          'Yes, easily, on a 24 GB card',
          'The 14B model needs 56.38 GB, so it fits an 80 GB H100; the 2B model needs 32.54 GB, and NVIDIA recommends at least 32 GB',
          'Yes, on any card that can draw the splats; memory grows with the number of splats',
        ],
        [
          'One unit of work',
          'One token',
          'One predicted step',
          'One video clip, cleaned of noise over several passes',
          'One camera view',
        ],
        [
          'Tokens processed per unit',
          'One',
          '256 image patches per frame (a 16 by 16 grid) plus action and pose tokens',
          'Grows with clip length and resolution and shrinks with compression: the paper compresses time 4 to 8 times and each image side 8 to 16 times',
          'None; no neural network runs',
        ],
        [
          'Copies run side by side',
          'Many requests can share one copy of the weights',
          '100 to 1,000 candidate actions scored at once (the paper uses 800)',
          'One clip at a time; the cited sources do not state the number of noise-removal passes',
          'One drawing pass',
        ],
        [
          'Time to a usable result',
          'Limited by how fast the weights can be read from memory for each token (estimate; no benchmark cited)',
          'About 16 s per planned action (800 candidates per round, 10 rounds)',
          'On the same GB200, Predict2 took 25.61 s with 2 billion parameters and 85.26 s with 14 billion. Both generated a 480p clip at 16 frames per second.',
          'About 7 ms per frame (134 to 154 frames per second on average, on an A6000)',
        ],
        // Order-of-magnitude estimate by the lead editor, not a measurement.
        // 8B decode token: 2 x 8e9 = 1.6e10 FLOP. V-JEPA 2-AC (vjepa2-2025):
        // a 300M, 24-layer, 1024-wide predictor reads one step of 256 patch
        // tokens (16 x 16 feature map) plus an action and a pose token, so a
        // pass is 2 x 3e8 x 258 = 1.6e11 FLOP (attention and projections add
        // about 5%), about 10x a token. Planning at horizon 1 runs 800 samples
        // x 10 refinements = 8,000 passes, 1.3e15 FLOP per planned action,
        // about 1e5 times a token. At 16 s on one RTX 4090 that is about
        // 80 TFLOP/s sustained, which is plausible.
        [
          'Arithmetic per unit, compared with one text token (estimate)',
          'The baseline',
          'About 10 times per predicted step; about 100,000 times per planned action',
          'About 100,000 to 1,000,000 times per frame',
          'Almost none; no neural network runs',
        ],
        [
          'What limits speed',
          'Reading the weights from memory',
          'The predictor\'s arithmetic, run in large batches',
          'Arithmetic for every noise-removal pass, plus moving the cache',
          'Sorting the splats and filling pixels',
        ],
        [
          'Looking further ahead',
          'The cache grows in step with the text so far',
          'Context grows with each predicted step; the paper plans one step ahead',
          'Cost grows with tokens times noise-removal passes',
          'No extra cost; the scene already exists',
        ],
        [
          'Running many at once',
          'The cache grows with each request until arithmetic becomes the limit',
          'Built to score many candidates at once',
          'Usually one clip at a time',
          'Extra camera views cost little',
        ],
] as const;

export const EVAL_SHIFT_COLUMNS = ['What changes', 'Example', 'Possible failure'] as const;

export const EVAL_SHIFT_ROWS = [
  [
    'Visual',
    'change the lighting or background',
    'the arm loses sight of the target',
  ],
  [
    'Geometric',
    'move the object or the camera',
    'the gripper reaches the old position',
  ],
  [
    'Physical',
    'change the weight or friction',
    'the object slips during a lift',
  ],
  [
    'Semantic',
    'name an unfamiliar object',
    'the arm picks up the wrong item',
  ],
  [
    'Policy',
    'score a different policy',
    'the evaluator misses a new kind of mistake',
  ],
  [
    'Embodiment',
    'use another arm or gripper',
    'the same command moves the hand a different way',
  ],
] as const;

export const AV_STACK_ROWS = [
  {
    stage: 'Perception',
    question: 'Where is everything, and what is it?',
    methods: "Lidar, camera and radar detection and tracking; occupancy grids; the Waymo Open Dataset lineage",
    failure:
      'A missed or misclassified object propagates to every stage below; the Tempe 2018 crash began as a classification flip',
  },
  {
    stage: 'Prediction',
    question: 'What will every moving thing do next?',
    methods: 'Graph networks over agents and HD map (VectorNet); joint forecasting (UniAD); multi-modal futures',
    failure:
      'Forecasting only the most likely future is unsafe when the rare future is the dangerous one',
  },
  {
    stage: 'Planning',
    question: 'What should the car do about it?',
    methods: 'Imitative planning with synthesized worst cases (ChauffeurNet); joint training (UniAD); text trajectories (EMMA)',
    failure:
      'Causal confusion and imitation shortcuts: the policy learns what the expert usually did, not why',
  },
  {
    stage: 'Control',
    question: 'How is the plan tracked through the car?',
    methods: 'Steering and speed feedback, from pure pursuit to model-predictive control (Paden et al.)',
    failure:
      'Tracking error grows at the limits of available friction and actuator latency',
  },
] as const;

export const AV_STACK_HEADER = ['Stage', 'Question it answers', 'Representative methods', 'Characteristic failure'] as const;

export const SWARM_CONTROL_ROWS = [
  {
    family: 'Reactive flocking',
    mechanism:
      'Potential fields: each drone accelerates away from near neighbors and obstacles, toward the flock',
    exemplar: 'Optimized flocking of 30 drones outdoors (Vásárhelyi et al., 2018)',
    limit: 'No lookahead: local minima trap the group, and collision avoidance degrades in clutter',
  },
  {
    family: 'Model-predictive control',
    mechanism:
      'Each drone solves a receding-horizon optimization that folds the same interaction terms into its dynamics',
    exemplar: 'Five-quadrotor swarm through an obstacle field (Soria et al., 2021)',
    limit: 'Solving an optimization per drone per control step; onboard compute bounds the horizon',
  },
  {
    family: 'Decentralized trajectory planning',
    mechanism:
      'Each drone replans a full spatial-temporal trajectory in milliseconds, treating neighbors as constraints',
    exemplar: 'Ten palm-sized drones through a bamboo forest (Zhou et al., 2022)',
    limit: 'Coordination is implicit: no global assignment, so guarantees are per-trajectory, not fleet-level',
  },
] as const;

export const SWARM_CONTROL_HEADER = ['Control family', 'Mechanism', 'Demonstrated at', 'Characteristic limit'] as const;

export const TRAJOPT_ARM_ROWS: ReadonlyArray<readonly [string, string, string, string]> = [
  ['TrajOpt', '0.84', '0.20', '1.2'],
  ['TrajOpt, multiple initializations', '0.99', '0.32', '1.2'],
  ['OMPL RRTConnect', '0.97', '1.2', '1.6'],
  ['OMPL LBKPIECE', '0.96', '3.1', '1.7'],
  ['CHOMP', '0.66', '3.1', '2.4'],
  ['CHOMP, multiple initializations', '0.85', '6.0', '2.6'],
];

export const TRAJOPT_FULL_BODY_ROWS: ReadonlyArray<readonly [string, string, string, string]> = [
  ['TrajOpt', '0.63', '2.1', '1.08'],
  ['TrajOpt, multiple initializations', '0.84', '7.6', '1.09'],
  ['OMPL RRTConnect', '0.53', '18.0', '1.5'],
  ['OMPL LBKPIECE', '0.50', '18.7', '1.5'],
];

export const TRAJOPT_MEASURES = ['Success fraction', 'Average time (s)', 'Average normalized length'] as const;
