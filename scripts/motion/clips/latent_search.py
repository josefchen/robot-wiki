"""Cinematic clip: a planner finds each move by guessing and narrowing.

Every place on screen comes from scripts/motion/data/latent-search.json,
the seeded toy search scripts/motion/export-latent-search.ts exports: three
searches of ten rounds, eighty guesses a round, the ten best kept. Colours,
fonts and sizes come from motion_theme through clip_kit, and the beat
durations from motion-clips.json.

The table is seen from the side, with the arm reaching in from above so the
clouds of guesses stay clear of it, and the words sit on the table's front,
below every mark. A dot is a place one guessed move would put the gripper's
fingertips. Its size is its score: bigger means the imagined features are
closer to the goal photo's. The dashed gripper is where the goal photo shows
the gripper. The gripper, arm and cup are not to scale; the dots, the moves
and the goal share one true scale.
"""

import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))

import clip_kit as kit  # noqa: E402
import motion_theme as theme  # noqa: E402
from clip_stage import CLEARANCE, EDGE, ClipScene, half_height, load_data, point  # noqa: E402

from manim import (  # noqa: E402
    ArcBetweenPoints,
    Circle,
    Create,
    FadeIn,
    FadeOut,
    Line,
    VGroup,
    ValueTracker,
    always_redraw,
)

# Layout in stage px, origin at the centre, y up.
TABLE = -22
START_X = -80
PX_PER_CM = 5.9
NOTE_BASELINE = -38
# The gripper, measured from the point midway between its fingertips.
# The right finger, from palm to tip and back: out, down and in, like a claw.
FINGER = [(3, 15), (8, 15), (12, 9), (8.5, 0), (5.5, 0), (8, 8.5)]
PALM_BOTTOM = 14
PALM = (17, 5)
WRIST = 27
# The arm: a shoulder above the frame and two links, posed by the usual
# two-link geometry with the elbow to the left.
SHOULDER = (-60, 150)
UPPER_ARM = 92
FOREARM = 88
ARM_WIDTH = 9
JOINT = 5.5
CUP_HEIGHT = 18
CUP_TOP = 15
CUP_FOOT = 11
# The goal photo: a print with a border, round the goal gripper and the cup.
PHOTO_HALF_WIDTH = 20
PHOTO_TOP = 39
PHOTO_BORDER = 3
# Dot radii for the worst and the best score of a round.
SMALLEST = 0.8
BIGGEST = 2.4
DOT_OPACITY = 0.75
# The last picture brings back the first PAST_DOTS guesses of three rounds of
# every search, enough to show each cloud closing on its blue dot.
PAST_DOTS = 40
PAST_OPACITY = {1: 0.25, 2: 0.4, 4: 0.55}
# The gripper's reach to the side of its fingertips' midpoint, and some air.
HAND_CLEAR = 15

# Seconds for each round after the first: the guesses spread, then the
# weaker ones go. From round five a cloud is about as small as a dot, so
# the first search only ticks through those rounds and the later searches,
# whose pace ends there, go straight to the move.
SLOW = [(0.6, 0.4), (0.5, 0.3), (0.4, 0.2)] + [(0.2, 0)] + [(0.1, 0)] * 5
QUICK_START = 0.4
QUICK = [(0.2, 0), (0.2, 0), (0.2, 0)]


def _stage(place):
    """Stage px of a place given in cm along and above the table."""
    return START_X + PX_PER_CM * place[0], TABLE + PX_PER_CM * place[1]


def _outline(corners):
    """A closed solid outline filled with the paper, so it hides what is behind."""
    shape = kit.trace([point(*c) for c in [*corners, corners[0]]], "trace", "state")
    return shape.set_fill(theme.STAGE_BACKGROUND, opacity=1)


def _bar(x, bottom, width, height):
    half = width / 2
    return [(x - half, bottom), (x + half, bottom), (x + half, bottom + height), (x - half, bottom + height)]


