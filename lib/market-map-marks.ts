/**
 * How the market map and the credits page size and place each company mark.
 *
 * Every mark is drawn plate-less, as a single-ink silhouette of its file's
 * alpha (components/ui/logo-mark.tsx). The files under public/images/logos
 * and their registry entries (data/logos.ts, data/logo-images.ts) change
 * only through a sourced replacement or a smaller copy of the same artwork;
 * nothing here edits, recolours or cuts a file. What this module decides:
 *
 * - Size by artwork, not by file box. Some files carry wide transparent
 *   margins (the Boston Dynamics file is a square with the wordmark in its
 *   middle quarter). scripts/measure-logo-marks.ts records the box of every
 *   pixel with any opacity; the mark is sized to that box and the file is
 *   positioned so the box fills it. Only fully transparent margin falls
 *   outside, so no artwork is cut. A file that fills its own box records
 *   no box and is placed whole.
 * - One visual weight for every mark. A square symbol and a twelve-to-one
 *   wordmark drawn at one height look nothing alike, and a heavy slab of
 *   ink outweighs a hairline wordmark of the same size. Each preset gives
 *   every mark about the same area, nudged by how much of its box the ink
 *   fills (the measured `ink`), within a height range: the widest
 *   wordmarks keep a legible height (Apptronik drew 7 px high in the old
 *   fixed 96 x 36 tile; it now draws at least 10 px) and square marks do
 *   not outgrow the line they sit on.
 * - Never a blob. A mask is only as good as its alpha: a file with an
 *   opaque background or a badge read by its internal colours would draw
 *   as a solid block. The measured `ink` is the mask's fill, and the unit
 *   tests refuse any drawn mark whose fill says it is a block.
 * - Never a wrong mark. A file that turns out to show another company's
 *   artwork is withheld here, by file hash, with the reason; the company's
 *   name is shown as text instead until a correct official mark with its
 *   provenance is registered. A withheld entry stops applying the moment
 *   the file changes, and the unit tests then require it to be removed.
 */
import type { CompanyLogoAsset } from '@/data/logos';

export type MarkBox = readonly [x0: number, y0: number, x1: number, y1: number];

export type MarkPlacement = {
  /** First 16 hex digits of the file's SHA-256 when it was measured. */
  sha256: string;
  /** Artwork bounds as fractions of the file box, or null when it fills it. */
  box: MarkBox | null;
  /** Mean opacity inside the artwork box: how much of it the ink fills, 0 to 1. */
  ink: number;
};

