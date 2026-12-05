"""Set or rotate admin credentials without putting the password in shell history."""
import argparse
import getpass
import os
import re
import secrets
import sys
from tempfile import NamedTemporaryFile
from pathlib import Path

from services.admin_session import hash_password

ENV_FILE = Path(__file__).parent / ".env"
KEYS = ("ADMIN_USERNAME", "ADMIN_PASSWORD_HASH", "ADMIN_TOKEN_SECRET")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--env-file", type=Path, default=ENV_FILE)
    env_file = parser.parse_args().env_file
    username = input("Admin username [rr-admin]: ").strip() or "rr-admin"
    if not re.fullmatch(r"[A-Za-z0-9_.@-]{1,80}", username):
        sys.exit("Use letters, numbers, or ._@- in the username.")
    password = getpass.getpass("New admin password (min 12 characters): ")
    if len(password) < 12:
        sys.exit("Password too short; nothing changed.")
    if getpass.getpass("Repeat password: ") != password:
        sys.exit("Passwords do not match; nothing changed.")

    lines = env_file.read_text(encoding="utf-8").splitlines() if env_file.exists() else []
    lines = [line for line in lines if line.split("=", 1)[0].strip() not in KEYS
             and line != "# Server-side admin login (services/admin_session.py)"]
    lines += [
        "# Server-side admin login (services/admin_session.py)",
        f"ADMIN_USERNAME={username}",
        f"ADMIN_PASSWORD_HASH={hash_password(password)}",
        f"ADMIN_TOKEN_SECRET={secrets.token_urlsafe(48)}",
    ]
    with NamedTemporaryFile(mode="w", encoding="utf-8", dir=env_file.parent, delete=False) as staged:
        staged.write("\n".join(lines) + "\n")
    os.replace(staged.name, env_file)
    print(f"Saved to {env_file}. Restart the API to apply the new credentials.")


if __name__ == "__main__":
    main()
