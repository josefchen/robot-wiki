/**
 * Data for the HomeRobotShipments figure: home cleaning robots shipped in
 * 2025, in millions, as IDC's March 2026 post on its cleaning robot trackers
 * prints them. For pool robots the post gives only in-ground cleaners, and
 * the four kinds it counts stop short of its total. The figure draws the
 * difference as one part that IDC does not itemize.
 */
export const HOME_SHIPMENTS_SOURCE = 'idc-home-cleaning-robots-2025';

export type HomeRobotKind = {
  id: string;
  label: string;
  /** Million robots shipped in 2025. */
  millions: number;
  /** Percent change from 2024, where IDC gives one. */
  changePercent?: number;
};

export const HOME_ROBOT_SHIPMENTS: readonly HomeRobotKind[] = [
  { id: 'vacuums', label: 'Robot vacuums', millions: 24.12, changePercent: 17.1 },
  { id: 'pool-cleaners', label: 'In-ground pool cleaners', millions: 2.75 },
  { id: 'window-cleaners', label: 'Window cleaners', millions: 2.37, changePercent: 70.4 },
  { id: 'mowers', label: 'Lawn mowers', millions: 1.99, changePercent: 63.8 },
];

export const HOME_SHIPMENTS_TOTAL = { millions: 32.72, changePercent: 20.1 } as const;

const hundredths = (millions: number) => Number(millions.toFixed(2));

/** What IDC's four named kinds add up to. */
export const NAMED_MILLIONS = hundredths(HOME_ROBOT_SHIPMENTS.reduce((sum, kind) => sum + kind.millions, 0));

/** What is left of IDC's total. IDC does not say which robots it holds. */
export const NOT_ITEMIZED_MILLIONS = hundredths(HOME_SHIPMENTS_TOTAL.millions - NAMED_MILLIONS);

/** A count with the two decimals IDC prints. */
export const inMillions = (millions: number) => millions.toFixed(2);

const NAMED_KINDS = HOME_ROBOT_SHIPMENTS.map((kind) => `${kind.label.toLowerCase()} ${inMillions(kind.millions)}`);

export const HOME_SHIPMENTS_DESCRIPTION = `Home cleaning robots shipped in 2025, in millions, by IDC's count: ${NAMED_KINDS.slice(0, -1).join(', ')} and ${NAMED_KINDS[NAMED_KINDS.length - 1]}. The total is ${inMillions(HOME_SHIPMENTS_TOTAL.millions)} million, so nearly three in four were vacuums. IDC does not itemize the other ${inMillions(NOT_ITEMIZED_MILLIONS)} million. Each kind it names does one chore.`;