// BEGIN measured marks (written by scripts/measure-logo-marks.ts)
export const MARK_PLACEMENT: Readonly<Record<string, MarkPlacement>> = {
  '1x-technologies-logo': { sha256: 'fed812300cdcf902', box: [0, 0, 0.9895, 1], ink: 0.215 },
  'abb-logo': { sha256: 'c69ccbe3325b56e7', box: [0.0105, 0.0264, 0.9895, 0.9736], ink: 0.627 },
  'accuray-logo': { sha256: 'e8c0f9dbea25d23e', box: null, ink: 0.306 },
  'agibot-logo': { sha256: '83535ee96d57a776', box: [0.0041, 0.0517, 1, 0.9656], ink: 0.199 },
  'agile-robots-logo': { sha256: 'dedf35cd7294a7b6', box: [0, 0, 0.9995, 0.9937], ink: 0.243 },
  'agility-robotics-logo': { sha256: '002ec3a67ac2d4b4', box: null, ink: 0.338 },
  'aitmc-ventures-logo': { sha256: '9d4bfb1901fa1236', box: null, ink: 0.231 },
  'al-robot-logo': { sha256: '89a28f82666e08bd', box: [0.0431, 0.1875, 0.9569, 0.8125], ink: 0.419 },
  'alphabet-logo': { sha256: '1fb03ceafc218573', box: null, ink: 0.28 },
  'amazon-robotics-logo': { sha256: '2a9bbfe5cefc4c98', box: null, ink: 0.16 },
  'ambirobotics-logo': { sha256: '01bedd4837d4db48', box: [0, 0, 0.9915, 0.9987], ink: 0.343 },
  'amc-robotics-logo': { sha256: '0b1829005d4d2503', box: [0.0162, 0.29, 0.9838, 0.825], ink: 0.317 },
  'amicro-logo': { sha256: '9c82e2670ef05d27', box: null, ink: 0.293 },
  'anduril-logo': { sha256: 'fcdf6ed0f6f58d5e', box: null, ink: 0.318 },
  'applied-aerospace-defense-logo': { sha256: '77dcf44a08c295cb', box: [0.0264, 0.0683, 0.966, 0.9317], ink: 0.376 },
  'applied-intuition-logo': { sha256: '28400c3bf1cf3d11', box: [0.14, 0.099, 0.86, 0.901], ink: 0.323 },
  'apptronik-logo': { sha256: '1de32fafc1067e0c', box: null, ink: 0.25 },
  'assured-robot-intelligence-logo': { sha256: '30e8b908eff58d07', box: null, ink: 0.991 },
  'astribot-logo': { sha256: 'dcaf7edf89799411', box: [0, 0.2755, 1, 0.7194], ink: 0.346 },
  'atomrobot-logo': { sha256: 'aef24b601f55c566', box: [0.0033, 0.1418, 0.9967, 0.8683], ink: 0.331 },
  'atoms-logo': { sha256: '583574ad607d96a5', box: null, ink: 0.52 },
  'aurora-innovation-logo': { sha256: 'd50c6a1ecf26183c', box: [0, 0.0106, 1, 0.9894], ink: 0.329 },
  'automata-logo': { sha256: '0eadf9a3bd83239a', box: null, ink: 0.308 },
  'autonomous-solutions-logo': { sha256: 'f13a6347f62b9273', box: [0.0387, 0.0652, 0.9613, 0.9348], ink: 0.368 },
  'avidbots-logo': { sha256: '46f75ea35aafb81f', box: [0.0125, 0.0495, 0.9875, 0.939], ink: 0.402 },
  'bedrock-robotics-logo': { sha256: 'ef7725a7c0fb1b6e', box: [0.0035, 0.0262, 0.9965, 0.9738], ink: 0.388 },
  'berkshire-grey-logo': { sha256: 'a435d21bd91e231a', box: null, ink: 0.278 },
  'bigwave-robotics-logo': { sha256: 'bb5471c09f5c04c5', box: null, ink: 0.291 },
  'booster-robotics-logo': { sha256: 'e6ad6a165f2499f7', box: [0.062, 0.1035, 0.9175, 0.8965], ink: 0.855 },
  'boston-dynamics-logo': { sha256: 'd5f3c7c5371e487c', box: [0, 0.3825, 1, 0.618], ink: 0.198 },
  'brain-corp-logo': { sha256: '407e78af7411b004', box: null, ink: 0.285 },
  'brightai-logo': { sha256: '375a6e715712d58f', box: null, ink: 0.302 },
  'camsense-logo': { sha256: '97187e53d5515fd9', box: [0, 0, 0.976, 0.8474], ink: 0.209 },
  'carbon-robotics-logo': { sha256: '563b8cc9e28c68c1', box: null, ink: 0.441 },
  'changzhou-microintelligence-logo': { sha256: 'fc757e27a6e88039', box: null, ink: 0.417 },
  'chef-robotics-logo': { sha256: 'c032cbb38784252c', box: [0.0225, 0.1995, 0.987, 0.8616], ink: 0.294 },
  'cidi-logo': { sha256: '64a0c5c8061c21d8', box: null, ink: 0.686 },
  'clobot-logo': { sha256: '17d1993e68ac811e', box: null, ink: 0.264 },
  'clone-robotics-logo': { sha256: 'dda91af74f7dfd91', box: null, ink: 0.295 },
  'cmr-surgical-logo': { sha256: '18121d407b7da687', box: [0.0405, 0.0816, 0.9635, 0.9242], ink: 0.236 },
  'coco-robotics-logo': { sha256: 'a631b8e840f671e2', box: null, ink: 0.347 },
  'cognex-logo': { sha256: 'f4dddbffb2f061e6', box: null, ink: 0.637 },
  'collaborative-robotics-logo': { sha256: '812ff81760dea8dc', box: [0, 0, 0.992, 1], ink: 0.306 },
  'cornerstone-robotics-logo': { sha256: '357bb98dbee8b5de', box: [0.0263, 0.0807, 0.9751, 0.9193], ink: 0.214 },
  'covariant-logo': { sha256: 'f3b4b71e2da692e1', box: [0, 0, 0.972, 0.972], ink: 0.25 },
  'curexo-logo': { sha256: 'a0ab120c4b8dab7f', box: null, ink: 0.263 },
  'cyberdyne-logo': { sha256: '02b7ef86e1d8246a', box: [0.0085, 0.0675, 0.9915, 0.9325], ink: 0.167 },
  'd-robotics-logo': { sha256: '4f199d5f434a0fb8', box: null, ink: 0.262 },
  'daifuku-logo': { sha256: 'b9ce176ddfc3f115', box: null, ink: 0.473 },
  'deep-robotics-logo': { sha256: '5bf88d396e8ee7f6', box: null, ink: 0.298 },
  'dexterity-logo': { sha256: '1d8250fab6d44a29', box: null, ink: 0.512 },
  'diligent-robotics-logo': { sha256: 'f44d30dd0b8bea2d', box: null, ink: 0.371 },
  'dobot-logo': { sha256: 'f44d5d7c7579d322', box: [0.008, 0, 0.992, 1], ink: 0.309 },
  'doosan-robotics-logo': { sha256: 'ce7d21cceb3bfdd4', box: [0, 0.0247, 0.9975, 0.9753], ink: 0.648 },
  'draganfly-logo': { sha256: 'a72fb5bf2546ab40', box: null, ink: 0.263 },
  'dream-labs-logo': { sha256: '863059def5ad567c', box: [0.005, 0.254, 0.995, 0.746], ink: 0.691 },
  'durr-logo': { sha256: 'edbf5f1af04973c5', box: null, ink: 0.561 },
  'dyna-robotics-logo': { sha256: 'ff25acc405ad3892', box: null, ink: 0.329 },
  'eacon-logo': { sha256: '7b4c06c62eab7644', box: null, ink: 0.402 },
  'ecovacs-logo': { sha256: '1f31da0902af5fa9', box: null, ink: 0.17 },
  'edge-medical-logo': { sha256: '716cfd0b7f56912a', box: [0.0735, 0.2217, 0.9495, 0.6787], ink: 0.158 },
  'ehang-logo': { sha256: '933c76ff07e1fc9b', box: null, ink: 0.52 },
  'eka-robotics-logo': { sha256: '9f5e876be3125938', box: null, ink: 0.48 },
  'encord-logo': { sha256: '7053e234155595f4', box: null, ink: 0.593 },
  'engineai-logo': { sha256: '2eb4f7be18582093', box: [0.1512, 0.31, 0.8488, 0.69], ink: 0.385 },
  'enigma-robotics-logo': { sha256: '25a9a983018bfd72', box: [0, 0.1462, 1, 0.9809], ink: 0.487 },
  'epson-logo': { sha256: '4a768b44784fbc60', box: [0, 0.1414, 1, 0.8261], ink: 0.53 },
  'exail-logo': { sha256: 'e65456b6888b8e98', box: null, ink: 0.432 },
  'excelland-robotics-logo': { sha256: '14e71031d8c709ee', box: null, ink: 0.3 },
  'exyn-logo': { sha256: '549a67e4c035999a', box: null, ink: 0.341 },
  'farm-ng-logo': { sha256: 'afce0abf0c8a8fbb', box: null, ink: 0.156 },
  'field-ai-logo': { sha256: '35ea012d62b6d0bd', box: [0.016, 0.0527, 0.984, 0.9473], ink: 0.478 },
  'figure-ai-logo': { sha256: '01566fa8768852f2', box: null, ink: 0.31 },
  'firefly-robotics-logo': { sha256: '1a52a9e88cc11966', box: [0.0666, 0.1274, 0.9334, 0.8726], ink: 0.304 },
  'formic-logo': { sha256: '2321647ef9c5751d', box: null, ink: 0.261 },
  'foundry-robotics-logo': { sha256: 'ad9abd8bd0ebe40d', box: [0.0395, 0.0395, 0.9605, 0.9605], ink: 0.462 },
  'fourier-intelligence-logo': { sha256: '898ede3483071d3e', box: [0.0375, 0.136, 0.9625, 0.864], ink: 0.46 },
  'fox-robotics-logo': { sha256: '5a723bb74563f969', box: null, ink: 0.41 },
  'foxconn-logo': { sha256: 'd82b49e8f424c260', box: null, ink: 0.417 },
  'galaxea-ai-logo': { sha256: '343665114cf5ee3a', box: null, ink: 0.255 },
  'galaxis-logo': { sha256: 'cb049474e25c812d', box: null, ink: 0.469 },
  'galbot-logo': { sha256: '78ff7309207722d2', box: [0, 0, 0.999, 0.9904], ink: 0.306 },
  'garuda-aerospace-logo': { sha256: '81f98cf46b16d4c2', box: [0.005, 0.0667, 0.976, 0.8456], ink: 0.317 },
  'gatik-logo': { sha256: '54cd8457e6cd0db7', box: null, ink: 0.377 },
  'gecko-robotics-logo': { sha256: '7f3c4d161eba6758', box: null, ink: 0.399 },
  'geek-plus-logo': { sha256: '3e2b5bd07260ca1c', box: [0.0262, 0.2072, 0.9725, 0.7895], ink: 0.395 },
  'generalist-ai-logo': { sha256: '692bf5f9ff66640b', box: [0.029, 0.0465, 0.9615, 0.9535], ink: 0.459 },
  'genesis-ai-logo': { sha256: 'f68da5b54cd5ff74', box: [0.044, 0.1414, 0.9925, 0.864], ink: 0.173 },
  'genrobot-logo': { sha256: '89f99ca2de5c461f', box: null, ink: 0.377 },
  'globus-medical-logo': { sha256: '731413bd7a7ab1fa', box: null, ink: 0.333 },
  'google-deepmind-robotics-logo': { sha256: 'a0ef252f512e9750', box: null, ink: 0.286 },
  'gravis-robotics-logo': { sha256: '20bcc33a7f7e1d16', box: [0.1562, 0.0625, 0.8438, 0.9063], ink: 0.549 },
  'guardforce-ai-logo': { sha256: '19f39841ada21cea', box: null, ink: 0.347 },
  'hadrian-logo': { sha256: 'a00e2533a07b3b9d', box: [0, 0, 0.9985, 0.976], ink: 0.507 },
  'hanson-robotics-logo': { sha256: '6ce09d154ee6ad59', box: [0.0262, 0.0937, 0.9788, 0.8907], ink: 0.213 },
  'harmonic-drive-logo': { sha256: '9d3fef6d80f0549a', box: null, ink: 0.249 },
  'hesai-logo': { sha256: '964cb97e89d81a3f', box: null, ink: 0.599 },
  'hiwin-logo': { sha256: '16d9b834e771fe72', box: null, ink: 0.479 },
  'hugging-face-logo': { sha256: '87ac947dc4f0a914', box: [0.0925, 0.12, 0.9075, 0.88], ink: 0.533 },
  'humanoid-uk-logo': { sha256: '0a86825d0538deb5', box: [0, 0, 0.9985, 0.9843], ink: 0.187 },
  'icon-construction-logo': { sha256: 'a592c551cb9e71e9', box: null, ink: 0.465 },
  'intuitive-surgical-logo': { sha256: 'c264280dd715519a', box: null, ink: 0.077 },
  'iplusmobot-logo': { sha256: 'd50c9d0d8c4eb97a', box: null, ink: 0.337 },
  'irobot-logo': { sha256: '51fd0c843c51c51a', box: [0.005, 0.0252, 0.995, 0.9748], ink: 0.56 },
  'johnson-and-johnson-logo': { sha256: '4a2b19e761a80353', box: [0.011, 0.0256, 0.9875, 0.9744], ink: 0.336 },
  'jungheinrich-logo': { sha256: '2f58e94909e00aae', box: [0, 0, 0.999, 0.9867], ink: 0.427 },
  'k-scale-labs-logo': { sha256: 'a1dc6c50310938f0', box: [0.24, 0.24, 0.76, 0.76], ink: 0.225 },
  'kaierda-logo': { sha256: '987e7205621fa740', box: [0, 0, 0.993, 1], ink: 0.317 },
  'kardex-logo': { sha256: 'aa8ba4f7082615b3', box: null, ink: 0.462 },
  'kepler-robot-logo': { sha256: '2fbb7d7a55b331be', box: null, ink: 0.725 },
  'keyence-logo': { sha256: '0ccd044c48789246', box: null, ink: 0.45 },
  'kion-group-logo': { sha256: '83daf68882a6e179', box: null, ink: 0.278 },
  'knightscope-logo': { sha256: 'de4251964dac0e53', box: [0.1555, 0.217, 0.8445, 0.7835], ink: 0.619 },
  'kodiak-logo': { sha256: 'e66fb92084288e4b', box: null, ink: 0.404 },
  'kraken-robotics-logo': { sha256: '0d10a0e99f12e786', box: null, ink: 0.299 },
  'kratos-logo': { sha256: 'd4891fab00ed33ef', box: [0, 0.3962, 1, 0.605], ink: 0.487 },
  'laifual-logo': { sha256: '8c55a724f69ab507', box: null, ink: 0.321 },
  'ldrobot-logo': { sha256: 'f7fd2b5baea32d99', box: null, ink: 0.235 },
  'leaderdrive-logo': { sha256: '306a7babe0bc8b26', box: null, ink: 0.285 },
  'leadshine-logo': { sha256: '5f4f09d3b9696e43', box: null, ink: 0.322 },
  'leju-robotics-logo': { sha256: '044b57ac0d68649f', box: null, ink: 0.316 },
  'lifeward-logo': { sha256: '8db296db9e5add23', box: null, ink: 0.237 },
  'lila-sciences-logo': { sha256: '62a4bb93c1a0f5d6', box: [0, 0, 0.999, 0.971], ink: 0.063 },
  'limx-dynamics-logo': { sha256: '0322dd27750096f9', box: null, ink: 0.238 },
  'locus-robotics-logo': { sha256: 'f4bdece2a435e15c', box: null, ink: 0.161 },
  'lyte-logo': { sha256: 'fe7f729c2da9d632', box: [0.0625, 0.2276, 0.9275, 0.7902], ink: 0.28 },
  'mach-industries-logo': { sha256: 'd62f451ddc19e80a', box: null, ink: 0.274 },
  'maven-robotics-logo': { sha256: '0983c01fc68440ef', box: null, ink: 0.683 },
  'maytronics-logo': { sha256: '2959a743e4121ce0', box: [0, 0.0187, 1, 0.9813], ink: 0.168 },
  'mech-mind-logo': { sha256: 'b2a80cc558ce81d6', box: [0.0137, 0.0553, 0.985, 0.9316], ink: 0.362 },
  'mecka-logo': { sha256: 'c9aa08f163979356', box: [0, 0.0144, 0.9985, 0.9239], ink: 0.326 },
  'megarobo-logo': { sha256: 'e9251820f8cc44b6', box: [0, 0.1395, 1, 0.8605], ink: 0.453 },
  'mentee-robotics-logo': { sha256: '334175e1e217e684', box: [0, 0.0357, 1, 0.9881], ink: 0.378 },
  'meta-logo': { sha256: 'b536f39ac80d6b93', box: null, ink: 0.39 },
  'micro1-logo': { sha256: 'd47e282dc81a7794', box: [0.005, 0.0356, 1, 0.9644], ink: 0.415 },
  'microbot-medical-logo': { sha256: '2549096fac6c6853', box: null, ink: 0.292 },
  'microport-medbot-logo': { sha256: '4272c895e7998411', box: [0.0248, 0.194, 0.9752, 0.8956], ink: 0.241 },
  'mind-robotics-logo': { sha256: '032c5a7e93709171', box: null, ink: 0.686 },
  'miso-robotics-logo': { sha256: 'eeec45cbe291e5cc', box: [0, 0, 0.992, 0.9524], ink: 0.41 },
  'mitsubishi-electric-logo': { sha256: 'aeb6589f8b129b9a', box: [0, 0, 0.999, 0.987], ink: 0.287 },
  'mitsubishi-logo': { sha256: '2826c5feb21cb65d', box: null, ink: 0.334 },
  'mmi-logo': { sha256: 'ac045ae287c73e28', box: [0.0123, 0.02, 0.9902, 0.9771], ink: 0.173 },
  'mobileye-logo': { sha256: 'deebde32b82e0184', box: [0, 0.1365, 1, 0.915], ink: 0.303 },
  'momenta-logo': { sha256: '9b7b0be7d2b3e86d', box: null, ink: 0.352 },
  'monarch-tractor-logo': { sha256: '58a4d56906c328f8', box: [0.0422, 0.0714, 0.96, 0.9108], ink: 0.292 },
  'moon-surgical-logo': { sha256: '563c280af7f6cbe4', box: null, ink: 0.17 },
  'moove-logo': { sha256: '455a2c07b8911ac3', box: null, ink: 0.512 },
  'mujin-logo': { sha256: '268442b95bc2e4d5', box: null, ink: 0.16 },
  'multiply-labs-logo': { sha256: 'e207477ff3e18dbf', box: null, ink: 0.252 },
  'myomo-logo': { sha256: 'fc53029729e73792', box: null, ink: 0.397 },
  'mytra-logo': { sha256: '3811b93d99a26e74', box: [0.189, 0.079, 0.7836, 0.9519], ink: 0.545 },
  'nabtesco-logo': { sha256: 'afb339191e3e2bed', box: [0.0155, 0.0828, 0.9845, 0.9172], ink: 0.441 },
  'nachi-fujikoshi-logo': { sha256: 'f70f5651ab7cc8e8', box: null, ink: 0.313 },
  'neros-logo': { sha256: '5bab4f01978af57e', box: [0, 0.0087, 1, 0.9913], ink: 0.33 },
  'neura-robotics-logo': { sha256: 'd3c10bb5d383131f', box: [0, 0, 1, 0.9875], ink: 0.405 },
  'neuromeka-logo': { sha256: '8ad83eb95673d7fd', box: [0.0215, 0, 0.9785, 1], ink: 0.232 },
  'nimble-robotics-logo': { sha256: '6919f3a3da946bf4', box: null, ink: 0.259 },
  'noetix-robotics-logo': { sha256: '3435ab75b272cb6a', box: null, ink: 0.198 },
  'nuro-logo': { sha256: 'ba113d2231f9feab', box: null, ink: 0.567 },
  'nvidia-logo': { sha256: '6dce22178611da6f', box: null, ink: 0.566 },
  'ocado-group-logo': { sha256: 'f894c01dc291e2d1', box: [0, 0.1487, 1, 0.8541], ink: 0.277 },
  'omron-logo': { sha256: 'dbb93322d662c6c2', box: [0, 0, 1, 0.9775], ink: 0.512 },
  'ondas-logo': { sha256: '56eded10cba59adc', box: null, ink: 0.242 },
  'onerobotics-logo': { sha256: '367c7655d1d25471', box: [0, 0, 1, 0.9731], ink: 0.382 },
  'openai-logo': { sha256: '6e4c87d52178f470', box: null, ink: 0.348 },
  'orbbec-logo': { sha256: '919204ec4409bcd9', box: null, ink: 0.228 },
  'ouster-logo': { sha256: '6f1cb255c58350fa', box: [0, 0.0221, 0.9955, 0.9631], ink: 0.466 },
  'parallel-systems-logo': { sha256: 'deca5b10260f76e5', box: null, ink: 0.449 },
  'parrot-logo': { sha256: 'b6bfee9ba5601ec4', box: [0, 0.0077, 0.998, 0.9884], ink: 0.287 },
  'path-robotics-logo': { sha256: '98cea5bbcfadae07', box: null, ink: 0.251 },
  'paxini-logo': { sha256: 'f09d3922c146fa30', box: null, ink: 0.38 },
  'persona-ai-logo': { sha256: '227f525b24a620e9', box: [0.0066, 0.1029, 0.9934, 0.8677], ink: 0.149 },
  'physical-intelligence-logo': { sha256: 'e9d0c305d49f04ed', box: [0, 0.015, 1, 0.985], ink: 0.424 },
  'plus-one-robotics-logo': { sha256: '0db8295ad20ed1a9', box: [0.0053, 0, 1, 1], ink: 0.207 },
  'pollen-robotics-logo': { sha256: 'ccae1aa71a658d59', box: [0, 0.0816, 0.994, 0.9184], ink: 0.201 },
  'poseidon-aerospace-logo': { sha256: 'd44fe7b95b7782e1', box: [0.0895, 0.0826, 0.9105, 0.9061], ink: 0.793 },
  'procept-biorobotics-logo': { sha256: '802df476fd752b41', box: null, ink: 0.266 },
  'rainbow-robotics-logo': { sha256: 'e514653b32042c5a', box: null, ink: 0.467 },
  'red-cat-logo': { sha256: '15fd0440ff1d4981', box: [0, 0.3088, 1, 0.8089], ink: 0.281 },
  'reliable-robotics-logo': { sha256: '53494db9195e1576', box: null, ink: 0.522 },
  'remedy-robotics-logo': { sha256: '15599e62e58c55cf', box: [0, 0, 0.999, 0.9899], ink: 0.21 },
  'rhoda-ai-logo': { sha256: 'b4e18713c8a5bf99', box: null, ink: 0.287 },
  'richtech-robotics-logo': { sha256: 'd9eb677f63ae0232', box: null, ink: 0.395 },
  'righthand-robotics-logo': { sha256: '5113850e9b0c22ce', box: null, ink: 0.229 },
  'robco-logo': { sha256: '54fd5266460a6056', box: null, ink: 0.282 },
  'roborock-logo': { sha256: '5a0ce21081956993', box: [0, 0.0314, 0.996, 0.9616], ink: 0.289 },
  'robot-era-logo': { sha256: '621f1d9593021fe9', box: null, ink: 0.222 },
  'robotphoenix-logo': { sha256: '179278412caad478', box: [0.028, 0.1, 0.988, 0.83], ink: 0.429 },
  'rockwell-automation-logo': { sha256: '0463cd68a11c78d7', box: null, ink: 0.377 },
  'samsung-logo': { sha256: 'fd8acc5b0fa8c55a', box: [0.0375, 0.1704, 0.9625, 0.8296], ink: 0.529 },
  'sanctuary-ai-logo': { sha256: '43a372ecc8ed4a5f', box: [0.0888, 0.0962, 0.9112, 0.9038], ink: 0.305 },
  'sanhua-logo': { sha256: '194b2ac5aa5e685d', box: null, ink: 0.657 },
  'saronic-logo': { sha256: 'fc59d18b3f78246c', box: null, ink: 0.269 },
  'scott-technology-logo': { sha256: '9628b229b2979f29', box: null, ink: 0.301 },
  'seer-robotics-logo': { sha256: 'dabd65fc6900a796', box: [0.0075, 0, 0.958, 0.9415], ink: 0.371 },
  'serve-robotics-logo': { sha256: '0d564558c0025844', box: [0, 0, 0.9975, 0.985], ink: 0.192 },
  'shadow-robot-logo': { sha256: 'cfd4a606a4a972da', box: null, ink: 0.42 },
  'sharpa-logo': { sha256: '3d9e5fa6ebc4b5ad', box: null, ink: 0.357 },
  'shield-ai-logo': { sha256: 'bf97d017d4025b67', box: null, ink: 0.31 },
  'shuanghuan-logo': { sha256: 'f61bcfbad2daf22b', box: null, ink: 0.43 },
  'sima-ai-logo': { sha256: '70895574f76495e1', box: null, ink: 0.316 },
  'simbe-robotics-logo': { sha256: '6013877698d7c394', box: [0.0035, 0.0143, 0.994, 0.9919], ink: 0.23 },
  'skild-ai-logo': { sha256: '92003d2acb370b3a', box: null, ink: 0.205 },
  'smith-and-nephew-logo': { sha256: '5d4922735a84dd12', box: null, ink: 0.354 },
  'softbank-group-logo': { sha256: '8da1a3265c5e7f47', box: null, ink: 0.204 },
  'spg-logo': { sha256: 'd556f179dea29a57', box: null, ink: 0.529 },
  'spirit-ai-logo': { sha256: 'a5dc5cb85406b0a1', box: [0.0045, 0.0208, 0.9995, 0.9804], ink: 0.304 },
  'ss-innovations-logo': { sha256: '7b29bad0fd3e1ff2', box: [0, 0.0333, 1, 0.9667], ink: 0.258 },
  'standard-bots-logo': { sha256: 'f2075bb7562a6f31', box: [0.005, 0, 0.992, 1], ink: 0.267 },
  'standard-robots-logo': { sha256: '974f045b5e2226e1', box: null, ink: 0.299 },
  'starship-logo': { sha256: '95c2e46e3a137b3d', box: [0.004, 0.0263, 0.996, 0.9737], ink: 0.611 },
  'sudo-technology-logo': { sha256: '21693d6c1b1a3b6a', box: [0, 0, 0.998, 0.916], ink: 0.356 },
  'sunday-robotics-logo': { sha256: 'afbe6d1eb3fd3f54', box: null, ink: 0.452 },
  'swarmer-logo': { sha256: '0b633e45fc7a9033', box: [0.0135, 0.0098, 0.994, 0.9902], ink: 0.35 },
  'switchbot-logo': { sha256: '637e5358ea2dd3d2', box: [0.0833, 0.1923, 0.9167, 0.8077], ink: 0.359 },
  'symbotic-logo': { sha256: '5fafb29fb45cf5bd', box: null, ink: 0.365 },
  'sysmex-logo': { sha256: '901512cb08fcfa3c', box: null, ink: 0.188 },
  'tars-robotics-logo': { sha256: '1e6a98c085a34a4b', box: null, ink: 0.377 },
  'tekever-logo': { sha256: 'fb7d0d6767104ab8', box: [0.02, 0.1358, 0.98, 0.8642], ink: 0.392 },
  'teradyne-logo': { sha256: 'd9043c787485bf24', box: null, ink: 0.536 },
  'tesla-logo': { sha256: '63dffdd057fb53b0', box: null, ink: 0.195 },
  'the-bot-company-logo': { sha256: '0f176f24c2a76466', box: null, ink: 0.709 },
  'tinavi-logo': { sha256: '6bb20cc22ee00f59', box: null, ink: 0.463 },
  'topstar-logo': { sha256: '9999376d9557cc5b', box: null, ink: 0.413 },
  'tuopu-logo': { sha256: 'cb9d293f0555fc6c', box: [0, 0, 1, 0.7917], ink: 0.447 },
  'tutor-intelligence-logo': { sha256: 'be7d267a532ad18a', box: [0, 0, 0.9955, 0.9915], ink: 0.372 },
  'ubtech-logo': { sha256: '74ec0762eb27cb88', box: null, ink: 0.306 },
  'uforce-logo': { sha256: 'e83fd16c5bab3d1c', box: [0.136, 0.3484, 0.864, 0.6516], ink: 0.419 },
  'uisee-logo': { sha256: 'c85ea6941525cfd7', box: null, ink: 0.431 },
  'unitree-logo': { sha256: 'f2ace736d962af69', box: [0.014, 0.0779, 0.9905, 0.9288], ink: 0.351 },
  'unusual-machines-logo': { sha256: '271f2104ad694826', box: null, ink: 0.297 },
  'veeda-ai-logo': { sha256: '1a9f9f7148ae311f', box: [0.028, 0.17, 0.9715, 0.831], ink: 0.305 },
  'walden-robotics-logo': { sha256: '0611c0b6c4016028', box: null, ink: 0.44 },
  'wandercraft-logo': { sha256: '893924f1b4720abe', box: [0.094, 0.3278, 0.906, 0.675], ink: 0.283 },
  'warp-sciences-logo': { sha256: '2938d5c48921d3ec', box: [0.005, 0.0124, 0.9965, 0.9892], ink: 0.303 },
  'watney-logo': { sha256: 'c8a6a0933edd5763', box: null, ink: 0.449 },
  'wb-electronics-logo': { sha256: 'a4cc69da5c34a008', box: [0.0812, 0.1927, 0.93, 0.7711], ink: 0.238 },
  'weave-robotics-logo': { sha256: 'fadd6aab37e07d0d', box: null, ink: 0.377 },
  'wonik-logo': { sha256: '38b3b2f6d95e5e83', box: null, ink: 0.34 },
  'x-square-robot-logo': { sha256: '33720bc0f5f50d78', box: [0, 0, 0.9965, 0.9907], ink: 0.5 },
  'xdof-logo': { sha256: 'd84b3153e485bc8e', box: null, ink: 0.43 },
  'xela-robotics-logo': { sha256: '65dc79101ec44bcd', box: null, ink: 0.449 },
  'xpeng-logo': { sha256: '664eafc0ddc4bbe9', box: [0.0075, 0.0592, 0.9955, 0.9445], ink: 0.227 },
  'xtend-logo': { sha256: 'ec8e41f2333ed2b5', box: [0, 0.0462, 1, 0.9514], ink: 0.377 },
  'yamaha-motor-logo': { sha256: 'a0083117d7d9ee42', box: null, ink: 0.345 },
  'yaskawa-logo': { sha256: '3ceaa6383fbd39e5', box: [0.0175, 0.0936, 0.9825, 0.9091], ink: 0.564 },
  'yijiahe-logo': { sha256: '5f5cc812f7e698ab', box: [0, 0, 1, 0.9948], ink: 0.352 },
  'yujin-robot-logo': { sha256: '2e72788b2b2ed05b', box: [0, 0.0116, 0.9652, 0.8489], ink: 0.212 },
  'yushin-logo': { sha256: 'e83289bd29b155cc', box: null, ink: 0.413 },
  'zebra-robotics-automation-logo': { sha256: 'ce8b05726abeb220', box: [0, 0, 1, 0.994], ink: 0.289 },
  'zhaowei-logo': { sha256: '6afe85334152b53c', box: null, ink: 0.399 },
  'zipline-logo': { sha256: '698a08cb53abf10d', box: null, ink: 0.341 },
};
// END measured marks