def _limb(start, end):
    """A round-ended link between two joints."""
    angle = math.atan2(end[1] - start[1], end[0] - start[0])
    radius = ARM_WIDTH / 2
    steps = [math.pi * i / 10 for i in range(11)]
    corners = [
        (start[0] + radius * math.cos(angle + math.pi / 2 + s), start[1] + radius * math.sin(angle + math.pi / 2 + s))
        for s in steps
    ] + [
        (end[0] + radius * math.cos(angle - math.pi / 2 + s), end[1] + radius * math.sin(angle - math.pi / 2 + s))
        for s in steps
    ]
    return _outline(corners)


def _joint(at):
    circle = Circle(radius=kit.units(JOINT)).move_to(point(*at))
    return kit.stroke(circle, "trace", "state").set_fill(theme.STAGE_BACKGROUND, opacity=1)


def _hand(x, y):
    """The two-finger gripper's outlines, fingertips at (x, y)."""
    top = PALM_BOTTOM + PALM[1]
    return [
        _bar(x, y + top, ARM_WIDTH - 2, WRIST - top),
        [(x + dx, y + dy) for dx, dy in FINGER],
        [(x - dx, y + dy) for dx, dy in FINGER],
        _bar(x, y + PALM_BOTTOM, *PALM),
    ]


def _elbow(wrist):
    dx, dy = wrist[0] - SHOULDER[0], wrist[1] - SHOULDER[1]
    reach = math.hypot(dx, dy)
    assert abs(UPPER_ARM - FOREARM) < reach < UPPER_ARM + FOREARM, "the arm cannot reach"
    bend = math.acos((UPPER_ARM**2 + reach**2 - FOREARM**2) / (2 * UPPER_ARM * reach))
    angle = math.atan2(dy, dx) - bend
    return SHOULDER[0] + UPPER_ARM * math.cos(angle), SHOULDER[1] + UPPER_ARM * math.sin(angle)


def _robot(x, y):
    wrist = (x, y + WRIST)
    elbow = _elbow(wrist)
    return VGroup(
        *(_outline(part) for part in _hand(x, y)),
        _limb(SHOULDER, elbow), _limb(elbow, wrist), _joint(elbow), _joint(wrist),
    )


def _goal(x, y):
    """The gripper's place in the goal photo: its outline as one dashed line."""
    top = PALM_BOTTOM + PALM[1]
    half, stem = PALM[0] / 2, (ARM_WIDTH - 2) / 2
    # Down the right side from the stem, round the finger and up to the
    # middle of the palm's underside; the left side mirrors it.
    right = [(stem, WRIST), (stem, top), (half, top), (half, PALM_BOTTOM), *FINGER[2:], (FINGER[0][0], PALM_BOTTOM)]
    corners = [(dx, y + dy) for dx, dy in right] + [(-dx, y + dy) for dx, dy in reversed(right)]
    return kit.dashed(kit.trace([point(x + dx, dy) for dx, dy in corners], "trace", "secondary"))


def _photo(x):
    """The goal photo's edge and border, standing on the table."""
    frames = [_bar(x, TABLE - b, 2 * (PHOTO_HALF_WIDTH + b), PHOTO_TOP - TABLE + 2 * b) for b in (0, PHOTO_BORDER)]
    return VGroup(*(kit.structure(kit.trace([point(*c) for c in [*f, f[0]]], "structure", "state")) for f in frames))


def _cup(x):
    top = TABLE + CUP_HEIGHT
    body = _outline([(x - CUP_FOOT / 2, TABLE), (x + CUP_FOOT / 2, TABLE), (x + CUP_TOP / 2, top), (x - CUP_TOP / 2, top)])
    handle = ArcBetweenPoints(point(x + 6, TABLE + 5), point(x + 7, TABLE + 14), angle=math.pi * 1.1)
    return VGroup(kit.stroke(handle, "trace", "state"), body)


