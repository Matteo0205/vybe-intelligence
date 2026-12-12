# VYBE Intelligence frontend integration

Use the [OpenAPI contract](openapi.json) and import the types from [types.ts](types.ts). All artist and metric values are generated. The example files are FastAPI TestClient responses using the committed synthetic dataset.

| GET path relative to the API base URL | Type | Example |
| --- | --- | --- |
| `/artists?limit=3` | `ArtistPage` | [artists.json](examples/artists.json) |
| `/artists/vybe-001` | `ArtistProfile` | [artist_profile.json](examples/artist_profile.json) |
| `/artists/vybe-001/history?limit=3` | `ArtistHistory` | [artist_history.json](examples/artist_history.json) |
| `/artists/vybe-001/features` | `ArtistFeatures` | [artist_features.json](examples/artist_features.json) |
| `/artists/vybe-001/trend-dna` | `TrendDNA` | [trend_dna.json](examples/trend_dna.json) |
| `/artists/vybe-001/signals` | `ArtistSignals` | [artist_signals.json](examples/artist_signals.json) |
| `/artists/vybe-002/anomalies?window_days=90` | `ArtistAnomalies` | [artist_anomalies.json](examples/artist_anomalies.json) |
| `/features/definitions` | `FeatureDefinitions` | [feature_definitions.json](examples/feature_definitions.json) |
| `/features/summary?limit=2` | `FeatureSummary` | [feature_summary.json](examples/feature_summary.json) |
| `/artists/vybe-001/breakout` | `BreakoutProfile` | [breakout.json](examples/breakout.json) |
| `/rankings/breakout?limit=3` | `Ranking` | [breakout_rankings.json](examples/breakout_rankings.json) |
| `/rankings/momentum?limit=3` | `Ranking` | [momentum_rankings.json](examples/momentum_rankings.json) |
| `/artists/vybe-001/breakout/history?start_date=2025-03-01&end_date=2025-03-22` | `BreakoutHistory` | [breakout_history.json](examples/breakout_history.json) |
| `/artists/vybe-001/breakout/sensitivity` | `Sensitivity` | [breakout_sensitivity.json](examples/breakout_sensitivity.json) |
| `/artists/compare?artist_ids=vybe-001&artist_ids=vybe-002` | `ArtistComparison` | [artist_comparison.json](examples/artist_comparison.json) |
| `/scoring/definitions` | `ScoringDefinitions` | [scoring_definitions.json](examples/scoring_definitions.json) |
| `/telemetry/summary` | `TelemetrySummary` | [telemetry_summary.json](examples/telemetry_summary.json) |
| `/artists/vybe-001/lifecycle` | `LifecycleProfile` | [lifecycle.json](examples/lifecycle.json) |
| `/artists/vybe-010/lifecycle/history?start_date=2025-03-20&end_date=2025-05-01` | `LifecycleHistory` | [lifecycle_history.json](examples/lifecycle_history.json) |
| `/artists/vybe-010/lifecycle/transitions` | `ArtistTransitions` | [lifecycle_transitions.json](examples/lifecycle_transitions.json) |
| `/artists/vybe-010/change-points` | `ArtistChangePoints` | [change_points.json](examples/change_points.json) |
| `/artists/vybe-010/regimes` | `ArtistRegimes` | [regimes.json](examples/regimes.json) |
| `/artists/vybe-012/viral-events` | `ArtistViralEvents` | [viral_events.json](examples/viral_events.json) |
| `/lifecycle/definitions` | `LifecycleDefinitions` | [lifecycle_definitions.json](examples/lifecycle_definitions.json) |
| `/lifecycle/summary?limit=3` | `LifecycleSummary` | [lifecycle_summary.json](examples/lifecycle_summary.json) |
| `/lifecycle/transitions?limit=5` | `TransitionFeed` | [lifecycle_transition_feed.json](examples/lifecycle_transition_feed.json) |
| `/artists/vybe-001/forecast?horizon_days=7` | `ArtistForecast` | [forecast_7d.json](examples/forecast_7d.json) |
| `/artists/vybe-001/forecast?horizon_days=14` | `ArtistForecast` | [forecast_14d.json](examples/forecast_14d.json) |
| `/artists/vybe-001/forecast?horizon_days=30` | `ArtistForecast` | [forecast_30d.json](examples/forecast_30d.json) |
| `/artists/vybe-001/forecast?metric=listeners&horizon_days=14&interval_level=95` | `ArtistForecast` | [forecast_listeners.json](examples/forecast_listeners.json) |
| `/artists/vybe-001/forecast?horizon_days=14&as_of=2025-04-01` | `ArtistForecast` | [forecast_point_in_time.json](examples/forecast_point_in_time.json) |
| `/artists/vybe-001/forecast/evaluation?horizon_days=7` | `ArtistForecastEvaluation` | [forecast_evaluation.json](examples/forecast_evaluation.json) |
| `/rankings/predictive-breakout?horizon_days=14&limit=3` | `PredictiveRanking` | [predictive_breakout_rankings.json](examples/predictive_breakout_rankings.json) |
| `/forecasting/models` | `ForecastingModels` | [forecasting_models.json](examples/forecasting_models.json) |
| `/forecasting/leaderboard?horizon_days=7` | `ForecastLeaderboard` | [forecasting_leaderboard.json](examples/forecasting_leaderboard.json) |
| `/forecasting/definitions` | `ForecastingDefinitions` | [forecasting_definitions.json](examples/forecasting_definitions.json) |
| `/forecasting/summary?horizon_days=30` | `ForecastingSummary` | [forecasting_summary.json](examples/forecasting_summary.json) |
| `/dataset/summary` | `DatasetSummary` | [dataset_summary.json](examples/dataset_summary.json) |
| `/exports/artists.json` | `ArtistExport` | Complete public artist roster |
| `/exports/metrics.csv` | CSV | All public daily observations |
| `/health` | `HealthResponse` | Service liveness |
| `/system/info` | `SystemInfoResponse` | `data_mode` and loaded modules |

