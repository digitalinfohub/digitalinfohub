-- Reference copy of the schema the Worker creates on first request
-- (see ensureSchema() in community-api/worker.js). Kept here so the shape of the
-- data is reviewable without reading the Worker, and so the same DDL can be run
-- by hand from `wrangler d1 execute` if a database is ever initialised offline.

CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY,
  session_hash TEXT NOT NULL,
  handle TEXT NOT NULL,
  body TEXT NOT NULL,
  link TEXT,
  tags TEXT NOT NULL DEFAULT '[]',
  media_type TEXT,
  media_url TEXT,
  media_key TEXT,
  created_at INTEGER NOT NULL,
  hidden INTEGER NOT NULL DEFAULT 0,
  reports INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS posts_feed ON posts (hidden, created_at);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  session_hash TEXT NOT NULL,
  handle TEXT NOT NULL,
  channel TEXT NOT NULL,
  body TEXT NOT NULL,
  link TEXT,
  created_at INTEGER NOT NULL,
  hidden INTEGER NOT NULL DEFAULT 0,
  reports INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS messages_room ON messages (channel, hidden, created_at);

CREATE TABLE IF NOT EXISTS reports (
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  session_hash TEXT NOT NULL,
  reason TEXT,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (target_type, target_id, session_hash)
);

CREATE TABLE IF NOT EXISTS hits (
  subject TEXT NOT NULL,
  action TEXT NOT NULL,
  at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS hits_lookup ON hits (subject, action, at);
