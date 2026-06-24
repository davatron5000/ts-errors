# ts-errors

A searchable catalog of **every TypeScript compiler error**, with humanized
explanations and side-by-side broken/fixed code examples — complete with real
red squiggles powered by [Twoslash](https://twoslash.netlify.app/).

- 🔎 **Fuzzy search** every diagnostic by code (`TS2322`) or message
- 📚 **Full catalog** of all ~2,100 TypeScript diagnostics
- 🧠 **Humanized** description + how-to-fix for each error
- 🟥🟩 **Side-by-side** broken vs. fixed code, with compiler squiggles
- ♻️ **Reusable example patterns** (`User`, `Point`, `Todo`…) for consistency

Built with [Astro](https://astro.build), [Expressive Code + Twoslash](https://expressive-code.com),
and SQLite (`better-sqlite3`).

## How it works

SQLite (`data/errors.db`) is the source of truth. Astro reads it at build time
and generates a static page per error. The code samples are rendered with the
real TypeScript compiler via Twoslash, so the squiggles and hover messages are
the genuine article.

```
data/errors.db        ← source of truth (committed)
scripts/              ← import + seed + authoring tools
src/lib/db.ts         ← build-time read layer
src/pages/            ← index, catalog, detail, patterns
```

## Develop

```bash
npm install
npm run db:reset   # import all error codes + seed curated content
npm run dev        # http://localhost:4321
```

## Scripts

| Script              | What it does                                                        |
| ------------------- | ------------------------------------------------------------------- |
| `npm run db:import` | Fetch every diagnostic code from the TS compiler and seed as stubs. |
| `npm run db:seed`   | Apply the hand-authored content for the common errors.              |
| `npm run db:reset`  | `db:import` then `db:seed`.                                         |
| `npm run author`    | Interactive loop to write descriptions/fixes/examples.              |
| `npm run build`     | Build the static site to `dist/`.                                   |

## Authoring more errors

The first release ships ~25 fully-explained errors; the rest are stubs. Work
through them with the authoring loop:

```bash
npm run author          # next un-explained error (by popularity)
npm run author 2304     # jump straight to a specific code
```

It prompts for a description, a fix, an optional reusable pattern, and the
broken/fixed code (each entered until a line containing only `.`), then writes
straight into `data/errors.db`. Re-run `npm run build` to regenerate pages.

When picking example shapes, reuse an existing **pattern** (see `/patterns`)
before inventing a new type.

## Deploy

It's a fully static site — point any static host at `npm run build` / `dist/`.
The committed `errors.db` means hosts only need to run `astro build`.

## Data & attribution

Diagnostic codes and official message templates come from the TypeScript
compiler's `diagnosticMessages.json`. This project is not affiliated with
Microsoft or the TypeScript team.

## License

MIT
