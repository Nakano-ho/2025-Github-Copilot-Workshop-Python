"""Flask application factory and entrypoint wiring.

Phase 0: scaffold only. Business logic lives in blueprints and services.
"""

from flask import Flask

from config import DevConfig
from routes.api import api_bp
from routes.views import views_bp


def create_app(config_object=DevConfig) -> Flask:
	"""Application factory to enable per-env configs and testing injection."""
	app = Flask(__name__, static_folder="static", template_folder="templates")
	app.config.from_object(config_object)

	# Blueprint registration
	app.register_blueprint(views_bp)
	app.register_blueprint(api_bp, url_prefix="/api")

	return app


# For `flask run` and direct `python app.py` execution during early scaffolding
app = create_app()


if __name__ == "__main__":
	app.run(debug=True)
