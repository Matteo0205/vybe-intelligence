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
}


def main() -> None:
    """Capture OpenAPI and public examples from the committed dataset."""
    settings = Settings.model_construct(dataset_dir=ROOT / "data/synthetic")
    paths = {f"examples/{name}": route for name, route in EXAMPLES.items()}
    paths["openapi.json"] = "/openapi.json"
    with TestClient(create_app(settings)) as client:
        for filename, route in paths.items():
            response = client.get(route)
            response.raise_for_status()
            payload = json.dumps(response.json(), ensure_ascii=False, allow_nan=False, indent=2)
            destination = INTEGRATION / filename
            destination.parent.mkdir(parents=True, exist_ok=True)
            destination.write_text(f"{payload}\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
