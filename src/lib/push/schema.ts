export const PUSH_SCHEMA = [
  `CREATE TABLE IF NOT EXISTS push_subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    endpoint TEXT NOT NULL UNIQUE,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL,
    created_at TEXT NOT NULL,
    last_ok_at TEXT,
    last_test_at TEXT
  )`,
  "CREATE INDEX IF NOT EXISTS push_subscriptions_user ON push_subscriptions(user_id)",
  `CREATE TABLE IF NOT EXISTS push_word_settings (
    user_id INTEGER PRIMARY KEY,
    enabled INTEGER NOT NULL DEFAULT 0,
    every_hours INTEGER NOT NULL DEFAULT 2,
    start TEXT NOT NULL DEFAULT '08:00',
    end TEXT NOT NULL DEFAULT '21:00',
    tz TEXT NOT NULL DEFAULT 'UTC',
    last_slot TEXT
  )`,
] as const;
