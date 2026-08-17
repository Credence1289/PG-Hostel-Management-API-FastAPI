from sqlalchemy.ext.asyncio import AsyncEngine, create_async_engine

from app.core.config import settings

if not settings.DATABASE_URL:
    raise ValueError("DATABASE_URL is not set in the environment variables.")

AsyncEngine = create_async_engine(
    settings.DATABASE_URL,
    echo=False,
    pool_size=5,
    max_overflow=10,
    pool_pre_ping=True,
    connect_args={
        "ssl": "require"
    }
)   