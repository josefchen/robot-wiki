import { HARDWARE } from '../data/hardware.ts';
import type { HardwareEntry } from '../data/schemas/hardware.ts';

/**
 * Every price the buyer's guide prints for an arm, a humanoid or a robot
 * computer, for the price ladder on hardware-taxonomy. Prices are read from
 * the guide rows (data/hardware.ts), so the ladder and the guide cannot
 * disagree; each point names the page that prints its price. The title, the
 * caption and the text description are worked out from the same points.
 *
 * Guide rows left off, and why:
 * - Hands and touch sensors, which are not arms, humanoids or computers:
 *   LEAP Hand, GelSight Mini and DIGIT. The figure says so on its stage.
 * - Rows with no price: ALOHA 2, Franka Panda, the hands sold with a robot,
 *   Digit 360, AnySkin, the GPUs, and the humanoids below.
 */

export type LadderRow = 'arm' | 'humanoid' | 'compute';

export interface LadderPoint {
  /** Guide row id (data/hardware.ts). */
  rowId: string;
  label: string;
  /** What the price covers or when it held, where the name does not say. */
  note?: string;
  row: LadderRow;
  /** The guide row's low price, or its high one when the row lists two products. */
  end: 'low' | 'high';
  /** Published in yuan, so the dollar amount is approximate. */
  converted?: true;
  /** The page that prints this price. */
  citationId: string;
}

export const LADDER_ROWS: readonly { id: LadderRow; label: string; note?: string }[] = [
  { id: 'arm', label: 'Arms' },
  { id: 'humanoid', label: 'Humanoids' },
  { id: 'compute', label: 'Robot computers', note: 'in orders of 1,000 or more' },
];

const POINTS: readonly LadderPoint[] = [
  { rowId: 'so-101-self-build', label: 'SO-101', note: 'parts for one arm', row: 'arm', end: 'low', citationId: 'so-arm100-repo-2026' },
  { rowId: 'so-arm101-pro-assembled', label: 'SO-ARM101 Pro', note: 'assembled pair', row: 'arm', end: 'low', citationId: 'seeed-so-arm101-pro-2026' },
  { rowId: 'so-arm101-pro-unassembled', label: 'SO-ARM101 Pro', note: 'unassembled', row: 'arm', end: 'low', citationId: 'seeed-so-arm101-bundle-2026' },
  { rowId: 'koch-v1-1', label: 'Koch v1.1', note: 'parts for two arms', row: 'arm', end: 'low', citationId: 'koch-v1-1-repo-2026' },
  { rowId: 'widowx-ai', label: 'WidowX AI', note: 'one arm', row: 'arm', end: 'low', citationId: 'trossen-widowx-ai-2026' },
  { rowId: 'solo-ai', label: 'Solo AI', note: 'one-arm station', row: 'arm', end: 'low', citationId: 'trossen-ai-2026' },
  { rowId: 'stationary-ai', label: 'Stationary AI', note: 'two-arm station', row: 'arm', end: 'low', citationId: 'trossen-ai-2026' },
  { rowId: 'mobile-ai', label: 'Mobile AI', note: 'two arms on wheels', row: 'arm', end: 'low', citationId: 'trossen-ai-2026' },
  { rowId: 'noetix-bumi', label: 'Noetix Bumi', note: '¥9,998', row: 'humanoid', end: 'low', converted: true, citationId: 'bjnews-noetix-bumi-2025' },
  { rowId: 'ff-nova', label: 'FF Nova', row: 'humanoid', end: 'low', citationId: 'ff-nova-2026' },
  { rowId: 'unitree-r1', label: 'Unitree R1 Air', row: 'humanoid', end: 'low', citationId: 'unitree-r1-2026' },
  { rowId: 'unitree-r1', label: 'Unitree R1', row: 'humanoid', end: 'high', citationId: 'unitree-r1-2026' },
  { rowId: 'unitree-g1', label: 'Unitree G1', row: 'humanoid', end: 'low', citationId: 'unitree-g1-2026' },
  { rowId: '1x-neo', label: '1X NEO', row: 'humanoid', end: 'low', citationId: '1x-order-2026' },
  { rowId: 'limx-oli', label: 'LimX Oli', note: 'from ¥158,000', row: 'humanoid', end: 'low', converted: true, citationId: 'limx-oli-launch-2025' },
  { rowId: 'unitree-h2', label: 'Unitree H2', row: 'humanoid', end: 'low', citationId: 'unitree-h2-2026' },
  { rowId: 'reachy-2', label: 'Reachy 2', note: 'in April 2025', row: 'humanoid', end: 'low', citationId: 'hf-pollen-acquisition-2025' },
  { rowId: 'jetson-thor-t4000', label: 'Jetson Thor T4000', row: 'compute', end: 'low', citationId: 'nvidia-jetson-faq' },
  { rowId: 'jetson-thor-t5000', label: 'Jetson Thor T5000', row: 'compute', end: 'low', citationId: 'nvidia-jetson-faq' },
];

