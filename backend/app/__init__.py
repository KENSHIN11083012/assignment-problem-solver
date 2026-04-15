import os
from flask import Flask
from flask_cors import CORS

def create_app():
    app = Flask(__name__)

    allowed_origins = [
        "http://localhost",       # Docker (nginx puerto 80)
        "http://localhost:4321",  # Dev (astro)
    ]
    frontend_url = os.environ.get("FRONTEND_URL")
    if frontend_url and frontend_url not in allowed_origins:
        allowed_origins.append(frontend_url)

    CORS(app, origins=allowed_origins)

    with app.app_context():
        from app.routes import assignment, ai
        app.register_blueprint(assignment.bp)
        app.register_blueprint(ai.bp)

    return app
