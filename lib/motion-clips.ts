/**
 * Generated from motion-clips.json by scripts/generate-motion-clips.ts.
 * Do not edit: change motion-clips.json and regenerate.
 */

export type MotionClipStatus =
  | 'schematic'
  | 'authored'
  | 'toy'
  | 'illustrative'
  | 'not measured';

export interface MotionClipBeat {
  caption: string;
  durationMs: number;
}

export interface MotionClipFiles {
  webm: string;
  mp4: string;
  poster: string;
  vtt: string;
  text: string;
}

export interface MotionClip {
  id: string;
  /** The clip's name, used for its region label and transcript. */
  title: string;
  /** The technical name above the headline, six words or fewer. */
  kicker: string;
  /** The takeaway in plain words, ten or fewer. */
  headline: string;
  /** The article route the clip is mounted on. */
  route: string;
  /** One visible sentence under the stage naming what the clip teaches. */
  teaches: string;
  status: MotionClipStatus;
  statusNote: string;
  /** Intrinsic stage size; the mount keeps this aspect at every width. */
  width: number;
  height: number;
  durationMs: number;
  beats: MotionClipBeat[];
  /** The paragraphs of the "How this was made" fold. */
  method: string[];
  textAlternative: string;
  files: MotionClipFiles;
}

/** The per-file ceiling for every shipped clip artifact, in bytes. */
export const MOTION_CLIP_BUDGET_BYTES = 3145728;