/** Humanoid rows with no maker price, and the ones not on open sale. */
export const NO_MAKER_PRICE = ['engineai-se01', 'fourier-gr3', 'ubtech-walker-s2'] as const;
export const NOT_ON_SALE = ['figure-03', 'atlas-electric', 'tesla-optimus-3'] as const;

export interface PricedPoint extends LadderPoint {
  priceUsd: number;
  priceAsOf: string;
}

function guideRow(id: string): HardwareEntry {
  const row = HARDWARE.find((entry) => entry.id === id);
  if (!row) throw new Error(`hardware-price-ladder: no guide row "${id}"`);
  return row;
}

function priced(point: LadderPoint): PricedPoint {
  const row = guideRow(point.rowId);
  const priceUsd = point.end === 'high' ? row.priceMaxUsd : row.priceUsd;
  if (priceUsd === null || row.priceAsOf === null) {
    throw new Error(`hardware-price-ladder: guide row "${point.rowId}" has no ${point.end} price`);
  }
  return { ...point, priceUsd, priceAsOf: row.priceAsOf };
}

export const LADDER_POINTS: readonly PricedPoint[] = POINTS.map(priced).sort((a, b) => a.priceUsd - b.priceUsd);

export function rowPoints(row: LadderRow): PricedPoint[] {
  return LADDER_POINTS.filter((point) => point.row === row);
}

export function usd(value: number): string {
  return `$${value.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(value) ? 0 : 2 })}`;
}

export function listedPrice(point: PricedPoint): string {
  return point.converted ? `about ${usd(point.priceUsd)}` : usd(point.priceUsd);
}

export function pointName(point: LadderPoint): string {
  return point.note ? `${point.label}, ${point.note}` : point.label;
}

function ends(row: LadderRow): [lowest: PricedPoint, highest: PricedPoint] {
  const points = rowPoints(row);
  return [points[0], points[points.length - 1]];
}

const [lowestArm, highestArm] = ends('arm');
const [lowestHumanoid, highestHumanoid] = ends('humanoid');
const [lowestComputer, highestComputer] = ends('compute');
const armRatio = Math.round(highestArm.priceUsd / lowestArm.priceUsd);
const withName = (point: PricedPoint) => `${listedPrice(point)} (${pointName(point)})`;

export const HARDWARE_PRICE_LADDER_HEADING = `The highest arm price is about ${armRatio} times the lowest`;

export const HARDWARE_PRICE_LADDER_CAPTION = `The lowest price buys ${lowestArm.note}. The highest buys ${highestArm.note}. Check what each price covers before you compare.`;

export const HARDWARE_PRICE_LADDER_DESCRIPTION = `Arm prices run from ${withName(lowestArm)} to ${withName(highestArm)}, about ${armRatio} times as much. Humanoid prices run from ${withName(lowestHumanoid)} to ${withName(highestHumanoid)}. The Jetson modules cost ${listedPrice(lowestComputer)} to ${listedPrice(highestComputer)} each in orders of at least 1,000. Each step to the right multiplies the price by ten.`;
