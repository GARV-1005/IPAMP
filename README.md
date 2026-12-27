# IPAMP – Internal Project and Asset Management Portal

A full-stack web application designed to simplify internal project management, task allocation, document management, and administrative operations, with an integrated security testing environment.

## Features

- **User Authentication:** Secure registration and login.
- **Role-Based Access Control (RBAC):** Employee, Manager, and Admin roles.
- **Project Management:** Create, manage, and track projects.
- **Task Management:** Assign tasks and monitor their progress.
- **Document Management:** Upload and manage project documents.
- **Admin Dashboard:** Manage users and administrative activities.
- **Audit Logging:** Track important system activities.
- **Security Lab:** Demonstrate common web application vulnerabilities in a controlled environment.
- **Secure and Vulnerable Modes:** Explore security concepts through practical demonstrations.

## Tech Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, JavaScript, CSS |
| Backend | Python, Flask, REST APIs |
| Database | SQLite, SQLAlchemy |
| Authentication | JWT |
| Database Migrations | Alembic |
| Tools | VS Code, Git, GitHub, Postman |

## Project Structure

```text
IPAMP/
├── .github/
│   └── workflows/
├── ipamp-demo/
│   ├── backend/
│   │   ├── app/
│   │   │   ├── models/
│   │   │   ├── routes/
│   │   │   └── utils/
│   │   ├── migrations/
│   │   └── run.py
│   └── frontend/
│       ├── src/
│       │   ├── components/
│       │   ├── context/
│       │   ├── hooks/
│       │   └── pages/
│       └── package.json
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/GARV-1005/IPAMP.git
cd IPAMP
```

### 2. Backend Setup

```bash
cd ipamp-demo/backend
python -m venv .venv
```

Activate the environment on Windows:

```bash
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirments.txt
```

Configure your environment variables using the required settings from the backend configuration.

Run the backend using the instructions in the backend README.

### 3. Frontend Setup

Open another terminal:

```bash
cd ipamp-demo/frontend
npm install
npm run dev
```

## Security Concepts

This project includes practical demonstrations of:

- Role-Based Access Control
- Authentication and Authorization
- Audit Logging
- Common Web Application Vulnerabilities
- Secure and Vulnerable Application Configurations

**Disclaimer:** The security lab is intended strictly for educational purposes and authorized testing in controlled environments.

## Author

**Garv Sondhi**

GitHub: [GARV-1005](https://github.com/GARV-1005)

---

*Developed as an academic full-stack project to explore web development, project management, and application security.*
