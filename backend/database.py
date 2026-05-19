import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "analytics.db")


def init_db():
    """Initialize the SQLite database and create tables."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS upload_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT NOT NULL UNIQUE,
            filename TEXT NOT NULL,
            rows INTEGER,
            columns INTEGER,
            file_size_kb REAL,
            uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """
    )
    conn.commit()
    conn.close()


def save_upload(
    session_id: str,
    filename: str,
    rows: int,
    columns: int,
    file_size_kb: float = 0.0,
):
    """Save upload metadata to the database."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute(
        """
        INSERT OR REPLACE INTO upload_history 
        (session_id, filename, rows, columns, file_size_kb)
        VALUES (?, ?, ?, ?, ?)
    """,
        (session_id, filename, rows, columns, file_size_kb),
    )
    conn.commit()
    conn.close()


def get_upload_history(limit: int = 10):
    """Retrieve recent upload history."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute(
        """
        SELECT id, session_id, filename, rows, columns, file_size_kb, uploaded_at
        FROM upload_history
        ORDER BY uploaded_at DESC
        LIMIT ?
    """,
        (limit,),
    )
    rows = cursor.fetchall()
    conn.close()
    return rows
