"""Check every setting of the two-finger lesson. Requires Python 3, SciPy and Node 24."""

import itertools
import json
import math
import subprocess
from collections import Counter
from pathlib import Path

from scipy.optimize import linprog


def reference(tilt, squeeze):
    # Reconstruct the two spherical pad centers at the illustrated jaw spacing.
    angle = math.radians(tilt)
    half_opening = (0.025 + 0.006) / math.cos(angle)
    contacts = []
    for side in (-1, 1):
        x = side * (half_opening * math.cos(angle) - 0.006)
        y = side * half_opening * math.sin(angle)
        contacts.append((x, y))
    (xl, yl), (xr, yr) = contacts
    # Variables are four Cartesian contact forces and the largest tangential
    # magnitude. Balance forces in x and y, and moments about the block center.
    solution = linprog(
        [0, 0, 0, 0, 1],
        A_eq=[[1, 0, 1, 0, 0], [0, 1, 0, 1, 0], [-yl, xl, -yr, xr, 0]],
        b_eq=[0, 2, 0],
        A_ub=[[0, 1, 0, 0, -1], [0, -1, 0, 0, -1],
              [0, 0, 0, 1, -1], [0, 0, 0, -1, -1]],
        b_ub=[0] * 4,
        bounds=[(squeeze, squeeze), (None, None), (-squeeze, -squeeze), (None, None), (0, None)],
        method="highs",
    )
    if not solution.success:
        raise RuntimeError(solution.message)
    return solution.x[1], solution.x[3], solution.fun


def main():
    settings = list(itertools.product(range(-40, 41), range(11), (0.1, 0.3, 1)))
    program = """
      import fs from 'node:fs';
      import { pinchBalance } from './lib/pinch-lift.ts';
      const settings = JSON.parse(fs.readFileSync(0, 'utf8'));
      console.log(JSON.stringify(settings.map(([degrees, n, mu]) => pinchBalance(degrees * Math.PI / 180, n, mu))));
    """
    run = subprocess.run(["node", "--input-type=module", "-e", program], input=json.dumps(settings),
                         cwd=Path(__file__).resolve().parents[1], capture_output=True, text=True, check=True)
    reference_for = {(tilt, squeeze): reference(tilt, squeeze) for tilt, squeeze, _ in settings[::3]}
    counts = Counter()
    for (tilt, squeeze, mu), result in zip(settings, json.loads(run.stdout), strict=True):
        left, right, needed = reference_for[tilt, squeeze]
        limit = squeeze * mu
        outcome = "At limit" if abs(needed - limit) < 1e-10 else "Holds" if needed < limit else "Slips"
        for field, expected in (("leftN", left), ("rightN", right), ("requiredN", needed), ("limitN", limit)):
            if abs(result[field] - expected) > 1e-9:
                raise AssertionError((tilt, squeeze, mu, field, result[field], expected))
        if result["outcome"] != outcome:
            raise AssertionError((tilt, squeeze, mu, outcome, result))
        counts[outcome] += 1
    print(f"{len(settings)} settings agree with force and moment balance. {dict(counts)}")


if __name__ == "__main__":
    main()
