from math import ceil

import numpy as np

from app.intelligence.forecasting.baselines import Values

# Normalized nonconformity: residuals are divided by each series' own point-in-time scale,
# the standard deviation of daily log1p changes over the 28 days ending at the origin.
SCALE_FEATURE = "volatility_28"
SCALE_FLOOR = 0.02


def residual_scale(volatility: float) -> float | None:
    """Per-series interval scale with a floor, or None when the volatility is unavailable."""
    if not np.isfinite(volatility):
        return None
    return max(float(volatility), SCALE_FLOOR)


def conformal_quantile(residuals: Values, level: float) -> float | None:
    """Split-conformal order statistic ceil((n+1)level)/n of absolute residuals.

    Returns None when the calibration sample is too small for the nominal level.
    """
    if not 0 < level < 1:
        raise ValueError("Interval level must be a fraction between 0 and 1")
    valid = np.sort(residuals[np.isfinite(residuals)])
    rank = ceil((len(valid) + 1) * level)
    if rank > len(valid) or not len(valid):
        return None
    return float(valid[rank - 1])


def monotone_quantiles(quantiles: list[float | None]) -> list[float | None]:
    """Widths never shrink at later steps. Once a step is unsupported, later steps are too."""
    result: list[float | None] = []
    running = 0.0
    for value in quantiles:
        if value is None or (result and result[-1] is None):
            result.append(None)
            continue
        running = max(running, value)
        result.append(running)
    return result


def log_residuals(predicted: Values, actual: Values) -> Values:
    return np.abs(np.log1p(actual) - np.log1p(predicted))


def interval_bounds(point: Values, quantile: Values) -> tuple[Values, Values]:
    """Symmetric band on the log1p scale, so the point always lies inside and bounds stay >= 0."""
    center = np.log1p(np.maximum(point, 0.0))
    lower = np.maximum(np.expm1(center - quantile), 0.0)
    upper = np.expm1(center + quantile)
    return np.minimum(lower, point), np.maximum(upper, point)


def empirical_coverage(lower: Values, upper: Values, actual: Values) -> float:
    return float(np.mean((actual >= lower) & (actual <= upper)))