export type WithheldMark = {
  /** SHA-256 of the withheld file; the withholding applies to these bytes only. */
  sha256: string;
  /** Why the file is not shown, in words a reader can be shown. */
  reason: string;
  /** The day the file was checked and withheld. */
  recorded: string;
};

/**
 * Registered company-mark files that do not show the company's mark. The
 * registry entry stays, but no page draws the file: the map shows the
 * company's name as text and its details say why, and /credits, which
 * credits what the site shows, leaves it out. Remove an entry once the
 * registry points at a correct official mark with recorded provenance
 * (Nimble's and Farm-ng's were, on 19 October 2026).
 */
export const WITHHELD_MARKS: Readonly<Record<string, WithheldMark>> = {
  'assured-robot-intelligence-logo': {
    sha256: '30e8b908eff58d0754231b77d6b9d7c7f1163bd0b05e0207df59e65a6601786e',
    reason:
      'The file on record is the “TD.” icon of a domain-sale page at ari.bot, a domain that was never the company’s; its own site showed its name in type, with no logo file.',
    recorded: '2026-10-19',
  },
};

export function withheldMark(logoId: string | null): WithheldMark | null {
  return logoId ? (WITHHELD_MARKS[logoId] ?? null) : null;
}

/** How a mark's file becomes its mask. */
export type MarkInk = 'alpha' | 'light' | 'dark';