def _dot(at, radius, tone="measurement", opacity=DOT_OPACITY):
    dot = kit.marker(point(*at), tone)
    return dot.scale(radius / theme.MARKER_RADIUS_PX["single"]).set_opacity(opacity)


def _radii(scores):
    """Dot radii: the round's best score is biggest, its worst smallest."""
    best, worst = min(scores), max(scores)
    return [BIGGEST - (BIGGEST - SMALLEST) * (s - best) / (worst - best) for s in scores]


def _scored(guesses):
    """A round's dots at their guessed places, sized by score."""
    return [_dot(_stage(g), r) for g, r in zip(guesses["guesses"], _radii(guesses["scores"]))]


class LatentSearch(ClipScene):
    clip_id = "latent-search"

    def run(self):
        data = load_data(self.clip_id)
        searches = data["searches"]
        start, goal = _stage(data["start"]), _stage(data["goal"])

        self.track_x, self.track_y = ValueTracker(start[0]), ValueTracker(start[1])
        self.note = None
        self.count = None
        self.last_arrow = None

        table = kit.structure(Line(point(-EDGE, TABLE), point(EDGE, TABLE)))
        cup = _cup(goal[0])
        ghost = _goal(*goal)
        photo = _photo(goal[0])
        photo_right = goal[0] + PHOTO_HALF_WIDTH + PHOTO_BORDER
        goal_label, goal_place, reached = (
            kit.place(kit.text(words, tone="secondary"), photo_right + CLEARANCE + 2, PHOTO_TOP - 9, edge=-1)
            for words in ("goal photo", "goal", "goal reached")
        )
        robot = always_redraw(lambda: _robot(self.track_x.get_value(), self.track_y.get_value()).set_z_index(-2))
        for part in (cup, photo, ghost):
            part.set_z_index(-3)

        # ---- beat 1: the gripper and its first guesses --------------------
        self.ease(FadeIn(table), FadeIn(cup), FadeIn(robot), run_time=0.5)
        first = searches[0]["rounds"][0]
        plain = [_dot(_stage(g), (SMALLEST + BIGGEST) / 2) for g in first["guesses"]]
        self.say("Each dot is one guessed move")
        self.scatter(plain, start, theme.BEAT)
        self.end_beat()

        # ---- beat 2: score every guess by the goal photo, keep ten --------
        self.ease(FadeIn(photo), FadeIn(ghost), FadeIn(goal_label), run_time=theme.BEAT_SHORT)
        self.wait(0.5)
        self.say("Bigger dot: a closer match to the photo")
        self.ease(*(dot.animate.become(new) for dot, new in zip(plain, _scored(first))), run_time=1.0)
        self.wait(0.7)
        kept = self.drop_rest(plain, first, 0.7)
        self.end_beat()

        # ---- beat 3: guess again around the best, round after round -------
        self.say("Guess again around the best ones")
        move = self.narrow(searches[0], kept, SLOW, count=True)
        self.end_beat()

        # ---- beat 4: move, look again, search again, to the goal ----------
        # The photo has given its goal; its frame would box in the real cup.
        self.say(
            "Move, look again, search again",
            FadeOut(self.count), FadeOut(photo), FadeOut(goal_label), FadeIn(goal_place),
        )
        self.travel(searches[0], move)
        for search in searches[1:]:
            opening = _scored(search["rounds"][0])
            self.scatter(opening, _stage(search["from"]), QUICK_START)
            kept = self.drop_rest(opening, search["rounds"][0], 0.12)
            self.travel(search, self.narrow(search, kept, QUICK))
        clouds = VGroup(*(
            _dot(_stage(g), SMALLEST, opacity=opacity)
            for search in searches
            for number, opacity in PAST_OPACITY.items()
            for g in search["rounds"][number - 1]["guesses"][:PAST_DOTS]
        )).set_z_index(-4)
        self.remove(goal_place)
        self.add(reached)
        # The gripper stays on the last dot, so that arrow runs in behind it.
        self.last_arrow.set_z_index(-2.5)
        self.say(
            "Each search shrank many guesses to one move",
            FadeIn(clouds), self.last_arrow.animate.become(self.last_full.set_z_index(-2.5)),
            tone="highlight",
        )
        assert kit.stage_px(clouds.get_top()[1]) < half_height() - CLEARANCE
        self.end_beat()

    def scatter(self, dots, origin, seconds):
        """Send the dots out from the gripper to their guessed places."""
        targets = [dot.get_center() for dot in dots]
        for dot in dots:
            dot.move_to(point(*origin))
        self.add(*dots)
        self.ease(*(d.animate.move_to(t) for d, t in zip(dots, targets)), run_time=seconds)

    def say(self, words, *alongside, tone="label"):
        """Swap the one line of words on the table's front."""
        new = kit.place(kit.text(words, tone=tone), -EDGE, NOTE_BASELINE, edge=-1)
        if self.note:
            self.ease(FadeOut(self.note), run_time=0.15)
        self.ease(FadeIn(new), *alongside, run_time=0.4 if alongside else 0.25)
        self.note = new

    def drop_rest(self, dots, guesses, seconds):
        """Fade out all but the round's kept dots; returns those."""
        kept = [dots[i] for i in guesses["kept"]]
        rest = [dot for i, dot in enumerate(dots) if i not in guesses["kept"]]
        if seconds:
            self.ease(*(FadeOut(dot) for dot in rest), run_time=seconds)
        else:
            self.remove(*rest)
        return kept

    def narrow(self, search, kept, pace, *, count=False):
        """Rounds two to ten: new guesses spread out from the kept ones, the
        weaker go, and the last ones close on the search's one move."""
        for number, (guesses, (spread, drop)) in enumerate(zip(search["rounds"][1:], pace), start=2):
            new = _scored(guesses)
            for i, dot in enumerate(new):
                dot.target_place = dot.get_center()
                dot.move_to(kept[i % len(kept)].get_center())
            self.remove(*kept)
            self.add(*new)
            if count:
                self.show_round(number, len(search["rounds"]))
            self.ease(*(d.animate.move_to(d.target_place) for d in new), run_time=spread)
            kept = self.drop_rest(new, guesses, drop)
        move = _dot(_stage(search["move"]), theme.MARKER_RADIUS_PX["single"], "highlight", 1).set_z_index(3)
        self.ease(FadeIn(move, scale=0.6), *(FadeOut(d) for d in kept), run_time=0.2)
        return move

    def show_round(self, number, total):
        label = kit.place(kit.text(f"round {number} of {total}", tone="secondary"), EDGE, NOTE_BASELINE, edge=1)
        if self.count:
            self.remove(self.count)
        self.add(label)
        self.count = label

    def travel(self, search, move):
        """Carry the gripper along the chosen move, drawn as an arrow. The
        head stops short of the gripper while it stands there, and reaches
        the blue dot when the next move takes the gripper away."""
        (x0, y0), (x1, y1) = _stage(search["from"]), _stage(search["move"])
        length = math.hypot(x1 - x0, y1 - y0)

        def shaft(gap):
            end = 1 - gap / length
            return kit.arrow(point(x0, y0), point(x0 + (x1 - x0) * end, y0 + (y1 - y0) * end), "action").set_z_index(2)

        reach = [self.last_arrow.animate.become(self.last_full)] if self.last_arrow else []
        arrow = shaft(HAND_CLEAR)
        self.ease(
            Create(arrow), self.track_x.animate.set_value(x1), self.track_y.animate.set_value(y1), *reach,
            run_time=theme.BEAT_SHORT,
        )
        self.last_arrow, self.last_full = arrow, shaft(theme.MARKER_RADIUS_PX["single"] + 1)
