/**
 * Import every TypeScript diagnostic code from the compiler's
 * diagnosticMessages.json and seed them as stub rows in the database.
 *
 * Existing rows are preserved (authored content is never overwritten); only
 * the official message/category are kept in sync for codes that already exist.
 *
 * Usage: node scripts/import-errors.mjs
 */
import { openDb, initSchema, slugify } from "./lib/schema.mjs";

const SOURCE =
  process.env.TS_DIAGNOSTICS_URL ||
  "https://raw.githubusercontent.com/microsoft/TypeScript/main/src/compiler/diagnosticMessages.json";

async function main() {
  console.log(`Fetching diagnostics from:\n  ${SOURCE}`);
  const res = await fetch(SOURCE);
  if (!res.ok) throw new Error(`Fetch failed: ${res.status} ${res.statusText}`);
  const raw = await res.json();

  const db = openDb();
  initSchema(db);

  const insert = db.prepare(`
    INSERT INTO errors (code, ts_code, slug, message, category)
    VALUES (@code, @ts_code, @slug, @message, @category)
    ON CONFLICT(code) DO UPDATE SET
      message  = excluded.message,
      category = excluded.category
  `);

  const seenSlugs = new Set(
    db.prepare("SELECT slug FROM errors").all().map((r) => r.slug)
  );

  let inserted = 0;
  let updated = 0;
  const existing = new Set(
    db.prepare("SELECT code FROM errors").all().map((r) => r.code)
  );

  const tx = db.transaction((entries) => {
    for (const [message, meta] of entries) {
      const code = meta.code;
      if (typeof code !== "number") continue;
      const ts_code = `TS${code}`;

      let base = `${ts_code}-${slugify(message)}`;
      let slug = base;
      let n = 2;
      // keep slugs stable for codes we've already imported
      const current = db
        .prepare("SELECT slug FROM errors WHERE code = ?")
        .get(code);
      if (current) {
        slug = current.slug;
      } else {
        while (seenSlugs.has(slug)) slug = `${base}-${n++}`;
        seenSlugs.add(slug);
      }

      insert.run({
        code,
        ts_code,
        slug,
        message,
        category: meta.category || "Error",
      });
      if (existing.has(code)) updated++;
      else inserted++;
    }
  });

  tx(Object.entries(raw));

  const total = db.prepare("SELECT COUNT(*) c FROM errors").get().c;
  console.log(
    `Done. Inserted ${inserted}, refreshed ${updated}. Total codes: ${total}.`
  );
  db.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
