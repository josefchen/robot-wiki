"""Cinematic clip: overlapping plans, switched between or averaged.

Every height on screen comes from scripts/motion/data/chunk-blending.json,
the seeded toy run of scripts/motion/export-chunk-blending.ts: one stream
of noisy plans, run once by switching to a fresh plan every few moves and
once by averaging every plan that covers the moment, with ACT's weights.

The first three beats fill the stage with the stretch before the target
drops. The fourth shrinks the averaged run into a lower lane, puts the
switched run above it on the same time axis and lets both meet the drop,
so the last frame (also the poster) compares the two. A View holds the
scale of a drawing, and every mark is redrawn through it, so the change of
scale moves lines without thickening them.
"""

import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))

import clip_kit as kit  # noqa: E402
import motion_theme as theme  # noqa: E402
from clip_stage import EDGE, ClipScene, crop, load_data, point  # noqa: E402

from manim import (  # noqa: E402
    Create,
    FadeIn,
    FadeOut,
    LaggedStart,
    Polygon,
    VGroup,
    ValueTracker,
    always_redraw,
    linear,
)

# Steps are counted from the start of the clip's stretch of the run.
BIG_LAST = 23
LAST = 52
# The moment whose overlapping plans beat 3 averages.
MOMENT = 14
# The gripper's half width keeps the first and last steps off the edges.
INSET = 10
DIM = 0.35


class View:
    """Where a run is drawn: stage px per step and per cm, and the height
    of the path's middle."""

    def __init__(self, step_px, cm_px, middle, gripper):
        self.step_px, self.cm_px, self.middle, self.gripper = step_px, cm_px, middle, gripper

    def toward(self, other, share):
        def mix(a, b):
            return a + (b - a) * share

        return View(
            mix(self.step_px, other.step_px), mix(self.cm_px, other.cm_px),
            mix(self.middle, other.middle), mix(self.gripper, other.gripper),
        )

    def x(self, step):
        return -EDGE + INSET + step * self.step_px

    def y(self, height):
        return self.middle + height * self.cm_px

    def at(self, step, height):
        return point(self.x(step), self.y(height))


SPAN = 2 * (EDGE - INSET)
BIG = View(SPAN / BIG_LAST, 13, -5, 1)
TOP_LANE = View(SPAN / LAST, 3, 46, 0.75)
LOW_LANE = View(SPAN / LAST, 3, -14, 0.75)


def _along(path, step):
    """A path's height at a fractional step: straight between two steps."""
    low = min(int(step), len(path) - 2)
    return path[low] + (step - low) * (path[low + 1] - path[low])


def _line(view, path, first, last, kind, tone, opacity=1.0):
    """The stretch of a path between two (fractional) steps."""
    inner = [step for step in range(len(path)) if first < step < last]
    points = [view.at(step, _along(path, step)) for step in (first, *inner, last)]
    return kit.stroke(kit.trace(points, kind, tone), kind, tone, opacity=opacity)


def _gripper(view, step, height):
    """A two-finger gripper hanging from its wrist, its fingertips either
    side of the point it has reached."""
    x, y, size = view.x(step), view.y(height), view.gripper

    def shape(*corners):
        part = Polygon(*(point(x + size * dx, y + size * dy) for dx, dy in corners))
        part.set_fill(theme.STAGE_BACKGROUND, opacity=1)
        return kit.stroke(part, "reference", "state")

    def finger(side):
        return shape(
            *((side * dx, dy) for dx, dy in ((8, 11), (8, 2), (5.5, -2), (2.5, -2), (2.5, 1), (5, 3), (5, 11)))
        )

    wrist = shape((-3, 15), (3, 15), (3, 24), (-3, 24))
    palm = shape((-9, 10.5), (9, 10.5), (9, 16), (-9, 16))
    return VGroup(wrist, finger(-1), finger(1), palm)


def _faded(plans):
    """Plans stepping back behind the path: strokes and tips only, so an
    open line never gains a fill."""
    return [
        change for plan in plans for change in (
            plan[0].animate.set_stroke(opacity=DIM), *(tip.animate.set_fill(opacity=DIM) for tip in plan[1:]),
        )
    ]


