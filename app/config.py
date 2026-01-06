from pydantic_settings import BaseSettings



class Settings(BaseSettings):
    DATABASE_URL: str
    SECRET_KEY: str
    ALGO: str = "HS256"
    TOKEN_TIME_IN_MINUTES: int = 60

    class Config:
        env_file = ".env"


settings = Settings()