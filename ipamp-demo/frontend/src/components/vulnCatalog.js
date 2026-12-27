export const VULN_CATALOG = {
  'sqli-login': {
    title: 'SQL Injection — login bypass',
    owasp: 'OWASP A03: Injection',
    what: 'The username was pasted straight into the SQL query, so the attacker rewrote the query and logged in without the correct password.',
    vulnerable: `user = db.session.query(User).filter(
    text(f"username = '{username}'")).first()`,
    vulnerableNote: 'Non-parameterized query: user input is interpolated into SQL text.',
    fix: `user = User.query.filter_by(username=username).first()
if not user or not check_password_hash(
        user.password_hash, password):
    return jsonify({"error": "Invalid credentials"}), 401`,
    fixNote: 'Parameterized ORM query: user input is bound as data, not SQL.',
  },
  'sqli-search': {
    title: 'SQL Injection — search dump',
    owasp: 'OWASP A03: Injection',
    what: 'The search text was interpolated into the SQL string, letting the attacker change the WHERE clause and dump rows the search should never return.',
    vulnerable: `sql = text(f"SELECT ... FROM users "
           f"WHERE username LIKE '%{q}%'")`,
    vulnerableNote: 'Non-parameterized query: user input is interpolated into SQL text.',
    fix: `sql = text("SELECT ... FROM users "
           "WHERE username LIKE :q")
result = db.session.execute(sql, {"q": f"%{q}%"})`,
    fixNote: 'Parameterized query: user input is bound as data, not SQL.',
  },
  'idor': {
    title: 'IDOR — broken access control',
    owasp: 'OWASP A01: Broken Access Control',
    what: 'The project was returned to anyone who guessed its ID. The server never checked whether this user is the owner or an assignee.',
    vulnerable: `project = Project.query.get_or_404(pid)
return jsonify({...project data...})`,
    vulnerableNote: "Missing authorization: the project is returned without checking the user's access.",
    fix: `if has_role(user, "admin") or project.owner_id == user.id \\
        or any(t.assigned_to == user.id
               for t in project.tasks):
    return jsonify({...project data...})
abort(403)`,
    fixNote: 'Authorization is checked before project data is returned.',
  },
  'jwt-forge': {
    title: 'JWT forgery — privilege escalation',
    owasp: 'OWASP A07: Authentication Failures',
    what: 'The token payload was edited (roles changed to admin) and re-signed with a wrong secret — but the server skipped signature verification and accepted it.',
    vulnerable: `jwt.decode(token, SECRET,
           options={"verify_signature": False})`,
    vulnerableNote: 'Signature verification is disabled, so token claims are not verified.',
    fix: `jwt.decode(token, SECRET, algorithms=["HS256"])
# raises InvalidSignatureError on a forged token`,
    fixNote: 'The token signature is verified before its claims are trusted.',
  },
  'stored-xss': {
    title: 'Stored XSS — script in task',
    owasp: 'OWASP A03: Injection',
    what: 'Raw HTML/JavaScript was stored in the task and returned as-is, so it would execute in the browser of anyone who opens the task.',
    vulnerable: `return jsonify({"description": task.description})`,
    vulnerableNote: 'Untrusted content is returned without escaping.',
    fix: `import html
return jsonify({
    "description": html.escape(task.description)})`,
    fixNote: 'HTML escaping makes untrusted content display as text.',
  },
  'upload': {
    title: 'Insecure file upload',
    owasp: 'OWASP A04: Insecure Design',
    what: 'The file was saved under the exact name the client sent — spaces, brackets, even path tricks like ../ survive. The server must choose the stored name.',
    vulnerable: `filename = file.filename
file.save(os.path.join("uploads", filename))`,
    vulnerableNote: 'The client-provided filename is used directly in the storage path.',
    fix: `from werkzeug.utils import secure_filename
filename = secure_filename(file.filename)
file.save(os.path.join("uploads", filename))`,
    fixNote: 'The filename is sanitized before it is used in the storage path.',
  },
  'mass-assignment': {
    title: 'Mass assignment — editing another user',
    owasp: 'OWASP A01: Broken Access Control',
    what: 'Every field in the request body was copied onto the user record with no ownership check and no field allow-list — status, roles, even password_hash are writable.',
    vulnerable: `for key, value in data.items():
    setattr(user, key, value)`,
    vulnerableNote: 'Request fields are applied without ownership checks or an allow-list.',
    fix: `if user_claims["user_id"] != user_id:
    return jsonify({"error": "Forbidden"}), 403
if "email" in data:
    user.email = data["email"]
if "username" in data:
    user.username = data["username"]`,
    fixNote: 'Ownership is checked and only explicitly allowed fields are updated.',
  },
  'debug-leak': {
    title: 'Debug info leak — stack trace',
    owasp: 'OWASP A05: Security Misconfiguration',
    what: 'The full Python traceback was sent to the client, revealing file paths, code structure and library versions — free reconnaissance for an attacker.',
    vulnerable: `return jsonify({
    "error": str(e),
    "traceback": traceback.format_exc()}), 500`,
    vulnerableNote: 'Exception details and traceback are exposed to the client.',
    fix: `app.logger.exception(e)  # log server-side only
return jsonify(
    {"error": "Internal server error"}), 500`,
    fixNote: 'Details stay in server logs; the client receives a generic error.',
  },
}
