IPAMP SecureTrack — full stack
==============================

INCLUDES
- Redesigned frontend (light SecureTrack access console, per-tab login)
- Delete task for admin/manager (list + detail)
- Attack Regression Lab (admin sidebar -> Attack Lab)
- Exploit Spotlight pop-ups (vuln mode only)

RUN — BACKEND (terminal 1)
  cd ipamp-demo\backend
  python -m venv .venv
  .venv\Scripts\activate
  pip install -r requirments.txt
  python run.py                <- secure mode (default)

  Copy your existing .env into this backend folder to reuse your
  MySQL database (ipamp_backend). No .env = SQLite, then run
  python init_db.py once to seed demo users.

  Vuln mode (localhost only):
  $env:APP_MODE="vuln"; python run.py

RUN — FRONTEND (terminal 2)
  cd ipamp-demo\frontend
  npm install
  npm run dev                  <- http://localhost:5173

DEMO FLOW
1. Vuln mode: log in, keep the tab open, exploit from browser or
   Postman -> Exploit Spotlight card pops with code + fix.
2. Admin -> Attack Lab -> Run security tests -> 8/8 blocked in
   secure mode, 8/8 succeeded in vuln mode, Print / Save PDF report.
