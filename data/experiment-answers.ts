// Each answer has one destination in search, the directory and the text guides.
export const experimentAnswers = {
  torque: {
    label: 'How much torque does a robot arm need to hold a load?',
    href: '/data-hardware/actuators-and-motors/#robot-arm-torque-calculator',
    searchPhrases: [
      'robot motors', 'robot arm motors', 'robot arm torque calculator', 'robot motor torque calculator', 'robot arm motor selection',
      'robotic arm motor torque calculation', 'how to calculate robot arm torque',
    ],
    answerExcerpt: 'A horizontal 40 cm arm carrying 1 kg at the tip needs 3.924 N·m for the load. If the arm is uniform and weighs 0.5 kg, it adds 0.981 N·m. The joint holds 4.905 N·m in total.',
    citations: ['openstax-torque'],
    source: { label: 'Torque in OpenStax Physics', url: 'https://openstax.org/books/college-physics-2e/pages/9-2-the-second-condition-for-equilibrium' },
  },
  cheetah: {
    label: 'Why did MIT Cheetah use a low gear ratio?',
    href: '/data-hardware/actuators-and-motors/#why-mit-cheetah-used-a-low-gear-ratio',
    searchPhrases: ['MIT Cheetah', 'MIT Cheetah robot', 'MIT Cheetah motor', 'MIT Cheetah actuator', 'MIT Mini Cheetah', 'Mini Cheetah robot', 'Cheetah robot MIT', 'Cheetah robot'],
    answerExcerpt: 'The MIT Cheetah leg used a single 5.8 to 1 reduction. A motor with high torque let the designers keep the ratio low, so the leg could yield when a foot hit the ground.',
    citations: ['wensing-cheetah-actuator-2017', 'mit-mini-cheetah-2019'],
    source: { label: 'MIT Cheetah drive, page 9', url: 'https://www.mit.edu/~pwensing/Papers/Wensing_et_al-2017-TRO.pdf#page=9' },
  },
  jepa: {
    label: 'Did V-JEPA 2 grasp a cup 80% of the time?',
    href: '/world-models/jepa/#what-scored-80-percent',
    searchPhrases: ['JEPA robotics', 'V-JEPA 2 grasping', 'V-JEPA 2 success rate', 'V-JEPA 2 robot results', 'V-JEPA 2 Table 2', 'Did V-JEPA 2 grasp a cup 80% of the time, and how many goal images did the robot get?'],
    answerExcerpt: 'V-JEPA 2-AC grasped the cup in 13 of 20 trials (65%) with one goal photo. It completed cup pick-and-place in 16 of 20 trials (80%) with two intermediate photos and a final goal photo.',
    citations: ['vjepa2-2025'],
    source: { label: 'V-JEPA 2 results, Table 2', url: 'https://arxiv.org/html/2506.09985v1#S4.T2' },
  },
  insulation: {
    label: 'How did the researchers test language following with knowledge insulation?',
    href: '/manipulation/knowledge-insulation/#which-object-did-the-arm-reach-for',
    searchPhrases: ['knowledge insulation language following', 'knowledge insulation drawer test', 'knowledge insulation Figure 4b', 'does knowledge insulation freeze the backbone', 'How does knowledge insulation in a robot policy work, and what experiment tested whether it preserved language following?'],
    answerExcerpt: 'Knowledge insulation blocks the action expert’s gradients while action tokens train the backbone. A stationary arm tried to pick up the named object more often than with joint training without extra vision-language data. A separate five-point score measured task completion.',
    citations: ['knowledge-insulation-paper-2025'],
    source: { label: 'Language following, Figure 4b', url: 'https://arxiv.org/html/2505.23705v1#S6.F4.sf2' },
  },
} as const;
