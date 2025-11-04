import sqlite3
from pathlib import Path
import os
from datetime import datetime
import uuid
ts = datetime.now()

DB_PATH = os.getenv("DB_PATH", "./chat_history.db")
Path(DB_PATH).parent.mkdir(parents=True, exist_ok=True)

def init_db():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    cur = conn.cursor()
    # таблица чатов
    cur.execute("""
    CREATE TABLE IF NOT EXISTS chats (
        id TEXT PRIMARY KEY,
        title TEXT,
        created_at TEXT
    )
    """)
    # таблица сообщений: связано с chat_id
    cur.execute("""
    CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        chat_id TEXT,
        role TEXT,
        content TEXT,
        timestamp TEXT,
        attachment TEXT,
        FOREIGN KEY(chat_id) REFERENCES chats(id)
    )
    """)
    conn.commit()
    return conn

conn = init_db()

def create_chat(chat_id: str, title: str = "Новый чат"):
    ts = datetime.utcnow().isoformat() + "Z"
    cur = conn.cursor()
    cur.execute("INSERT OR REPLACE INTO chats (id, title, created_at) VALUES (?, ?, ?)",
                (chat_id, title, ts))
    conn.commit()

def list_chats():
    cur = conn.cursor()
    cur.execute("SELECT id, title, created_at FROM chats ORDER BY created_at DESC")
    rows = cur.fetchall()
    return [{"id": r[0], "title": r[1], "created_at": r[2]} for r in rows]

def save_message(chat_id, role, content, attachment=None):
    msg_id = str(uuid.uuid4())  # уникальный идентификатор
    ts = datetime.now()  # исправлено
    with sqlite3.connect(DB_PATH) as conn:
        cur = conn.cursor()
        cur.execute(
            "INSERT INTO messages (id, chat_id, role, content, timestamp, attachment) VALUES (?, ?, ?, ?, ?, ?)",
            (msg_id, chat_id, role, content, ts, attachment)
        )
        conn.commit()


def get_messages(chat_id: str, limit=100):
    cur = conn.cursor()
    cur.execute("SELECT id, role, content, timestamp, attachment FROM messages WHERE chat_id = ? ORDER BY rowid ASC LIMIT ?",
                (chat_id, limit))
    rows = cur.fetchall()
    return [{"id": r[0], "role": r[1], "content": r[2], "timestamp": r[3], "attachment": r[4]} for r in rows]

def delete_chat_messages(chat_id: str):
    cur = conn.cursor()
    cur.execute("DELETE FROM messages WHERE chat_id = ?", (chat_id,))
    cur.execute("DELETE FROM chats WHERE id = ?", (chat_id,))
    conn.commit()
