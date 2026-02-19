from datetime import datetime, timedelta
from typing import Optional
import hashlib
import hmac
import base64
import json
import os

SECRET_KEY = os.getenv("SECRET_KEY", "medicare_bridge_secret_key_change_in_production_2024")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 24 * 7  # 7 days


# ─── PASSWORD HASHING (no bcrypt dependency) ───────────────
def hash_password(password: str) -> str:
    salt = os.urandom(16).hex()
    hashed = hashlib.pbkdf2_hmac('sha256', password.encode(), salt.encode(), 100000)
    return f"{salt}${hashed.hex()}"


def verify_password(password: str, hashed: str) -> bool:
    try:
        salt, stored_hash = hashed.split("$")
        new_hash = hashlib.pbkdf2_hmac('sha256', password.encode(), salt.encode(), 100000)
        return hmac.compare_digest(new_hash.hex(), stored_hash)
    except Exception:
        return False


# ─── JWT (manual implementation, no python-jose) ───────────
def _b64_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b'=').decode()


def _b64_decode(data: str) -> bytes:
    padding = 4 - len(data) % 4
    if padding != 4:
        data += '=' * padding
    return base64.urlsafe_b64decode(data)


def create_access_token(data: dict, expires_hours: int = ACCESS_TOKEN_EXPIRE_HOURS) -> str:
    payload = {**data, "exp": (datetime.utcnow() + timedelta(hours=expires_hours)).timestamp()}
    header = _b64_encode(json.dumps({"alg": "HS256", "typ": "JWT"}).encode())
    body = _b64_encode(json.dumps(payload).encode())
    signature = hmac.new(
        SECRET_KEY.encode(),
        f"{header}.{body}".encode(),
        hashlib.sha256
    ).digest()
    return f"{header}.{body}.{_b64_encode(signature)}"


def verify_token(token: str) -> Optional[dict]:
    try:
        parts = token.split(".")
        if len(parts) != 3:
            return None
        header, body, sig = parts
        expected_sig = hmac.new(
            SECRET_KEY.encode(),
            f"{header}.{body}".encode(),
            hashlib.sha256
        ).digest()
        if not hmac.compare_digest(_b64_decode(sig), expected_sig):
            return None
        payload = json.loads(_b64_decode(body))
        if payload.get("exp", 0) < datetime.utcnow().timestamp():
            return None
        return payload
    except Exception:
        return None