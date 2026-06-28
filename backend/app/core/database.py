import sqlite3
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

from app.core.config import settings


def get_db() -> sqlite3.Connection:
    Path(settings.DB_PATH).parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(settings.DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    return conn


def init_db():
    conn = get_db()
    conn.executescript("""
        CREATE TABLE IF NOT EXISTS buckets (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT,
            color TEXT DEFAULT '#6366f1',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS documents (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            bucket_id TEXT,
            chunk_count INTEGER DEFAULT 0,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (bucket_id) REFERENCES buckets(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS chunks (
            id TEXT PRIMARY KEY,
            document_id TEXT NOT NULL,
            chunk_index INTEGER NOT NULL,
            text_content TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS chat_messages (
            id TEXT PRIMARY KEY,
            role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
            content TEXT NOT NULL,
            sources TEXT,
            bucket_id TEXT,
            created_at TEXT NOT NULL
        );
    """)
    conn.commit()
    conn.close()


def create_document(title: str, content: str, chunk_count: int, bucket_id: str = None) -> dict:
    now = datetime.now(timezone.utc).isoformat()
    doc_id = str(uuid.uuid4())
    conn = get_db()
    conn.execute(
        "INSERT INTO documents (id, title, content, bucket_id, chunk_count, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
        (doc_id, title, content, bucket_id, chunk_count, now, now),
    )
    conn.commit()
    conn.close()
    return {"id": doc_id, "title": title, "bucket_id": bucket_id, "chunk_count": chunk_count, "created_at": now, "updated_at": now}


def create_chunks(document_id: str, chunks: list[dict]) -> list[dict]:
    now = datetime.now(timezone.utc).isoformat()
    conn = get_db()
    results = []
    for chunk in chunks:
        chunk_id = str(uuid.uuid4())
        conn.execute(
            "INSERT INTO chunks (id, document_id, chunk_index, text_content, created_at) VALUES (?, ?, ?, ?, ?)",
            (chunk_id, document_id, chunk["chunk_index"], chunk["text"], now),
        )
        results.append({"id": chunk_id, "chunk_index": chunk["chunk_index"]})
    conn.commit()
    conn.close()
    return results


def get_all_documents() -> list[dict]:
    conn = get_db()
    rows = conn.execute("SELECT * FROM documents ORDER BY created_at DESC").fetchall()
    conn.close()
    return [dict(row) for row in rows]


def get_document(doc_id: str) -> Optional[dict]:
    conn = get_db()
    row = conn.execute("SELECT * FROM documents WHERE id = ?", (doc_id,)).fetchone()
    conn.close()
    return dict(row) if row else None


def delete_document(doc_id: str) -> bool:
    conn = get_db()
    cursor = conn.execute("DELETE FROM documents WHERE id = ?", (doc_id,))
    conn.commit()
    deleted = cursor.rowcount > 0
    conn.close()
    return deleted


def save_chat_message(role: str, content: str, sources: str = None, bucket_id: str = None) -> dict:
    now = datetime.now(timezone.utc).isoformat()
    msg_id = str(uuid.uuid4())
    conn = get_db()
    conn.execute(
        "INSERT INTO chat_messages (id, role, content, sources, bucket_id, created_at) VALUES (?, ?, ?, ?, ?, ?)",
        (msg_id, role, content, sources, bucket_id, now),
    )
    conn.commit()
    conn.close()
    return {"id": msg_id, "role": role, "content": content, "bucket_id": bucket_id, "created_at": now}


def get_chat_history(limit: int = 20, bucket_id: str = None) -> list[dict]:
    conn = get_db()
    if bucket_id:
        rows = conn.execute(
            "SELECT * FROM chat_messages WHERE bucket_id = ? ORDER BY created_at DESC LIMIT ?", (bucket_id, limit)
        ).fetchall()
    else:
        rows = conn.execute(
            "SELECT * FROM chat_messages ORDER BY created_at DESC LIMIT ?", (limit,)
        ).fetchall()
    conn.close()
    return [dict(row) for row in reversed(rows)]


def create_bucket(name: str, description: str = None, color: str = "#6366f1") -> dict:
    now = datetime.now(timezone.utc).isoformat()
    bucket_id = str(uuid.uuid4())
    conn = get_db()
    conn.execute(
        "INSERT INTO buckets (id, name, description, color, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
        (bucket_id, name, description, color, now, now),
    )
    conn.commit()
    conn.close()
    return {"id": bucket_id, "name": name, "description": description, "color": color, "created_at": now, "updated_at": now}


def get_all_buckets() -> list[dict]:
    conn = get_db()
    rows = conn.execute("SELECT * FROM buckets ORDER BY created_at DESC").fetchall()
    conn.close()
    return [dict(row) for row in rows]


def get_bucket(bucket_id: str) -> Optional[dict]:
    conn = get_db()
    row = conn.execute("SELECT * FROM buckets WHERE id = ?", (bucket_id,)).fetchone()
    conn.close()
    return dict(row) if row else None


def update_bucket(bucket_id: str, name: str = None, description: str = None, color: str = None) -> Optional[dict]:
    now = datetime.now(timezone.utc).isoformat()
    conn = get_db()
    bucket = get_bucket(bucket_id)
    if not bucket:
        conn.close()
        return None

    updates = []
    params = []
    if name is not None:
        updates.append("name = ?")
        params.append(name)
    if description is not None:
        updates.append("description = ?")
        params.append(description)
    if color is not None:
        updates.append("color = ?")
        params.append(color)
    updates.append("updated_at = ?")
    params.append(now)
    params.append(bucket_id)

    conn.execute(f"UPDATE buckets SET {', '.join(updates)} WHERE id = ?", params)
    conn.commit()
    conn.close()
    return get_bucket(bucket_id)


def delete_bucket(bucket_id: str) -> bool:
    conn = get_db()
    cursor = conn.execute("DELETE FROM buckets WHERE id = ?", (bucket_id,))
    conn.commit()
    deleted = cursor.rowcount > 0
    conn.close()
    return deleted


def get_documents_by_bucket(bucket_id: str) -> list[dict]:
    conn = get_db()
    rows = conn.execute(
        "SELECT * FROM documents WHERE bucket_id = ? ORDER BY created_at DESC", (bucket_id,)
    ).fetchall()
    conn.close()
    return [dict(row) for row in rows]


def get_document_stats() -> dict:
    conn = get_db()
    doc_count = conn.execute("SELECT COUNT(*) FROM documents").fetchone()[0]
    chunk_count = conn.execute("SELECT COUNT(*) FROM chunks").fetchone()[0]
    bucket_count = conn.execute("SELECT COUNT(*) FROM buckets").fetchone()[0]
    conn.close()
    return {"document_count": doc_count, "chunk_count": chunk_count, "bucket_count": bucket_count}
