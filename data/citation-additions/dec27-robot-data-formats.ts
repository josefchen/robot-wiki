/**
 * Primary sources for the December 2026 guide to robot data formats. Same
 * schema and author-field policy as data/citations.ts: every entry was opened
 * and checked against the page it names, and the comment above it holds the
 * words that support it.
 */
import type { Citation } from '../schemas/citation.ts';

export const ADDITIONS: Citation[] = [
  // Table I, gigabytes for RLDS, HDF5, LeRobot and Robo-DM: Bridge 387.49, 779.24, 16.34, 5.31; Cable
  // Routing 4.67, 7.38, 0.36, 0.26. "Robo-DM and LeRobot use lossy compression, while the rest are
  // lossless." "LeRobot omits depth stream and some action streams at its conversion from RLDS." The
  // LeRobot tested used "one MP4 per video stream in an episode" and safetensors, before format 3.0.
  {
    id: 'robo-dm-2025',
    title: 'Robo-DM: Data Management For Large Robot Datasets',
    authors: [
      'Kaiyuan Chen', 'Letian Fu', 'David Huang', 'Yanxiang Zhang', 'Lawrence Yunliang Chen',
      'Huang Huang', 'Kush Hari', 'Ashwin Balakrishna', 'Ted Xiao', 'Pannag R Sanketi',
      'John Kubiatowicz', 'Ken Goldberg',
    ],
    year: 2025,
    accessedOn: '2026-12-26',
    venue: 'ICRA 2025',
    arxiv: '2505.15558',
    url: 'https://arxiv.org/abs/2505.15558',
    type: 'paper',
  },
  // Figure 3, Push-T, samples a second without caching: HDF5 (local) 1,416; Lance (local) 4,815; Video
  // (local) 1,331; Lance (S3) 3,184; HDF5 (S3) 9. The byline lists LanceDB among the affiliations.
  // On disk: HDF5 43.12 GB, Lance 13.31 GB, video 496.29 MB; the project README prints the same figures at commit 847f9dc.
  {
    id: 'stable-worldmodel-2026',
    title: 'stable-worldmodel: A Platform for Reproducible World Modeling Research and Evaluation',
    authors: [
      'Lucas Maes', 'Quentin Le Lidec', 'Luiz Facury', 'Nassim Massaudi', 'Ayush Chaurasia',
      'Francesco Capuano', 'Richard Gao', 'Taj Gillin', 'Dan Haramati', 'Damien Scieur', 'Yann LeCun',
      'Randall Balestriero',
    ],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'arXiv preprint',
    arxiv: '2605.21800',
    url: 'https://arxiv.org/abs/2605.21800',
    type: 'paper',
  },
  // "Raw data is converted to WebDataset tar shards through a per-modality preprocessing stage"; a shard
  // holds one JPEG per camera, a JSON file and an actions array per sample; "it creates a shards folder,
  // where sample tar files are grouped together randomly".
  {
    id: 'vla-foundry-2026',
    title: 'VLA Foundry: A Unified Framework for Training Vision-Language-Action Models',
    authors: [
      'Jean Mercat', 'Sedrick Keh', 'Kushal Arora', 'Isabella Huang', 'Paarth Shah',
      'Haruki Nishimura', 'Shun Iwase', 'Katherine Liu',
    ],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'arXiv preprint',
    arxiv: '2604.19728',
    url: 'https://arxiv.org/abs/2604.19728',
    type: 'paper',
  },
  // "a keyframe placed every 2 to 4 seconds of the video", of YouTube and Netflix; "The performances of
  // those policies were on par with those trained on the image versions", with training curves for
  // Diffusion Policy on Push-T and ACT on an ALOHA dataset.
  {
    id: 'lerobot-video-encoding-2024',
    title: 'Scaling robotics datasets with video encoding',
    authors: ['Simon Alibert', 'Remi Cadene', 'Miquel Farré'],
    year: 2024,
    accessedOn: '2026-12-26',
    venue: 'Hugging Face blog',
    url: 'https://huggingface.co/blog/video-encoding',
    type: 'blog',
  },
  // "GOP size: a keyframe every `g` frames", default 2; vcodec default libsvtav1. Raw depth "can't survive
  // an 8-bit codec, so LeRobot quantizes each map to a 12-bit code ([0, 4095])"; depth video is lossless
  // by default after that.
  {
    id: 'lerobot-video-parameters-2026',
    title: 'Video encoding parameters',
    authors: ['Hugging Face'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'LeRobot documentation, v0.7.1',
    url: 'https://huggingface.co/docs/lerobot/video_encoding_parameters',
    type: 'docs',
  },
  // add_frame: "The caller must ... not provide `timestamp` or `frame_index`; those are computed
  // automatically"; `timestamp = frame_index / self._meta.fps`.
  {
    id: 'lerobot-dataset-writer-2026',
    title: 'src/lerobot/datasets/dataset_writer.py at v0.7.1',
    authors: ['Hugging Face'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'huggingface/lerobot (GitHub)',
    url: 'https://github.com/huggingface/lerobot/blob/v0.7.1/src/lerobot/datasets/dataset_writer.py',
    type: 'docs',
  },
  // "Without it each call gets a private timer: identical pacing and identical slow-loop warnings"; the
  // timer's statistics answer "did I record at `fps`?".
  {
    id: 'lerobot-record-script-2026',
    title: 'src/lerobot/scripts/lerobot_record.py at v0.7.1',
    authors: ['Hugging Face'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'huggingface/lerobot (GitHub)',
    url: 'https://github.com/huggingface/lerobot/blob/v0.7.1/src/lerobot/scripts/lerobot_record.py',
    type: 'docs',
  },
  // "Absolute Actions (LeRobot default)"; "All pi models apply relative conversion before normalization";
  // "relative action stats are required for all of them when training with use_relative_actions=true".
  {
    id: 'lerobot-action-representations-2026',
    title: 'Action Representations',
    authors: ['Hugging Face'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'LeRobot documentation, v0.7.1',
    url: 'https://huggingface.co/docs/lerobot/action_representations',
    type: 'docs',
  },
  // DROID 1.0.1: "Size: 1.7TB (RLDS format), 8.7TB (raw data)"; "Processing time: 7+ days for local
  // porting of full dataset"; "Local storage: ~400GB for processed LeRobot format".
  {
    id: 'lerobot-porting-datasets-2026',
    title: 'Porting Large Datasets to LeRobot Dataset v3.0',
    authors: ['Hugging Face'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'LeRobot documentation, v0.7.1',
    url: 'https://huggingface.co/docs/lerobot/porting_datasets_v3',
    type: 'docs',
  },
  // "10,000 steps of SmolVLA on DROID, 8xH100, lerobot's default num_workers=4": of each step spent waiting
  // on data, Lance on S3 1.7%, upstream on local NVMe 37.4%. "DROID's 27.6M in 34 minutes". "three of eight
  // public datasets we converted have frame-count defects that only random access exposes".
  {
    id: 'lancedb-lerobot-2026',
    title: 'LeRobotDataset',
    authors: ['LanceDB'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'LanceDB documentation, version 1.17.0',
    url: 'https://docs.lancedb.com/enterprise/v1-17-0/integrations/lerobotdataset',
    type: 'docs',
  },
  // Draft in December 2026: "Adds storage_format="mcap", making any mcap robotics dataset readable by
  // LeRobot"; "raising FrameTimestampError instead of silently returning a misaligned frame".
  {
    id: 'lerobot-mcap-backend-2026',
    title: 'feat(datasets): add mcap storage format backend',
    authors: ['CarolinePascal'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'huggingface/lerobot pull request 5032',
    url: 'https://github.com/huggingface/lerobot/pull/5032',
    type: 'docs',
  },
  // "the current answer points to the porting guide, which leaves the mapping and the synchronized frame
  // grid to write by hand"; "the failure modes are quiet ones".
  {
    id: 'lerobot-bag-conversion-2026',
    title: 'Example proposal: converting rosbag2/MCAP recordings to LeRobotDataset v3.0',
    authors: ['kittimzhe'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'huggingface/lerobot issue 5130',
    url: 'https://github.com/huggingface/lerobot/issues/5130',
    type: 'docs',
  },
  // `chunks=(1, 480, 640, 3)`, no compression; datasets are images, qpos, qvel, effort and action, with no
  // time array; `if freq_mean < 42: return False` before the file is written.
  {
    id: 'aloha-record-episodes-2023',
    title: 'aloha_scripts/record_episodes.py',
    authors: ['tonyzhaozh'],
    year: 2023,
    accessedOn: '2026-12-26',
    venue: 'tonyzhaozh/aloha (GitHub)',
    url: 'https://github.com/tonyzhaozh/aloha/blob/main/aloha_scripts/record_episodes.py',
    type: 'docs',
  },
  // For real data: `action = root['/action'][max(0, start_ts - 1):] # hack, to make timesteps more aligned`;
  // images are read as `root[f'/observations/images/{cam_name}'][start_ts]`.
  {
    id: 'act-episode-loader-2023',
    title: 'ACT reference implementation: utils.py',
    authors: ['tonyzhaozh'],
    year: 2023,
    accessedOn: '2026-12-26',
    venue: 'tonyzhaozh/act (GitHub)',
    url: 'https://github.com/tonyzhaozh/act/blob/main/utils.py',
    type: 'docs',
  },
  // "A single dataset is a single HDF5 file"; "Actions should be normalized between -1 and 1"; images are
  // uint8 arrays. The listed structure has no time array.
  {
    id: 'robomimic-dataset-docs-2026',
    title: 'Datasets: Overview',
    authors: ['robomimic'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'robomimic documentation, 0.5',
    url: 'https://robomimic.github.io/docs/datasets/overview.html',
    type: 'docs',
  },
  // `chunks=(1,) + out_res + (3,)`, `img_compressor = JpegXl(level=compression_level, numthreads=1)`,
  // `zarr.ZipStore(output, mode='w')`; per-step arrays are positions, rotations, gripper widths and poses.
  {
    id: 'umi-replay-buffer-2024',
    title: 'scripts_slam_pipeline/07_generate_replay_buffer.py',
    authors: ['real-stanford'],
    year: 2024,
    accessedOn: '2026-12-26',
    venue: 'real-stanford/universal_manipulation_interface (GitHub)',
    url: 'https://github.com/real-stanford/universal_manipulation_interface/blob/main/scripts_slam_pipeline/07_generate_replay_buffer.py',
    type: 'docs',
  },
  // copy_from_path: "Copy a on-disk zarr to in-memory compressed. Recommended"; create_from_path: "Open a
  // on-disk zarr directly (for dataset larger than memory). Slower."
  {
    id: 'diffusion-policy-replay-buffer-2023',
    title: 'diffusion_policy/common/replay_buffer.py',
    authors: ['real-stanford'],
    year: 2023,
    accessedOn: '2026-12-26',
    venue: 'real-stanford/diffusion_policy (GitHub)',
    url: 'https://github.com/real-stanford/diffusion_policy/blob/main/diffusion_policy/common/replay_buffer.py',
    type: 'docs',
  },
  // "we need to use RLDS as the data format for full DROID training"; "The original pi0.5-DROID model was
  // trained with joint velocity actions"; "we do not recommend training with joint velocity actions and
  // instead use joint position actions here"; under tens of hours the guide converts to LeRobot.
  {
    id: 'openpi-droid-training-2026',
    title: 'Training on DROID',
    authors: ['Physical Intelligence'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'openpi, examples/droid/README_train.md',
    url: 'https://github.com/Physical-Intelligence/openpi/blob/main/examples/droid/README_train.md',
    type: 'docs',
  },
  // "careful -- below ~100k shuffling is not sufficiently random"; `shuffle_buffer_size: int = 250_000`.
  {
    id: 'openpi-droid-loader-2026',
    title: 'src/openpi/training/droid_rlds_dataset.py',
    authors: ['Physical Intelligence'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'Physical-Intelligence/openpi (GitHub)',
    url: 'https://github.com/Physical-Intelligence/openpi/blob/main/src/openpi/training/droid_rlds_dataset.py',
    type: 'docs',
  },
  // "Note: need to flip BGR --> RGB for loaded images"; "Important: we use joint velocity actions here
  // since pi05-droid was pre-trained on joint velocity actions"; `fps=15`.
  {
    id: 'openpi-droid-conversion-2026',
    title: 'examples/droid/convert_droid_data_to_lerobot.py',
    authors: ['Physical Intelligence'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'Physical-Intelligence/openpi (GitHub)',
    url: 'https://github.com/Physical-Intelligence/openpi/blob/main/examples/droid/convert_droid_data_to_lerobot.py',
    type: 'docs',
  },
  // "Gripper positions are in [0.0, 1.0], with 0.0 corresponding to fully open and 1.0 corresponding to
  // fully closed"; 20 Hz for UR5e and Franka, 50 Hz for ARX and Trossen (ALOHA), 15 Hz for DROID; "it's
  // important that your robot + dataset are following the action space definitions used in pre-training".
  {
    id: 'openpi-norm-stats-2026',
    title: 'Normalization statistics',
    authors: ['Physical Intelligence'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'openpi, docs/norm_stats.md',
    url: 'https://github.com/Physical-Intelligence/openpi/blob/main/docs/norm_stats.md',
    type: 'docs',
  },
  // `lerobot = { git = "https://github.com/huggingface/lerobot", rev = "0cf864870cf29f4738d3ade893e6fd13fbd7cdb5" }`
  {
    id: 'openpi-dependencies-2026',
    title: 'pyproject.toml',
    authors: ['Physical Intelligence'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'Physical-Intelligence/openpi (GitHub)',
    url: 'https://github.com/Physical-Intelligence/openpi/blob/main/pyproject.toml',
    type: 'docs',
  },
  // `CODEBASE_VERSION = "v2.1"` at the revision openpi installs. `timestamp = frame.pop("timestamp") if
  // "timestamp" in frame else frame_index / self.fps`, then `check_timestamps_sync` against the frame rate.
  {
    id: 'lerobot-v2-1-reader-2025',
    title: 'lerobot_dataset.py at revision 0cf8648',
    authors: ['Hugging Face'],
    year: 2025,
    accessedOn: '2026-12-26',
    venue: 'huggingface/lerobot (GitHub)',
    url: 'https://github.com/huggingface/lerobot/blob/0cf864870cf29f4738d3ade893e6fd13fbd7cdb5/lerobot/common/datasets/lerobot_dataset.py',
    type: 'docs',
  },
  // "Collect at a control frequency around 5-10Hz"; "feed images from the fine-tuning dataset into the
  // model ... and verify that you can reproduce the token accuracies / L1 errors from training"; the
  // LIBERO sets it trains on are offered "in RLDS data format".
  {
    id: 'openvla-readme-2026',
    title: 'OpenVLA: README',
    authors: ['OpenVLA'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'openvla/openvla (GitHub)',
    url: 'https://github.com/openvla/openvla/blob/main/README.md',
    type: 'docs',
  },
  // "gripper action is in -1 (open)...1 (close) --> clip to 0...1, flip --> +1 = open, 0 = close"
  {
    id: 'openvla-data-transforms-2024',
    title: 'prismatic/vla/datasets/rlds/oxe/transforms.py',
    authors: ['OpenVLA'],
    year: 2024,
    accessedOn: '2026-12-26',
    venue: 'openvla/openvla (GitHub)',
    url: 'https://github.com/openvla/openvla/blob/main/prismatic/vla/datasets/rlds/oxe/transforms.py',
    type: 'docs',
  },
  // "GR00T currently uses the LeRobot v2 data format"; "If you have a dataset in the LeRobot v3.0 format,
  // please use this script to convert it to the LeRobot v2 format"; `meta/modality.json` is also required.
  {
    id: 'gr00t-data-preparation-2026',
    title: 'Robot Data Preparation Guide',
    authors: ['NVIDIA'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'NVIDIA/Isaac-GR00T (GitHub)',
    url: 'https://github.com/NVIDIA/Isaac-GR00T/blob/main/getting_started/data_preparation.md',
    type: 'docs',
  },
  // Generated by EnvLogger as "(o_0, _, _, _, m_0) -> (o_1, a_0, r_0, d_0, m_1)", loaded with RLDS as
  // "(o_0, a_0, r_0, d_0, m_0) -> (o_1, a_1, ...)", where a_i is the "action applied to o_i". Required step
  // fields are is_first and is_last; no time field is listed.
  {
    id: 'rlds-readme-2026',
    title: 'RLDS: README',
    authors: ['Google Research'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'google-research/rlds (GitHub)',
    url: 'https://github.com/google-research/rlds/blob/main/README.md',
    type: 'docs',
  },
  // "your own raw data should be loaded, filled into the episode steps and then yielded as a packaged
  // example".
  {
    id: 'rlds-dataset-builder-2023',
    title: 'RLDS Dataset Conversion',
    authors: ['kpertsch'],
    year: 2023,
    accessedOn: '2026-12-26',
    venue: 'kpertsch/rlds_dataset_builder (GitHub)',
    url: 'https://github.com/kpertsch/rlds_dataset_builder/blob/main/README.md',
    type: 'docs',
  },
  // "Chunking has performance implications because entire chunk is involved even if just one chunk element
  // is needed."
  {
    id: 'h5py-datasets-2026',
    title: 'Datasets',
    authors: ['h5py'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'h5py documentation, 3.16.0',
    url: 'https://docs.h5py.org/en/stable/high/dataset.html',
    type: 'docs',
  },
  // "The chunk shape determines what unit of your data can be read independently"; "Without sharding, each
  // chunk would be one file".
  {
    id: 'zarr-performance-2026',
    title: 'Optimizing performance',
    authors: ['Zarr'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'zarr-python documentation',
    url: 'https://zarr.readthedocs.io/en/stable/user-guide/performance/',
    type: 'docs',
  },
  // `fastwrite` "does not write a message index"; "Some features will not work when reading MCAP files
  // without a message index, such as reading messages from a subset of topics or seeking."
  {
    id: 'rosbag2-mcap-plugin-2026',
    title: 'rosbag2_storage_mcap',
    authors: ['ROS 2 Project'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'ros2/rosbag2 (GitHub)',
    url: 'https://github.com/ros2/rosbag2/blob/rolling/rosbag2_storage_mcap/README.md',
    type: 'docs',
  },
  // "Recover partially-written files when data recording is interrupted"; "Extract data without scanning
  // the entire file".
  {
    id: 'mcap-introduction-2026',
    title: 'Introduction',
    authors: ['Foxglove'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'MCAP documentation',
    url: 'https://mcap.dev/guides',
    type: 'docs',
  },
  // Trains robomimic policies on `generated_dataset_gr1.hdf5`, then "Convert recordings to LeRobot format"
  // for GR00T N1.5.
  {
    id: 'isaac-lab-imitation-docs-2026',
    title: 'Examples: Data Generation and Imitation Learning for Humanoids',
    authors: ['The Isaac Lab Project Developers'],
    year: 2026,
    accessedOn: '2026-12-26',
    venue: 'Isaac Lab documentation',
    url: 'https://isaac-sim.github.io/IsaacLab/main/source/features/imitation-learning/humanoids_imitation.html',
    type: 'docs',
  },
  // `mcap_msg.publishTime = mcap_msg.logTime;`
  {
    id: 'rosbag2-humble-mcap-writer-2026',
    title: 'mcap_storage.cpp, Humble branch',
    authors: ['ROS 2 Project'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'ros2/rosbag2 (GitHub)',
    url: 'https://github.com/ros2/rosbag2/blob/991ecfb595025a8a695a856bce1f06492f427656/rosbag2_storage_mcap/src/mcap_storage.cpp#L704-L705',
    type: 'docs',
  },
  // `mcap_msg.publishTime = mcap_msg.logTime;`
  {
    id: 'rosbag2-iron-mcap-writer-2026',
    title: 'mcap_storage.cpp, Iron branch',
    authors: ['ROS 2 Project'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'ros2/rosbag2 (GitHub)',
    url: 'https://github.com/ros2/rosbag2/blob/4a1997280d03bc8db96259adfb360b867d3d4fc0/rosbag2_storage_mcap/src/mcap_storage.cpp#L739-L740',
    type: 'docs',
  },
  // `mcap_msg.publishTime = mcap::Timestamp(msg->send_timestamp);` The Kilted, Lyrical and Rolling
  // branches hold the same line.
  {
    id: 'rosbag2-jazzy-mcap-writer-2026',
    title: 'mcap_storage.cpp, Jazzy branch',
    authors: ['ROS 2 Project'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'ros2/rosbag2 (GitHub)',
    url: 'https://github.com/ros2/rosbag2/blob/53c756042a0fac28d7f9547426fbccdc1b174821/rosbag2_storage_mcap/src/mcap_storage.cpp#L873-L874',
    type: 'docs',
  },
  // `def read_latest(self, max_age_ms: int = 500)`: "whatever is currently in the memory buffer. The frame
  // may be stale"; "TimeoutError: If the latest frame is older than `max_age_ms`."
  {
    id: 'lerobot-opencv-camera-2026',
    title: 'camera_opencv.py at v0.7.1',
    authors: ['Hugging Face'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'huggingface/lerobot (GitHub)',
    url: 'https://github.com/huggingface/lerobot/blob/v0.7.1/src/lerobot/cameras/opencv/camera_opencv.py#L587-L619',
    type: 'docs',
  },
  // get_observation: `obs_dict[cam_key] = cam.read_latest()`, with no age given, for SO-100 and SO-101.
  {
    id: 'lerobot-so-follower-2026',
    title: 'so_follower.py at v0.7.1',
    authors: ['Hugging Face'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'huggingface/lerobot (GitHub)',
    url: 'https://github.com/huggingface/lerobot/blob/v0.7.1/src/lerobot/robots/so_follower/so_follower.py#L164-L187',
    type: 'docs',
  },
  // `frame["action"] = np.concatenate([frame["action.joint_position"], frame["action.gripper_position"]])`
  {
    id: 'lerobot-droid-port-script-2026',
    title: 'port_droid.py at v0.7.1',
    authors: ['Hugging Face'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'huggingface/lerobot (GitHub)',
    url: 'https://github.com/huggingface/lerobot/blob/v0.7.1/examples/port_datasets/port_droid.py#L291-L295',
    type: 'docs',
  },
  // "Image columns (``pixels`` or ``pixels_<view>``) are stored as JPEG blobs".
  {
    id: 'stable-worldmodel-lance-format-2026',
    title: 'lance.py',
    authors: ['stable-worldmodel contributors'],
    year: 2026,
    accessedOn: '2026-12-27',
    venue: 'galilai-group/stable-worldmodel (GitHub)',
    url: 'https://github.com/galilai-group/stable-worldmodel/blob/847f9dc3136872fa6ff23cfe31ef00afacd8dc32/stable_worldmodel/data/formats/lance.py',
    type: 'docs',
  },
];
