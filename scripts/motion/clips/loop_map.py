"""Cinematic clip: one recognized door pulls a bent map straight.

Every mark comes from scripts/motion/data/loop-map.json, the seeded drive
scripts/motion/export-loop-map.ts simulates: a robot goes once round a
block of corridors, its measured turns come up a little short, and a pose
graph then closes the loop on the door it recognizes.

The dashed walls are the real building, seen from above. Everything else is
the robot's own map: a dot is the end of one lidar ray, drawn from where the
robot believes it stands, and the robot itself stands there too. When the
loop closes, every dot moves with the pose it was seen from, through the
partly closed graphs the exporter solved, so the correction on screen is the
solver's and not a drawing. The words sit inside the block, the one place
neither map reaches.
"""

import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))

import numpy as np  # noqa: E402

import clip_kit as kit  # noqa: E402
import motion_theme as theme  # noqa: E402
from clip_stage import CLEARANCE, EDGE, MARGIN, ClipScene, box, crop, half_height, load_data, point  # noqa: E402

from manim import (  # noqa: E402
    FadeIn,
    FadeOut,
    Line,
    Polygon,
    VGroup,
    VMobject,
    ValueTracker,
    always_redraw,
    linear,
)

# Layout: stage px per meter, and the stage place of the building's corner.
SCALE = 8.8
LEFT = -108
LOW = -43
# The robot from above, in stage px: its body, and the half length and the
# width of a wheel. It is drawn about twice life size.
BODY = 5
WHEEL = (3, 1.8)
# Poses the robot passes in a second, on the clip's clock.
PACE = 16
# The legend's rows inside the block. The third gives way to the note.
WORDS_LEFT = -26
BASELINES = (16, 1, -14)
SWATCH = 15
SWATCH_GAP = 4
# The bent map stays under the straight one, pale and named.
GHOST = 0.45
GHOST_NAME = (68, 62)
# Rays of the shaded view around the robot.
VIEW_RAYS = 96


def _stage(places):
    """Stage px of places in meters, any number of them."""
    return np.asarray(places) * SCALE + (LEFT, LOW)


def _turned(points, headings):
    c, s = np.cos(headings), np.sin(headings)
    return np.stack([c * points[..., 0] - s * points[..., 1], s * points[..., 0] + c * points[..., 1]], axis=-1)


def _toward(one, two, share):
    """Poses part of the way from one set to another, turning the short way."""
    turn = np.angle(np.exp(1j * (two[..., 2] - one[..., 2])))
    return np.concatenate(
        [one[..., :2] + share * (two[..., :2] - one[..., :2]), (one[..., 2] + share * turn)[..., None]], axis=-1,
    )


def _dots(places, tone, opacity=1.0):
    """Many dense markers as one shape: a circle of four arcs per place."""
    radius = theme.MARKER_RADIUS_PX["dense"]
    k = 0.5523 * radius
    arcs = [
        [(radius, 0), (radius, k), (k, radius), (0, radius)], [(0, radius), (-k, radius), (-radius, k), (-radius, 0)],
        [(-radius, 0), (-radius, -k), (-k, -radius), (0, -radius)], [(0, -radius), (k, -radius), (radius, -k), (radius, 0)],
    ]
    circle = np.array(arcs).reshape(-1, 2)
    flat = (places[:, None, :] + circle[None, :, :]).reshape(-1, 2)
    shape = VMobject()
    shape.points = np.column_stack([kit.units(flat), np.zeros(len(flat))])
    return shape.set_fill(kit.colour(tone), opacity=opacity).set_stroke(width=0)


def _path(places, kind, tone, opacity=1.0):
    line = kit.trace([point(*p) for p in places], kind, tone)
    return kit.stroke(line, kind, tone, opacity=opacity)


