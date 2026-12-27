/**
 * The lowest-priced Robotics Center listing of each kind, with the same billing unit and minimum order, checked
 * 5 December 2026. `topHourlyUsd` is the highest price listed for that kind.
 */
export const DATA_PRICE_LADDER_SOURCES = ['roboticscenter-marketplace'] as const;
export const MINIMUM_RECORDED_HOURS = 10;

export const DATA_ORDERS = [
  {
    id: 'household-video',
    label: 'Household video',
    listing: 'Household Egocentric Video (1080p, unlabelled)',
    delivers: 'A head camera records what a person sees while doing chores.',
    hourlyUsd: 90,
    topHourlyUsd: 270,
  },
  {
    id: 'handheld-grippers',
    label: 'Handheld grippers',
    listing: 'Bimanual Handheld Gripper Trajectories',
    delivers: 'Wrist cameras record the scene. Sensors track where each tool moves and how far it opens.',
    hourlyUsd: 375,
    topHourlyUsd: 600,
  },
  {
    id: 'robot-arm',
    label: 'Teleoperated robot arm',
    listing: 'Soft / Compliant Arm Teleop (LeRobot)',
    delivers: 'Two cameras record the grasp alongside the arm’s state and the commands sent to it.',
    hourlyUsd: 450,
    topHourlyUsd: 1200,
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
  `The minimum order at Robotics Center is ${MINIMUM_RECORDED_HOURS} recorded hours. ` +
  DATA_ORDERS.map((order) => `${order.label} costs from ${usd(orderTotal(order.hourlyUsd))}, at ${usd(order.hourlyUsd)} per hour, to ${usd(orderTotal(order.topHourlyUsd))}`).join('. ') + '.';
