import os
import sys

import psycopg2
from passlib.context import CryptContext


def main() -> None:
    try:
        # Generate a fresh bcrypt hash using passlib
        pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")
        # Default password can be overridden via environment variable
        plain_password = os.getenv("ADMIN_PASSWORD", "admin123")
        hashed_password = pwd_ctx.hash(plain_password)

        admin_uuid = "00000000-0000-0000-0000-000000000001"
        org_id = "a0000000-0000-0000-0000-000000000001"

        conn = psycopg2.connect(
            dbname=os.getenv("POSTGRES_DB", "cyphermotive"),
            user=os.getenv("POSTGRES_USER", "cyphermotive"),
            password=os.getenv("POSTGRES_PASSWORD", "cyphermotive_dev"),
            host=os.getenv("POSTGRES_HOST", "localhost"),
            port=os.getenv("POSTGRES_PORT", "5432"),
        )
        cur = conn.cursor()

        # Columns: id, org_id, email, password_hash, full_name, role, is_active, created_at, updated_at
        cur.execute(
            """
            INSERT INTO users (id, org_id, email, password_hash, full_name, role, is_active, created_at, updated_at)
            VALUES (%s, %s, %s, %s, %s, %s, TRUE, NOW(), NOW())
            ON CONFLICT (email) DO UPDATE 
            SET password_hash = EXCLUDED.password_hash,
                full_name = EXCLUDED.full_name,
                role = EXCLUDED.role,
                org_id = EXCLUDED.org_id,
                is_active = TRUE,
                updated_at = NOW();
            """,
            (
                admin_uuid,
                org_id,
                "admin@cyphermotive.io",
                hashed_password,
                "System Administrator",
                "admin",
            ),
        )

        conn.commit()
        cur.close()
        conn.close()
        print("Admin user 'admin@cyphermotive.io' successfully created/updated.")
        print("Use password from ADMIN_PASSWORD env var (default: 'admin123').")
    except Exception as e:
        print(f"Error: {e}")
        sys.exit(1)


if __name__ == "__main__":
    main()
