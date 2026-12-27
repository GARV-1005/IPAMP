from flask import Blueprint, request, jsonify, abort, current_app, send_from_directory
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models import Document, Project, Task, User
import os
from werkzeug.utils import secure_filename

upload_bp = Blueprint("upload", __name__)

def current_user():
    uid = get_jwt_identity()
    user = User.query.get(uid) if uid else None
    if user is None:
        abort(401)
    return user

def has_role(user, *roles):
    return any(r.name in roles for r in user.roles)

# Upload Document
@upload_bp.route("/projects/<int:pid>/documents", methods=["POST"])
@jwt_required()
def upload_document(pid):
    user = current_user()
    project = Project.query.get_or_404(pid)

    if has_role(user, "employee") and not has_role(user, "admin", "manager") and \
       project.owner_id != user.id and \
       not any(t.assigned_to == user.id for t in project.tasks):
        abort(403)

    if "file" not in request.files:
        return jsonify({"error": "No file part"}), 400
    file = request.files["file"]
    if file.filename == "":
        return jsonify({"error": "No selected file"}), 400

    os.makedirs("uploads", exist_ok=True)

    if current_app.config.get("ENABLE_VULNS", False):
        filename = file.filename
        if filename != secure_filename(filename):
            from app.lab_events import report_exploit
            report_exploit("upload",
                           f"File stored with unsanitised name '{filename}'",
                           actor=user.username)
        path = os.path.join("uploads", filename)
        file.save(path)
    else:
        filename = secure_filename(file.filename)
        path = os.path.join("uploads", filename)
        file.save(path)

    doc = Document(
        project_id=pid,
        filename=filename,
        filepath=path,
        uploaded_by=user.id,
        mime_type=file.content_type
    )
    db.session.add(doc)
    db.session.commit()
    return jsonify({"id": doc.id, "filename": doc.filename,
                    "mime_type": doc.mime_type, "project_id": doc.project_id,
                    "uploaded_at": doc.uploaded_at.isoformat() if doc.uploaded_at else None}), 201

# List Documents
@upload_bp.route("/projects/<int:pid>/documents", methods=["GET"])
@jwt_required()
def list_documents(pid):
    user = current_user()
    project = Project.query.get_or_404(pid)

    if has_role(user, "admin") or project.owner_id == user.id or \
       any(t.assigned_to == user.id for t in project.tasks):
        docs = Document.query.filter_by(project_id=pid).all()
        return jsonify([{
            "id": d.id,
            "filename": d.filename,
            "uploaded_at": d.uploaded_at,
            "mime_type": d.mime_type
        } for d in docs])
    abort(403)


@upload_bp.route("/projects/<int:pid>/documents/<int:doc_id>/download", methods=["GET"])
@jwt_required()
def download_document(pid, doc_id):
    user = current_user()
    project = Project.query.get_or_404(pid)
    doc = Document.query.filter_by(id=doc_id, project_id=pid).first_or_404()

    if not (has_role(user, "admin") or project.owner_id == user.id):
        abort(403)

    return send_from_directory(
        os.path.abspath("uploads"),
        os.path.basename(doc.filepath),
        as_attachment=True,
        download_name=doc.filename,
    )