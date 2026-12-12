# Forecast uncertainty

Calibration `split-conformal-normalized-log-1.0.0` produces experimental prediction intervals for individual future daily values at nominal 80% and 95%. They are not confidence intervals for a mean, and nominal coverage is not guaranteed.

## Method

1. For every model, metric, development origin and step `h`, compute the absolute residual on the `log1p` scale: `|log1p(actual) − log1p(forecast)|`.
2. Divide it by the artist's scale at the origin: `s = max(volatility_28, 0.02)`, the standard deviation of the last 28 daily log changes. This lets volatile series receive wider intervals than steady ones.
3. For each step, take the finite-sample conformal quantile `q_h` at rank `ceil((n + 1) × level)` of the `n` normalized residuals, then make the quantiles non-decreasing across steps.
4. At serving time the bounds are `expm1(log1p(point) ± q_h × s)`, with the lower bound floored at zero.

The end-block interval for the growth range uses its own quantile of the normalized absolute error of the 7-day end-block mean, per horizon. `growth_lower_pct` and `growth_upper_pct` apply the growth formula to that range. The conservative predictive ranking orders by `growth_lower_pct`.

Calibration uses only development residuals with targets on or before 2025-05-30 (1,320 streams residuals per step at 7 days, 120 artists × 11 origins) and is frozen in `artifacts/forecasting/calibration.json` before the holdout. Intervals are unavailable before the selection cutoff, because the calibration evidence postdates those dates, and whenever the artist scale or enough calibration samples are missing. The response then states `unavailable_reason`.

## Measured holdout coverage

Selected model (`ensemble_ets_xgboost`), final holdout, synthetic data. Daily coverage is the share of daily actuals inside the interval; end-block coverage applies to the 7-day end-block mean. Relative width is the mean interval width divided by the mean actual value.

| Metric | Horizon | 80% daily | 80% end block | 80% rel. width | 95% daily | 95% end block | 95% rel. width |
| --- | --- | --- | --- | --- | --- | --- | --- |
| streams | 7 d | 0.820 | 0.831 | 0.38 | 0.969 | 0.981 | 0.74 |
| streams | 14 d | 0.859 | 0.917 | 0.52 | 0.979 | 0.994 | 1.48 |
| streams | 30 d | 0.897 | 0.817 | 0.76 | 0.995 | 1.000 | 4.30 |
| listeners | 7 d | 0.816 | 0.810 | 0.38 | 0.969 | 0.985 | 0.74 |
| listeners | 14 d | 0.857 | 0.919 | 0.51 | 0.979 | 0.994 | 1.46 |
| listeners | 30 d | 0.895 | 0.833 | 0.75 | 0.995 | 1.000 | 3.97 |

At 7 days, coverage is close to nominal. At 14 and 30 days the intervals over-cover: they are wider than necessary on this holdout, and the 95% interval at 30 days is very wide (about four times the mean level). This reflects the larger, regime-dependent errors of the development period, when several profiles changed level. The 30-day figures come from a single origin of 120 forecasts.

## Limitations

- Split-conformal guarantees assume exchangeable residuals. Daily series are autocorrelated and regimes shift, so the guarantee does not hold here.
- One quantile per step and metric is pooled across artists; the volatility scale is the only artist-specific adjustment.
- Daily intervals are marginal per day. They do not describe the uncertainty of a whole path or of a horizon total.
- Calibration was performed on synthetic behavior profiles and says nothing about real streaming data.
