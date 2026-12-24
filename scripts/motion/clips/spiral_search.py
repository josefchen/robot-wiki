"""Cinematic clip: a robot finds a hole by feel.

Every path comes from scripts/motion/data/spiral-search.json, written by
export-spiral-search.ts: a peg slides over a board in an Archimedean
spiral, its turns as far apart as the hole is wider than the peg, until it
fits in the hole and drops.

The peg, the hole, the board and the spiral are drawn to one scale in one
projection, so the first three beats look at the board from the front and
above, and the last tips the same view up until it looks straight down.
The gripper is drawn small beside the peg. In the last beat two searches
replay at one speed, so the longer path is also the longer wait. The path is
the frame's one accent.
"""

import math
import pathlib
import sys
from collections import namedtuple

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))

import clip_kit as kit  # noqa: E402
import motion_theme as theme  # noqa: E402
from clip_stage import CLEARANCE, EDGE, ClipScene, box, crop, load_data, point  # noqa: E402

from manim import (  # noqa: E402
    FadeIn,
    FadeOut,
    Line,
    Polygon,
    VGroup,
    ValueTracker,
    always_redraw,
    linear,
)

# How the board is seen: the camera's height above the horizon in degrees,
# stage px per mm, and the stage place of the point the robot aimed at.
View = namedtuple("View", "elevation scale x y")
FRONT = View(35, 17, -14, 2.7)
ABOVE_LEFT = View(90, 16.4, -79.5, -2.4)
ABOVE_RIGHT = View(90, 16.4, 71.4, -2.4)

# The board around the aim, in mm: left, right, near and far edges.
BOARD = (-3.5, 4, -2.55, 2.35)
# The peg's length, and the gripper on it, in mm above the peg's foot.
PEG_LENGTH = 3.2
FINGER_FOOT, KNUCKLE, PALM, WRIST = 2.3, 3.05, 3.75, 4.35
FINGER_TIP, FINGER_TOP, PALM_HALF, WRIST_HALF = 0.5, 0.85, 1.6, 0.6
# How high the peg starts, out of the frame, how wide the gripper opens and
# how far it leaves.
START_HEIGHT = 6.2
RELEASE = 0.35
LEAVE = 5
# The arrow for the push: its place beside the gripper and its ends.
PUSH = (2.3, 3.7, 2.4)
# The measure from the aim to the hole lies this far in front of both, in mm.
MEASURE = 1.5
MEASURE_BASELINE = -39
PUSH_LABEL = (64, 42)
# The stretch of the path, in mm, left for the beat in which the peg drops.
LAST_STRETCH = 2.5
# The last beat: seconds for the longer search, the two rows of words over
# the boards, and the names of the hole and the peg on the left board.
REPLAY = 2
NAMES, PATHS = 58, 42
HOLE_NAME, PEG_NAME = (-49, -11), (-66, -32)


def _mix(one, two, share):
    return View(*(a + (b - a) * share for a, b in zip(one, two)))


def _place(view, x, y, z=0.0):
    """Stage px of a point: x right, y into the board and z up, in mm."""
    tilt = math.radians(view.elevation)
    return view.x + view.scale * x, view.y + view.scale * (y * math.sin(tilt) + z * math.cos(tilt))


def _arc(x, y, z, radius, start, end, count=24):
    """Points in mm along a level arc, its angles in half turns."""
    angles = [math.pi * (start + (end - start) * i / count) for i in range(count + 1)]
    return [(x + radius * math.cos(a), y + radius * math.sin(a), z) for a in angles]


def _shape(places, fill=theme.STAGE_BACKGROUND):
    return kit.stroke(Polygon(*(point(*p) for p in places)), "reference", "state").set_fill(fill, opacity=1)


def _board(view, thick):
    """The board: its near face, then its top."""
    left, right, near, far = BOARD
    face = [_place(view, *p) for p in ((left, near), (right, near), (right, near, -thick), (left, near, -thick))]
    top = [_place(view, *p) for p in ((left, near), (right, near), (right, far), (left, far))]
    return VGroup(_shape(face), _shape(top))


def _hole(view, search, radius):
    rim = [_place(view, *p) for p in _arc(*search["hole"], 0, radius, 0, 2, 48)]
    return _shape(rim, kit.colour("state"))


