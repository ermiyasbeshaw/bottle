from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    telegram_bot_token: str = ""
    jwt_secret: str = "dev-secret-change-in-production"
    jwt_expire_minutes: int = 10080  # 7 days
    database_url: str = "sqlite+aiosqlite:///./bottle.db"
    cors_origins: str = "http://localhost:3000"
    webhook_secret: str = ""
    app_url: str = "http://localhost:3000"
    environment: str = "development"

    @property
    def cors_origins_list(self) -> List[str]:
        return [o.strip() for o in self.cors_origins.split(",")]

    @property
    def is_production(self) -> bool:
        return self.environment == "production"

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
