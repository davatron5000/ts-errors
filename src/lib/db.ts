import Database from "better-sqlite3";
import { join } from "node:path";

const DB_PATH = join(process.cwd(), "data", "errors.db");

let _db: Database.Database | null = null;
function db(): Database.Database {
  if (!_db) {
    _db = new Database(DB_PATH, { readonly: true, fileMustExist: true });
  }
  return _db;
}

export interface TsError {
  code: number;
  ts_code: string;
  slug: string;
  message: string;
  category: string;
  summary: string;
  fix: string;
  rank: number;
  authored: number;
}

export interface Example {
  id: number;
  error_code: number;
  kind: "broken" | "fixed";
  lang: string;
  pattern_id: string | null;
  code: string;
  sort: number;
}

export interface Pattern {
  id: string;
  name: string;
  description: string;
  snippet: string;
}

export function getAllErrors(): TsError[] {
  return db()
    .prepare(
      "SELECT * FROM errors ORDER BY authored DESC, rank DESC, code ASC"
    )
    .all() as TsError[];
}

export function getErrorBySlug(slug: string): TsError | undefined {
  return db().prepare("SELECT * FROM errors WHERE slug = ?").get(slug) as
    | TsError
    | undefined;
}

export function getExamples(code: number): Example[] {
  return db()
    .prepare("SELECT * FROM examples WHERE error_code = ? ORDER BY sort ASC")
    .all(code) as Example[];
}

export function getPattern(id: string): Pattern | undefined {
  return db().prepare("SELECT * FROM patterns WHERE id = ?").get(id) as
    | Pattern
    | undefined;
}

export function getCommonErrors(limit = 12): TsError[] {
  return db()
    .prepare(
      "SELECT * FROM errors WHERE authored = 1 ORDER BY rank DESC, code ASC LIMIT ?"
    )
    .all(limit) as TsError[];
}

export interface Stats {
  total: number;
  authored: number;
}

export function getStats(): Stats {
  const total = (db().prepare("SELECT COUNT(*) c FROM errors").get() as { c: number }).c;
  const authored = (
    db().prepare("SELECT COUNT(*) c FROM errors WHERE authored = 1").get() as {
      c: number;
    }
  ).c;
  return { total, authored };
}

/** Lightweight index shipped to the client for fuzzy search. */
export interface SearchEntry {
  code: number;
  ts_code: string;
  slug: string;
  message: string;
  summary: string;
  authored: number;
}

export function getSearchIndex(): SearchEntry[] {
  return db()
    .prepare(
      "SELECT code, ts_code, slug, message, summary, authored FROM errors ORDER BY authored DESC, rank DESC, code ASC"
    )
    .all() as SearchEntry[];
}
