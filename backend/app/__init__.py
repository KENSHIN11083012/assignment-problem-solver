import os
from flask import Flask
from flask_cors import CORS

def create_app():
    app = Flask(__name__)

    allowed_origins = [
        "http://localhost:3000",
        "http://localhost:4321",
        "http://localhost:5000",
    ]
    frontend_url = os.environ.get("FRONTEND_URL")
    if frontend_url:
        allowed_origins.append(frontend_url)

    CORS(app, origins=allowed_origins)

    with app.app_context():
        from app.routes import assignment
        app.register_blueprint(assignment.bp)

    return app
