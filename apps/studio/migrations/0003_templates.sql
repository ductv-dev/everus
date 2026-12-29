CREATE TABLE templates (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, layout TEXT NOT NULL CHECK(json_valid(layout)),
  active INTEGER NOT NULL DEFAULT 1, created INTEGER NOT NULL
);