export type LuminanceMask = {
  /** SHA-256 of the file the mask is derived from; the mask applies to these bytes only. */
  sha256: string;
  /** light: the file's light parts are the ink; dark: its dark parts are, its white parts cut out. */
  ink: 'light' | 'dark';
  /** Why the file's alpha alone would not do, and what the reader now sees. */
  reason: string;
  /** The day the mask was checked on a contact sheet. */
  recorded: string;
};

/**
 * Marks drawn by a luminance-derived mask: their file's alpha is a solid
 * badge, and neither the company's site nor a brand page offered a
 * transparent or one-colour version on 19 October 2026. The file is not
 * edited; the mask reads its colours (luminance of the sRGB-encoded
 * channels, as the browser computes a luminance mask):
 *
 * - light: ink = luminance x alpha. A white glyph on a dark badge keeps its
 *   glyph; the badge, at luminance 0, drops out.
 * - dark: ink = alpha x (1 - luminance x alpha). Dark type and a coloured
 *   badge are the ink and the badge's white glyph is cut out of it.
 *
 * Each cut-out was checked on a contact sheet. Like a
 * withholding, an entry stops applying the moment its file changes, and the
 * unit tests then require it to be reviewed.
 */
export const LUMINANCE_MASKS: Readonly<Record<string, LuminanceMask>> = {
  'uforce-logo': {
    sha256: 'e83fd16c5bab3d1c6b88caa74cafa245b4ea695239a0145fa5d374d4923864b2',
    ink: 'light',
    reason: 'The publisher sets light letters on solid black. Its light lettering supplies the ink and the black rectangle drops out.',
    recorded: '2026-11-20',
  },
  'gravis-robotics-logo': {
    sha256: '20bcc33a7f7e1d16b53d2e0227dd645b4dee2fde12691f58f6565c2b71b36097',
    ink: 'light',
    reason: 'The official website icon sets a white G on a black square. Only the white G supplies the ink.',
    recorded: '2026-11-20',
  },
  'k-scale-labs-logo': {
    sha256: 'a1dc6c50310938f0d90be4304cd1a19fd58c3cf85bc8d049784911e9a1ad1f1a',
    ink: 'light',
    reason: 'The file is the company’s white mark on a black square; the white mark is drawn and the square drops out.',
    recorded: '2026-10-19',
  },
  'miso-robotics-logo': {
    sha256: 'eeec45cbe291e5ccd24259fbcbd4f856d16f47dc296f7ae5cd981e648a84fddf',
    ink: 'dark',
    reason: 'The purple badge beside the wordmark would draw as a plain square; its white onion is cut out of it.',
    recorded: '2026-10-19',
  },
  'rainbow-robotics-logo': {
    sha256: 'e514653b32042c5a261501fcf360e1ee430bca4810694ca1ddf6f82268b83afe',
    ink: 'dark',
    reason: 'The red badge beside the wordmark would draw as a plain square; its white “rb” is cut out of it.',
    recorded: '2026-12-27',
  },
  'sanhua-logo': {
    sha256: '194b2ac5aa5e685df46b6f8168422f2aa8c255e9e3aa85c256c1226dbec73b06',
    ink: 'dark',
    reason: 'The file is a blue badge holding three white flowers; the badge is drawn with the flowers cut out of it.',
    recorded: '2026-12-27',
  },
};

