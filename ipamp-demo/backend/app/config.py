import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    # Falls back to a local SQLite file so the app runs out of the box.
    # Set SQLALCHEMY_DATABASE_URI to use MySQL/Postgres instead.
    SQLALCHEMY_DATABASE_URI = os.getenv("SQLALCHEMY_DATABASE_URI") or "sqlite:///app.db"
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # JWT settings
    JWT_SECRET_KEY = "dev-secret-123"
    JWT_TOKEN_LOCATION = ["headers"]
    JWT_HEADER_NAME = "Authorization"
    JWT_HEADER_TYPE = "Bearer"

class SecureConfig(Config):
    ENABLE_VULNS = False

class VulnConfig(Config):
    ENABLE_VULNS = True