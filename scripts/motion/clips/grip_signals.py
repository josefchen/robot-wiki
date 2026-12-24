"""Cinematic clip: one squeeze as three teleoperation rigs record it.

Every moving mark comes from scripts/motion/data/grip-signals.json, a
seeded toy grip written by export-grip-signals.ts: one demonstration, the
true grip force, and the finger opening each rig would record.

The first beat plays the demonstration large, with the force building
beside it. The same grip then becomes the top row, and three rigs take the
rows below under one heading, each with a small drawing, its name and its
recording. All rows share one time axis and the three recordings share one
scale, so their lines can be compared by eye. The replay pauses at first
touch, a dashed upright marks that moment through every row, and the
squeeze then plays: the solid lines nearly stop while the leader arm's
dashed line, the opening the hand asks for, runs on. Both of its lines are
named at their ends and stay named, so the last beat's tinted gap, the
frame's one accent, has two sides. The handheld's line creeps in a little
because UMI's soft fingers bend; the clip draws that rather than a
perfectly flat line.
"""

import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))

import math  # noqa: E402

import clip_kit as kit  # noqa: E402
import motion_theme as theme  # noqa: E402
from clip_stage import CLEARANCE, EDGE, ClipScene, box, crop, half_height, load_data, point  # noqa: E402

from manim import (  # noqa: E402
    Create,
    FadeIn,
    FadeOut,
    Line,
    Polygon,
    VGroup,
    ValueTracker,
    always_redraw,
    linear,
)

# The columns of the rows, in stage px: drawings, names, then recordings.
ICON_LEFT = -EDGE
NAME_LEFT = -101
PLOT_LEFT = -16
PLOT_RIGHT = 93
# The names of the leader arm's two lines, just past their ends.
END_LEFT = 96
# One scale for every recording, in stage px per mm of finger opening.
OPENING_SCALE = 0.62
# The height of a wide-open hand in each rig's row.
ROW_TOPS = {"leader": 27, "handheld": -3, "headset": -26}
HEADING_BASELINE = 31.5
NOTE_BASELINE = 23
ICON_SCALE = 0.88
# Force area: left, right, base and height, large in beat 1 and as a row.
FORCE_LARGE = (-8, EDGE, -40, 84)
FORCE_ROW = (PLOT_LEFT, PLOT_RIGHT, 47, 29)
# The demonstration: the cup's centre, its table and px per mm.
DEMO_LARGE = (-82, -44, 0.62)
DEMO_ROW = (-119, 47, 0.2)

# The demonstration's drawing, in mm.
CUP_HEIGHT = 78
GRASP_HEIGHT = 44
REACH_FROM = (-20, 80)
# The share of the hand's travel the scene has room to show, large and as a row.
TRAVEL = (1.0, 0.4)


def _mix(a, b, share):
    return a + (b - a) * share


def _limb(points, radii):
    """A tapered limb: one rounded outline per bone, and the same shapes a
    little smaller, so the fills can cover the outlines where bones meet."""
    outline, inside = [], []
    inset = theme.STROKE_PX["reference"] / 2
    for (x0, y0), (x1, y1), r0, r1 in zip(points, points[1:], radii, radii[1:]):
        length = math.hypot(x1 - x0, y1 - y0)
        heading = math.atan2(y1 - y0, x1 - x0)
        lean = math.acos(max(-1, min(1, (r0 - r1) / length)))
        for shrink, into in ((0, outline), (inset, inside)):
            shape = []
            for k in range(13):
                a = heading - lean + 2 * lean * k / 12
                shape.append(point(x1 + (r1 - shrink) * math.cos(a), y1 + (r1 - shrink) * math.sin(a)))
            for k in range(13):
                a = heading + lean + (2 * math.pi - 2 * lean) * k / 12
                shape.append(point(x0 + (r0 - shrink) * math.cos(a), y0 + (r0 - shrink) * math.sin(a)))
            into.append(Polygon(*shape))
    return outline, inside


def _paper(shape):
    return shape.set_fill(theme.STAGE_BACKGROUND, opacity=1).set_stroke(width=0)


def _cover(left, bottom, right):
    """A sheet of paper up to the frame's top. The hand is built from
    overlapping shapes that show through one another at half opacity, so it
    fades by covering and uncovering."""
    top = half_height()
    return _paper(Polygon(*(
        point(x, y) for x, y in ((left, bottom), (right, bottom), (right, top), (left, top))
    ))).set_z_index(5)


def _body(*limbs):
    """Limbs joined into one silhouette: every outline, then every fill."""
    outlines = [kit.stroke(shape, "reference", "state") for limb in limbs for shape in limb[0]]
    return VGroup(*outlines, *(_paper(shape) for limb in limbs for shape in limb[1]))


