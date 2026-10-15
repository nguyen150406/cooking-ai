from app.core.config import Settings


def test_plain_postgres_url_uses_psycopg_driver() -> None:
    # Supabase's "Connect" dialog gives postgresql://; SQLAlchemy needs the driver.
    settings = Settings(
        database_url="postgresql://u:p@host:5432/postgres",
        supabase_url="https://x.supabase.co",
    )
    assert settings.database_url == "postgresql+psycopg://u:p@host:5432/postgres"
