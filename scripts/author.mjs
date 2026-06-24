/**
 * Interactive authoring loop for TypeScript errors.
 *
 * Walks through errors that don't yet have a humanized explanation and lets you
 * fill in: a description, a fix, a broken example, a fixed example, and an
 * optional reusable pattern. Saves straight into the SQLite database.
 *
 * Usage:
 *   node scripts/author.mjs            # author the next un-explained error
 *   node scripts/author.mjs 2304       # jump to a specific code
 *   node scripts/author.mjs TS2304     # same thing
 *
 * Multi-line code is entered until a line containing only a single dot: .
 */
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { openDb, initSchema } from "./lib/schema.mjs";

const rl = readline.createInterface({ input, output });

const C = {
  dim: (s) => `\x1b[2m${s}\x1b[0m`,
  blue: (s) => `\x1b[38;5;39m${s}\x1b[0m`,
  green: (s) => `\x1b[32m${s}\x1b[0m`,
  red: (s) => `\x1b[31m${s}\x1b[0m`,
  bold: (s) => `\x1b[1m${s}\x1b[0m`,
};

async function ask(q) {
  return (await rl.question(q)).trim();
}

async function askMultiline(label) {
  console.log(C.dim(`  ${label} (end with a line containing only ".")`));
  const lines = [];
  while (true) {
    const line = await rl.question("");
    if (line.trim() === ".") break;
    lines.push(line);
  }
  return lines.join("\n").trim();
}

function pickTarget(db, arg) {
  if (arg) {
    const code = parseInt(String(arg).replace(/^ts/i, ""), 10);
    const row = db.prepare("SELECT * FROM errors WHERE code = ?").get(code);
    if (!row) {
      console.log(C.red(`No error found for code ${code}.`));
      process.exit(1);
    }
    return row;
  }
  return db
    .prepare(
      "SELECT * FROM errors WHERE authored = 0 ORDER BY rank DESC, code ASC LIMIT 1"
    )
    .get();
}

async function authorOne(db, patterns) {
  const arg = process.argv[2];
  const target = pickTarget(db, arg);
  if (!target) {
    console.log(C.green("\n🎉 Every error has been authored. Nothing left!"));
    return false;
  }

  const remaining = db
    .prepare("SELECT COUNT(*) c FROM errors WHERE authored = 0")
    .get().c;

  console.log("\n" + "─".repeat(60));
  console.log(
    `${C.bold(C.blue(target.ts_code))}  ${C.dim(`(${remaining} stubs left)`)}`
  );
  console.log(`Official: ${target.message}`);
  if (target.summary) console.log(C.dim(`Current summary: ${target.summary}`));
  console.log("─".repeat(60));

  const summary = await ask(C.bold("Description (what it means): "));
  if (!summary) {
    console.log(C.dim("Skipped (no description)."));
    return await again();
  }
  const fix = await ask(C.bold("How to fix it: "));

  console.log(
    C.dim(
      `Patterns: ${patterns.map((p) => p.id).join(", ") || "(none)"} — blank for none`
    )
  );
  let pattern = await ask(C.bold("Pattern id: "));
  if (pattern && !patterns.find((p) => p.id === pattern)) {
    console.log(C.red(`Unknown pattern "${pattern}", storing as none.`));
    pattern = "";
  }
  const lang = (await ask(C.bold("Language [ts]: "))) || "ts";

  const broken = await askMultiline("BROKEN code");
  const fixed = await askMultiline("FIXED code");

  const save = db.transaction(() => {
    db.prepare(
      "UPDATE errors SET summary=@summary, fix=@fix, authored=1 WHERE code=@code"
    ).run({ summary, fix, code: target.code });
    db.prepare("DELETE FROM examples WHERE error_code = ?").run(target.code);
    const ins = db.prepare(
      "INSERT INTO examples (error_code, kind, lang, pattern_id, code, sort) VALUES (?,?,?,?,?,?)"
    );
    if (broken) ins.run(target.code, "broken", lang, pattern || null, broken, 0);
    if (fixed) ins.run(target.code, "fixed", lang, pattern || null, fixed, 1);
  });
  save();

  console.log(C.green(`✓ Saved ${target.ts_code}.`));
  return await again();
}

async function again() {
  if (process.argv[2]) return false; // explicit target: author just one
  const ans = (await ask("\nAuthor another? [Y/n]: ")).toLowerCase();
  return ans !== "n" && ans !== "no";
}

async function main() {
  const db = openDb();
  initSchema(db);
  const patterns = db.prepare("SELECT * FROM patterns ORDER BY id").all();

  console.log(C.blue("\nTypeScript error authoring loop"));
  let keepGoing = true;
  while (keepGoing) {
    keepGoing = await authorOne(db, patterns);
  }
  db.close();
  rl.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
