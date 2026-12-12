/** Platforms in the article's comparison, classified here by who controls the instruments. */
export const SURGICAL_SYSTEM_ROWS = [
  { system: 'Intuitive da Vinci', autonomyLevel: 0 },
  { system: 'CMR Versius', autonomyLevel: 0 },
  { system: 'Medtronic Hugo', autonomyLevel: 0 },
  { system: 'J&J OTTAVA', autonomyLevel: 0 },
  { system: 'Moon Surgical Maestro', autonomyLevel: 1 },
] as const;

/**
 * The six levels of autonomy for medical robotics proposed by Yang et al.
 * (Science Robotics 2017), mapped onto robotic surgery.
 */
export interface AutonomyLevel {
  level: 0 | 1 | 2 | 3 | 4 | 5;
  name: string;
  meaning: string;
}

export const AUTONOMY_LEVELS: readonly AutonomyLevel[] = [
  {
    level: 0,
    name: 'No autonomy',
    meaning: 'Teleoperated: the robot follows the surgeon\'s commands; motion scaling and tremor filtering still count as level 0',
  },
  {
    level: 1,
    name: 'Robot assistance',
    meaning: 'The robot provides mechanical guidance during a task while the human keeps continuous control, e.g. virtual fixtures',
  },
  {
    level: 2,
    name: 'Task autonomy',
    meaning: 'The robot performs a specific task, such as suturing, that a human initiates and supervises',
  },
  {
    level: 3,
    name: 'Conditional autonomy',
    meaning: 'The robot generates task strategies; a human selects or approves among them',
  },
  {
    level: 4,
    name: 'High autonomy',
    meaning: 'A robotic resident performs surgery under a qualified doctor\'s supervision',
  },
  {
    level: 5,
    name: 'Full autonomy',
    meaning: 'A robotic surgeon performs entire procedures; the editorial places this in the realm of science fiction',
  },
];

/** Systems occupying a given Yang-framework autonomy level. */
export function systemAtLevel(level: number): string[] {
  return SURGICAL_SYSTEM_ROWS.filter((r) => r.autonomyLevel === level).map(
    (r) => r.system,
  );
}
