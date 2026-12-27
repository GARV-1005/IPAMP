"""Attack Regression Lab.

Runs the 7 demo attacks (8 checks) against an isolated throwaway
SQLite database seeded with demo users, in secure or vuln mode.
The real database is never touched.

CLI (also used by CI):  python -m app.attack_lab secure|vuln
Prints one JSON document; exit code 0 only if every check matches
the expected outcome for that mode.
"""
import io
import json
import os
import subprocess
import sys
import tempfile
import time
from pathlib import Path

from flask import Blueprint, jsonify

from app.utils.decorators import role_required, token_required

attack_lab_bp = Blueprint("attack_lab", __name__, url_prefix="/api/admin")


@attack_lab_bp.route("/attack-lab/run", methods=["POST"])
@token_required
@role_required(["admin", "employee"])
def run_attack_lab():
    backend_root = Path(__file__).resolve().parent.parent
    modes = {}
    started = time.time()
    for mode in ("secure", "vuln"):
        env = {k: v for k, v in os.environ.items()
               if k not in ("SQLALCHEMY_DATABASE_URI", "APP_MODE")}
        env["PYTHONPATH"] = str(backend_root)
        with tempfile.TemporaryDirectory() as tmp:
            proc = subprocess.run(
                [sys.executable, "-m", "app.attack_lab", mode],
                cwd=tmp, env=env, capture_output=True, text=True, timeout=90,
            )
        if not proc.stdout.strip():
            return jsonify({"error": f"Attack lab failed in {mode} mode",
                            "detail": proc.stderr.strip()[-500:]}), 500
        modes[mode] = json.loads(proc.stdout)
    passed = all(m["passed"] == m["total"] for m in modes.values())
    return jsonify({
        "generated_at": time.strftime("%Y-%m-%dT%H:%M:%S"),
        "duration_ms": round((time.time() - started) * 1000),
        "verdict": "PASS" if passed else "FAIL",
        "modes": modes,
    }), 200


def _seed(app):
    from werkzeug.security import generate_password_hash
    from app.extensions import db
    from app.models.project import Project
    from app.models.role import Permission, Role
    from app.models.task import Task
    from app.models.user import User

    with app.app_context():
        db.create_all()
        roles = {}
        for name in ("super_admin", "admin", "auditor", "manager", "employee"):
            roles[name] = Role(name=name)
            db.session.add(roles[name])
        for name in ("view_users", "delete_user", "change_role", "view_reports"):
            db.session.add(Permission(name=name))
        users = {}
        for username, password, role_names in (
            ("admin", "Admin@123", ["super_admin", "admin"]),
            ("manager", "Manager@123", ["manager"]),
            ("employee", "Employee@123", ["employee"]),
        ):
            user = User(username=username, email=f"{username}@ipamp.local",
                        password_hash=generate_password_hash(password))
            user.roles = [roles[r] for r in role_names]
            db.session.add(user)
            users[username] = user
        db.session.commit()
        project = Project(name="Website Redesign", description="sample",
                          owner_id=users["manager"].id)
        secret = Project(name="Secret Project", description="manager only",
                         owner_id=users["manager"].id)
        db.session.add_all([project, secret])
        db.session.commit()
        db.session.add(Task(project_id=project.id,
                            assigned_to=users["employee"].id,
                            title="Design homepage", description="mockup",
                            status="pending", created_by=users["manager"].id))
        db.session.commit()
        return {"manager_id": users["manager"].id,
                "project_id": project.id, "secret_id": secret.id}