def _peg(view, at, height, search, data):
    """The peg's outline and the near edge of its top. What has sunk below
    the board is hidden by the near rim of the hole."""
    radius, wide = data["peg"] / 2, data["hole"] / 2
    foot = [_place(view, *p) for p in _arc(*at, height, radius, 1, 2)]
    if height < 0:
        hole_x, hole_y = search["hole"]
        rims = []
        for x, _, _ in _arc(*at, height, radius, 1, 2):
            reach = math.sqrt(max(0, wide ** 2 - (x - hole_x) ** 2))
            rims.append(_place(view, x, hole_y - reach)[1])
        foot = [(x, max(y, rim)) for (x, y), rim in zip(foot, rims)]
    top = [_place(view, *p) for p in _arc(*at, height + PEG_LENGTH, radius, 0, 1)]
    brow = [_place(view, *p) for p in _arc(*at, height + PEG_LENGTH, radius, 1, 2)]
    return VGroup(_shape([*foot, *top]), kit.trace([point(*p) for p in brow], "reference", "state"))


def _gripper(view, at, height, opened, radius):
    """Two fingers, a palm and a wrist that leaves through the frame's top."""
    def flat(corners):
        return _shape([_place(view, at[0] + x, at[1], height + z) for x, z in corners])

    parts = [flat([(-WRIST_HALF, WRIST), (WRIST_HALF, WRIST), (WRIST_HALF, 12), (-WRIST_HALF, 12)])]
    for side in (-1, 1):
        inner = radius + opened
        parts.append(flat([
            (side * inner, FINGER_FOOT), (side * (inner + FINGER_TIP), FINGER_FOOT),
            (side * (inner + FINGER_TOP), KNUCKLE), (side * (inner + FINGER_TOP), PALM), (side * inner, PALM),
        ]))
    parts.append(flat([(-PALM_HALF, PALM), (PALM_HALF, PALM), (PALM_HALF, WRIST), (-PALM_HALF, WRIST)]))
    return VGroup(*parts)


def _along(search, step, length):
    """The path walked so far, to a length in mm."""
    path = search["path"]
    whole = min(len(path) - 1, int(length / step))
    walked = path[: whole + 1]
    if whole < len(path) - 1:
        share = length / step - whole
        (x0, y0), (x1, y1) = path[whole], path[whole + 1]
        walked = [*walked, [x0 + share * (x1 - x0), y0 + share * (y1 - y0)]]
    return walked


def _trail(view, walked):
    places = [point(*_place(view, x, y)) for x, y in walked]
    return kit.trace(places if len(places) > 1 else [*places, *places], "trace", "highlight")


def _measure(search, data):
    """How far the peg landed from the hole, measured like a drawing: a line
    parallel to the one between their centers, and as long."""
    hole_x, hole_y = search["hole"]
    # The center's place, and how far in front of it the drawn circle ends.
    ends = ((0, 0, data["peg"] / 2), (hole_x, hole_y, data["hole"] / 2))
    lines = [
        kit.structure(Line(point(*_place(FRONT, x, y - radius)), point(*_place(FRONT, x, y - MEASURE - 0.2))))
        for x, y, radius in ends
    ]
    span = kit.structure(Line(*(point(*_place(FRONT, x, y - MEASURE)) for x, y, _ in ends)))
    label = kit.place(kit.text(f"{search['miss']} mm off"), _place(FRONT, hole_x / 2, 0)[0], MEASURE_BASELINE)
    return VGroup(*lines, span, label)


def _sampled(values, at):
    low = min(len(values) - 2, int(at))
    return values[low] + (values[low + 1] - values[low]) * (at - low)