Artist IDs such as `vybe-001` are stable for the committed catalog. Keep the ID when linking profiles and history. Lists use `limit` (1–180) and zero-based `offset`. `total` is the count after filtering and before pagination. Request `offset + limit` to advance when that value is below `total`. Artist results are ordered by ID and history is ordered by date, oldest first.

Artist filters are case-insensitive. Use `genre` for an exact match, `country` for a two-letter code, or `q` for a substring of the display name. Combine filters by supplying them together. History accepts inclusive `start_date` and `end_date` as ISO 8601 calendar dates (`YYYY-MM-DD`). A missing artist returns 404, an inverted date range returns 400, invalid query/path values return 422 and dataset routes return 503 when no dataset is configured.

The JSON export contains a provenance object and the complete roster. Every CSV row includes `source`, `dataset_id`, and `generator_version` alongside `artist_id`, `date`, `streams`, `listeners` and `saves`. Use these provenance fields when displaying or storing exports. Evaluation labels are private.

## Trend DNA

The analytic artist routes and comparison summary accept `window_days` (7, 14, 30, 60 or 90, default 30) and an inclusive `as_of` date in `YYYY-MM-DD` format. Omit the cutoff to use the latest dataset date. The comparison route accepts `limit` (1–50, default 10), zero-based `offset`, and case-insensitive exact `genre` and `market` filters. The market filter uses the artist's catalog country. Results use stable artist ID order.

Use the feature name as the stable axis or card key. A numeric score is bounded by 0 and 100. Display the raw value with `raw_unit` and annotate the score with its `score_direction`. Use a gap or an unavailable marker for null and surface `unavailable_reason`, `warnings` and `valid_observations`. Compare profiles at the same window, cutoff, dataset and feature version. A higher risk or anomaly score denotes more risk or stronger statistical unusualness. For anomaly charts, events provide chronological dates, observed streams, baseline streams, signed deviation, severity and provenance. Signals provide short observations with factual numeric evidence.

To regenerate these examples and the OpenAPI snapshot, run `uv run --locked python -m scripts.generate_integration_kit`. See [methodology](../docs/methodology.md) for formulas and normalization.

## Breakout Intelligence

The individual score, sensitivity, comparison and rankings use the same `window_days` and optional inclusive `as_of` parameters as Trend DNA. A response supplies the dataset provenance, both model versions and the descriptive methodology. Score values and penalties are 0–100 points and configured weights, effective weights and weighted coverage are fractions. Use the timestamps and versions when comparing responses or constructing cache keys.

