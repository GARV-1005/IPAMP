from flask import Flask, request, g
from app.config import Config
from app.extensions import db
from flask_jwt_extended import JWTManager
from .utils.jwt import decode_token
from flask_migrate import Migrate

jwt = JWTManager()


def create_app(Config):
    app = Flask(__name__)
    app.config.from_object(Config)
    # app.config.from_object(Config)

    @app.before_request
    def attach_user():
        auth_header = request.headers.get("Authorization")
        if not auth_header or not auth_header.startswith("Bearer "):
            g.user = None
            return
        token = auth_header.split(" ")[1]
        try:
            g.user = decode_token(token)
        except Exception:
            g.user = None

    migrate = Migrate(app, db)

    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)

    # Import models so they register with SQLAlchemy
    from app.models import user  
    

    # Register blueprints
    from app.routes.auth import auth_bp
    from app.routes.admin import admin_bp
    from app.routes.project import projects_bp
    from app.routes.task import tasks_bp
    from app.routes.upload import upload_bp
    from app.attack_lab import attack_lab_bp
    from app.lab_events import lab_events_bp, report_exploit

    # Fixed 2026-11-21: auth_bp already carries url_prefix="/api" and
    # admin_bp carries "/api/admin" in their Blueprint definitions, so
    # passing the same prefix again doubled it (/api/api/register,
    # /api/admin/api/admin/users) and every auth/admin call 404'd.
    app.register_blueprint(auth_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(projects_bp, url_prefix="/api")
    app.register_blueprint(tasks_bp, url_prefix="/api")
    app.register_blueprint(upload_bp, url_prefix="/api")
    app.register_blueprint(attack_lab_bp)
    app.register_blueprint(lab_events_bp)

    # CORS so the Vite frontend (5173 / preview) can call the API
    # directly as well as through the dev-server proxy. Local demo only.
    try:
        from flask_cors import CORS
        CORS(app, resources={r"/api/*": {"origins": "*"}})
    except ImportError:
        pass

    @app.errorhandler(Exception)
    def handle_exception(e):
        from flask import jsonify, current_app
        from werkzeug.exceptions import HTTPException
        import traceback
        # Fixed 2026-11-21: this handler used to catch HTTPExceptions too,
        # turning every abort(401/403/404) into a 500. Pass them through.
        if isinstance(e, HTTPException):
            return jsonify({"error": e.description}), e.code
        # Log the real traceback server-side; the client only gets a
        # generic message in secure mode.
        app.logger.exception(e)
        if current_app.config.get("ENABLE_VULNS", False):
            report_exploit("debug-leak", f"{request.method} {request.path} returned a stack trace")
            return jsonify({"error": str(e), "traceback": traceback.format_exc()}), 500
        else:
            # Fixed 2026-11-21: secure mode leaked the traceback too
            # (both branches were identical). Secure mode now hides it.
            return jsonify({"error": "Internal server error"}), 500

    return app