def run_suite(mode):
    vuln = mode == "vuln"
    tmp = tempfile.mkdtemp(prefix="ipamp-lab-")
    os.environ["SQLALCHEMY_DATABASE_URI"] = f"sqlite:///{tmp}/lab.db"
    os.environ["APP_MODE"] = mode
    os.chdir(tmp)  # uploads land in the throwaway dir

    import jwt as pyjwt
    from app import create_app
    from app.config import SecureConfig, VulnConfig

    # Config classes read the DB URI at import time, so override it
    # explicitly — the lab must never touch the real database.
    class LabConfig(VulnConfig if vuln else SecureConfig):
        SQLALCHEMY_DATABASE_URI = f"sqlite:///{tmp}/lab.db"

    app = create_app(LabConfig)
    app.config["TESTING"] = True
    ids = _seed(app)
    c = app.test_client()
    results = []

    def token(username, password):
        r = c.post("/api/login", json={"username": username, "password": password})
        return (r.get_json() or {}).get("token")

    def auth(tok):
        return {"Authorization": f"Bearer {tok}"}

    def record(check_id, name, category, endpoint, payload,
               expected, actual, succeeded, evidence):
        # In vuln mode the attack must succeed; in secure mode it must not.
        results.append({
            "id": check_id, "name": name, "category": category,
            "endpoint": endpoint, "payload": payload,
            "expected": expected, "actual": actual,
            "outcome": "succeeded" if succeeded else "blocked",
            "passed": succeeded == vuln,
            "evidence": evidence,
        })

    admin_tok = token("admin", "Admin@123")
    mgr_tok = token("manager", "Manager@123")
    emp_tok = token("employee", "Employee@123")

    r = c.post("/api/login", json={"username": "' OR 1=1 --", "password": "x"})
    record("sqli-login", "SQL injection — login bypass", "Injection",
           "POST /api/login", "username: ' OR 1=1 --",
           "200, token issued" if vuln else "401, no token",
           f"{r.status_code}", r.status_code == 200,
           "Token issued without valid credentials" if r.status_code == 200
           else "Rejected as invalid credentials")

    r = c.get("/api/admin/search-users", query_string={"q": "' OR '1'='1"},
              headers=auth(admin_tok))
    count = len((r.get_json() or {}).get("users", []))
    record("sqli-search", "SQL injection — admin search dump", "Injection",
           "GET /api/admin/search-users", "q: ' OR '1'='1",
           "all users returned" if vuln else "0 users returned",
           f"{r.status_code}, {count} users", count >= 3,
           f"Search returned {count} user rows")

    r = c.get(f"/api/projects/{ids['secret_id']}", headers=auth(emp_tok))
    record("idor", "IDOR — employee reads manager's project",
           "Broken access control", f"GET /api/projects/{ids['secret_id']}",
           "employee token, project not assigned to employee",
           "200, project data" if vuln else "403 forbidden",
           f"{r.status_code}", r.status_code == 200,
           "Secret Project contents returned" if r.status_code == 200
           else "Access denied by ownership check")

    payload = pyjwt.decode(emp_tok, options={"verify_signature": False})
    payload["roles"] = ["admin"]
    forged = pyjwt.encode(payload, "attacker-secret", algorithm="HS256")
    r = c.get("/api/admin/users", headers=auth(forged))
    record("jwt-forge", "JWT forgery — privilege escalation",
           "Broken authentication", "GET /api/admin/users",
           "employee token, roles edited to [admin], wrong signature",
           "200, admin data" if vuln else "401 unauthorized",
           f"{r.status_code}", r.status_code == 200,
           "Forged token accepted as admin" if r.status_code == 200
           else "Signature verification rejected the token")

    r = c.post(f"/api/projects/{ids['project_id']}/tasks",
               json={"title": "XSS probe",
                     "description": "<script>alert(1)</script>",
                     "assigned_to": 3},
               headers=auth(mgr_tok))
    desc = (r.get_json() or {}).get("description", "")
    record("stored-xss", "Stored XSS — task description", "Injection",
           f"POST /api/projects/{ids['project_id']}/tasks",
           "description: <script>alert(1)</script>",
           "raw <script> stored/returned" if vuln else "escaped &lt;script&gt;",
           f"{r.status_code}", "<script>" in desc,
           f"Returned description: {desc}")

    r = c.post(f"/api/projects/{ids['project_id']}/documents",
               data={"file": (io.BytesIO(b"lab"), "my file (1).txt")},
               content_type="multipart/form-data", headers=auth(mgr_tok))
    filename = (r.get_json() or {}).get("filename", "")
    record("upload", "Insecure file upload — unsanitised filename",
           "Unrestricted upload",
           f"POST /api/projects/{ids['project_id']}/documents",
           "filename: my file (1).txt",
           "filename kept raw" if vuln else "filename sanitised",
           f"{r.status_code}", filename == "my file (1).txt",
           f"Stored filename: {filename}")

    r = c.patch(f"/api/admin/users/update-uers/{ids['manager_id']}",
                json={"status": "inactive"}, headers=auth(emp_tok))
    record("mass-assignment", "Mass assignment — employee edits manager",
           "Broken access control",
           f"PATCH /api/admin/users/update-uers/{ids['manager_id']}",
           "employee token, body: {status: inactive}",
           "200, manager deactivated" if vuln else "403 forbidden",
           f"{r.status_code}", r.status_code == 200,
           "Manager status changed by employee" if r.status_code == 200
           else "Ownership check blocked the edit")

    r = c.post("/api/projects", json={"description": "no name"},
               headers=auth(mgr_tok))
    leaked = "traceback" in (r.get_json() or {})
    record("debug-leak", "Debug info leak — stack trace in response",
           "Information disclosure", "POST /api/projects",
           "missing required field: name",
           "500 with traceback" if vuln else "500 generic error",
           f"{r.status_code}", leaked,
           "Full traceback returned to client" if leaked
           else "Generic 'Internal server error' returned")

    passed = sum(1 for x in results if x["passed"])
    return {"mode": mode, "passed": passed, "total": len(results),
            "results": results}


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "secure"
    if mode not in ("secure", "vuln"):
        print(json.dumps({"error": "mode must be secure or vuln"}))
        sys.exit(2)
    # Keep stdout pure JSON for the endpoint/CI to parse.
    real_stdout = sys.stdout
    sys.stdout = sys.stderr
    try:
        report = run_suite(mode)
    finally:
        sys.stdout = real_stdout
    print(json.dumps(report))
    sys.exit(0 if report["passed"] == report["total"] else 1)