export function markInk(logoId: string | null): MarkInk {
  return (logoId && LUMINANCE_MASKS[logoId]?.ink) || 'alpha';
}

export type MarkPreset = 'tile' | 'sheet' | 'credits' | 'table';

type PresetSize = {
  /** Area every mark is drawn at before its ink weighting, in square CSS pixels. */
  area: number;
  minHeight: number;
  maxHeight: number;
  maxWidth: number;
};

/**
 * Three sizes: the map tile, the detail view and the credits entry. The
 * floors are what keep a wide wordmark readable: on a tile every mark
 * draws at least 10 px high (Apptronik, 7.4 px in the old tile, draws 10.8 px)
 * and fits a desktop tile (143 px wide at 1280 px); narrower phone tiles
 * scale the mark down whole.
 */
export const MARK_PRESETS: Readonly<Record<MarkPreset, PresetSize>> = {
  table: { area: 360, minHeight: 10, maxHeight: 16, maxWidth: 62 },
  tile: { area: 680, minHeight: 10.5, maxHeight: 18, maxWidth: 132 },
  sheet: { area: 2200, minHeight: 16, maxHeight: 36, maxWidth: 240 },
  credits: { area: 5200, minHeight: 24, maxHeight: 56, maxWidth: 300 },
};

/**
 * Optical weight. A mark's ink is the share of its artwork box it fills;
 * the area it is drawn at is scaled by the square root of INK_REFERENCE
 * over that share, within INK_WEIGHT, so a hairline wordmark grows a
 * little and a solid slab shrinks a little (a heavy mark's height cap
 * shrinks with it), and the grid reads even.
 */
