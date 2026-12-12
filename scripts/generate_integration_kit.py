import json
from pathlib import Path

from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app

ROOT = Path(__file__).resolve().parents[1]
INTEGRATION = ROOT / "integration"
PREFIX = "/api/v1/intelligence"
EXAMPLES = {
    "artists.json": f"{PREFIX}/artists?limit=3",
    "artist_profile.json": f"{PREFIX}/artists/vybe-001",
    "artist_history.json": f"{PREFIX}/artists/vybe-001/history?limit=3",
    "dataset_summary.json": f"{PREFIX}/dataset/summary",
    "artist_features.json": f"{PREFIX}/artists/vybe-001/features",
    "trend_dna.json": f"{PREFIX}/artists/vybe-001/trend-dna",
    "artist_signals.json": f"{PREFIX}/artists/vybe-001/signals",
    "artist_anomalies.json": f"{PREFIX}/artists/vybe-002/anomalies?window_days=90",
    "feature_definitions.json": f"{PREFIX}/features/definitions",
    "feature_summary.json": f"{PREFIX}/features/summary?limit=2",
    "breakout.json": f"{PREFIX}/artists/vybe-001/breakout",
    "breakout_rankings.json": f"{PREFIX}/rankings/breakout?limit=3",
    "momentum_rankings.json": f"{PREFIX}/rankings/momentum?limit=3",
    "breakout_history.json": (
        f"{PREFIX}/artists/vybe-001/breakout/history?start_date=2025-03-01&end_date=2025-03-22"
    ),
    "breakout_sensitivity.json": f"{PREFIX}/artists/vybe-001/breakout/sensitivity",
    "artist_comparison.json": f"{PREFIX}/artists/compare?artist_ids=vybe-001&artist_ids=vybe-002",
    "scoring_definitions.json": f"{PREFIX}/scoring/definitions",
}
LIFECYCLE_EXAMPLES = {
    "lifecycle.json": f"{PREFIX}/artists/vybe-001/lifecycle",
    "lifecycle_history.json": (
        f"{PREFIX}/artists/vybe-010/lifecycle/history?start_date=2025-03-20&end_date=2025-05-01"
    ),
    "lifecycle_transitions.json": f"{PREFIX}/artists/vybe-010/lifecycle/transitions",
    "change_points.json": f"{PREFIX}/artists/vybe-010/change-points",
    "regimes.json": f"{PREFIX}/artists/vybe-010/regimes",
    "viral_events.json": f"{PREFIX}/artists/vybe-012/viral-events",
    "lifecycle_definitions.json": f"{PREFIX}/lifecycle/definitions",
    "lifecycle_summary.json": f"{PREFIX}/lifecycle/summary?limit=3",
    "lifecycle_transition_feed.json": f"{PREFIX}/lifecycle/transitions?limit=5",
}


def write_response(destination: Path, payload: object) -> None:
    encoded = json.dumps(payload, ensure_ascii=False, allow_nan=False, indent=2)
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(f"{encoded}\n", encoding="utf-8", newline="\n")


def main() -> None:
    """Capture OpenAPI and public examples from the committed dataset."""
    settings = Settings.model_construct(dataset_dir=ROOT / "data/synthetic")
    paths = {f"examples/{name}": route for name, route in (EXAMPLES | LIFECYCLE_EXAMPLES).items()}
    paths["openapi.json"] = "/openapi.json"
    with TestClient(create_app(settings)) as client:
        for filename, route in paths.items():
            response = client.get(route)
            response.raise_for_status()
            write_response(INTEGRATION / filename, response.json())
    with TestClient(create_app(settings.model_copy(update={"telemetry_enabled": True}))) as client:
        for _ in range(2):
            client.get(EXAMPLES["breakout.json"]).raise_for_status()
        response = client.get(f"{PREFIX}/telemetry/summary")
        response.raise_for_status()
        write_response(INTEGRATION / "examples/telemetry_summary.json", response.json())


if __name__ == "__main__":
    main()
