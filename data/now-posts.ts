// Keep the displayed precision. X rounds these counts, and they change after capture.
export const POST_REVIEW = {
  from: '2026-11-21', through: '2026-12-12', profiles: 26, candidates: 98,
};

type ReviewedPost = {
  date: string;
  views: string;
  url: string;
  title: string;
  note: string;
  reference?: { title: string; url: string };
};

export const REVIEWED_POSTS: readonly ReviewedPost[] = [
  {
    date: '2026-12-11', views: '16M',
    url: 'https://x.com/OpenAI/status/2131466959531442389',
    title: 'OpenAI launches GPT-6.3 Astra',
    note: 'at a higher frame rate. Can the gripper respond before a dropped cap hits the table?',
    reference: { title: 'Astra can revisit a video', url: 'https://openai.com/index/introducing-gpt-6-3-astra/' },
  },
  {
    date: '2026-11-27', views: '9.1M',
    url: 'https://x.com/UnitreeRobotics/status/2126265784045584442',
    title: 'Unitree shows Guardian',
    note: 'A human drives the robot. The 99.8% figure measures peak synchronization with that person.',
  },
  {
    date: '2026-12-08', views: '1.1M',
    url: 'https://x.com/joshavata/status/2130358491034554688',
    title: 'Mecka announces its Series C',
    note: 'What a buyer pays for an hour of usable footage remains an open question.',
    reference: { title: 'Mecka raised $126 million.', url: 'https://www.mecka.ai/news' },
  },
  {
    date: '2026-12-11', views: '751K',
    url: 'https://x.com/UnitreeRobotics/status/2131336838388515136',
    title: 'Unitree releases RobotSkills',
    note: 'Six household skills still need full testing on a robot.',
    reference: { title: 'The release lists 18 skills.', url: 'https://github.com/unitreerobotics/unitree_robotskills/tree/8385ad7a61231e981c3d51e15f08530927affc29' },
  },
  {
    date: '2026-12-10', views: '425K',
    url: 'https://x.com/JacklouisP/status/2131002763827921167',
    title: '@JacklouisP on robot engineers and operators',
    note: 'An engineer can improve a controller between attempts. An operator has to respond while the object is moving.',
  },
  {
    date: '2026-12-03', views: '274K',
    url: 'https://x.com/sundayrobotics/status/2128551148751851613',
    title: 'Sunday reports on Memo in homes',
    note: 'How many jobs did it finish without any help?',
    reference: { title: 'Memo spent 99.8% of task time without remote control.', url: 'https://www.sunday.ai/blog/beta' },
  },
  {
    date: '2026-12-12', views: '254K',
    url: 'https://x.com/ArtificialAnlys/status/2131542968603668871',
    title: 'Artificial Analysis scores Astra',
    note: 'give credit for partial progress. How many jobs did the arm actually finish?',
    reference: { title: 'The scoring rules', url: 'https://artificialanalysis.ai/articles/aa-robotics' },
  },
  {
    date: '2026-12-01', views: '105K',
    url: 'https://x.com/junyi42/status/2127845681163599947',
    title: 'Junyi Zhang introduces Cléo',
    note: 'after real cups landed outside it, then retrained the policy.',
    reference: { title: 'Cléo widened the simulated range', url: 'https://arxiv.org/abs/2612.07934' },
  },
  {
    date: '2026-12-04', views: '81K',
    url: 'https://x.com/sundayrobotics/status/2128913509698445689',
    title: 'Sunday shows how it builds Memo',
    note: 'Watch how the team collects demonstrations. Which parts of a household job would a short demonstration miss?',
  },
  {
    date: '2026-12-08', views: '72K',
    url: 'https://x.com/GeneralistAI/status/2130316867810238973',
    title: 'Generalist announces GEN-1.6',
    note: 'uses two different measures. The 1.4% refers to pretraining compute and the 15% to a reduction in next-action error.',
    reference: { title: 'Generalist’s training report', url: 'https://generalistai.com/blog/gen-1.6' },
  },
  {
    date: '2026-12-02', views: '68K',
    url: 'https://x.com/RogerDai1217/status/2128165123982344701',
    title: 'SimScale generates training cases',
    note: 'varies training scenes in simulation. Which tasks did the team also test on physical arms?',
    reference: { title: 'The SimScale study', url: 'https://arxiv.org/abs/2611.41502' },
  },
  {
    date: '2026-12-03', views: '49K',
    url: 'https://x.com/physical_int/status/2128609483085770823',
    title: 'Physical Intelligence shows Rodeo Robotics',
    note: 'The startup uses the Pi API for vehicle maintenance. To estimate labor savings, time the whole job and count human interventions.',
  },
  {
    date: '2026-12-03', views: '44K',
    url: 'https://x.com/PokeBot_Global/status/2128517987300970575',
    title: 'Pokebot shares developer videos',
    note: 'separates unfamiliar objects from tests where each model saw 30 demonstrations.',
    reference: { title: 'The Aurora evaluation', url: 'https://www.pokebot.com/aurora' },
  },
  {
    date: '2026-12-10', views: '42K',
    url: 'https://x.com/yrechtman/status/2131042026183434657',
    title: 'Yoni Rechtman on the robot data market',
    note: 'draws on roughly 50 conversations. The Slow Ventures investor argues that recordings of rare failures could fetch a premium.',
    reference: { title: 'Building the Robot Corpus', url: 'https://99d.substack.com/p/building-the-robot-corpus' },
  },
  {
    date: '2026-12-09', views: '36K',
    url: 'https://x.com/SkildAI/status/2130741433027969335',
    title: 'Skild explains practice with FlowDPG',
    note: 'The original policy passed 16 of 25 attempts. After practice it passed 23.',
    reference: { title: 'Both earbuds must land in the case.', url: 'https://www.skild.ai/blogs/self-improvement-physical-world' },
  },
  {
    date: '2026-12-01', views: '34K',
    url: 'https://x.com/theSamPadilla/status/2127858112996716921',
    title: 'Sam Padilla on redacting wearable video',
    note: 'A buyer wants screens and text obscured. Can a reviewer still tell which control the person pressed?',
  },
  {
    date: '2026-12-12', views: '15K',
    url: 'https://x.com/robocurve/status/2131789585038676179',
    title: 'Robocurve publishes Six Easy Tasks results',
    note: 'Both involved a bottle. The judge checked where the cap sat and never tested for leaks.',
    reference: { title: 'Two of 120 attempts passed.', url: 'https://robocurve.org/all-runs/?leaderboard=six-easy-tasks&model=codex-gpt-6.3-astra' },
  },
  {
    date: '2026-12-11', views: '15K',
    url: 'https://x.com/NVIDIARobotics/status/2131212262887366834',
    title: 'NVIDIA Robotics points to Flexion FUSE',
    note: 'describes simulated practice. Count those hours separately from the time spent running the policy on hardware.',
    reference: { title: 'Flexion’s training report', url: 'https://flexion.ai/news/fuse-a-new-post-training-paradigm-for-robot-learning' },
  },
  {
    date: '2026-12-03', views: '11K',
    url: 'https://x.com/robocurve/status/2128279127690256611',
    title: 'Robocurve tests Poke-Aurora',
    note: 'Compare the robot and the tasks in this independent test with those in Pokebot’s videos before comparing scores.',
  },
];
