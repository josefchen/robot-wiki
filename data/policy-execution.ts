import { METHODS, type Method } from './methods.ts';
import { CONTROL_HZ, DIFFUSION_POLICY_HORIZON, UR5_PUSH_T_HORIZON } from '../lib/receding-horizon.ts';

type Execution = Method['actionHorizon']['executed'];

export type PolicySetup = {
  methodId: string;
  policy: string;
  year: number | null;
  planned: number | null;
  executed: Execution;
  frequencyHz: number | null;
  rateNote?: string;
  rateChoices?: number[];
};

/** Use the matrix's figures unless the cited run has its own settings. */
function setup(id: string, setting: string, values: Partial<Omit<PolicySetup, 'policy' | 'methodId'>> = {}): PolicySetup {
  const method = METHODS.find(entry => entry.id === id);
  if (!method) throw new Error('Missing policy record for ' + id);
  return {
    methodId: id,
    policy: method.name + ' · ' + setting,
    year: method.year,
    planned: method.actionHorizon.planned,
    executed: method.actionHorizon.executed,
    frequencyHz: method.controlFrequencyHz,
    ...values,
  };
}

export const POLICY_SETUPS = [
  setup('rt-1', 'Everyday Robots'),
  setup('act', 'ALOHA, overlapping predictions'),
  setup('diffusion-policy', 'simulated Push-T', {
    planned: DIFFUSION_POLICY_HORIZON.tp, executed: DIFFUSION_POLICY_HORIZON.ta, frequencyHz: CONTROL_HZ,
  }),
  setup('diffusion-policy', 'physical UR5 Push-T', {
    planned: UR5_PUSH_T_HORIZON.tp, executed: UR5_PUSH_T_HORIZON.ta, frequencyHz: CONTROL_HZ,
    rateNote: 'The arm interpolates these targets into 125 commands per second.',
  }),
  setup('act', 'LeRobot simulated cube transfer', { year: 2024, executed: 100, frequencyHz: null }),
  setup('octo', 'ALOHA pen uncapping'),
  setup('pi0', 'UR5e and Franka'),
  setup('pi0', 'other robots in the paper', { executed: 25, frequencyHz: 50 }),
  setup('pi05', 'mobile manipulation'),
  setup('pi06', 'November model card', { rateNote: 'The card times one prediction at 63 ms.' }),
  setup('pi07', 'multiple robots', {
    frequencyHz: null, rateChoices: [20, 50], rateNote: 'UR5e ran at 20 Hz and the others at 50 Hz. The paper leaves the pairing with step count open.',
  }),
  setup('gr00t-n1-7', 'released model'),
  setup('gr00t-2', 'Lightning on Unitree G1', { planned: 80, rateNote: 'A new 1.6-second plan arrives about once a second.' }),
  setup('helix-02', 'whole-body control', { rateNote: 'The actuator loop runs at 1,000 Hz.' }),
];

export function executedSteps(value: Execution): string | null {
  if (value === null) return null;
  return typeof value === 'number' ? String(value) : value.choices.join(' or ');
}