/** Every registered clip, keyed by id. */
export const MOTION_CLIPS: Record<string, MotionClip> = {
  'kalman-episode': {
    id: 'kalman-episode',
    title: "One Kalman filter, a whole run",
    kicker: "Kalman filter, a whole run",
    headline: "The filter keeps tracking, but grows less sure without readings",
    route: '/classical/state-estimation',
    teaches: "The filter mixes a motion prediction with sensor readings to track the object. When readings stop, its widening band shows growing uncertainty.",
    status: 'illustrative',
    statusNote: "Illustrative: a simulated run, not measured on hardware.",
    width: 1280,
    height: 720,
    durationMs: 16000,
    beats: [
    { caption: "The dashed line marks the object's true position over time.", durationMs: 3000 },
    { caption: "Dots are noisy sensor readings, and some are missing.", durationMs: 3000 },
    { caption: "The filter's estimate, the solid line, stays close to the true position, and the shaded band shows how unsure it is.", durationMs: 6500 },
    { caption: "Without readings, the filter grows less sure and its band widens.", durationMs: 3500 },
    ],
    method: [
      "A seeded toy simulation (seed 1): an object drifts along a line, and a position sensor reads it with random noise and misses about one step in five. The clip shows 240 steps of that run, steps 300 to 540, with time running left to right and position up and down.",
      "Each step has two halves, which Kalman filters call predict and update: predicting where the object moved widens the band, and a reading, when one arrives, narrows it.",
      "The band spans two standard deviations either side of the filter's estimate, about 95% of its belief. The filter's noise settings match the simulation: process noise 0.20, reading noise 1.00.",
      "The note and its arrow mark steps 436 to 439, the longest run of missing readings in the simulation: four in a row, with that stretch of the band tinted in the note's color. By the fourth missing step the band is three times as wide as at the last reading before the gap, and it narrows when the next reading arrives.",
      "The clip is rendered offline from the same filter code as the scene above. It is silent; its captions and the transcript carry the words.",
    ],
    textAlternative: "Illustrative cinematic clip, 16 seconds: one Kalman filter over a whole run of 240 steps, with time running left to right and position up and down. Labels name each mark. An object moves back and forth; a dashed line marks its true position. A noisy sensor reports the object's position as scattered dots, and about one time in five it reports nothing. The filter's estimate, a solid line, stays close to the true position, and a shaded band around it shows how unsure the filter is: a wider band means less sure. A note reads: no readings, the filter grows less sure. Its arrow points at the band's widest stretch, tinted in the note's color, where four readings in a row are missing and the band grows to three times its width; the next reading narrows it again. In filter terms, each predict step widens the band and each update with a reading narrows it. Simulated run, not measured on hardware.",
    files: {
      "webm": "/clips/kalman-episode.webm",
      "mp4": "/clips/kalman-episode.mp4",
      "poster": "/clips/kalman-episode.png",
      "vtt": "/clips/kalman-episode.vtt",
      "text": "/clips/kalman-episode.txt"
    },
  },
  'latent-search': {
    id: 'latent-search',
    title: "How the planner searches for one move",
    kicker: "Planning by narrowing guesses",
    headline: "Each search shrinks many guesses to one move",
    route: '/world-models/jepa',
    teaches: "With only a goal photo to aim at, a robot can find its next move by imagining many results and keeping the best.",
    status: 'illustrative',
    statusNote: "Illustrative: a simulated toy search, not measured on hardware.",
    width: 1280,
    height: 720,
    durationMs: 20000,
    beats: [
    { caption: "Each dot is a guess: where one possible move would put the gripper.", durationMs: 4000 },
    { caption: "The planner imagines each result and keeps the ten that best match the goal photo.", durationMs: 5000 },
    { caption: "It guesses again around the best ones until one move remains, the blue dot.", durationMs: 4400 },
    { caption: "The arm makes that move, looks again and starts a new search from there, reaching the goal in three moves.", durationMs: 6600 },
    ],
    method: [
      "A seeded toy simulation (seed 1). The gripper is a point above a table, seen from the side. Its features are 48 fixed random curves of that point, standing in for a trained encoder's summary of a camera image. The predictor uses the same curves with slightly wrong weights, so its imagined results carry a small error. In this toy a closer feature match nearly always means a place closer to the goal. A trained model does not guarantee that.",
      "Each search runs ten rounds of 80 guesses. A guess scores the average absolute difference between its imagined features and the goal photo's. The ten best set the center and spread of the next round's guesses. No move may exceed 7.5 centimeters, and guesses that would end in the cup or too close to the table are drawn again.",
      "The final center becomes the move, and the arm carries it out exactly. In this run the cloud shrinks in every round of all three searches; another run could differ. After three moves the gripper stops within one millimeter of its place in the goal photo. Dot size shows the score, scaled within each round so the closest match is biggest. The arm, gripper and cup are not to scale. The last picture brings back 40 guesses each from rounds one, two and four of every search, with later rounds darker.",
      "The procedure follows the V-JEPA 2-AC paper, which draws 800 guesses a round for ten rounds, keeps the top ten, limits each move to about 13 centimeters, then carries out the first action and plans again. The paper searches over the arm's real three-dimensional motion with a trained network. This toy says nothing about its success rate.",
      "The clip shows all ten rounds of the first search. In the later searches it skips from round four to the chosen move, because the cloud is already about as small as a dot. It is silent; its captions and the transcript carry the words.",
    ],
    textAlternative: "Illustrative clip, 20 seconds: a robot gripper searches for its moves above a table, seen from the side. A cup stands to the right. Eighty dots scatter around the gripper, each one a place a possible move would put it. A photo frame labeled goal photo appears around the cup, with a dashed gripper just above the cup showing where the gripper should end up. The dots change size: a bigger dot means the imagined result, compared as features, a compact summary of the picture, is a closer match to the goal photo. The ten best stay and the rest disappear. New guesses spread out around those ten, the best are kept again, and over ten rounds the cloud shrinks to a single blue dot. The photo frame fades, leaving the dashed gripper as the goal, and the arm makes that move along an arrow. It looks again and searches from its new place, then does so once more, and its third move brings the gripper onto the dashed outline. The label there changes from goal to goal reached. In the final picture the guesses return as three clouds, each closing on the blue dot its search ended on, with the note: each search shrank many guesses to one move. Simulated toy search, not measured on hardware.",
    files: {
      "webm": "/clips/latent-search.webm",
      "mp4": "/clips/latent-search.mp4",
      "poster": "/clips/latent-search.png",
      "vtt": "/clips/latent-search.vtt",
      "text": "/clips/latent-search.txt"
    },
  },
  'chunk-blending': {
    id: 'chunk-blending',
    title: "Overlapping plans, switched or averaged",
    kicker: "Joining a robot's plans",
    headline: "Averaging overlapping plans smooths the motion but delays the catch-up",
    route: '/manipulation/action-chunking',
    teaches: "A robot that plans many moves at once must join its plans, and the way it joins them trades smooth motion against catching up fast.",
    status: 'illustrative',
    statusNote: "Illustrative: a simulated run, not measured on hardware.",
    width: 1280,
    height: 720,
    durationMs: 18000,
    beats: [
    { caption: "The robot plans 12 moves, runs six, then plans again.", durationMs: 3200 },
    { caption: "It switches to a new plan every six moves, and jumps.", durationMs: 3600 },
    { caption: "Averaging replans at every move and takes the mean of overlapping plans, so the path is much smoother.", durationMs: 5700 },
    { caption: "When the target drops, averaging starts down first but arrives last, because plans made earlier still count.", durationMs: 5500 },
    ],
    method: [
      "A seeded toy simulation of a gripper moving left to right at a steady pace while a policy plans its height. Each plan covers the next 12 moves and copies the target path with a random height error (standard deviation 1.1 cm) and a random tilt (0.07 cm per move). Seed 7 was picked as a clear, typical run: switching's largest jump is about four times averaging's, close to the median of 1,000 seeds.",
      "Both runs draw on the same plans. Switching runs six moves of a plan and then takes the newest one. Averaging plans at every move and combines the 12 plans that cover it. Before the drop, the largest move up or down between two steps is 2.4 cm when switching and 0.6 cm when averaging.",
      "The target drops 8 cm midway between two of the switching robot's plans. Averaging starts down at once but needs 8 moves to come within 2 cm of the target. Switching waits for its next plan and is there after 3. That lead depends on replanning every six moves: when all 12 moves of a plan are executed, switching can take up to 11 moves to catch up, longer than averaging's 8 or 9.",
      "The averaging follows ACT's temporal ensembling: the oldest plan has the largest weight, and each newer plan weighs about 1% less than the one before, so across 12 plans it is close to a plain average. ACT's own plans are longer. The gripper here goes exactly where the plan says; a real arm would round off the jumps.",
      "The clip is rendered offline. It is silent; its captions and the transcript carry the words.",
    ],
    textAlternative: "Illustrative clip, 18 seconds: a two-finger gripper moves left to right and tries to follow a dashed target path. A thin arrow, the first plan, shows its next 12 moves. After six moves a next plan appears, higher than the first. The gripper switches to it and its solid path jumps up. It jumps again at every new plan, three times in all, and a note reads: a jump at every new plan. The path is then cleared and 12 overlapping plans appear. For one moment, their 12 predicted heights are dots that slide together into a single blue dot, their average. The gripper sets off again and follows the averages through that dot, and the switched path returns in gray behind it, far more jagged, with a label for each. Last, two runs share the frame, switching above and averaging below, and the target drops sharply in both. The averaging path starts down first but only slopes, and it arrives last. The switching path waits for its next plan, then falls to the new height in one step. Thin blue arrows show plans made before the drop still running at the old height, and a note reads: old plans still count. Labels sum up the runs: switching is jerky and catches up sooner, averaging is smooth and catches up later. Simulated run, not measured on hardware.",
    files: {
      "webm": "/clips/chunk-blending.webm",
      "mp4": "/clips/chunk-blending.mp4",
      "poster": "/clips/chunk-blending.png",
      "vtt": "/clips/chunk-blending.vtt",
      "text": "/clips/chunk-blending.txt"
    },
  },
  'grip-signals': {
    id: 'grip-signals',
    title: "One squeeze, three recordings",
    kicker: "Three rigs, one squeeze",
    headline: "Fingers nearly stop just as the squeeze begins",
    route: '/data-hardware/teleop-rigs',
    teaches: "A policy learns only from what the rig recorded, and these rigs record grip force as a hint at best.",
    status: 'illustrative',
    statusNote: "Illustrative: a simulated grip, not measured on hardware.",
    width: 1280,
    height: 720,
    durationMs: 20000,
    beats: [
    { caption: "A hand reaches for a cup, closes, squeezes and lifts, while the shaded area shows its grip force.", durationMs: 5500 },
    { caption: "Three rigs record the same grip, and their lines agree until the fingers touch.", durationMs: 4500 },
    { caption: "In the squeeze the fingers nearly stop, so the solid lines do too.", durationMs: 4000 },
    { caption: "The dashed line, from the leader arm only, kept closing.", durationMs: 3000 },
    { caption: "The gap hints at grip force, which none measures directly.", durationMs: 3000 },
    ],
    method: [
      "A seeded toy simulation (seed 1) of one demonstration. One idealized grip stands in for all three rigs. The hand reaches along a smooth path, closes from 80 mm to a 55 mm cup, squeezes and lifts. The jaw follows the opening the hand asks for through a spring and a damper, and a stiff spring stands in for the cup. Contact force and gap come from the same equations.",
      "During the hold the simulated grip force is about 15 newtons. The leader arm's gap is then about 20 mm, the handheld's opening has crept in by about 4 to 5 mm, and the tracked fingertips have moved less than their 0.8 mm tracking noise. The three rows share one scale. The stiffness and noise values are chosen for illustration, and the force from lifting the cup is left out.",
      "The leader arm follows ALOHA, whose authors use the leader's joint positions as actions because the difference from the follower implicitly sets the force. The clip shows only the gripper opening. ALOHA's recording code also saves motor effort, which the clip leaves out.",
      "The handheld gripper follows UMI: a camera films the scene and markers on the fingers give the opening. Its authors note that the soft fingers bend, so the opening carries an implicit trace of grip force.",
      "The hand tracking follows EgoDex: an Apple Vision Pro headset tracks bare hands, with no robot. A headset that drives a real robot, as in DROID, would record a commanded and a measured gripper position too. All three rigs also record video and the path of the arm or hand, which the clip leaves out. The clip is silent; its captions and the transcript carry the words.",
    ],
    textAlternative: "Illustrative clip, 20 seconds: one squeeze as three rigs record it. A hand reaches down to a cup, closes its fingers, squeezes and lifts, while a shaded area shows the grip force rising from zero and then holding. The same grip then replays in a small top row, above three rows headed finger opening, each with a small drawing and a line: a leader arm, a handheld gripper, and hand tracking, drawn as a headset. All the lines fall together until the fingers touch the cup, which a dashed upright marks. Then the squeeze begins. The hand tracking line goes flat apart from tracking noise, and the handheld's line creeps in only slightly as its soft fingers bend. The leader arm has two lines: the solid line, labeled reached, goes flat, while the dashed line, labeled asked, keeps closing. The space between them is tinted blue, with a note: gap hints at force. Beside the force area a label reads: no force sensor. Simulated grip, not measured on hardware.",
    files: {
      "webm": "/clips/grip-signals.webm",
      "mp4": "/clips/grip-signals.mp4",
      "poster": "/clips/grip-signals.png",
      "vtt": "/clips/grip-signals.vtt",
      "text": "/clips/grip-signals.txt"
    },
  },
  'foot-slip': {
    id: 'foot-slip',
    title: "Why a copied walk moves the planted foot",
    kicker: "Motion retargeting, one planted foot",
    headline: "Copy a walk onto shorter legs and the foot slides",
    route: '/rl-sim2real/motion-retargeting',
    teaches: "A robot trains to follow the copied walk, so a foot that slides there becomes an error its controller must correct.",
    status: 'illustrative',
    statusNote: "Illustrative: a walk written by hand, not motion capture and not measured on hardware.",
    width: 1280,
    height: 720,
    durationMs: 17500,
    beats: [
    { caption: "A person walks, and each planted foot stays put, leaving one clean footprint.", durationMs: 4500 },
    { caption: "The robot's legs are about a quarter shorter.", durationMs: 3000 },
    { caption: "The robot copies the leg angles, and its planted foot drifts 20 cm, the blue strip.", durationMs: 5000 },
    { caption: "The second robot takes shorter steps and holds each planted foot, so its footprint stays clean.", durationMs: 5000 },
    ],
    method: [
      "A toy walk seen from the side, written by hand with fixed timings and no random numbers. It is not motion capture. The person is 1.75 m tall and takes 67 cm steps at 4.4 km/h, played in slow motion, three times slower. The planted foot rolls over a fixed heel, lies flat, then rolls over a fixed ball, and inverse kinematics finds the leg angles that reach it.",
      "The robot is about the size of a Unitree G1: 33.7 cm from hip to knee and 30 cm from knee to ankle, read from the maker's simulation model. Its trunk, head and arms are only drawn.",
      "In the copied walk the robot takes the person's thigh, shin and foot angles and the person's forward travel. The third part opens with a short step-off from standing, which is not part of the measured walk. The robot's hips move up or down until the lowest point of its feet touches the floor. The blue strip is as long as the foot's forward drift from landing to lift-off. For the first 7 cm the foot floats, by up to 2 cm, because the other foot is lower. It slides on the floor for the other 13 cm.",
      "In the held walk the hip path shrinks to the ratio of leg lengths and each planted foot must stay where it lands. Its knees then bend up to 17 degrees more or less than the person's.",
      "Published methods solve the whole body at once. GMR scales the forward travel by one factor, which its authors call crucial for avoiding foot sliding. OmniRetarget makes a still planted foot a hard constraint in its optimizer. The clip shows both ideas in a flat toy and runs neither method. It is silent; its captions and the transcript carry the words.",
    ],
    textAlternative: "Illustrative clip, 17.5 seconds, in slow motion: walkers on one floor, seen from the side, with footprints drawn under the floor line. First a person walks alone. The near foot lands, stays exactly where it landed while the body passes over it, and lifts off, leaving one clean footprint labeled stays put. Then the person stands beside a robot. Lines from hip to ankle measure 86 cm on the person and 64 cm on the robot. Both walk together: the robot copies the person's leg angles and forward travel. The robot's near foot should also stand still, but it drifts forward from landing to lift-off, floating just above the floor at first and then sliding on it. A blue strip grows from its footprint and ends 20 cm long, longer than the footprint itself. Last, a second robot of the same size takes steps scaled to its shorter legs and keeps each planted foot still. Its footprint is clean and labeled stays put, beside the first robot's blue strip. Toy simulation, not measured on hardware.",
    files: {
      "webm": "/clips/foot-slip.webm",
      "mp4": "/clips/foot-slip.mp4",
      "poster": "/clips/foot-slip.png",
      "vtt": "/clips/foot-slip.vtt",
      "text": "/clips/foot-slip.txt"
    },
  },
  'loop-map': {
    id: 'loop-map',
    title: "How one recognized door straightens a whole map",
    kicker: "Loop closure, a whole drive",
    headline: "One recognized door pulls a bent map straight",
    route: '/classical/slam-and-localization',
    teaches: "Small errors add up as a robot drives, and seeing one known place again pulls the whole map back into line.",
    status: 'illustrative',
    statusNote: "Illustrative: a simulated drive, not measured on hardware.",
    width: 1280,
    height: 720,
    durationMs: 19900,
    beats: [
    { caption: "Seen from above, a robot maps a ring of corridors.", durationMs: 3400 },
    { caption: "It measures each turn a little short, so its map and where it thinks it is drift off the real walls.", durationMs: 6500 },
    { caption: "Back at the start, it draws the same door again, more than two meters away.", durationMs: 4600 },
    { caption: "Once it recognizes the door, it closes the gap, and the whole map straightens.", durationMs: 5400 },
    ],
    method: [
      "A seeded simulation (seed 5). The robot drives once around a building 24 meters long and passes its start again, 63 meters in all. The clip plays the drive about six times faster than a robot rolling at one meter a second.",
      "The robot tracks itself by its wheels alone. Every turn is measured 5 percent short, with small random errors in heading and distance on top. Each dot is the end of one ray from its lidar, a laser scanner. The dots, the robot and its path are all drawn where the robot believes they are, so it seems to drive through the real walls. It is drawn about twice life size. Many real systems also match each scan to earlier ones, so they drift more slowly.",
      "On its second pass the robot measures its place against the door it has already mapped. A pose graph holds every place the robot passed, joined by the steps it measured. The door adds one more link, and least squares then moves the places until the links fit together as well as they can. The picture passes through 20 solved graphs, each with the door's link closed a little further. Before the correction the map draws the two sightings of the door 2.4 meters apart, and after it about 4 centimeters apart.",
      "The map comes back this closely because the simulated error sits in the turns, where the solver expects it. The robot's average position error falls from 1.4 meters to 5 centimeters. When the solver doubts every step equally, the same door still closes the gap, but the average error stays near half a meter and places end up as much as a meter off. Closing a loop makes a map agree with itself, which is not the same as making it true.",
      "The clip takes for granted that the robot recognizes the right door. A false match would bend the map instead. It is silent; its captions and the transcript carry the words.",
    ],
    textAlternative: "Illustrative clip, 19.9 seconds: a floor plan of a ring of corridors around a closed block, seen from above, with the real walls drawn as dashed lines. A round robot starts at the lower left, beside a door into the block, and drives counterclockwise. A gray patch around it shows what it sees, and dots mark the walls of its own map. The robot and its path are drawn where it believes it is. At first the dots lie on the dashed lines. After each corner the map and the robot turn further away from the real walls. Back at the start, the map draws the same door a second time, up and to the left of the first. Both doors turn blue, joined by a line marked 2.4 m apart. The line then shrinks to nothing and the map straightens with it, until the dots lie on the real walls all the way round. A note under the map's name reads: fixed by one door. The old bent map stays behind in pale gray, marked before. Simulated drive, not measured on hardware.",
    files: {
      "webm": "/clips/loop-map.webm",
      "mp4": "/clips/loop-map.mp4",
      "poster": "/clips/loop-map.png",
      "vtt": "/clips/loop-map.vtt",
      "text": "/clips/loop-map.txt"
    },
  },
  'spiral-search': {
    id: 'spiral-search',
    title: "How a robot finds a hole by feel",
    kicker: "Compliant insertion, one peg",
    headline: "A light push and a growing spiral find the hole",
    route: '/manipulation/contact-rich-assembly',
    teaches: "By pressing lightly and sliding in a spiral, a robot can find a hole it missed, but the search grows fast with the error.",
    status: 'illustrative',
    statusNote: "Illustrative: a simulated search, not measured on hardware.",
    width: 1280,
    height: 720,
    durationMs: 19800,
    beats: [
    { caption: "The robot's aim is 2 millimeters off, so the peg lands beside the hole.", durationMs: 4400 },
    { caption: "Instead of pushing harder, the arm presses lightly and slides the peg in a growing spiral.", durationMs: 5400 },
    { caption: "Once the whole peg is over the hole, it drops in.", durationMs: 3800 },
    { caption: "Two searches from above: twice the error takes about four times the path.", durationMs: 6200 },
    ],
    method: [
      "A simulated search, with no random numbers. The peg is 1 millimeter wide and the hole 1.5, drawn to one scale with the board and the spiral. The gripper is drawn small.",
      "The peg follows an Archimedean spiral at a constant speed, and the blue line is the path of its center. Its turns are half a millimeter apart, the same as the gap between peg and hole, so no turn can step over the place where the peg fits. The NIST test cited in this guide spaced its spiral the same way. The board holds the peg up as long as any part of it rests on the rim. The whole peg is over the hole once the two centers are within a quarter of a millimeter.",
      "A search covers an area, so its path grows with the square of the error. The exact length depends on which way the hole lies. The clip shows one direction, with paths of 6.2 and 25.1 millimeters. The averages over every direction are 6.4 and 25.2 millimeters. A tighter fit also needs closer turns: half the gap doubles the path.",
      "In the NIST test the average time to align and insert the peg grew faster than this path, from 7 to 37 seconds, when the typical position error doubled from 1 to 2 millimeters. The drop follows a damped spring, shown at about half speed. The simulation leaves out friction and tilt, so it says nothing about how often a real insertion works. It is silent; its captions and the transcript carry the words.",
    ],
    textAlternative: "Illustrative clip, 19.8 seconds: a robot gripper holds a thin peg over a board with one round hole, seen from the front and a little above. The gripper lowers the peg, which lands on the board to the left of the hole, with a measure between them marked 2 mm off. An arrow labeled light push points down beside the gripper, and the peg slides over the board in a growing spiral, leaving a blue line of evenly spaced turns. After four turns the whole peg is over the hole and drops in, and the gripper opens and leaves. Then the view tips up until it looks straight down on two boards side by side, with the peg as a white circle and the hole as a black one. On the left the aim is 1 mm off, on the right 2 mm off. Both pegs search at the same speed. The left one drops in after 6 mm of searching, the right one after 25 mm. Simulated search, not measured on hardware.",
    files: {
      "webm": "/clips/spiral-search.webm",
      "mp4": "/clips/spiral-search.mp4",
      "poster": "/clips/spiral-search.png",
      "vtt": "/clips/spiral-search.vtt",
      "text": "/clips/spiral-search.txt"
    },
  },
};

export function getMotionClip(id: string): MotionClip {
  const clip = MOTION_CLIPS[id];
  if (!clip) {
    throw new Error(
      `Unknown motion clip '${id}'. Registered: ${Object.keys(MOTION_CLIPS).join(', ')}.`,
    );
  }
  return clip;
}

/** Every file over the budget, in the order given. At-budget passes. */
export function clipBudgetViolations(
  files: ReadonlyArray<{ path: string; bytes: number }>,
): Array<{ path: string; bytes: number; budgetBytes: number }> {
  return files
    .filter((file) => file.bytes > MOTION_CLIP_BUDGET_BYTES)
    .map((file) => ({
      path: file.path,
      bytes: file.bytes,
      budgetBytes: MOTION_CLIP_BUDGET_BYTES,
    }));
}
