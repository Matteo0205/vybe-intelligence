from datetime import date
from functools import lru_cache
from typing import Annotated

from fastapi import APIRouter, HTTPException, Query
from pydantic import BeforeValidator

from app.api.intelligence.artists import NOT_FOUND, Offset
from app.dataset import Dataset
from app.intelligence.features.definitions import DEFINITIONS, FEATURE_VERSION
from app.intelligence.trend_dna import build_trend_dna
from app.schemas.artists import ArtistId, ErrorResponse, Page
from app.schemas.features import (
    AnalysisWindow,
    AnomalyEvent,
    ArtistAnomalies,
    ArtistFeatures,
    ArtistSignals,
    FeatureDefinitions,
    TrendDNA,
)


def iso_day(value: str | date) -> date:
    if isinstance(value, date):
        return value
    parsed = date.fromisoformat(value)
    if value != parsed.isoformat():
        raise ValueError("Use an ISO calendar date (YYYY-MM-DD)")
    return parsed


AsOf = Annotated[
    Annotated[date, BeforeValidator(iso_day)] | None,
    Query(description="Inclusive ISO calendar cutoff. Defaults to the latest dataset date."),
]
WindowDays = Annotated[AnalysisWindow, Query(description="Number of calendar days ending at as_of")]
ComparisonLimit = Annotated[int, Query(ge=1, le=50)]
UNAVAILABLE = {503: {"description": "Synthetic dataset is not configured", "model": ErrorResponse}}
ARTIST_ERRORS = {**NOT_FOUND, **UNAVAILABLE}


def create_feature_router(dataset: Dataset | None) -> APIRouter:
    router = APIRouter(tags=["Trend DNA"])
    artists = {artist.artist_id: artist for artist in dataset.artists} if dataset else {}
    rows = dataset.metrics.partition_by("artist_id", as_dict=True) if dataset else {}

    @lru_cache(maxsize=512)
    def calculate(
        dataset_id: str,
        feature_version: str,
        artist_id: str,
        window: AnalysisWindow,
        as_of: date,
    ) -> tuple[TrendDNA, list[AnomalyEvent]]:
        # A new router gets its own cache and immutable dataset snapshot.
        if dataset is None:
            raise HTTPException(503, "Synthetic dataset is not configured")
        return build_trend_dna(
            artists[artist_id], rows[(artist_id,)], dataset.summary.provenance, as_of, window
        )

    def analyze(
        artist_id: str, window: AnalysisWindow, as_of: date | None
    ) -> tuple[TrendDNA, list[AnomalyEvent]]:
        if dataset is None:
            raise HTTPException(503, "Synthetic dataset is not configured")
        if artist_id not in artists:
            raise HTTPException(404, "Artist not found")
        return calculate(
            dataset.summary.provenance.dataset_id,
            FEATURE_VERSION,
            artist_id,
            window,
            as_of or dataset.summary.end_date,
        )

    @router.get("/artists/{artist_id}/features", responses=ARTIST_ERRORS)
    def artist_features(
        artist_id: ArtistId, window_days: WindowDays = AnalysisWindow.DAYS_30, as_of: AsOf = None
    ) -> ArtistFeatures:
        trend, _ = analyze(artist_id, window_days, as_of)
        return ArtistFeatures(**trend.model_dump(exclude={"signals"}))

    @router.get("/artists/{artist_id}/trend-dna", responses=ARTIST_ERRORS)
    def trend_dna(
        artist_id: ArtistId, window_days: WindowDays = AnalysisWindow.DAYS_30, as_of: AsOf = None
    ) -> TrendDNA:
        return analyze(artist_id, window_days, as_of)[0]

    @router.get("/artists/{artist_id}/signals", responses=ARTIST_ERRORS)
    def artist_signals(
        artist_id: ArtistId, window_days: WindowDays = AnalysisWindow.DAYS_30, as_of: AsOf = None
    ) -> ArtistSignals:
        trend, _ = analyze(artist_id, window_days, as_of)
        return ArtistSignals(**trend.model_dump(exclude={"features"}))

    @router.get("/artists/{artist_id}/anomalies", responses=ARTIST_ERRORS)
    def artist_anomalies(
        artist_id: ArtistId, window_days: WindowDays = AnalysisWindow.DAYS_30, as_of: AsOf = None
    ) -> ArtistAnomalies:
        trend, events = analyze(artist_id, window_days, as_of)
        return ArtistAnomalies(
            **trend.model_dump(exclude={"features", "signals"}), anomalies=events
        )

    @router.get("/features/definitions")
    def feature_definitions() -> FeatureDefinitions:
        return FeatureDefinitions(
            feature_version=FEATURE_VERSION, definitions=list(DEFINITIONS.values())
        )

    @router.get("/features/summary", responses=UNAVAILABLE)
    def feature_summary(
        window_days: WindowDays = AnalysisWindow.DAYS_30,
        as_of: AsOf = None,
        limit: ComparisonLimit = 10,
        offset: Offset = 0,
        genre: Annotated[str | None, Query(description="Exact genre, case-insensitive")] = None,
        market: Annotated[
            str | None, Query(description="Artist country code, case-insensitive")
        ] = None,
    ) -> Page[TrendDNA]:
        if dataset is None:
            raise HTTPException(503, "Synthetic dataset is not configured")
        matches = [
            artist
            for artist in dataset.artists
            if (genre is None or artist.genre.casefold() == genre.casefold())
            and (market is None or artist.country.casefold() == market.casefold())
        ]
        return Page[TrendDNA](
            provenance=dataset.summary.provenance,
            items=[
                analyze(artist.artist_id, window_days, as_of)[0]
                for artist in matches[offset : offset + limit]
            ],
            total=len(matches),
            limit=limit,
            offset=offset,
        )

    return router
