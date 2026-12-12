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
```

Read an artist ID from the roster and request `/artists/{artist_id}` or `/artists/{artist_id}/history`. Use `/docs` at the server root to try the endpoints interactively.

## Trusted-network access

Bind `HOST` to the backend machine's private LAN IP, keep `PORT=8000`, and allow inbound TCP 8000 only from the trusted client or subnet on the private firewall profile. For a backend at `192.168.1.20`, set the client's base URL to `http://192.168.1.20:8000/api/v1/intelligence`. From the client machine, request `<base-url>/health` before connecting the frontend.

For browser requests, set the backend's `CORS_ORIGINS` to a JSON array containing the exact origin serving the frontend. For example, use `["http://192.168.1.30:3000"]` if the frontend is served at that address. If the browser opens `http://localhost:3000` on its own machine, use that origin instead. Restart the backend after editing `.env`.

Keep the development service on a trusted LAN. CORS is a browser policy. A public deployment needs authentication, HTTPS and network access controls configured separately.
