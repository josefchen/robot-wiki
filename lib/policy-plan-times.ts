/**
 * Data for the PolicyPlanTimes figure. Two like-for-like comparisons, each
 * from one group's measurements, never mixed:
 * - `policies`: VLA-HWBench table 7, median milliseconds from camera image to
 *   actions on a Jetson AGX Thor in standard PyTorch.
 * - `computers`: EagleVLA's unmodified π0.5, milliseconds for the vision
 *   encoder, language model and action expert (tables 1 and 4).
 */
export type PlanTime = { id: string; label: string; ms: number };
export type PlanView = 'policies' | 'computers';

export const PLAN_TIMES: Readonly<Record<PlanView, readonly PlanTime[]>> = {
  policies: [
    { id: 'x-vla', label: 'X-VLA', ms: 76.7 },
    { id: 'gr00t-n1-7', label: 'GR00T N1.7', ms: 119 },
    { id: 'smolvla', label: 'SmolVLA', ms: 191 },
    { id: 'openvla-oft', label: 'OpenVLA-OFT', ms: 250 },
    { id: 'pi05', label: 'π0.5', ms: 405 },
    { id: 'pi0-fast', label: 'π0-FAST', ms: 989 },
  ],
  computers: [
    { id: 'rtx-4090', label: 'RTX 4090, a desktop card', ms: 76.4 },
    { id: 'thor', label: 'Jetson Thor, a robot board', ms: 457.9 },
    { id: 'orin', label: 'Jetson Orin, the older board', ms: 1420.8 },
  ],
};

export const PLAN_VIEW_SOURCE: Readonly<Record<PlanView, string>> = {
  policies: 'vla-hwbench-2026',
  computers: 'eaglevla-2026',
};

export const seconds = (ms: number) => (ms / 1000).toFixed(2);

export const PLAN_TIMES_DESCRIPTION =
  'Measured seconds to compute one plan. On one Jetson Thor board: X-VLA 0.08, GR00T N1.7 0.12, SmolVLA 0.19, OpenVLA-OFT 0.25, π0.5 0.41 and π0-FAST 0.99. The same π0.5 policy on three computers: RTX 4090 0.08, Jetson Thor 0.46 and Jetson Orin 1.42. Different groups measured the two sets.';
