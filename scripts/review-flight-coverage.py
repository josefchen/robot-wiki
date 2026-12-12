"""Replay WRAP's nominal position filter on its held-out UTIL recordings.

Pass the WRAP checkout and UTIL's extracted dataset/flight-dataset directory.
The TSV reports one row per recording. Coverage uses reference positions at
the retained posterior times. The reference never enters the estimator.
"""

import argparse
import csv
import sys
from pathlib import Path

import numpy as np
from scipy.stats import chi2


def measure(result, offset_s):
    times = result["t"]
    positions = result["Xpo"][:, :3]
    covariance = result["Ppo"][:, :3, :3]
    ref_times = result["t_vicon"]
    references = result["pos_vicon"]
    if not (np.diff(times) > 0).all() or not (np.diff(ref_times) > 0).all():
        raise ValueError("Posterior and motion-capture clocks must each increase.")
    if not all(np.isfinite(a).all() for a in (times, positions, covariance, ref_times, references)):
        raise ValueError("A posterior or reference contains a non-finite value.")

    # Pick a recorded posterior near each whole second. Keep its original covariance.
    seconds = np.arange(1, int(times[-1]) + 1)
    right = np.searchsorted(times, seconds).clip(1, len(times) - 1)
    left = right - 1
    indices = np.where(seconds - times[left] <= times[right] - seconds, left, right)
    near = np.abs(times[indices] - seconds) <= 0.025
    indices = indices[near]
    query = times[indices] + offset_s

    # Interpolate positions only between reference readings at most 50 ms apart.
    hi = np.searchsorted(ref_times, query)
    bounded = (hi > 0) & (hi < len(ref_times))
    hi = hi[bounded]
    lo = hi - 1
    span = ref_times[hi] - ref_times[lo]
    close = span <= 0.050
    fraction = ((query[bounded][close] - ref_times[lo[close]]) / span[close])[:, None]
    reference = references[lo[close]] + fraction * (references[hi[close]] - references[lo[close]])
    retained = indices[bounded][close]
    if not len(retained):
        raise ValueError("No matched positions in this recording.")
    error = positions[retained] - reference
    cov = covariance[retained]
    if not np.allclose(cov, cov.swapaxes(1, 2), rtol=1e-8, atol=1e-12):
        raise ValueError("Position covariance is asymmetric.")
    whitened = np.linalg.solve(np.linalg.cholesky(cov), error[:, :, None])[:, :, 0]
    squared_distance = np.sum(whitened**2, axis=1)
    cutoff = chi2.ppf(0.95, df=3)
    squared_error = np.sum(error**2, axis=1)
    return {
        "scheduled": len(seconds),
        "no_close_posterior": int((~near).sum()),
        "no_close_reference": len(indices) - len(retained),
        "matched": len(retained),
        "inside_original": int(np.count_nonzero(squared_distance <= cutoff)),
        "inside_doubled_radii": int(np.count_nonzero(squared_distance <= 4 * cutoff)),
        "sum_squared_error_m2": f"{squared_error.sum():.9f}",
        "sample_position_rmse_m": f"{np.sqrt(squared_error.mean()):.6f}",
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("wrap", type=Path, help="checkout with scripts and the precomputed flight CSV")
    parser.add_argument("flight_data", type=Path, help="directory containing csv-data and survey-results")
    parser.add_argument("--reference-offset-ms", type=float, default=0, help="sensitivity check on reference timing")
    args = parser.parse_args()
    sys.path.insert(0, str((args.wrap / "scripts/estimation").resolve()))
    from main import run_estimation  # WRAP's unmodified estimator and data parser

    with (args.wrap / "data/precomputed/uwb_rmse_per_sequence.csv").open(newline="") as source:
        flights = list(csv.DictReader(source))
    expected = {
        f"const{layout}-trial{trial}-tdoa2{suffix}"
        for layout in range(1, 5)
        for trial in (4, 5, 6)
        for suffix in (("-traj1", "-traj2", "-traj3") if layout == 4 else ("",))
    }
    if len(flights) != len(expected) or {r["sequence"] for r in flights} != expected:
        raise ValueError("The source rows differ from the 18 reviewed recordings.")

    rows = []
    for flight in flights:
        name, layout = flight["sequence"], flight["constellation"]
        anchors = args.flight_data / "survey-results" / f"anchor_{layout}.npz"
        sensors = args.flight_data / "csv-data" / layout / f"{name}.csv"
        result = run_estimation(str(anchors), str(sensors), filter_type="eskf", verbose=False)
        replay_rmse = f'{result["rms_all"]:.6f}'
        if replay_rmse != flight["ESKF"]:
            raise ValueError(f"{name}: full-run RMSE {replay_rmse} differs from published {flight['ESKF']}")
        rows.append({"recording": name, "layout": layout, "full_replay_rmse_m": replay_rmse,
                     **measure(result, args.reference_offset_ms / 1000)})

    writer = csv.DictWriter(sys.stdout, fieldnames=rows[0].keys(), delimiter="\t", lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)


if __name__ == "__main__":
    main()
