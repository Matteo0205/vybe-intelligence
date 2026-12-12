import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.docs import add_documentation
from app.api.intelligence.artists import create_artist_router
from app.api.intelligence.features import create_feature_router
from app.api.intelligence.system import create_system_router
from app.core.config import Settings
from app.dataset import load_dataset

logger = logging.getLogger(__name__)


def create_app(settings: Settings | None = None) -> FastAPI:
    """Construct an independent service instance from its settings."""
    config = settings if settings is not None else Settings()
    dataset = load_dataset(config.dataset_dir) if config.dataset_dir.exists() else None

    @asynccontextmanager
    async def lifespan(_: FastAPI) -> AsyncIterator[None]:
        logger.info("Starting %s %s (%s)", config.app_name, config.app_version, config.app_env)
        try:
            yield
        finally:
            logger.info("Stopped %s", config.app_name)

    app = FastAPI(
        title=config.app_name,
        version=config.app_version,
        description="System and synthetic artist data API for VYBE — The Breakout Lab.",
        debug=config.app_debug,
        docs_url=None,
        redoc_url=None,
        lifespan=lifespan,
    )
    app.add_middleware(CORSMiddleware, allow_origins=config.cors_origins, allow_methods=["GET"])
    app.include_router(create_system_router(config, dataset is not None), prefix=config.api_prefix)
    app.include_router(create_artist_router(dataset), prefix=config.api_prefix)
    app.include_router(create_feature_router(dataset), prefix=config.api_prefix)
    add_documentation(app)
    return app
