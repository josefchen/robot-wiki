/**
 * How many pictures of one camera must be read to hand a policy a single
 * picture, for an average DROID episode under each format's documented
 * settings. Frame counts, not measured bytes.
 *
 * - Episode length: meta/info.json of lerobot/droid_1.0.1 lists 27,630,375
 *   frames in 95,658 episodes at 15 frames per second.
 * - RLDS: the conversion guide fills an episode's steps and yields them "as a
 *   packaged example", so one record is one episode.
 * - Ordinary web video: "a keyframe placed every 2 to 4 seconds of the video"
 *   (Hugging Face, on YouTube and Netflix). Two seconds here.
 * - LeRobot: `g`, "a keyframe every `g` frames", defaults to 2.
 * - HDF5: ALOHA's recorder writes `chunks=(1, 480, 640, 3)`, one picture.
 *   UMI's Zarr files use `chunks=(1,) + out_res + (3,)`, also one.
 */
export const DROID_FRAMES = 27_630_375;
export const DROID_EPISODES = 95_658;
export const DROID_FPS = 15;
export const EPISODE_PICTURES = Math.round(DROID_FRAMES / DROID_EPISODES);

/** Two seconds of web video, and LeRobot's default, in frames per keyframe. */
export const WEB_KEYFRAME_EVERY = 2 * DROID_FPS;
export const LEROBOT_KEYFRAME_EVERY = 2;

/** The picture asked for, counted from one: the last before the next keyframe in both videos. */
export const WANTED_PICTURE = 150;

export interface PictureRead {
  id: string;
  name: string;
  unit: string;
  /** First and last picture read, counted from one. */
  from: number;
  to: number;
}

/** From the keyframe that starts the wanted picture's group up to that picture. */
const sinceKeyframe = (every: number) => ({
  from: Math.floor((WANTED_PICTURE - 1) / every) * every + 1,
  to: WANTED_PICTURE,
});

export const PICTURE_READS: readonly PictureRead[] = [
  { id: 'rlds', name: 'RLDS', unit: 'One record for each episode', from: 1, to: EPISODE_PICTURES },
  { id: 'web-video', name: 'Ordinary web video', unit: 'A keyframe every two seconds', ...sinceKeyframe(WEB_KEYFRAME_EVERY) },
  { id: 'lerobot', name: 'LeRobot video', unit: 'Every other picture is a keyframe', ...sinceKeyframe(LEROBOT_KEYFRAME_EVERY) },
  { id: 'blocks', name: 'HDF5 or Zarr', unit: 'One block for each picture', from: WANTED_PICTURE, to: WANTED_PICTURE },
];

export const picturesRead = ({ from, to }: PictureRead): number => to - from + 1;

export const ONE_PICTURE_READ_SOURCES = [
  'lerobot-droid-v3-2025',
  'rlds-dataset-builder-2023',
  'lerobot-video-encoding-2024',
  'lerobot-video-parameters-2026',
  'aloha-record-episodes-2023',
  'umi-replay-buffer-2024',
] as const;

export const ONE_PICTURE_READ_DESCRIPTION =
  'Reaching picture 150 of a 289-picture episode means reading all 289 pictures from an RLDS record. A video with a keyframe every two seconds needs 30, LeRobot’s video needs 2, and an HDF5 or Zarr file with one block per picture needs 1.';
