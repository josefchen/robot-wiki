"""The stage and timeline every offline clip shares.

A clip is a ClipScene with an id. The base class reads the clip's beats
from motion-clips.json, so the render, the WebVTT cues and the page
registry keep one timeline, and it checks the words on screen at the end
of every beat: each label sits inside the stage, above the line where the
page crops the poster, and clear of every other label.

Lengths are stage px: a stage theme.CLIP_STAGE_PX wide, origin at the
centre, y up.
"""

import itertools
import json
import pathlib

from manim import Scene, Text, config

import clip_kit as kit
import motion_theme as theme

REPO_ROOT = pathlib.Path(__file__).resolve().parents[2]

# The widest x a mark or a word may reach on either side.
EDGE = 137.5
# The page shows the poster's top POSTER_SHOWN of the frame (clip.tsx) and
# the player's controls and captions below it, so nothing sits lower.
POSTER_SHOWN = 0.78
# Clear space from the frame's edges, and between words and other marks.
MARGIN = 4
CLEARANCE = 3


def half_height():
    """Half the frame's height."""
    return kit.stage_px(config.frame_height) / 2


def crop():
    """The height of the poster crop: nothing may sit below it."""
    return half_height() - POSTER_SHOWN * 2 * half_height()


def point(x_px, y_px):
    """A scene point from stage px."""
    return [kit.units(x_px), kit.units(y_px), 0]


def box(mobject):
    """A mobject's left, bottom, right and top in stage px."""
    return tuple(
        kit.stage_px(value)
        for value in (
            mobject.get_left()[0], mobject.get_bottom()[1],
            mobject.get_right()[0], mobject.get_top()[1],
        )
    )


def load_data(clip_id):
    """The numbers a clip draws, written by its exporter."""
    return json.loads((REPO_ROOT / "scripts" / "motion" / "data" / f"{clip_id}.json").read_text())


def load_beats(clip_id):
    """The clip's beat durations in seconds, from the manifest."""
    manifest = json.loads((REPO_ROOT / "motion-clips.json").read_text())
    clip = next(entry for entry in manifest["clips"] if entry["id"] == clip_id)
    return [beat["durationMs"] / 1000 for beat in clip["beats"]]


def _shown(label):
    return any(glyph.get_fill_opacity() > 0 for glyph in label.submobjects)


class ClipScene(Scene):
    """A clip: set clip_id and draw the beats in run()."""

    clip_id = ""

    def construct(self):
        self.camera.background_color = theme.STAGE_BACKGROUND
        self.beats = load_beats(self.clip_id)
        self._beat = 0
        self._beat_end = 0.0
        with kit.clip_font():
            self.run()
        assert self._beat == len(self.beats), "the manifest lists beats the clip does not draw"

    def run(self):
        raise NotImplementedError

    def ease(self, *animations, run_time, rate_func=theme.smooth, **kwargs):
        """Play on the motion language's curve; pass linear for model time."""
        self.play(*animations, run_time=run_time, rate_func=rate_func, **kwargs)

    def beat_left(self):
        """Seconds left in the current beat."""
        return self._beat_end + self.beats[self._beat] - self._frames() / config.frame_rate

    def end_beat(self):
        """Hold the still frame to the beat's end on the manifest timeline.

        The renderer rounds every animation and wait to whole frames on its
        own, so the hold is counted against the frames already written;
        otherwise beats drift early and the WebVTT cues and the beat stills
        fall out of step with the picture."""
        self._beat_end += self.beats[self._beat]
        self._beat += 1
        target = round(self._beat_end * config.frame_rate)
        hold = target - self._frames()
        assert hold >= 0, f"beat {self._beat} overran its manifest duration"
        self._check_words()
        if hold:
            # A frozen wait writes int(duration * fps) frames.
            self.wait((hold + 0.5) / config.frame_rate, frozen_frame=True)
        assert self._frames() == target

    def _frames(self):
        return round(self.renderer.time * config.frame_rate)

    def _check_words(self):
        labels = [
            part for mobject in self.mobjects for part in mobject.get_family()
            if isinstance(part, Text) and _shown(part)
        ]
        for label in labels:
            left, bottom, right, top = box(label)
            assert -EDGE - 0.5 <= left and right <= EDGE + 0.5, f"{label.text!r} runs off the stage"
            assert top <= half_height() - MARGIN, f"{label.text!r} runs off the top"
            assert bottom >= crop(), f"{label.text!r} sits under the page's poster crop"
        for one, other in itertools.combinations(labels, 2):
            a, b = box(one), box(other)
            gap = max(a[0] - b[2], b[0] - a[2], a[1] - b[3], b[1] - a[3])
            assert gap >= 1, f"{one.text!r} and {other.text!r} touch"
