/**
 * How long one picture takes over four underwater links, for the underwater
 * robots article. Every time is one megabyte, 8,000,000 bits, divided by the
 * link's rate in bits per second. All pages and papers read 2026-12-24.
 *
 * Sound: both ends of the Woods Hole Micromodem's own page. Its lowest burst
 * rate is 80 bits per second, which leaves out the gaps between packets. Its
 * best listed throughput is 3,343, on one channel at PSK rate 5. The page
 * also prints 5,400, but as a burst rate, which it says is not throughput,
 * so that number is not drawn.
 *
 * Light: Saksvik and Hassani's LED modems signaled at 2 megabits per second
 * in a Norwegian harbor, and the row is the time at that link rate. Their
 * run sent the file as 1,000 packets 300 milliseconds apart, so it lasted
 * about five minutes, and about 88% of the packets arrived. The last row is
 * the maximum Sonardyne states for its BlueComm 200 UV, at up to 75 meters.
 * Saeed and colleagues' survey puts optical links at tens of meters.
 *
 * The note on the second row is Autosub Long Range's average pace over its
 * five-week, roughly 2,000 km voyage, applied to that row's time.
 */

export const PICTURE_BITS = 8_000_000;

export interface UnderwaterLink {
  id: string;
  /** The stage label. */
  label: string;
  /** The table's row name. */
  row: string;
  bitsPerSecond: number;
  /** The rate as the table prints it, in bits per second. */
  rate: string;
  citationId: string;
}

/** The best that sound offers here: the row the headline names. */
export const BEST_SOUND_ID = 'sound-best';

export const UNDERWATER_LINKS: readonly UnderwaterLink[] = [
  {
    id: 'sound-slowest',
    label: 'Sound, one modem at its slowest',
    row: 'Micromodem, slowest burst rate',
    bitsPerSecond: 80,
    rate: '80',
    citationId: 'whoi-micromodem',
  },
  {
    id: BEST_SOUND_ID,
    label: 'Sound, the same modem at its best',
    row: 'Micromodem, best listed throughput',
    bitsPerSecond: 3343,
    rate: '3,343',
    citationId: 'whoi-micromodem',
  },
  {
    id: 'light-harbor',
    label: 'Light, at the link rate of a harbor trial',
    row: 'LED modems in a Norwegian harbor, link rate',
    bitsPerSecond: 2_000_000,
    rate: '2 million',
    citationId: 'proteus-optical-2026',
  },
  {
    id: 'light-maximum',
    label: 'Light, at one maker’s stated top rate',
    row: 'BlueComm 200 UV, maker’s maximum',
    bitsPerSecond: 10_000_000,
    rate: '10 million',
    citationId: 'sonardyne-bluecomm-200uv',
  },
];

/** Each link's source, then the survey behind the caption and the voyage behind the note. */
export const UNDERWATER_LINK_SOURCES: readonly string[] = [
  ...new Set(UNDERWATER_LINKS.map((link) => link.citationId)),
  'saeed-underwater-optical-2018',
  'autosub-long-range-2023',
];

export const secondsToSend = (link: UnderwaterLink) => PICTURE_BITS / link.bitsPerSecond;

const UNITS = [
  { name: 'hours', seconds: 3600 },
  { name: 'minutes', seconds: 60 },
  { name: 'seconds', seconds: 1 },
] as const;

/** A duration in its largest unit, with up to `digits` decimals, or one under a second. */
export function timeInWords(seconds: number, digits = 0): string {
  const unit = UNITS.find((u) => seconds >= u.seconds) ?? UNITS[2];
  return `${Number((seconds / unit.seconds).toFixed(seconds < 1 ? 1 : digits))} ${unit.name}`;
}

export function linkOf(id: string): UnderwaterLink {
  const link = UNDERWATER_LINKS.find((l) => l.id === id);
  if (!link) throw new Error(`underwater-link-times: no link "${id}"`);
  return link;
}

const AUTOSUB_VOYAGE = { km: 2000, days: 35 } as const;

/** Kilometers Autosub covers at its voyage average in the time one picture takes over a link. */
export const autosubKmDuring = (link: UnderwaterLink) =>
  (AUTOSUB_VOYAGE.km / (AUTOSUB_VOYAGE.days * 24 * 3600)) * secondsToSend(link);

const [SLOWEST, BEST, HARBOR, MAXIMUM] = UNDERWATER_LINKS;

export const UNDERWATER_LINK_DESCRIPTION =
  `Sending a one-megabyte picture by acoustic modem takes ${timeInWords(secondsToSend(SLOWEST), 1)} at ${SLOWEST.rate} bits per second and ` +
  `${timeInWords(secondsToSend(BEST), 1)} at ${BEST.rate}. By light it takes ${timeInWords(secondsToSend(HARBOR))} at ` +
  `the link rate of a harbor trial and ${timeInWords(secondsToSend(MAXIMUM))} at one maker’s stated maximum. In the ` +
  `${timeInWords(secondsToSend(BEST))} the better acoustic link needs, Autosub Long Range covers about ` +
  `${autosubKmDuring(BEST).toFixed(1)} km.`;
