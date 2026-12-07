"""Cross-check the planar grasp figure. Run with Python 3, NumPy, SciPy and Node 24."""

import json
import math
import random
import subprocess
from pathlib import Path

import numpy as np
from scipy.optimize import linprog
from scipy.spatial import ConvexHull


def configurations():
    midpoints = [0.125, 0.875, 0.625, 0.375]
    examples = [midpoints, midpoints[:3], midpoints[:2], [0.125, 0.625],
                [0.125, 0.125], [0, 0.25, 0.50, 0.75]]
    for positions in examples:
        for step in range(21):
            yield positions, step / 20
    for step in range(200):
        for friction in [0, 0.05, 1]:
            yield midpoints[:3] + [step / 200], friction
    rng = random.Random(20261204)
    for count in range(2, 7):
        for _ in range(16):
            yield [rng.randrange(200) / 200 for _ in range(count)], rng.randrange(21) / 20


def figure_results(setups):
    program = """
      import fs from 'node:fs';
      import {analyzeGrasp, resistedPushes, inWrenchCone} from './lib/grasp.ts';
      const setups = JSON.parse(fs.readFileSync(0, 'utf8'));
      console.log(JSON.stringify(setups.map(([positions, mu]) => {
        const result = analyzeGrasp(positions, mu);
        const twists = [1, -1].map(z => inWrenchCone(result.primitives, {x: 0, y: 0, z}));
        return {held: [...resistedPushes(result.primitives), ...twists],
                closed: result.forceClosure, epsilon: result.epsilon};
      })));
    """
    result = subprocess.run(
        ["node", "--input-type=module", "-e", program],
        cwd=Path(__file__).resolve().parents[1],
        input=json.dumps(setups), capture_output=True, check=True, text=True,
    )
    return json.loads(result.stdout)


def contact(s):
    face = int(s * 4)
    offset = 2 * (s * 4 - face)
    point, normal = [
        ((1 - offset, 1), (0, -1)), ((-1, 1 - offset), (1, 0)),
        ((offset - 1, -1), (0, 1)), ((1, offset - 1), (-1, 0)),
    ][face]

    def wrench(fx, fy):
        return np.array([fx, fy, point[0] * fy - point[1] * fx])

    return wrench(*normal), wrench(-normal[1], normal[0])


def reference(positions, friction, disturbances):
    # Solve directly for normal and tangential force at each contact. No
    # cone-edge enumeration is needed to decide whether a load balances.
    columns = []
    constraints = np.zeros((2 * len(positions), 2 * len(positions)))
    vertices = [[0, 0, 0]]
    for index, position in enumerate(positions):
        normal, tangent = contact(position)
        columns.extend([normal, tangent])
        span = slice(2 * index, 2 * index + 2)
        constraints[span, span] = [[-friction, 1], [-friction, -1]]
        vertices.extend([normal + friction * tangent, normal - friction * tangent])

    held = []
    for applied in disturbances:
        solution = linprog(
            np.zeros(len(columns)), A_ub=constraints, b_ub=np.zeros(len(columns)),
            A_eq=np.array(columns).T, b_eq=-np.array(applied),
            bounds=[(0, None), (None, None)] * len(positions), method="highs",
        )
        if solution.status not in (0, 2):
            raise RuntimeError(solution.message)
        held.append(solution.success)

    # Both signs of all three independent axes span every planar wrench.
    closed = all(held[i] for i in [0, 2, 4, 6, 8, 9])
    margin = 0.0
    if np.linalg.matrix_rank(vertices) == 3:
        margin = max(0.0, min(-ConvexHull(vertices).equations[:, -1]))
    return {"held": held, "closed": closed, "epsilon": margin}


def main():
    diagonal = math.sqrt(0.5)
    disturbances = [
        [1, 0, 0], [diagonal, diagonal, 0], [0, 1, 0], [-diagonal, diagonal, 0],
        [-1, 0, 0], [-diagonal, -diagonal, 0], [0, -1, 0], [diagonal, -diagonal, 0],
        [0, 0, -1], [0, 0, 1],
    ]
    setups = list(configurations())
    actual = figure_results(setups)
    differences = []
    max_error = 0.0
    for (positions, friction), result in zip(setups, actual, strict=True):
        expected = reference(positions, friction, disturbances)
        error = abs(expected["epsilon"] - result["epsilon"])
        max_error = max(max_error, error)
        if expected["held"] != result["held"] or expected["closed"] != result["closed"] or error > 1e-7:
            differences.append({"positions": positions, "friction": friction, "expected": expected, "figure": result})

    print(json.dumps({"setups": len(setups), "directional_checks": len(setups) * len(disturbances),
                      "max_margin_error": max_error, "differences": differences}, indent=2))
    return bool(differences)


if __name__ == "__main__":
    raise SystemExit(main())
