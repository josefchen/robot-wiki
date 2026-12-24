"""Cinematic clip: a copied walk makes a planted foot slide.

Every pose comes from scripts/motion/data/foot-slip.json, which
scripts/motion/export-foot-slip.ts writes: a person's walk, a shorter
robot that copies the person's leg angles and forward travel, and the same
robot with each planted foot held where it lands. The three walkers share
one floor, one scale and one clock, side by side.

The person is a solid figure with round limbs, the robot an outlined one
with boxy limbs and joint circles, and far limbs are gray on both. Trunk,
head and arms are drawn on top of the simulated legs. Under the floor line
lies one footprint per walker, seen from above, for the near foot: the ink
sole is where the foot landed, and the blue strip beside it is exactly as
long as the drift. Each walk ends as the near foot lifts off, so its toe
still meets its print or the end of its strip. The page crops the poster just under the labels.
"""

import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))

import clip_kit as kit  # noqa: E402
import motion_theme as theme  # noqa: E402
from clip_stage import (  # noqa: E402
    CLEARANCE,
    EDGE,
    MARGIN,
    ClipScene,
    box,
    half_height,
    load_data,
)
from clip_stage import point as _point  # noqa: E402

from manim import (  # noqa: E402
    Circle,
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

# Layout in stage px. One scale for every walker, so the robot is shorter
# on screen by as much as it is in the simulation.
PX_PER_M = 57
FLOOR = -20
PRINT_TOP = -24
PRINT_HEIGHT = 6
UNDER_BASELINE = -43.5
LABEL_BASELINE = 66
# From the middle of the person's head to the label beside it.
HEAD_CLEAR = 9
# The stage px where each walker's own zero lies: the hips as the near foot lands.
# The person walks alone near the middle first and moves to its lane when the
# robot arrives.
SOLO_LANE = -18
LANES = {"person": -104, "copied": -24, "held": 80}

# The leg-length lines of beat 2: how far in front of the hip they stand.
DIMENSION_GAP = 17

# Drawing sizes in meters. Leg lengths and feet come from the data; these
# only shape the figures around them.
PERSON_SHAPE = {
    "trunk": 0.5, "lean": 0.05, "neck": 0.09, "head": (0.095, 0.118),
    "upper_arm": 0.3, "forearm": 0.27,
}
ROBOT_SHAPE = {
    "trunk": 0.35, "lean": 0.05, "head": (0.075, 0.09),
    "upper_arm": 0.2, "forearm": 0.2,
}
ARM_SWING = math.radians(24)
ELBOW = math.radians(24)


def _lerp(a, b, share):
    return a + (b - a) * share


def _capsule(start, end, r_start, r_end):
    """The outline of two circles joined by their tangents, in stage px."""
    angle = math.atan2(end[1] - start[1], end[0] - start[0])
    turns = [math.pi / 2 + math.pi * i / 10 for i in range(11)]
    ring = [
        (start[0] + r_start * math.cos(angle + t), start[1] + r_start * math.sin(angle + t))
        for t in turns
    ] + [
        (end[0] + r_end * math.cos(angle + t + math.pi), end[1] + r_end * math.sin(angle + t + math.pi))
        for t in turns
    ]
    return Polygon(*(_point(x, y) for x, y in ring))


def _solid(shape, tone, *, halo=False):
    """A filled part; a halo in the paper colour sets it off from what it crosses."""
    if halo:
        kit.stroke(shape, "reference", "state").set_stroke(theme.STAGE_BACKGROUND)
    else:
        shape.set_stroke(width=0)
    return shape.set_fill(kit.colour(tone), opacity=1)


def _outlined(shape, tone):
    """A paper-filled part with a drawn edge."""
    return kit.stroke(shape, "trace", tone).set_fill(theme.STAGE_BACKGROUND, opacity=1)


class Walker:
    """One walker's poses, prints and drawing, at a place on the shared floor."""

    def __init__(self, data, name):
        self.phases = data["phases"]
        self.lift_off = data["events"]["liftOff"]
        walker = data["walkers"][name]
        self.body = walker["body"]
        self.poses = walker["poses"]
        self.slips = walker["slip"]
        self.landing_heel = walker["landingHeel"]
        self.person = name == "person"
        self.step_off = walker["stepOff"]
        self.lane = LANES[name]
        # What of this walker is on the stage now.
        self.still = None
        self.print = None

    def _at(self, series, phase):
        """The value of a per-frame series between two frames."""
        last = len(self.phases) - 1
        i = max(0, min(last - 1, sum(1 for p in self.phases if p <= phase) - 1))
        share = (phase - self.phases[i]) / (self.phases[i + 1] - self.phases[i])
        share = max(0.0, min(1.0, share))
        one, two = series[i], series[i + 1]
        if isinstance(one, list):
            return [_lerp(a, b, share) for a, b in zip(one, two)]
        return _lerp(one, two, share)

    def px(self, spot):
        """Stage px of a place in the walker's own meters."""
        return (self.lane + spot[0] * PX_PER_M, FLOOR + spot[1] * PX_PER_M)

    # ---- the figure ------------------------------------------------------
    def figure(self, phase):
        return self._figure(self._at(self.poses, phase), phase)

    def stepping_off(self, share):
        """From standing upright (0) into the walk's first pose (1)."""
        at = share * (len(self.step_off) - 1)
        i = min(int(at), len(self.step_off) - 2)
        pose = [_lerp(a, b, at - i) for a, b in zip(self.step_off[i], self.step_off[i + 1])]
        return self._figure(pose, self.phases[0], arms=share)

    def _figure(self, pose, phase, *, arms=1.0):
        self.arms = arms
        hx, hz, *legs = pose
        near = ((legs[0], legs[1]), (legs[2], legs[3]), legs[4])
        far = ((legs[5], legs[6]), (legs[7], legs[8]), legs[9])
        draw = self._draw_person if self.person else self._draw_robot
        return draw((hx, hz), near, far, phase)

    def _foot(self, ankle, pitch, x, z):
        c, s = math.cos(pitch), math.sin(pitch)
        return (ankle[0] + x * c - z * s, ankle[1] + x * s + z * c)

    def _arm(self, shoulder, phase, shape):
        """An arm that swings against the leg on its own side."""
        swing = -self.arms * ARM_SWING * math.cos(2 * math.pi * phase) + math.radians(3)
        elbow = (
            shoulder[0] + shape["upper_arm"] * math.sin(swing),
            shoulder[1] - shape["upper_arm"] * math.cos(swing),
        )
        fore = swing + ELBOW
        hand = (
            elbow[0] + shape["forearm"] * math.sin(fore),
            elbow[1] - shape["forearm"] * math.cos(fore),
        )
        return elbow, hand

    def _draw_person(self, hip, near, far, phase):
        shape = PERSON_SHAPE
        k = PX_PER_M
        shoulder = (hip[0] + shape["lean"], hip[1] + shape["trunk"])

        def limb(a, b, ra, rb, tone, halo=False):
            return _solid(_capsule(self.px(a), self.px(b), ra * k, rb * k), tone, halo=halo)

        def leg(joints, at, tone, halo):
            knee, ankle, pitch = joints
            heel = self._foot(ankle, pitch, self.body["heel"] + 0.03, 0.03 - self.body["ankle"])
            ball = self._foot(ankle, pitch, self.body["ball"], 0.025 - self.body["ankle"])
            # The toes stay flat while the heel rises, then straighten in the air.
            local = at % 1
            bend = 1 - theme.smooth((local - self.lift_off) / 0.15)
            toes = pitch * (1 - bend) if pitch < 0 else pitch
            reach = self.body["toe"] - self.body["ball"] - 0.02
            tip = (ball[0] + reach * math.cos(toes), ball[1] + reach * math.sin(toes))
            foot = Polygon(*(_point(*self.px(p)) for p in (ankle, heel, ball)))
            parts = VGroup(
                limb(ball, tip, 0.025, 0.02, tone), limb(heel, ball, 0.03, 0.025, tone),
                limb(ankle, heel, 0.036, 0.03, tone), limb(ankle, ball, 0.036, 0.025, tone),
                _solid(foot, tone),
                limb(hip, knee, 0.078, 0.052, tone, halo), limb(knee, ankle, 0.052, 0.036, tone),
            )
            return parts

        def arm(at, tone, halo):
            elbow, hand = self._arm((shoulder[0], shoulder[1] - 0.03), at, shape)
            return VGroup(
                limb((shoulder[0], shoulder[1] - 0.03), elbow, 0.045, 0.036, tone, halo),
                limb(elbow, hand, 0.036, 0.034, tone, halo),
                limb((shoulder[0], shoulder[1] - 0.03), elbow, 0.045, 0.036, tone),
            )

        rx, ry = shape["head"]
        head_at = (shoulder[0] + 0.02, shoulder[1] + shape["neck"] + ry)
        head = Circle(radius=kit.units(rx * k)).stretch(ry / rx, 1).move_to(_point(*self.px(head_at)))
        return VGroup(
            arm(phase + 0.5, "reference", False),
            leg(far, phase + 0.5, "reference", False),
            leg(near, phase, "measurement", True),
            limb(shoulder, head_at, 0.045, 0.045, "measurement"),
            limb((shoulder[0], shoulder[1] - 0.05), hip, 0.105, 0.085, "measurement"),
            _solid(head, "measurement"),
            arm(phase, "measurement", True),
        )

    def _draw_robot(self, hip, near, far, phase):
        shape = ROBOT_SHAPE
        shoulder = (hip[0] + shape["lean"], hip[1] + shape["trunk"])

        def bar(a, b, wide_a, wide_b, tone):
            (ax, ay), (bx, by) = self.px(a), self.px(b)
            length = math.hypot(bx - ax, by - ay)
            nx, ny = -(by - ay) / length, (bx - ax) / length
            half_a, half_b = wide_a * PX_PER_M / 2, wide_b * PX_PER_M / 2
            corners = [
                (ax + nx * half_a, ay + ny * half_a), (bx + nx * half_b, by + ny * half_b),
                (bx - nx * half_b, by - ny * half_b), (ax - nx * half_a, ay - ny * half_a),
            ]
            return _outlined(Polygon(*(_point(x, y) for x, y in corners)), tone)

        def joint(at, radius, tone):
            return _outlined(Circle(radius=kit.units(radius)), tone).move_to(_point(*self.px(at)))

        def leg(joints, tone):
            knee, ankle, pitch = joints
            low = -self.body["ankle"]
            sole = [
                (self.body["heel"], low), (self.body["ball"], low),
                (self.body["ball"], low + 0.035), (0.035, 0.012), (self.body["heel"], 0.012),
            ]
            foot = Polygon(*(_point(*self.px(self._foot(ankle, pitch, x, z))) for x, z in sole))
            return VGroup(
                _outlined(foot, tone),
                bar(knee, ankle, 0.09, 0.07, tone), bar(hip, knee, 0.12, 0.1, tone),
                joint(knee, 2.7, tone), joint(ankle, 1.7, tone),
            )

        def arm(at, tone):
            elbow, hand = self._arm(shoulder, at, shape)
            return VGroup(
                bar(elbow, hand, 0.065, 0.055, tone), bar(shoulder, elbow, 0.075, 0.07, tone),
                joint(elbow, 1.9, tone), joint(shoulder, 2.5, tone),
            )

        half, tall = shape["head"]
        neck = (shoulder[0] + 0.01, shoulder[1] + 0.05)
        head_low = (neck[0], neck[1] + 0.05)
        return VGroup(
            arm(phase + 0.5, "reference"),
            leg(far, "reference"),
            leg(near, "state"),
            bar(shoulder, head_low, 0.05, 0.05, "state"),
            bar((shoulder[0] + 0.005, shoulder[1] + 0.05), hip, 0.2, 0.14, "state"),
            bar(head_low, (head_low[0], head_low[1] + 2 * tall), 2 * half, 2 * half, "state"),
            joint(hip, 3.0, "state"),
            arm(phase, "state"),
        )

    # ---- the footprint ---------------------------------------------------
    def print_box(self):
        """Left and right of the landed sole, in stage px."""
        left = self.lane + self.landing_heel * PX_PER_M
        front = self.body["toe"] - self.body["heel"]
        return left, left + front * PX_PER_M

    def _print_rows(self):
        middle = PRINT_TOP - PRINT_HEIGHT / 2
        return middle, PRINT_HEIGHT / 2

    def landed(self):
        """The sole where it landed, seen from above."""
        left, right = self.print_box()
        middle, half = self._print_rows()
        if self.person:
            heel = _capsule((left + 2.2, middle), (left + 5, middle), 2.2, 2.0)
            front = _capsule((left + 9.3, middle), (right - 2.6, middle), 2.6, 2.6)
            return VGroup(_solid(heel, "measurement"), _solid(front, "measurement"))
        sole = Polygon(
            _point(left, middle - half), _point(right, middle - half),
            _point(right, middle + half), _point(left, middle + half),
        )
        return _solid(sole, "measurement")

    def smear(self, phase):
        """The slide so far: a strip from the landed toe to where the toe is now."""
        slip = self._at(self.slips, phase) * PX_PER_M
        if slip < 0.2:
            return VMobject()
        _, right = self.print_box()
        middle, half = self._print_rows()
        return _solid(
            Polygon(
                _point(right, middle - half), _point(right + slip, middle - half),
                _point(right + slip, middle + half), _point(right, middle + half),
            ),
            "highlight",
        )

    def leg_length(self):
        """A dimension line from hip to ankle beside the straight legs, with its length."""
        hx, hz = self.step_off[0][:2]
        ankle = self.step_off[0][9:11]
        length = self.body["thigh"] + self.body["shin"]
        assert abs(math.hypot(hx - ankle[0], hz - ankle[1]) - length) < 1e-3, "the leg is not straight"
        x, top = self.px((hx, hz))
        _, bottom = self.px(ankle)
        x += DIMENSION_GAP
        half = theme.TICK_LENGTH_PX / 2
        lines = VGroup(
            Line(_point(x, bottom), _point(x, top)),
            Line(_point(x - half, top), _point(x + half, top)),
            Line(_point(x - half, bottom), _point(x + half, bottom)),
        )
        label = kit.place(
            kit.text(f"{round(100 * length)} cm"),
            x + half + CLEARANCE, (top + bottom) / 2 - theme.TYPE_PX["label"] / 3, edge=-1,
        )
        return VGroup(kit.structure(lines), label)

    def under(self, content, tone="label"):
        """A label under the walker's print."""
        left, right = self.print_box()
        right += self.slips[-1] * PX_PER_M
        return kit.place(kit.text(content, tone=tone), (left + right) / 2, UNDER_BASELINE)


class FootSlip(ClipScene):
    clip_id = "foot-slip"

    def run(self):
        data = load_data(self.clip_id)
        first, last = data["phases"][0], data["phases"][-1]
        # The walk in slow motion, at one constant rate.
        stride_time = data["strideSeconds"] * data["slowdown"]
        person, copied, held = (Walker(data, name) for name in ("person", "copied", "held"))
        drift_cm = round(copied.slips[-1] * 100)

        # The floor stays above the paper that covers a fading figure.
        floor = kit.structure(Line(_point(-EDGE, FLOOR), _point(EDGE, FLOOR))).set_z_index(3)

        def paper(walker):
            """Paper over a whole figure. Fading it shows or hides the figure
            as one flat shape, with no overlapping limbs showing through."""
            left, bottom, right, top = box(walker.still)
            pad = 1
            corners = (
                (left - pad, bottom - pad), (right + pad, bottom - pad),
                (right + pad, top + pad), (left - pad, top + pad),
            )
            cover = Polygon(*(_point(x, y) for x, y in corners)).set_stroke(width=0)
            return cover.set_fill(theme.STAGE_BACKGROUND, opacity=1).set_z_index(2)

        def show(walkers, *others, run_time):
            covers = [paper(walker) for walker in walkers]
            self.add(*(walker.still for walker in walkers), *covers)
            self.ease(*(FadeOut(cover) for cover in covers), *others, run_time=run_time)

        def hide(walker, *others, run_time):
            cover = paper(walker)
            self.ease(FadeIn(cover), *others, run_time=run_time)
            self.remove(walker.still, cover)

        def moving(walker, draw):
            live = always_redraw(draw)
            self.remove(walker.still)
            self.add(live)
            walker.still = live
            return live

        def walk(walkers, *drifting):
            """Play the walkers through the whole run on one clock, leaving prints."""
            clock = ValueTracker(first)
            live = [moving(w, lambda w=w: w.figure(clock.get_value())) for w in walkers]
            live += [always_redraw(lambda w=w: w.smear(clock.get_value())) for w in drifting]
            self.add(*live)
            self.ease(clock.animate.set_value(0), run_time=-first * stride_time, rate_func=linear)
            # The sole shows up as the foot lands.
            for walker in walkers:
                walker.print = walker.landed()
                self.add(walker.print)
            self.ease(clock.animate.set_value(last), run_time=last * stride_time, rate_func=linear)
            for mobject in live:
                mobject.clear_updaters()

        # ---- beat 1: the person's planted foot stays put ------------------
        person.lane = SOLO_LANE
        person.still = person.figure(first)
        show([person], FadeIn(floor), run_time=0.4)
        walk([person])
        stays = person.under("stays put")
        self.ease(FadeIn(stays), run_time=0.4)
        self.end_beat()

        # ---- beat 2: a robot with shorter legs ----------------------------
        hide(person, FadeOut(stays), FadeOut(person.print), run_time=0.4)
        person.lane = LANES["person"]
        for walker in (person, copied):
            walker.still = walker.stepping_off(0)
        show([person, copied], run_time=0.5)
        notes = [walker.leg_length() for walker in (person, copied)] + [
            kit.place(kit.text(name), walker.px(walker.step_off[0])[0] + DIMENSION_GAP / 2, UNDER_BASELINE)
            for name, walker in (("Person", person), ("Robot", copied))
        ]
        self.ease(*(FadeIn(note) for note in notes), run_time=0.4)
        self.end_beat()

        # ---- beat 3: the same angles, and the foot drifts -----------------
        self.ease(*(FadeOut(note) for note in notes), run_time=0.3)
        lean_in = ValueTracker(0)
        starts = [moving(w, lambda w=w: w.stepping_off(lean_in.get_value())) for w in (person, copied)]
        self.ease(lean_in.animate.set_value(1), run_time=0.6)
        for mobject in starts:
            mobject.clear_updaters()
        walk([person, copied], copied)
        drifts = copied.under(f"drifts {drift_cm} cm", tone="highlight")
        # The names sit by the heads where the walks end, so they come in then.
        beside = person.px((person.poses[-1][0], 0))[0] - HEAD_CLEAR
        person_label = kit.place(kit.text("Person"), beside, LABEL_BASELINE, edge=1)
        over = copied.px((copied.poses[-1][0], 0))[0]
        copied_label = kit.place(kit.text("Angles copied"), over, LABEL_BASELINE)
        self.ease(FadeIn(drifts), FadeIn(person_label), FadeIn(copied_label), run_time=0.4)
        self.end_beat()

        # ---- beat 4: the planted foot held where it lands -----------------
        held_label = kit.place(kit.text("Foot held"), EDGE, LABEL_BASELINE, edge=1)
        held.still = held.figure(first)
        show([held], run_time=0.5)
        walk([held])
        stays_put = held.under("stays put")
        self.ease(FadeIn(stays_put), FadeIn(held_label), run_time=0.4)
        for walker in (person, copied, held):
            figures = [walker.figure(phase) for phase in (*data["phases"][::20], last)]
            figures += [walker.stepping_off(share / 6) for share in range(7)]
            for left, bottom, right, top in map(box, figures):
                assert -EDGE <= left and right <= EDGE, "a walker leaves the stage"
                assert top <= half_height() - MARGIN, "a walker's head runs off the top"
                assert bottom >= FLOOR - 1, "a drawn foot goes through the floor"
        assert box(copied.still)[2] + CLEARANCE <= box(held.print)[0]
        self.end_beat()