export const INK_REFERENCE = 0.33;
export const INK_WEIGHT = { min: 0.75, max: 1.45 } as const;

/**
 * The fill at which a mask stops being a mark and reads as a block: a file
 * with an opaque background, or a badge whose meaning is its internal
 * colour, draws as one solid shape. No drawn mark may reach it.
 */
export const BLOCK_FILL = 0.88;

export type MarkGeometry = {
  /** The drawn artwork box. */
  box: { width: number; height: number };
  /** The file's full box inside it, relative to the artwork box's corner. */
  image: { left: number; top: number; width: number; height: number };
};

const round = (value: number) => Math.round(value * 100) / 100;

/** Width over height of the artwork itself. */
export function markRatio(asset: CompanyLogoAsset, placement: MarkPlacement | undefined): number {
  const box = placement?.box ?? [0, 0, 1, 1];
  return ((box[2] - box[0]) * asset.width) / ((box[3] - box[1]) * asset.height);
}

/** The factor a mark's area is scaled by for its ink (1 when unmeasured). */
export function inkWeight(placement: MarkPlacement | undefined): number {
  if (!placement || !(placement.ink > 0)) return 1;
  const weight = Math.sqrt(INK_REFERENCE / placement.ink);
  return Math.min(INK_WEIGHT.max, Math.max(INK_WEIGHT.min, weight));
}

