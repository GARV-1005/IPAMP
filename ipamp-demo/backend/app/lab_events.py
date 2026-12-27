"""Exploit Spotlight event feed (vuln mode only).

Vulnerable code paths call report_exploit() when they are actually
abused. The frontend polls /api/lab/events and pops up an explanation
card with the vulnerable code and its fix. In secure mode nothing is
recorded and the endpoint reports enabled=False.
"""
import threading
import time

from flask import Blueprint, current_app, g, jsonify, request

from app.extensions import db
from app.models.audit_log import AuditLog
from app.utils.decorators import role_required, token_required

lab_events_bp = Blueprint("lab_events", __name__, url_prefix="/api/lab")

_lock = threading.Lock()
_events = []
_seq = 0
_last_reported = {}
COOLDOWN_SECONDS = 30
MAX_EVENTS = 50


def report_exploit(vuln_id, detail="", actor=""):
    try:
        if not current_app.config.get("ENABLE_VULNS", False):
            return
    except RuntimeError:
        return
    global _seq
    now = time.time()
    key = (vuln_id, actor)
    with _lock:
        if now - _last_reported.get(key, 0) < COOLDOWN_SECONDS:
            return
        _last_reported[key] = now
        _seq += 1
        _events.append({
            "id": _seq,
            "vuln_id": vuln_id,
            "detail": str(detail)[:140],
            "actor": str(actor)[:40],
            "timestamp": time.strftime("%H:%M:%S"),
        })
        del _events[:-MAX_EVENTS]


@lab_events_bp.route("/events", methods=["GET"])
@token_required
def lab_events():
    if not current_app.config.get("ENABLE_VULNS", False):
        return jsonify({"enabled": False, "events": [], "last_id": 0})
    since = request.args.get("since", 0, type=int)
    with _lock:
        events = [e for e in _events if e["id"] > since]
        last_id = _seq
    return jsonify({"enabled": True, "events": events, "last_id": last_id})


@lab_events_bp.route("/mode", methods=["GET"])
@token_required
def get_lab_mode():
    mode = "vuln" if current_app.config.get("ENABLE_VULNS", False) else "secure"
    return jsonify({"mode": mode})


@lab_events_bp.route("/mode", methods=["POST"])
@token_required
@role_required(["admin", "employee"])
def set_lab_mode():
    if request.remote_addr not in ("127.0.0.1", "::1"):
        return jsonify({"error": "Mode can only be changed from localhost"}), 403

    data = request.get_json(silent=True)
    mode = data.get("mode") if isinstance(data, dict) else None
    if mode not in ("secure", "vuln"):
        return jsonify({"error": "mode must be 'secure' or 'vuln'"}), 400

    current_app.config["ENABLE_VULNS"] = mode == "vuln"
    try:
        db.session.add(AuditLog(
            action=f"mode_switched_to_{mode}",
            performed_by=g.user["user_id"],
            ip=request.remote_addr,
        ))
        db.session.commit()
    except Exception:
        db.session.rollback()
        current_app.logger.exception("Failed to record mode switch audit log")

    return jsonify({"mode": mode})
