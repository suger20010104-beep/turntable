-- Cloudflare D1 콘솔의 SQL 탭에서 전체 내용을 실행하세요.
CREATE TABLE IF NOT EXISTS rooms (
  room_code TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS room_members (
  room_code TEXT NOT NULL,
  peer TEXT NOT NULL,
  user_id TEXT NOT NULL,
  presence_json TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (room_code, peer)
);
CREATE INDEX IF NOT EXISTS idx_room_members_active ON room_members (room_code, updated_at);

CREATE TABLE IF NOT EXISTS room_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  room_code TEXT NOT NULL,
  peer TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_room_messages_recent ON room_messages (room_code, id, created_at);