class SpiralSearch(ClipScene):
    clip_id = "spiral-search"

    def run(self):
        data = load_data(self.clip_id)
        step, radius = data["step"], data["peg"] / 2
        short, long = data["searches"]

        tilt, height = ValueTracker(0), ValueTracker(START_HEIGHT)
        walked, near_walked = ValueTracker(0), ValueTracker(0)
        opened, gone = ValueTracker(0), ValueTracker(0)

        def view():
            return _mix(FRONT, ABOVE_RIGHT, tilt.get_value())

        def at(search, length):
            return _along(search, step, length)[-1]

        def board():
            return VGroup(_board(view(), data["board"]), _hole(view(), long, data["hole"] / 2)).set_z_index(-3)

        def trail():
            return _trail(view(), _along(long, step, walked.get_value())).set_z_index(-2)

        def standing():
            return _peg(view(), at(long, walked.get_value()), height.get_value(), long, data)

        def gripper():
            held = height.get_value() + gone.get_value()
            return _gripper(view(), at(long, walked.get_value()), held, opened.get_value(), radius).set_z_index(1)

        # ---- beat 1: the peg comes down beside the hole --------------------
        table, blue, peg, hand = (always_redraw(draw) for draw in (board, trail, standing, gripper))
        self.ease(FadeIn(table), run_time=0.4)
        self.add(table, peg, hand)
        self.ease(height.animate.set_value(0), run_time=1.6)
        measure = _measure(long, data)
        self.ease(FadeIn(measure), run_time=0.4)
        self.end_beat()

        # ---- beat 2: a light push, and the spiral grows --------------------
        def push(length):
            x, y = at(long, length)
            along, top, foot = PUSH
            return kit.arrow(*(point(*_place(view(), x + along, y, z)) for z in (top, foot)), "action")

        arrow = always_redraw(lambda: push(walked.get_value()))
        light = kit.place(kit.text("light push"), *PUSH_LABEL, edge=-1)
        farthest = max(box(push(length))[2] for length in range(int(long["length"]) + 1))
        assert farthest <= box(light)[0] - CLEARANCE, "the arrow runs into its label"
        self.ease(FadeOut(measure), FadeIn(arrow), FadeIn(light), run_time=0.4)
        self.add(blue, arrow)
        nearly, slide = long["length"] - LAST_STRETCH, self.beat_left() - 0.05
        self.ease(walked.animate.set_value(nearly), run_time=slide, rate_func=linear)
        self.end_beat()

        # ---- beat 3: the last stretch, and nothing under the peg any more --
        self.ease(walked.animate.set_value(long["length"]), run_time=slide * LAST_STRETCH / nearly, rate_func=linear)
        fall, since = data["fall"], ValueTracker(0)
        height.add_updater(lambda depth: depth.set_value(-_sampled(fall, since.get_value())))
        self.add(height)
        self.ease(since.animate.set_value(len(fall) - 1), run_time=0.9, rate_func=linear)
        height.clear_updaters()
        self.remove(height)
        arrow.clear_updaters()
        self.ease(FadeOut(arrow), FadeOut(light), opened.animate.set_value(RELEASE), run_time=0.4)
        self.ease(gone.animate.set_value(LEAVE), run_time=0.7)
        self.remove(hand)
        self.end_beat()

        # ---- beat 4: the same search from above, beside a shorter one ------
        self.ease(tilt.animate.set_value(1), run_time=0.8)
        self.ease(FadeOut(blue), FadeOut(peg), run_time=0.3)
        walked.set_value(0)
        height.set_value(0)
        near = VGroup(_board(ABOVE_LEFT, data["board"]), _hole(ABOVE_LEFT, short, data["hole"] / 2)).set_z_index(-3)
        near_blue = always_redraw(
            lambda: _trail(ABOVE_LEFT, _along(short, step, near_walked.get_value())).set_z_index(-2)
        )

        def near_standing():
            length = near_walked.get_value()
            depth = data["depth"] if length >= short["length"] else 0
            return _peg(ABOVE_LEFT, at(short, length), -depth, short, data)

        blue, peg, near_peg = (always_redraw(draw) for draw in (trail, standing, near_standing))
        sides = ((short, ABOVE_LEFT), (long, ABOVE_RIGHT))

        def over(baseline, words, tone):
            """A line of words over each board, set from the board's left edge."""
            return VGroup(*(
                kit.place(kit.text(words(search), tone=tone), _place(side, BOARD[0], 0)[0], baseline, edge=-1)
                for search, side in sides
            ))

        names = over(NAMES, lambda search: f"aim {search['miss']} mm off", "label")
        self.ease(FadeIn(near), FadeIn(near_peg), FadeIn(peg), FadeIn(names), run_time=0.4)
        self.add(near_blue, blue, near_peg, peg)
        # Both pegs move at one speed, so the longer search takes longer.
        pace, fade = long["length"] / REPLAY, 0.4
        lengths = over(PATHS, lambda search: f"{round(search['length'])} mm of searching", "highlight")
        parts = VGroup(
            kit.place(kit.text("hole"), *HOLE_NAME, edge=-1), kit.place(kit.text("peg"), *PEG_NAME),
        )
        self.ease(*(walk.animate.set_value(short["length"]) for walk in (walked, near_walked)),
                  run_time=short["length"] / pace, rate_func=linear)
        self.ease(walked.animate.set_value(short["length"] + fade * pace), FadeIn(lengths[0]), FadeIn(parts),
                  run_time=fade, rate_func=linear)
        self.ease(walked.animate.set_value(long["length"]),
                  run_time=REPLAY - short["length"] / pace - fade, rate_func=linear)
        height.set_value(-data["depth"])
        self.ease(FadeIn(lengths[1]), run_time=fade)
        for part in (table, near):
            left, bottom, right, top = box(part)
            assert -EDGE <= left and right <= EDGE, "a board leaves the stage"
            assert bottom >= crop() and top <= PATHS - CLEARANCE, "a board leaves its place"
        self.end_beat()