/**
 * The artwork box and file box for one mark at one preset. The artwork box
 * gets the preset's area, weighted by its ink, at its own ratio, clamped to
 * the height range and then to the width cap; the file is scaled and
 * offset so the artwork box fills the drawn box exactly.
 */
export function markGeometry(
  asset: CompanyLogoAsset,
  placement: MarkPlacement | undefined,
  preset: MarkPreset,
): MarkGeometry {
  const size = MARK_PRESETS[preset];
  const ratio = markRatio(asset, placement);
  const weight = inkWeight(placement);
  const area = size.area * weight;
  // A dense compact mark meets the height cap before its weight can shrink
  // it, so the cap itself shrinks with the weight (never below the floor).
  const maxHeight = Math.max(size.minHeight, size.maxHeight * Math.min(1, Math.sqrt(weight)));
  let height = Math.min(maxHeight, Math.max(size.minHeight, Math.sqrt(area / ratio)));
  let width = height * ratio;
  if (width > size.maxWidth) {
    width = size.maxWidth;
    height = width / ratio;
  }
  const box = placement?.box ?? [0, 0, 1, 1];
  const imageWidth = width / (box[2] - box[0]);
  const imageHeight = height / (box[3] - box[1]);
  return {
    box: { width: round(width), height: round(height) },
    image: {
      left: round(-box[0] * imageWidth),
      top: round(-box[1] * imageHeight),
      width: round(imageWidth),
      height: round(imageHeight),
    },
  };
}
