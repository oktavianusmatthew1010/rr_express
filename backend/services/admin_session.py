"""Server-side admin login: password check, signed session tokens and login rate limiting.

Settings (backend/.env):
    ADMIN_USERNAME        login name
    ADMIN_PASSWORD_HASH   pbkdf2_sha256$<iterations>$<salt hex>$<hash hex>  (see hash_password)
    ADMIN_TOKEN_SECRET    random secret used to sign session tokens
"""
import base64
import hashlib
import hmac
import json
import os
import secrets
import time
from collections import defaultdict, deque

TOKEN_PREFIX = "adm."
TOKEN_TTL_SECONDS = 12 * 3600
MAX_FAILURES = 10
FAILURE_WINDOW_SECONDS = 15 * 60

_failures: dict = defaultdict(deque)


def hash_password(password: str, iterations: int = 390_000) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, iterations)
    return f"pbkdf2_sha256${iterations}${salt.hex()}${digest.hex()}"


def _verify_password(password: str, stored: str) -> bool:
    try:
        algorithm, iterations, salt_hex, digest_hex = stored.split("$")
    except ValueError:
        return False
    if algorithm != "pbkdf2_sha256":
        return False
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt_hex), int(iterations))
    return hmac.compare_digest(digest.hex(), digest_hex)


def is_configured() -> bool:
    return all(os.environ.get(k) for k in ("ADMIN_USERNAME", "ADMIN_PASSWORD_HASH", "ADMIN_TOKEN_SECRET"))


def check_credentials(username: str, password: str) -> bool:
    if not is_configured():
        return False
    user_ok = hmac.compare_digest(username.encode(), os.environ["ADMIN_USERNAME"].encode())
    # Always run the hash so a wrong username takes as long as a wrong password
    password_ok = _verify_password(password, os.environ["ADMIN_PASSWORD_HASH"])
    return user_ok and password_ok


def too_many_failures(client_ip: str) -> bool:
    attempts = _failures[client_ip]
    cutoff = time.time() - FAILURE_WINDOW_SECONDS
    while attempts and attempts[0] < cutoff:
        attempts.popleft()
    return len(attempts) >= MAX_FAILURES


def record_failure(client_ip: str) -> None:
    _failures[client_ip].append(time.time())


def clear_failures(client_ip: str) -> None:
    _failures.pop(client_ip, None)


def _sign(payload: bytes) -> str:
    key = os.environ["ADMIN_TOKEN_SECRET"].encode()
    return base64.urlsafe_b64encode(hmac.new(key, payload, hashlib.sha256).digest()).decode().rstrip("=")


def create_token() -> tuple[str, int]:
    expires_at = int(time.time()) + TOKEN_TTL_SECONDS
    payload = base64.urlsafe_b64encode(json.dumps({"sub": "admin", "exp": expires_at}).encode()).decode().rstrip("=")
    return f"{TOKEN_PREFIX}{payload}.{_sign(payload.encode())}", expires_at


def verify_token(token: str) -> bool:
    if not token or not token.startswith(TOKEN_PREFIX) or not is_configured():
        return False
    try:
        payload, signature = token[len(TOKEN_PREFIX):].rsplit(".", 1)
        if not hmac.compare_digest(signature, _sign(payload.encode())):
            return False
        claims = json.loads(base64.urlsafe_b64decode(payload + "=" * (-len(payload) % 4)))
        return claims.get("sub") == "admin" and int(claims.get("exp", 0)) > time.time()
    except (ValueError, TypeError):
        return False


def token_from_header(authorization: str) -> str:
    scheme, _, value = (authorization or "").partition(" ")
    return value.strip() if scheme.lower() == "bearer" else ""
