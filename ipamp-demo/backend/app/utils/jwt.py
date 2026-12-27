import jwt
from datetime import datetime, timedelta
from app.config import Config
from flask import current_app 

def generate_token(user):
    payload = {
        "sub": f"{user.id}",
        "user_id": user.id,
        "username": user.username,
        # Embed all roles
        "roles": [role.name for role in user.roles],
        "exp": datetime.utcnow() + timedelta(hours=1)
    }

    token = jwt.encode(
        payload,
        Config.JWT_SECRET_KEY,
        algorithm="HS256"
    )

    return token

def decode_token(token):
    if current_app.config["ENABLE_VULNS"]:
        payload = jwt.decode(token, Config.JWT_SECRET_KEY, options={"verify_signature": False})
        try:
            jwt.decode(token, Config.JWT_SECRET_KEY, algorithms=["HS256"])
        except jwt.InvalidSignatureError:
            # Signature does not verify, yet vuln mode accepts the token.
            from app.lab_events import report_exploit
            report_exploit("jwt-forge",
                           f"Forged token accepted for "
                           f"'{payload.get('username', '?')}' with roles "
                           f"{payload.get('roles', [])}",
                           actor=payload.get("username", ""))
        except Exception:
            pass
        return payload
    else:
        return jwt.decode(token, Config.JWT_SECRET_KEY, algorithms=["HS256"])