def _solid(*corners):
    """A closed outlined shape filled with paper."""
    shape = Polygon(*(point(x, y) for x, y in corners))
    kit.stroke(shape, "reference", "state")
    return shape.set_fill(theme.STAGE_BACKGROUND, opacity=1)


def _ring(x, y, radius):
    return _solid(*((x + radius * math.cos(a), y + radius * math.sin(a))
                    for a in (2 * math.pi * k / 24 for k in range(24))))


def _line(*points):
    return kit.trace([point(x, y) for x, y in points], "reference", "state")


def _cup(x, base, scale, width):
    """A mug in side view: a body, a rim and a handle, gripped at width mm."""
    top, half = base + CUP_HEIGHT * scale, width * scale / 2
    handle = [(x + half + 13 * scale * math.sin(a), base + (34 + 17 * math.cos(a)) * scale)
              for a in (math.pi * k / 16 for k in range(17))]
    inner = [(x + half + 7 * scale * math.sin(a), base + (34 + 11 * math.cos(a)) * scale)
             for a in (math.pi * k / 16 for k in range(17))]
    rim = [(x + half * math.cos(a), top + 5 * scale * math.sin(a))
           for a in (2 * math.pi * k / 32 for k in range(32))]
    foot = [(x + half * math.cos(a), base + 5 * scale * math.sin(a))
            for a in (math.pi + math.pi * k / 16 for k in range(17))]
    return VGroup(
        _line(*handle), _line(*inner),
        _solid((x - half, top), *foot, (x + half, top)), _solid(*rim),
    )


def _hand(x, y, scale, opening):
    """A hand reaching down: forearm, palm, a thumb on the left, two fingers
    on the right, with the fingertips opening mm apart at height y."""
    def at(dx, dy):
        return (x + dx * scale, y + dy * scale)

    def sized(*radii):
        return [r * scale for r in radii]

    half = opening / 2
    tip = 8
    index = _limb([at(22, 88), at(half + 22, 62), at(half + 21, 30), at(half + tip, 0)], sized(14, 10.5, 9, tip))
    middle = _limb([at(26, 92), at(half + 32, 66), at(half + 32, 34), at(half + 18, 5)], sized(14, 10.5, 9, tip))
    thumb = _limb([at(-12, 104), at(-half - 17, 60), at(-half - tip, 2)], sized(18, 11.5, tip + 0.5))
    palm = _limb([at(6, 128), at(4, 100)], sized(22, 29))
    arm = _limb([at(26, 260), at(6, 128)], sized(25, 22))
    return _body(middle), _body(arm, thumb, palm, index)


def _leader_icon(x, y):
    """A small table-top arm: base, two links with round joints, a gripper."""
    shoulder, elbow, wrist = (x + 9, y - 7), (x + 13, y + 10), (x + 29.5, y + 6)
    return VGroup(
        _solid((x + 2, y - 14), (x + 16, y - 14), (x + 14, y - 8), (x + 4, y - 8)),
        _body(_limb([shoulder, elbow], [2.6, 2.2])),
        _body(_limb([elbow, wrist], [2.2, 1.9])),
        _solid((x + 23, y + 4.5), (x + 36, y + 4.5), (x + 36, y + 1.5), (x + 23, y + 1.5)),
        _solid((x + 23, y + 1.5), (x + 25.5, y + 1.5), (x + 27.5, y - 6), (x + 25.5, y - 6)),
        _solid((x + 33.5, y + 1.5), (x + 36, y + 1.5), (x + 33.5, y - 6), (x + 31.5, y - 6)),
        *(_ring(*joint, 2) for joint in (shoulder, elbow, wrist)),
    )


def _handheld_icon(x, y):
    """A pistol-grip gripper with a camera on top and two fingers ahead."""
    return VGroup(
        _body(_limb([(x + 10, y - 1), (x + 6, y - 11)], [3, 3])),
        _line((x + 17, y - 1), (x + 16, y - 5), (x + 13, y - 7)),
        _solid((x + 4, y + 5), (x + 20, y + 5), (x + 20, y - 2), (x + 4, y - 2)),
        _solid((x + 6, y + 13), (x + 16, y + 13), (x + 16, y + 5), (x + 6, y + 5)),
        _ring(x + 11, y + 9, 2.4),
        _solid((x + 20, y + 7), (x + 24, y + 7), (x + 36, y + 5), (x + 36, y + 3), (x + 20, y + 3)),
        _solid((x + 20, y - 4), (x + 24, y - 4), (x + 36, y - 2), (x + 36, y), (x + 20, y)),
    )