class ChunkBlending(ClipScene):
    clip_id = "chunk-blending"

    def run(self):
        data = load_data(self.clip_id)
        start, chunk, execute = data["start"], data["chunk"], data["execute"]
        slip = data["slip"] - start
        target = data["target"][start:]
        switched = data["switched"][start:]
        averaged = data["averaged"][start:]

        def plan_at(step):
            return data["plans"][start + step]

        def plan_line(view, made, last, first=0, tone="secondary"):
            """A plan as a thin arrow over the moves it covers, up to `last`."""
            heights = plan_at(made)
            end = min(chunk - 1, last - made)
            points = [view.at(made + j, heights[j]) for j in range(first, end + 1)]
            line = kit.trace(points, "structure", tone)
            if end < chunk - 1:
                return VGroup(line)
            head = kit.arrow(points[-2], points[-1], tone)
            tip = head.get_tip().scale(0.7, about_point=points[-1])
            return VGroup(line, tip)

        # ---- beat 1: two plans that disagree -------------------------------
        clock = ValueTracker(0)
        goal = kit.dashed(_line(BIG, target, 0, BIG_LAST, "reference", "reference"))
        goal_label = kit.place(
            kit.text("target path", tone="secondary"),
            BIG.x(BIG_LAST), BIG.y(target[BIG_LAST - 4]) - 22, edge=1,
        )
        handovers = range(0, BIG_LAST, execute)
        plans = {made: plan_line(BIG, made, BIG_LAST) for made in handovers}
        path = always_redraw(
            lambda: _line(BIG, switched, 0, max(clock.get_value(), 0.01), "trace", "state")
        ).set_z_index(1)
        gripper = always_redraw(
            lambda: _gripper(BIG, clock.get_value(), _along(switched, clock.get_value()))
        ).set_z_index(3)
        first_label = kit.place(kit.text("first plan"), BIG.x(7), BIG.y(plan_at(0)[7]) - 15, edge=-1)
        next_label = kit.place(
            kit.text("next plan"), BIG.x(execute + 5), BIG.y(plan_at(execute)[3]) + 4, edge=-1
        )
        self.ease(FadeIn(goal), FadeIn(goal_label), FadeIn(gripper), run_time=0.4)
        self.add(path, gripper)
        self.ease(Create(plans[0]), FadeIn(first_label), run_time=0.6)
        # Simulation time runs linear, here and below.
        self.ease(clock.animate.set_value(execute - 1), run_time=0.8, rate_func=linear)
        self.ease(Create(plans[execute]), FadeIn(next_label), run_time=0.6)
        self.end_beat()

        # ---- beat 2: a jump at every fresh plan ----------------------------
        jump_note = kit.place(kit.text("a jump at every new plan", tone="highlight"), 0, 66)
        jumps = VGroup()
        self.ease(FadeOut(first_label), FadeOut(next_label), FadeOut(goal_label), run_time=0.3)
        step_time = 0.095
        for made in handovers[1:]:
            if made > execute:
                self.ease(
                    clock.animate.set_value(made - 1), FadeIn(plans[made]),
                    run_time=(execute - 1) * step_time, rate_func=linear,
                )
            jump = _line(BIG, switched, made - 1, made, "trace", "highlight").set_z_index(2)
            jumps.add(jump)
            self.ease(
                clock.animate.set_value(made), Create(jump),
                *_faded([plans[made - execute]]),
                run_time=0.2, rate_func=linear,
            )
        self.ease(
            clock.animate.set_value(BIG_LAST),
            run_time=(BIG_LAST - handovers[-1]) * step_time, rate_func=linear,
        )
        self.ease(FadeIn(jump_note), run_time=0.3)
        self.end_beat()

        # ---- beat 3: average the plans that overlap ------------------------
        clock_low = ValueTracker(0)
        shrink = ValueTracker(0)

        def low():
            return BIG.toward(LOW_LANE, shrink.get_value())

        for mobject in (path, gripper):
            mobject.clear_updaters()
        self.ease(
            *(FadeOut(m) for m in (path, gripper, jumps, jump_note, *plans.values())),
            run_time=0.4,
        )
        makers = range(MOMENT - chunk + 1, MOMENT + 1)
        overlapping = VGroup(*(plan_line(BIG, made, BIG_LAST) for made in makers))
        self.ease(
            LaggedStart(*(FadeIn(line) for line in overlapping), lag_ratio=theme.LAG_DEFAULT),
            run_time=0.7, rate_func=linear,
        )
        dots = VGroup(
            *(kit.marker(BIG.at(MOMENT, plan_at(made)[MOMENT - made]), "measurement") for made in makers)
        ).set_z_index(4)
        for dot in dots:
            dot.scale(0.7)
        mean_at = BIG.at(MOMENT, averaged[MOMENT])
        mean_dot = kit.marker(mean_at, "highlight").set_z_index(5)
        mean_note = kit.place(
            kit.text(f"{chunk} plans for one moment, averaged", tone="highlight"), 0, 66
        )
        self.ease(FadeIn(dots), FadeIn(mean_note), run_time=0.4)
        # A still moment to see how far apart the plans are.
        self.wait(0.5)
        self.ease(
            *(dot.animate.move_to(mean_at) for dot in dots),
            *_faded(overlapping), run_time=0.7,
        )
        self.remove(dots)
        self.add(mean_dot)
        path_low = always_redraw(
            lambda: _line(low(), averaged, 0, max(clock_low.get_value(), 0.01), "trace", "state")
        ).set_z_index(1)
        gripper_low = always_redraw(
            lambda: _gripper(low(), clock_low.get_value(), _along(averaged, clock_low.get_value()))
        ).set_z_index(3)
        self.ease(FadeIn(gripper_low), run_time=0.2)
        self.add(path_low, gripper_low)
        self.ease(clock_low.animate.set_value(BIG_LAST), run_time=1.4, rate_func=linear)
        # The plans make way for the switched path, so "smoother" has
        # something beside it.
        ghost = _line(BIG, switched, 0, BIG_LAST, "trace", "reference")
        ghost_label = kit.place(
            kit.text("switching", tone="secondary"), BIG.x(9), BIG.y(switched[6]) + 6, edge=-1
        )
        mean_label = kit.place(
            kit.text("averaging"), BIG.x(9), BIG.y(min(target[9:18])) - 14, edge=-1
        )
        self.ease(
            *(FadeOut(m) for m in (overlapping, mean_note)),
            *(FadeIn(m) for m in (ghost, ghost_label, mean_label)), run_time=0.3,
        )
        self.end_beat()

        # ---- beat 4: both runs meet the drop -------------------------------
        def goal_line(view, last):
            return kit.dashed(_line(view, target, 0, last, "reference", "reference"))

        self.remove(goal)
        goal_low = always_redraw(
            lambda: goal_line(low(), BIG_LAST + shrink.get_value() * (slip - 1 - BIG_LAST))
        )
        self.add(goal_low)
        path_top = always_redraw(
            lambda: _line(TOP_LANE, switched, 0, clock_low.get_value(), "trace", "state")
        ).set_z_index(1)
        gripper_top = always_redraw(
            lambda: _gripper(TOP_LANE, clock_low.get_value(), _along(switched, clock_low.get_value()))
        ).set_z_index(3)
        goal_top = goal_line(TOP_LANE, slip - 1)
        # Each lane has its name first; how it did joins after the drop. Both
        # parts are cut from one label, so the words never shift.
        labels = [
            kit.place(kit.text(f"{name}: {verdict}"), -EDGE, view.middle - 22, edge=-1)
            for name, verdict, view in (
                ("switching", "jerky, sooner", TOP_LANE), ("averaging", "smooth, later", LOW_LANE),
            )
        ]
        name_length = len("switching")
        names = [VGroup(*label.submobjects[:name_length]) for label in labels]
        verdicts = [VGroup(*label.submobjects[name_length:]) for label in labels]
        self.ease(
            *(FadeOut(m) for m in (mean_label, mean_dot, ghost, ghost_label)), run_time=0.3
        )
        self.ease(
            shrink.animate.set_value(1),
            *(FadeIn(m) for m in (path_top, gripper_top, goal_top)), run_time=0.7,
        )
        self.ease(*(FadeIn(name) for name in names), run_time=0.25)
        self.add(path_top, gripper_top)
        goal_low.clear_updaters()
        # Up to the drop neither run knows of it, so nothing shows it yet.
        step_time = 0.083
        self.ease(
            clock_low.animate.set_value(slip - 1),
            run_time=(slip - 1 - BIG_LAST) * step_time, rate_func=linear,
        )
        lowest = min(min(target), min(averaged[: LAST + 1]))
        assert LOW_LANE.y(lowest) - 2 >= crop(), "the lower run dips under the page's poster crop"
        after = [
            kit.dashed(_line(view, target, slip - 1, LAST, "reference", "reference"))
            for view in (TOP_LANE, LOW_LANE)
        ]
        drop_label = kit.place(
            kit.text("target drops", tone="secondary"),
            TOP_LANE.x(slip) + 24, TOP_LANE.middle + 6, edge=-1,
        )
        # The plans made before the drop, over the moves they still cover.
        old = VGroup(
            *(
                plan_line(LOW_LANE, made, LAST, first=slip - made, tone="highlight")
                for made in range(slip - chunk + 2, slip)
            )
        )
        self.ease(*(FadeIn(m) for m in (*after, drop_label, old)), run_time=0.45)
        self.ease(
            clock_low.animate.set_value(LAST), run_time=(LAST - slip + 1) * step_time, rate_func=linear,
        )
        note = kit.place(
            kit.text("old plans still count", tone="highlight"),
            TOP_LANE.x(slip) + 8, LOW_LANE.middle + 12, edge=-1,
        )
        self.ease(FadeIn(note), *(FadeIn(verdict) for verdict in verdicts), run_time=0.5)
        # Whole labels again, so end_beat checks their words.
        self.remove(*names, *verdicts)
        self.add(*labels)
        self.end_beat()
