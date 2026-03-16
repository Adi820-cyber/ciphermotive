import psycopg2
import sys

def main():
    try:
        conn = psycopg2.connect(
            dbname="cyphermotive",
            user="cyphermotive",
            password="cyphermotive_dev",
            host="localhost",
            port="5432"
        )
        cur = conn.cursor()
        cur.execute("DROP TABLE IF EXISTS alembic_version;")
        conn.commit()
        cur.close()
        conn.close()
        print("Successfully dropped alembic_version table.")
    except Exception as e:
        print(f"Error: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
