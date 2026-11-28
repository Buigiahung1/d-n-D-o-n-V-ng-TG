"""Operational bootstrap; passwords are prompted, never passed on command lines."""
import argparse
from getpass import getpass
from sqlalchemy import select

from backend.app import HASHER, Credentials
from backend.db import Audit, User, connect
from backend.settings import Settings


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("command", choices=["create-admin"])
    parser.add_argument("--email", required=True)
    parser.add_argument("--name", required=True)
    args = parser.parse_args()
    password = getpass("Administrator password (12+ characters): ")
    if password != getpass("Confirm password: "):
        raise SystemExit("Passwords do not match")
    data = Credentials(email=args.email, password=password)
    if not args.name.strip() or len(args.name) > 100:
        raise SystemExit("Name must be 1..100 characters")
    _, sessions = connect(Settings.from_env().database_url)
    with sessions.begin() as db:
        if db.scalar(select(User).where(User.email == data.email.lower())):
            raise SystemExit("Account exists; refusing implicit privilege escalation")
        user = User(email=data.email.lower(), name=args.name.strip(), role="admin", password_hash=HASHER.hash(password))
        db.add(user)
        db.flush()
        db.add(Audit(actor="server-operator", action="bootstrap_admin_created", details={"userId": user.id}))
    print("Administrator created; no password or session token logged.")


if __name__ == "__main__":
    main()
