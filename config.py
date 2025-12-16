"""Configuration objects for Flask app.

Phase 0: scaffold defaults. Override via environment if needed.
"""

import os
from pathlib import Path


class BaseConfig:
    SECRET_KEY = os.environ.get("SECRET_KEY", "dev-secret-key")
    TEMPLATES_AUTO_RELOAD = True
    # Placeholder DB URI; swap when wiring persistence
    DATABASE_URI = os.environ.get("DATABASE_URI", f"sqlite:///{Path('instance') / 'app.db'}")


class DevConfig(BaseConfig):
    DEBUG = True


class TestConfig(BaseConfig):
    TESTING = True
    DEBUG = False
    DATABASE_URI = "sqlite:///:memory:"


class ProdConfig(BaseConfig):
    DEBUG = False
    TESTING = False