class Drive:
    """The simulated drive: what the robot saw, and where it believes it was."""

    def __init__(self, data):
        self.truth = np.array(data["truth"])
        self.closing = np.array(data["closing"])
        self.walls = [np.array(line) for line in data["walls"]]
        self.obstacles = [*self.walls, np.array(data["building"]["leaf"])]
        self.reach = data["rangeM"]
        self.hits = np.array([hit for scan in data["scans"] for hit in scan["hits"]])
        self.seen_from = np.array([scan["pose"] for scan in data["scans"] for _ in scan["hits"]])
        self.door = data["building"]["door"]
        self.corridor = data["building"]["corridor"]
        self.passes = (data["first"], data["second"])
        self.last = len(self.truth) - 1

    def poses(self, share):
        """Every believed pose with the loop closed by a share."""
        at = share * (len(self.closing) - 1)
        i = min(int(at), len(self.closing) - 2)
        return _toward(self.closing[i], self.closing[i + 1], at - i)

    def _between(self, poses, node):
        i = min(int(node), self.last - 1)
        return _toward(poses[i], poses[i + 1], node - i)

    def map(self, share, node):
        """The map's dots after the robot has passed a node."""
        poses = self.poses(share)
        shown = self.seen_from <= node
        at = poses[self.seen_from[shown]]
        return _stage(at[:, :2] + _turned(self.hits[shown], at[:, 2]))

    def trail(self, share, node):
        poses = self.poses(share)
        whole = poses[: int(node) + 1, :2]
        return _stage(np.vstack([whole, self._between(poses, node)[:2]]))

    def place(self, share, node):
        """The robot's believed place in stage px, and its heading."""
        x, y, heading = self._between(self.poses(share), node)
        return _stage((x, y)), heading

    def view(self, node):
        """The outline of what the lidar sees now, in the robot's own frame, meters."""
        x, y, heading = self._between(self.truth, node)
        angles = np.linspace(-math.pi, math.pi, VIEW_RAYS, endpoint=False)
        ray = np.stack([np.cos(heading + angles), np.sin(heading + angles)], axis=-1)
        distance = np.full(VIEW_RAYS, self.reach)
        for line in self.obstacles:
            for a, b in zip(line, line[1:]):
                edge, start = b - a, a - (x, y)
                cross = ray[:, 0] * edge[1] - ray[:, 1] * edge[0]
                with np.errstate(divide="ignore", invalid="ignore"):
                    along = (start[0] * edge[1] - start[1] * edge[0]) / cross
                    share = (start[0] * ray[:, 1] - start[1] * ray[:, 0]) / cross
                hit = (along > 0) & (along < distance) & (share >= 0) & (share <= 1)
                distance[hit] = along[hit]
        return distance[:, None] * np.stack([np.cos(angles), np.sin(angles)], axis=-1)

    def door_marks(self, share, which):
        """The door as one pass drew it: its leaf and swing, and its middle, in stage px."""
        seen = self.passes[which]
        x, y, heading = self.truth[seen]
        here = self.poses(share)[seen]
        hinge, width = self.door["hinge"], self.door["width"]
        swing = [math.pi / 2 * (1 - i / 12) for i in range(13)]
        shape = [(hinge, 0)] + [(hinge + width * math.cos(a), width * math.sin(a)) for a in swing]
        real = np.array(shape + [(hinge + width / 2, 0)]) + (0, self.corridor)
        local = _turned(real - (x, y), -heading)
        placed = _stage(here[:2] + _turned(local, here[2]))
        return placed[:-1], placed[-1]


def _robot(at, heading):
    """A round robot from above: two wheels, a body and a line that points ahead."""
    def spot(along, across):
        c, s = math.cos(heading), math.sin(heading)
        return point(at[0] + along * c - across * s, at[1] + along * s + across * c)

    length, width = WHEEL
    wheels = [
        Polygon(*(spot(dx, side * BODY + dy) for dx, dy in (
            (-length, -width / 2), (length, -width / 2), (length, width / 2), (-length, width / 2),
        ))).set_fill(kit.colour("state"), opacity=1).set_stroke(width=0)
        for side in (-1, 1)
    ]
    rim = [spot(BODY * math.cos(a), BODY * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 33)[:-1]]
    body = kit.stroke(Polygon(*rim), "reference", "state").set_fill(theme.STAGE_BACKGROUND, opacity=1)
    return VGroup(*wheels, body, kit.stroke(Line(spot(0, 0), spot(BODY, 0)), "reference", "state"))


def _measure(one, two):
    """A dimension line between two places, with a tick across each end."""
    way = (two - one) / np.linalg.norm(two - one)
    across = np.array([-way[1], way[0]]) * theme.TICK_LENGTH_PX / 2
    ticks = [_path([end - across, end + across], "reference", "highlight") for end in (one, two)]
    return VGroup(_path([one, two], "reference", "highlight"), *ticks)


def _legend():
    """Three rows that name the dashes, the dots and the gray patch."""
    rows = []
    for baseline, words in zip(BASELINES, ("real walls", "robot's map", "what it sees")):
        label = kit.place(kit.text(words), WORDS_LEFT + SWATCH + SWATCH_GAP, baseline, edge=-1)
        middle = kit.x_middle(label)
        if words == "real walls":
            line = Line(point(WORDS_LEFT, middle), point(WORDS_LEFT + SWATCH, middle))
            mark = kit.dashed(kit.stroke(line, "reference", "reference"))
        elif words == "robot's map":
            across = np.linspace(WORDS_LEFT + 0.8, WORDS_LEFT + SWATCH - 0.8, 8)
            mark = _dots(np.column_stack([across, np.full(8, middle)]), "measurement")
        else:
            corners = ((0, -4), (SWATCH, -4), (SWATCH, 4), (0, 4))
            mark = kit.fill(Polygon(*(point(WORDS_LEFT + x, middle + y) for x, y in corners)), "reference")
        rows.append(VGroup(mark, label))
    return rows