- Use `final_score` and `category` for the gauge. Categories and exact boundaries come from `/scoring/definitions`. With `unadjusted`, a base is available and the final score is null. With `unavailable`, the base and final score are null. Display `warnings` and `data_confidence` alongside the score.
- For a contribution waterfall, add each non-null `weighted_contribution`, then subtract the reported fragility penalty. The final score has a floor of zero. Use `original_value`, `scoring_input` and `score_direction` for detail text. Risk flags are independent observations. A risk status of `unavailable` means its input evidence is missing.
- Rankings accept `limit` (1–50, default 10), `offset` (zero-based), exact case-insensitive `genre`, `country` and `market`, and `min_feature_coverage` (0–1, default 0.80). Country and market both filter the catalog country. Ranks are one-based within the eligible filtered cohort and ties use ascending artist ID. `matching_count = eligible_count + excluded_count`. Continue paging until `offset + limit ≥ eligible_count`. Breakout ranks use the final score. Momentum ranks use original normalized momentum and can carry a null final score.
- Comparison uses repeated `artist_ids` for two to five unique IDs. `differences` are left minus right in input order, with null when either final score is unavailable. Use `features` alongside the score for side-by-side indicators.
- History uses inclusive `start_date` and `end_date` (ISO calendar dates), `window_days`, and `interval_days` (1–90, default 7). The date span is capped at 180 days and 60 points. Use each `points[].date` as its own cutoff and retain gaps for unavailable scores.
- Sensitivity accepts `perturbation` in normalized feature points (greater than 0 and at most 25, default 10). `actual_perturbation` is signed and may be smaller at a boundary. Use `score_delta` and `penalty_delta` as returned. Null indicates the underlying score or penalty could not be calculated.
- `/telemetry/summary` uses local counters and returns 404 unless `TELEMETRY_ENABLED=true`. The example captures an actual enabled app after two identical breakout requests.

## Lifecycle

Lifecycle accepts `window_days` (7, 14, 30, 60 or 90), `metric=streams|listeners` and inclusive ISO `as_of`. Use `current_state` for the confirmed label and `candidate_state` for the latest evidence. Keep `state_entry_date` nullable when `left_censored` is true. The duration then covers the observed portion of the run. `/lifecycle/definitions` supplies stable identifiers, descriptions and thresholds.

History requires inclusive `start_date` and `end_date` and accepts `interval_days` (1–90, default 7). It permits up to 180 days and 60 returned points. Every point uses its own date. Treat null activity values as gaps. Use metric units for raw counts, log units per day for slope, log units per day squared for acceleration, and fractions for drawdown and recovery. A recovered fraction can exceed 1. The 0–100 trend strength is a descriptive magnitude.

Render transition onset and confirmation separately. Change points provide both estimated date and detection date. The default `/change-points` mode is `point_in_time`. The default `/regimes` mode is `retrospective`. Use the same explicit `analysis_mode` on both for linked timelines. Retrospective boundaries may be revised as more data arrives. Confirmed peaks have a confirmation date, and ongoing events or peak candidates can have null closing or confirmation dates. Decay fields are nullable.

Summary and feed accept `genre`, `country`, `lifecycle_state`, `limit` (1–50, default 10), and zero-based `offset`. Summary state filters apply to the current confirmed state. Its counts and percentages always cover all matching artists, including unavailable cases, before list pagination. The feed state filter applies to the destination state. Feed `start_date` and `end_date` filter confirmation dates, default to the 30 days ending at the cutoff, and can span up to 180 days. For tooltips, show the measured evidence, coverage and warnings instead of extrapolating across missing days.

## Predictive forecasting (experimental)

Forecasts are model predictions on synthetic data, not observations. Every forecast payload carries `data_source: "synthetic"`, `experimental: true`, versions and provenance. Display them as projections and keep them visually separate from observed history.

