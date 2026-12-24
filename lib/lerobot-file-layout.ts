/**
 * Data for the LeRobotFileLayout figure: the 50 episodes of the Hub dataset
 * lerobot/svla_so101_pickplace, whose v2.1 and v3.0 revisions hold the same
 * recordings in different files. Lengths are the frame counts of
 * meta/episodes.jsonl in the v2.1 revision; file counts leave out the README
 * and .gitattributes. Read on 23 December 2026.
 */
export const EPISODE_FRAMES: readonly number[] = [
  303, 266, 230, 183, 215, 231, 224, 203, 226, 204, 216, 201, 210, 231, 223, 226, 201,
  243, 214, 210, 243, 224, 237, 211, 223, 220, 199, 203, 224, 223, 288, 272, 270, 239,
  207, 262, 254, 227, 256, 238, 293, 306, 263, 281, 261, 250, 303, 259, 272, 271,
];
export const FRAMES_PER_SECOND = 30;
export const TOTAL_FRAMES = EPISODE_FRAMES.reduce((a, b) => a + b, 0);

/** The recordings each episode has: its motor data and one video per camera. */
export const STREAMS = [
  { id: 'data', label: 'Motor data' },
  { id: 'side', label: 'Side camera' },
  { id: 'up', label: 'Upper camera' },
] as const;

export const FILE_COUNTS = {
  'v2.1': { data: 50, video: 100, meta: 4, total: 154 },
  'v3.0': { data: 1, video: 2, meta: 4, total: 7 },
} as const;

/** First and one-past-last frame of an episode, counted from 0. */
export function episodeSpan(index: number): { from: number; to: number } {
  const from = EPISODE_FRAMES.slice(0, index).reduce((a, b) => a + b, 0);
  return { from, to: from + EPISODE_FRAMES[index] };
}

/** A frame as a place in the video: "2:04". */
export function clock(frame: number): string {
  const seconds = Math.round(frame / FRAMES_PER_SECOND);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export const LEROBOT_LAYOUT_SOURCES = ['svla-so101-pickplace-2025', 'lerobot-dataset-v3-docs-2026'] as const;
export const LEROBOT_LAYOUT_DESCRIPTION =
  'The same 50 recorded episodes on disk. Format 2.1 uses 154 files: one motor-data file and two camera videos for each episode, plus four metadata files. Format 3.0 uses seven files: one motor-data file and two videos shared by all 50 episodes, plus four metadata files. An index gives the start and end of each episode inside the shared files.';
