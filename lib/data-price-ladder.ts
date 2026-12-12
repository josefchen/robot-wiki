/** Three Robotics Center listings with the same billing unit and minimum order, checked 5 December 2026. */
export const DATA_PRICE_LADDER_SOURCES = ['roboticscenter-marketplace'] as const;
export const MINIMUM_RECORDED_HOURS = 10;

export const DATA_ORDERS = [
  {
    id: 'household-video',
    label: 'Household video',
    listing: 'Household Egocentric Video (1080p, unlabelled)',
    delivers: 'A head camera records what a person sees while doing chores.',
    hourlyUsd: 90,
  },
  {
    id: 'handheld-grippers',
    label: 'Handheld grippers',
    listing: 'Bimanual Handheld Gripper Trajectories',
    delivers: 'Wrist cameras record the scene. Sensors track where each tool moves and how far it opens.',
    hourlyUsd: 375,
  },
  {
    id: 'robot-arm',
    label: 'Teleoperated robot arm',
    listing: 'Soft / Compliant Arm Teleop (LeRobot)',
    delivers: 'Two cameras record the grasp alongside the arm’s state and the commands sent to it.',
    hourlyUsd: 450,
  },
] as const;

export function orderTotal(hourlyUsd: number) {
  return MINIMUM_RECORDED_HOURS * hourlyUsd;
}

const formatter = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', maximumFractionDigits: 0,
});

export const usd = (amount: number) => formatter.format(amount);
export const DATA_PRICE_LADDER_DESCRIPTION =
  `Minimum orders at Robotics Center each buy ${MINIMUM_RECORDED_HOURS} recorded hours. ` +
  DATA_ORDERS.map((order) => `${order.label} costs ${usd(orderTotal(order.hourlyUsd))} at ${usd(order.hourlyUsd)} per hour`).join('. ') + '.';
