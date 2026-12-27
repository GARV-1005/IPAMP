"""Create tables, seed roles/permissions and demo users + sample data.

Run once from the backend folder (after installing requirements):
    python init_db.py

Demo accounts (local demo only — change the passwords before any real use):
    admin    / Admin@123     super_admin + admin
    manager  / Manager@123   manager
    employee / Employee@123  employee

Also creates one sample project ("Website Redesign", owned by manager)
with two tasks assigned to employee, so every page has data on first login.
Safe to re-run: existing rows are left alone.
"""
import os
from werkzeug.security import generate_password_hash

from app import create_app, db
from app.config import SecureConfig, VulnConfig
from app.models.role import Role, Permission
from app.models.user import User
from app.models.project import Project
from app.models.task import Task

config = VulnConfig if os.getenv("APP_MODE", "secure") == "vuln" else SecureConfig
app = create_app(config)

ROLE_NAMES = ["super_admin", "admin", "auditor", "manager", "employee"]
PERM_NAMES = ["view_users", "delete_user", "change_role", "view_reports"]

DEMO_USERS = [
    ("admin", "admin@ipamp.local", "Admin@123", ["super_admin", "admin"]),
    ("manager", "manager@ipamp.local", "Manager@123", ["manager"]),
    ("employee", "employee@ipamp.local", "Employee@123", ["employee"]),
]


def get_or_create_role(name):
    role = Role.query.filter_by(name=name).first()
    if not role:
        role = Role(name=name)
        db.session.add(role)
    return role


def main():
    with app.app_context():
        db.create_all()

        roles = {name: get_or_create_role(name) for name in ROLE_NAMES}
        for perm_name in PERM_NAMES:
            if not Permission.query.filter_by(name=perm_name).first():
                db.session.add(Permission(name=perm_name))
        db.session.commit()

        users = {}
        for username, email, password, role_names in DEMO_USERS:
            user = User.query.filter_by(username=username).first()
            if not user:
                user = User(username=username, email=email,
                            password_hash=generate_password_hash(password))
                db.session.add(user)
            for role_name in role_names:
                if roles[role_name] not in user.roles:
                    user.roles.append(roles[role_name])
            users[username] = user
        db.session.commit()

        project = Project.query.filter_by(name="Website Redesign").first()
        if not project:
            project = Project(name="Website Redesign",
                              description="Redesign the company website and docs.",
                              owner_id=users["manager"].id)
            db.session.add(project)
            db.session.commit()

        samples = [
            ("Design homepage mockup", "Homepage hero + nav mockup.", "pending"),
            ("Set up CI pipeline", "CI for the frontend repo.", "in_progress"),
        ]
        for title, description, status in samples:
            if not Task.query.filter_by(title=title, project_id=project.id).first():
                db.session.add(Task(project_id=project.id,
                                    assigned_to=users["employee"].id,
                                    title=title, description=description,
                                    status=status,
                                    created_by=users["manager"].id))
        db.session.commit()

        print("Database ready.")
        print("Demo logins: admin / Admin@123 | manager / Manager@123 | employee / Employee@123")


if __name__ == "__main__":
    main()