- `/artists/{artist_id}/forecast` accepts `metric=streams|listeners`, `horizon_days=7|14|30` (default 30), `interval_level=80|95` (default 80) and inclusive ISO `as_of`. Omit `as_of` for the latest dataset date. Other horizons, metrics and levels return 422. `forecast_points` start the day after `as_of`, one per calendar day, with `days_ahead` 1..H.
- Treat `lower_bound` and `upper_bound` as experimental prediction intervals for individual daily values, not confidence intervals for a mean. They are null when `prediction_intervals.available` is false; show `prediction_intervals.unavailable_reason` instead. Compare the nominal level with `holdout_daily_empirical_coverage` when present.
- `forecast_summary.total_predicted_value` is a sum of daily streams. It is null for listeners because daily listeners are not additive (`total_unavailable_reason`). `expected_growth_pct` compares the mean of the last 7 forecast days with the mean of the 7 observed days ending at `as_of` (`historical_baseline`). `growth_lower_pct` and `growth_upper_pct` use the end-block interval and can be null.
- `model_id`, `model_version`, `model_family` and `training_cutoff` identify the model actually used. `model_selection` explains the development-validated choice, any fallback (`fallback_used`, `attempted_models`) and the candidate scores. Before the selection cutoff `scope` is `a_priori_default`: the service then uses ETS without intervals, because selection and calibration evidence postdate that `as_of`.
- `evaluation_metrics` are catalog-level final-holdout scores for the used model. They appear only when `as_of` is on or after the last holdout target date, and `warnings` then omits `holdout_evaluation_postdates_as_of`. They describe synthetic data only and are not per-artist accuracy.
- `/artists/{artist_id}/forecast/evaluation` is retrospective: it returns the frozen holdout forecasts for that artist next to the observed values, so you can draw predicted versus actual lines.
- `/rankings/predictive-breakout` orders artists by forecast `expected_growth` or by `conservative_growth` (the lower interval bound). It accepts the forecast parameters plus `minimum_activity` (default 100 per day), `genre`, `country`, `limit` (1–50) and `offset`. `matching_count = eligible_count + excluded_count`, and `exclusion_counts` names each reason. Each entry carries the descriptive Breakout score separately; the two scores answer different questions and should not be merged.
- `/forecasting/models`, `/forecasting/leaderboard` (`period=final_holdout|development`), `/forecasting/definitions` and `/forecasting/summary` describe models, artifacts, measured evaluation, formulas and the catalog growth distribution. The leaderboard returns 404 if no evaluation report is deployed.

### Reliability metadata and display guidance

Each forecast has `reliability`, each predictive ranking has `reliability`, and `/forecasting/definitions` lists `reliability_rules`, `output_semantics`, `suggested_discovery_horizon_days` (14) and `recommended_display_interval_level` (80). These fields are additive; existing fields and API defaults are unchanged.

- `reliability` keeps separate kinds of evidence apart: input completeness (`input_data_status`), historical accuracy (`historical_accuracy`), interval calibration (`interval_calibration`) and historical ranking performance (`historical_ranking`). There is no composite confidence score. Do not derive one, and do not show `1 - wape` as an accuracy percentage.
- Every evidence block has `available` and `unavailable_reason`. When `evidence_timing.timing` is `postdates_as_of`, all holdout numbers are null because they did not exist at that `as_of`. Show "Validation evidence not available for this date", not zeros.
- Show the sample size with every score: `evaluation_origin_count` and `evaluation_forecast_count`. Label scores as catalog-level results on synthetic data (`evaluation_dataset_type`), not per-artist accuracy.
- `historical_ranking` describes the eligible holdout catalog at the standard activity floor of 100 per day. Filters and custom activity floors change the returned cohort. Conservative ranking evidence is available at 80% only. Requests with `order_by=conservative_growth&interval_level=95` still return ranked artists, with `unavailable_reason=no_holdout_ranking_record_for_interval_level` for the ranking evidence.
- Map `reliability_warnings` to short badges. `synthetic_validation_only` is always present. Show `experimental_long_horizon` and `limited_evaluation_origins` on 30-day views, `wide_prediction_interval` beside the band, and `weak_historical_breakout_precision` on rankings whose horizon underperformed descriptive references. The exact rules are in `reliability_rules`.
- Default to the 14-day horizon for discovery views (`suggested_discovery_horizon_days`). This is product guidance from synthetic results, not a proven optimum. The API default stays 30 days, so request `horizon_days=14` explicitly. Keep 7 and 30 days available and label 30 days as experimental.
- Draw the 80% band by default and offer 95% as an option. Show `interval_calibration.forecast_interval_relative_width` or the band itself, because high coverage with a very wide band is not informative.
- Describe point forecasts and totals as median-like projections (`point_forecast_semantics`). Describe `expected_growth_pct` and `ranking_value` as growth estimates, not expectations or probabilities.
- Historical `as_of` requests compute live. Show a loading state and use a client timeout of at least 60 seconds for historical catalog rankings.

A forecast for the latest cutoff is served from a checksummed precomputed snapshot and normally returns in well under a second. A historical `as_of` runs the models live and can take several hundred milliseconds per artist. A cold historical catalog ranking can take tens of seconds. Repeat requests can reuse cached per-artist forecasts. Use a longer client timeout for those requests.

## Local development

Run `uv sync --locked` and `uv run --locked python -m app` from the backend repository root. Set `VYBE_INTELLIGENCE_BASE_URL` to `http://127.0.0.1:8000/api/v1/intelligence`. For browser code, use your framework's public configuration, such as `NEXT_PUBLIC_VYBE_INTELLIGENCE_BASE_URL` in Next.js. The backend allows both localhost and loopback on port 3000 by default.