class LoopMap(ClipScene):
    clip_id = "loop-map"

    def run(self):
        data = load_data(self.clip_id)
        drive = Drive(data)
        node, share = ValueTracker(0), ValueTracker(0)
        apart = round(data["measures"]["doorGapM"], 1)

        real = VGroup(*(
            kit.dashed(kit.trace([point(*p) for p in _stage(line)], "reference", "reference")) for line in drive.walls
        )).set_z_index(-3)
        real_name, map_name, view_name = _legend()

        def map_dots():
            return _dots(drive.map(share.get_value(), node.get_value()), "measurement").set_z_index(1)

        def trail():
            return _path(drive.trail(share.get_value(), node.get_value()), "structure", "secondary").set_z_index(0)

        def view():
            (x, y), heading = drive.place(share.get_value(), node.get_value())
            outline = _turned(drive.view(node.get_value()), heading) * SCALE + (x, y)
            return kit.fill(Polygon(*(point(*p) for p in outline)), "reference").set_z_index(-1)

        def robot():
            return _robot(*drive.place(share.get_value(), node.get_value())).set_z_index(4)

        def door(which, tone):
            def draw():
                marks, _ = drive.door_marks(share.get_value(), which)
                return _path(marks, "trace", tone).set_z_index(3)
            return always_redraw(draw)

        def go(to, alongside=()):
            self.ease(node.animate.set_value(to), *alongside, run_time=(to - node.get_value()) / PACE, rate_func=linear)

        def note(words):
            label = kit.place(kit.text(words, tone="highlight"), WORDS_LEFT, BASELINES[2], edge=-1)
            wall = _stage((data["building"]["width"] - drive.corridor, 0))[0]
            assert box(label)[2] <= wall - 2 * CLEARANCE, "the note runs into a wall"
            return label

        # ---- beat 1: the drive starts, and the map fills in ----------------
        self.ease(FadeIn(real), FadeIn(real_name), run_time=0.4)
        live = [always_redraw(draw) for draw in (view, trail, map_dots, robot)]
        door_one = door(0, "state")
        self.ease(*(FadeIn(part) for part in (*live, door_one, map_name, view_name)), run_time=0.4)
        self.add(*live, door_one)
        go(int((self.beat_left() - 0.05) * PACE))
        self.end_beat()

        # ---- beat 2: every turn comes up short, and the map bends ----------
        second = drive.passes[1]
        go(min(second - 6, node.get_value() + int((self.beat_left() - 0.05) * PACE)))
        self.end_beat()

        # ---- beat 3: the same door again, in another place -----------------
        door_two = door(1, "state")
        go(second, alongside=[FadeOut(view_name)])
        go(second + 3, alongside=[FadeIn(door_two)])
        self.add(door_two)
        go(drive.last)
        blue = [door(0, "highlight"), door(1, "highlight")]

        def joined():
            return _measure(*(drive.door_marks(share.get_value(), which)[1] for which in (0, 1))).set_z_index(3)

        link = always_redraw(joined)
        twice = note(f"{apart} m apart")
        self.ease(*(FadeIn(part) for part in blue), FadeIn(link), FadeIn(twice), run_time=0.4)
        self.remove(door_one, door_two)
        self.add(*blue, link)
        self.end_beat()

        # ---- beat 4: recognized, joined, and the whole map comes straight --
        ghost = _path(drive.trail(0, drive.last), "structure", "reference").set_z_index(-2)
        shadow = _dots(drive.map(0, drive.last), "reference", GHOST).set_z_index(-2)
        self.add(ghost, shadow)
        # The measure is true only while the map stands still, so it leaves first.
        self.ease(FadeOut(twice), run_time=0.5)
        self.ease(share.animate.set_value(1), run_time=theme.BEAT_LONG)
        link.clear_updaters()
        before = kit.place(kit.text("before", tone="secondary"), *GHOST_NAME, edge=-1)
        # The straight map now covers the real walls, so their name goes too.
        self.ease(
            FadeOut(real_name), FadeOut(link), FadeIn(note("fixed by one door")), FadeIn(before), run_time=0.4,
        )
        self.check(live, blue)
        self.end_beat()

    def check(self, live, doors):
        for part in (*live, *doors):
            left, bottom, right, top = box(part)
            assert -EDGE <= left and right <= EDGE, "the map leaves the stage"
            assert bottom >= crop() and top <= half_height() - MARGIN, "the map leaves the frame"
