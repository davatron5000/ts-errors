import Database from "better-sqlite3";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
export const DB_PATH = join(__dirname, "..", "..", "data", "errors.db");

/**
 * Open the errors database. Pass { readonly: true } for build-time reads.
 */
export function openDb(opts = {}) {
  const db = new Database(DB_PATH, opts);
  db.pragma("journal_mode = WAL");
  return db;
}

/**
 * Create the schema if it does not exist.
 *
 * Tables:
 *  - patterns: reusable example "casts" (named types/values) shared across examples
 *  - errors:   one row per TypeScript diagnostic code
 *  - examples: broken/fixed code samples attached to an error
 */
export function initSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS patterns (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      snippet     TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS errors (
      code      INTEGER PRIMARY KEY,        -- numeric TS code, e.g. 2322
      ts_code   TEXT NOT NULL,              -- "TS2322"
      slug      TEXT NOT NULL UNIQUE,       -- url slug, e.g. "ts2322-type-x-not-assignable"
      message   TEXT NOT NULL,              -- official diagnostic template
      category  TEXT NOT NULL DEFAULT 'Error',
      summary   TEXT NOT NULL DEFAULT '',   -- humanized description
      fix       TEXT NOT NULL DEFAULT '',   -- humanized how-to-fix
      rank      INTEGER NOT NULL DEFAULT 0, -- higher = more common/featured
      authored  INTEGER NOT NULL DEFAULT 0  -- 1 once a human has written rich content
    );

    CREATE TABLE IF NOT EXISTS examples (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      error_code INTEGER NOT NULL REFERENCES errors(code) ON DELETE CASCADE,
      kind       TEXT NOT NULL CHECK (kind IN ('broken','fixed')),
      lang       TEXT NOT NULL DEFAULT 'ts',
      pattern_id TEXT REFERENCES patterns(id),
      code       TEXT NOT NULL,
      sort       INTEGER NOT NULL DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_examples_error ON examples(error_code);
    CREATE INDEX IF NOT EXISTS idx_errors_authored ON errors(authored);
  `);
  return db;
}

export function slugify(s) {
  return s
    .toLowerCase()
    .replace(/['"`{}]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}
