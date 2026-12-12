from datetime import date
from math import expm1

import numpy as np

from app.intelligence.features.statistics import robust_sigma
from app.intelligence.features.windows import BASELINE_DAYS, Values
from app.schemas.artists import Provenance
from app.schemas.features import AnomalyEvent

METHOD = "trailing_median_mad_v1"
MIN_BASELINE = 7
DEFAULT_THRESHOLD = 4.0


def anomaly_severity(magnitude: float) -> float:
    return -100.0 * expm1(-magnitude / 8.0)


def detect_anomalies(
    series: Values,
    as_of: date,
    window_days: int,
    artist_id: str,
    provenance: Provenance,
    threshold: float = DEFAULT_THRESHOLD,
) -> tuple[list[AnomalyEvent], int]:
    """Use only the preceding 28 calendar days for each candidate observation."""
    events = []
    eligible = 0
    for index in range(len(series) - window_days, len(series)):
        observed = float(series[index])
        if not np.isfinite(observed):
            continue
        history = series[max(0, index - BASELINE_DAYS) : index]
        baseline = history[np.isfinite(history)]
        if len(baseline) < MIN_BASELINE:
            continue
        eligible += 1
        expected = float(np.median(baseline))
        scale = max(robust_sigma(baseline), 1.0, 0.05 * expected)
        deviation = observed - expected
        z = deviation / scale
        if abs(z) >= threshold:
            events.append(
                AnomalyEvent(
                    artist_id=artist_id,
                    date=date.fromordinal(as_of.toordinal() - len(series) + 1 + index),
                    metric="streams",
                    observed_value=observed,
                    expected_baseline=expected,
                    deviation=deviation,
                    robust_z=round(z, 10),
                    severity=round(anomaly_severity(abs(z)), 10),
                    direction="positive" if z > 0 else "negative",
                    detection_method=METHOD,
                    provenance=provenance,
                )
            )
    return events, eligible
