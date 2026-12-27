# IPAMP-Backend

A minimal Flask backend for a project/task management demo. This repository contains a small API with role-based access control, JWT authentication, file upload, and database migrations. The project intentionally includes a "vulnerable demo" mode (for learning and testing common web vulnerabilities) and a secure mode for comparison.

**Important:** This code is for educational purposes. The `vuln` mode intentionally weakens security to demonstrate vulnerabilities — do NOT run it in production or on public networks.

**Contents**

- **app/**: application package (models, routes, config, extensions)
- **migrations/**: Alembic migration scripts
- **uploads/**: example upload folder
- **run.py**: application entrypoint
- **seed_roles.py**: helper to seed roles & permissions
- **requirments.txt**: Python dependencies (note the filename typo)

**Key features**

- JWT-based authentication
- Role-based access control (`super_admin`, `admin`, `auditor`, `manager`, `employee`)
- CRUD for projects and tasks
- File upload endpoint (demonstrates secure and insecure handling)
- Audit logging for sensitive actions
- Toggleable vulnerability demo (`APP_MODE=secure|vuln`)

Getting started
---------------

Prerequisites
- Python 3.8+
- A supported database (e.g. MySQL, PostgreSQL, SQLite via SQLAlchemy URI)

Install and prepare
1. Create and activate a virtual environment:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

2. Install dependencies (note: file is named `requirments.txt`):

```powershell
pip install -r requirments.txt
```

3. Configure environment variables. At minimum set the database URI and (optionally) app mode:

```powershell
setx SQLALCHEMY_DATABASE_URI "mysql+pymysql://user:pass@localhost/dbname"
setx APP_MODE "secure"   # or "vuln" for the vulnerable demo
```

You can also create a `.env` file with `SQLALCHEMY_DATABASE_URI` and the app will load it via `python-dotenv`.

Run the application
-------------------

Start the app (development):

```powershell
python run.py
```

By default the app starts in `secure` mode. To try the vulnerable demo set `APP_MODE=vuln` before running.

Database migrations & seeding
---------------------------
- Alembic/Flask-Migrate is configured under `migrations/`.
- To apply migrations (example using Flask CLI):

```powershell
set FLASK_APP=run.py
flask db upgrade
```

- To seed initial roles and permissions run:

```powershell
python seed_roles.py
```

API overview
------------
Base URL prefix: `/api`

- `POST /api/register` — Register a new user (password is hashed). A default `employee` role is applied.
- `POST /api/login` — Login and receive a JWT token.
- `GET /api/profile` — Get current user info (requires token).

Admin endpoints (require `admin` or `super_admin` roles):
- `GET /api/admin/dashboard` — Admin landing
- `GET /api/admin/users` — List users
- `PATCH /api/admin/users/<id>/roles` — Change user roles
- `DELETE /api/admin/users/<id>` — Delete user
- `GET /api/admin/audit-logs` — View audit logs (super_admin only)

Projects & tasks
- `GET|POST /api/projects` — List and create projects
- `GET|PATCH /api/projects/<id>` — Read or update a project
- `GET /api/projects/<id>/tasks` — List tasks for a project
- `POST /api/projects/<id>/tasks` — Assign/create a task

File uploads
- `POST /api/projects/<id>/documents` — Upload a file (authenticated). In `vuln` mode filename is used directly; secure mode uses `werkzeug.utils.secure_filename`.

Security notes & intentionally included vulnerabilities
---------------------------------------------------
This repository includes both secure and intentionally insecure implementations controlled by `APP_MODE` (`secure` vs `vuln`). The `vuln` mode demonstrates common issues for learning purposes, including:
- SQL injection (raw SQL with string formatting)
- Broken access control / IDOR
- JWT tampering (weak decode in demo)
- Stored XSS in task descriptions
- Insecure file upload / path traversal
- Mass assignment in user updates

If you use this project for training, keep it off public networks and do not use real secrets. The default `JWT_SECRET_KEY` in `app/config.py` is a development value and must be overridden for real deployments.

Development tips
----------------
- The main factory is `app/__init__.py` — use `create_app(Config)` to create an app with a specific config class.
- Config classes are in `app/config.py` (`SecureConfig` and `VulnConfig`).
- Models live in `app/models/` and are registered when the app starts.

Contributing
------------
This repo is intended for learning. If you add features or fix code, please document any security-related changes and keep `vuln` mode clearly separated from secure logic.

License
-------
No license specified. Use for educational purposes only.