```javascript
const baseUrl = (
  process.env.VYBE_INTELLIGENCE_BASE_URL ??
  "http://127.0.0.1:8000/api/v1/intelligence"
).replace(/\/+$/, "");

export async function fetchArtists({ limit = 25, offset = 0, genre } = {}) {
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  if (genre) params.set("genre", genre);

  const response = await fetch(baseUrl + "/artists?" + params, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(3000),
  });
  if (!response.ok) {
    throw new Error("Intelligence API returned HTTP " + response.status);
  }
  return response.json();
}

export async function fetchTrendDna(artistId, { windowDays = 30, asOf } = {}) {
  const params = new URLSearchParams({ window_days: String(windowDays) });
  if (asOf) params.set("as_of", asOf);

  const path = "/artists/" + encodeURIComponent(artistId) + "/trend-dna";
  const response = await fetch(baseUrl + path + "?" + params, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(3000),
  });
  if (!response.ok) {
    throw new Error("Intelligence API returned HTTP " + response.status);
  }
  return response.json();
}

export async function fetchBreakoutComparison(artistIds, { windowDays = 30, asOf } = {}) {
  const params = new URLSearchParams({ window_days: String(windowDays) });
  if (asOf) params.set("as_of", asOf);
  for (const id of artistIds) params.append("artist_ids", id);

  const response = await fetch(baseUrl + "/artists/compare?" + params, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(3000),
  });
  if (!response.ok) {
    throw new Error("Intelligence API returned HTTP " + response.status);
  }
  return response.json();
}

export async function fetchLifecycle(artistId, { windowDays = 30, metric = "streams", asOf } = {}) {
  const params = new URLSearchParams({ window_days: String(windowDays), metric });
  if (asOf) params.set("as_of", asOf);
  const path = "/artists/" + encodeURIComponent(artistId) + "/lifecycle";
  const response = await fetch(baseUrl + path + "?" + params, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error("Intelligence API returned HTTP " + response.status);
  return response.json();
}

export async function fetchForecast(
  artistId,
  { metric = "streams", horizonDays = 30, intervalLevel = 80, asOf } = {},
) {
  const params = new URLSearchParams({
    metric,
    horizon_days: String(horizonDays),
    interval_level: String(intervalLevel),
  });
  if (asOf) params.set("as_of", asOf);
  const path = "/artists/" + encodeURIComponent(artistId) + "/forecast";
  const response = await fetch(baseUrl + path + "?" + params, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(asOf ? 30000 : 5000),
  });
  if (!response.ok) throw new Error("Intelligence API returned HTTP " + response.status);
  return response.json();
}

export async function fetchPredictiveRanking({
  metric = "streams",
  horizonDays = 14,
  orderBy = "expected_growth",
  limit = 10,
  offset = 0,
  genre,
  asOf,
} = {}) {
  const params = new URLSearchParams({
    metric,
    horizon_days: String(horizonDays),
    order_by: orderBy,
    limit: String(limit),
    offset: String(offset),
  });
  if (genre) params.set("genre", genre);
  if (asOf) params.set("as_of", asOf);
  const response = await fetch(baseUrl + "/rankings/predictive-breakout?" + params, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(asOf ? 180000 : 10000),
  });
  if (!response.ok) throw new Error("Intelligence API returned HTTP " + response.status);
  return response.json();
}
```

Read an artist ID from the roster and request `/artists/{artist_id}` or `/artists/{artist_id}/history`. Use `/docs` at the server root to try the endpoints interactively.

## Trusted-network access

Bind `HOST` to the backend machine's private LAN IP, keep `PORT=8000`, and allow inbound TCP 8000 only from the trusted client or subnet on the private firewall profile. For a backend at `192.168.1.20`, set the client's base URL to `http://192.168.1.20:8000/api/v1/intelligence`. From the client machine, request `<base-url>/health` before connecting the frontend.

For browser requests, set the backend's `CORS_ORIGINS` to a JSON array containing the exact origin serving the frontend. For example, use `["http://192.168.1.30:3000"]` if the frontend is served at that address. If the browser opens `http://localhost:3000` on its own machine, use that origin instead. Restart the backend after editing `.env`.

Keep the development service on a trusted LAN. CORS is a browser policy. A public deployment needs authentication, HTTPS and network access controls configured separately.