def _headset_icon(x, y):
    """A headset from the front: a visor with a nose notch, under its strap."""
    cx = x + 18
    strap = [(cx + 15 * math.cos(a), y + 1 + 12 * math.sin(a)) for a in (math.pi * k / 24 for k in range(25))]
    inner = [(cx + 12.5 * math.cos(a), y + 1 + 9 * math.sin(a)) for a in (math.pi * k / 24 for k in range(25))]
    visor = [
        (cx - 17, y + 1), (cx - 14, y + 4), (cx + 14, y + 4), (cx + 17, y + 1), (cx + 16, y - 6),
        (cx + 12, y - 9), (cx + 6, y - 9), (cx + 2.5, y - 5), (cx - 2.5, y - 5), (cx - 6, y - 9),
        (cx - 12, y - 9), (cx - 16, y - 6),
    ]
    return VGroup(_line(*strap), _line(*inner), _solid(*visor))


class GripSignals(ClipScene):
    clip_id = "grip-signals"

    def run(self):
        data = load_data(self.clip_id)
        time = data["time"]
        last, contact = len(time) - 1, data["contactIndex"]
        open_mm, peak = data["openMm"], max(data["force"])

        now = ValueTracker(0)
        # 0 while the force fills the stage, 1 once it is the top row.
        shrink = ValueTracker(0)

        def sample(values):
            """A recorded value at the current, possibly fractional, sample."""
            low = min(last - 1, int(now.get_value()))
            return _mix(values[low], values[low + 1], now.get_value() - low)

        def reached():
            """Whole samples passed so far, then the current moment."""
            at = now.get_value()
            return [*range(int(at) + 1), at] if at > int(at) else [*range(int(at) + 1)]

        def value_at(values, step):
            low = min(last - 1, int(step))
            return _mix(values[low], values[low + 1], step - low)

        def row_x(step):
            return _mix(PLOT_LEFT, PLOT_RIGHT, step / last)

        # ---- the demonstration and its force ------------------------------
        def demo(share):
            x, table, scale = (_mix(a, b, share) for a, b in zip(DEMO_LARGE, DEMO_ROW))
            travel = _mix(*TRAVEL, share)
            lift = sample(data["lift"]) * travel
            opening, away = sample(data["opening"]), travel * (1 - sample(data["reach"]))
            base = table + 5 * scale
            behind, front = _hand(
                x + REACH_FROM[0] * away * scale,
                base + (GRASP_HEIGHT + lift + REACH_FROM[1] * away) * scale,
                scale, opening,
            )
            cup = _cup(x, base + lift * scale, scale, min(opening, data["cupMm"]))
            table_line = kit.structure(Line(point(x - 80 * scale, table), point(x + 80 * scale, table)))
            return VGroup(table_line, behind, cup, front)

        def force_frame():
            return tuple(_mix(a, b, shrink.get_value()) for a, b in zip(FORCE_LARGE, FORCE_ROW))

        def force_area():
            left, right, base, height = force_frame()
            tops = [
                point(_mix(left, right, step / last), base + height * value_at(data["force"], step) / peak)
                for step in reached()
            ]
            if len(tops) < 2:
                tops = [*tops, *tops]
            end = [tops[-1][0], point(0, base)[1], 0]
            area = kit.fill(Polygon(point(left, base), *tops, end), "value")
            return VGroup(area, kit.trace(tops, "reference", "value"))

        def force_base():
            left, right, base, _ = force_frame()
            return kit.structure(Line(point(left, base), point(right, base)))

        scene = always_redraw(lambda: demo(0))
        area = always_redraw(force_area)
        base_line = always_redraw(force_base)
        force_label = kit.place(kit.text("grip force"), FORCE_LARGE[0], 50, edge=-1)

        # ---- beat 1: the demonstration, large ------------------------------
        large_cover = _cover(-2 * EDGE, crop(), FORCE_LARGE[0] - 2 * CLEARANCE)
        self.add(scene, large_cover)
        self.ease(FadeOut(large_cover), FadeIn(base_line), FadeIn(force_label), run_time=0.5)
        self.add(area)
        self.ease(now.animate.set_value(last), run_time=4.2, rate_func=linear)
        self.end_beat()

        # ---- beat 2: three rigs, up to the first touch ---------------------
        def recording(values, row, kind):
            points = [
                point(row_x(step), ROW_TOPS[row] - (open_mm - value_at(values, step)) * OPENING_SCALE)
                for step in reached()
            ]
            return kit.trace(points if len(points) > 1 else [*points, *points], kind, "state")

        def asked_line():
            line = recording(data["leaderAsked"], "leader", "reference")
            return kit.dashed(line) if now.get_value() > 2 else line

        names = {
            "leader": (_leader_icon, 16, "leader arm", 13),
            "handheld": (_handheld_icon, -11, "handheld", -14),
            "headset": (_headset_icon, -38, "hand tracking", -39),
        }
        rows = VGroup()
        for draw, middle, word, baseline in names.values():
            icon = draw(ICON_LEFT, middle).scale(ICON_SCALE, about_point=point(ICON_LEFT, middle))
            row = VGroup(icon, kit.place(kit.text(word), NAME_LEFT, baseline, edge=-1))
            assert box(row)[1] >= crop(), f"{word!r} sits under the poster crop"
            assert box(row)[2] <= PLOT_LEFT - CLEARANCE, f"{word!r} touches its recording"
            rows.add(row)
        heading = kit.place(kit.text("finger opening", tone="secondary"), ICON_LEFT, HEADING_BASELINE, edge=-1)
        row_label = kit.place(kit.text("grip force"), NAME_LEFT, 67.5, edge=-1)
        assert box(row_label)[2] <= PLOT_LEFT - CLEARANCE, "the time line crosses the force's name"

        # The lifted cup fades out before the replay's open hand fades in, so
        # the hand never jumps.
        area.clear_updaters()
        large_cover = _cover(-2 * EDGE, crop(), FORCE_LARGE[0] - 2 * CLEARANCE)
        self.ease(FadeIn(large_cover), FadeOut(area), run_time=0.4)
        self.remove(scene, large_cover)
        now.set_value(0)
        scene = always_redraw(lambda: demo(1))
        self.ease(shrink.animate.set_value(1), force_label.animate.move_to(row_label), run_time=0.7)
        row_cover = _cover(-2 * EDGE, DEMO_ROW[1] - 1, NAME_LEFT - 1)
        self.add(scene, row_cover)
        self.ease(FadeOut(row_cover), FadeIn(rows), FadeIn(heading), run_time=0.6)
        lines = [
            always_redraw(lambda: recording(data["leaderReached"], "leader", "trace")),
            always_redraw(asked_line),
            always_redraw(lambda: recording(data["handheld"], "handheld", "trace")),
            always_redraw(lambda: recording(data["headset"], "headset", "trace")),
        ]
        floor = crop() + 1

        def upright(step):
            return Line(point(row_x(step), floor), point(row_x(step), FORCE_ROW[2] + FORCE_ROW[3]))

        cursor = always_redraw(lambda: kit.structure(upright(now.get_value())))
        area = always_redraw(force_area)
        self.add(area, *lines, cursor)
        self.ease(now.animate.set_value(contact), run_time=1.8, rate_func=linear)
        self.end_beat()

        # ---- beat 3: the squeeze -------------------------------------------
        touch = kit.dashed(kit.stroke(upright(contact), "reference", "reference")).set_z_index(-1)
        self.add(touch)
        self.ease(now.animate.set_value(last), run_time=2.7, rate_func=linear)
        self.ease(FadeOut(cursor), run_time=0.3)
        self.end_beat()

        # ---- beat 4: the leader arm's two lines, named ---------------------
        def line_y(name, step):
            return ROW_TOPS["leader"] - (open_mm - data[name][step]) * OPENING_SCALE

        ends = VGroup()
        for name, word in (("leaderReached", "reached"), ("leaderAsked", "asked")):
            label = kit.place(kit.text(word), END_LEFT, 0, edge=-1)
            label.shift(point(0, line_y(name, last) - kit.x_middle(label)))
            ends.add(label)
        self.ease(FadeIn(ends), run_time=0.4)
        self.end_beat()

        # ---- beat 5: the gap, tinted and named -----------------------------
        steps = range(contact, last + 1)
        gap = kit.fill(
            Polygon(
                *(point(row_x(t), line_y("leaderReached", t)) for t in steps),
                *(point(row_x(t), line_y("leaderAsked", t)) for t in reversed(steps)),
            ),
            "highlight",
        ).set_z_index(-0.5)
        note = kit.place(
            kit.text("gap hints at force", tone="highlight"), row_x(contact) + CLEARANCE, NOTE_BASELINE, edge=-1
        )
        missing = kit.place(kit.text("no force sensor"), NAME_LEFT, 53, edge=-1)
        assert box(missing)[2] <= PLOT_LEFT - CLEARANCE, "the note runs onto the force's base line"
        self.ease(FadeIn(gap), FadeIn(note), FadeIn(missing), run_time=0.6)
        self.end_beat()
