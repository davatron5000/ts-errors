/**
 * Seed rich, hand-authored content for the most common TypeScript errors,
 * plus the reusable example "patterns" they share.
 *
 * Run AFTER import-errors.mjs. Re-running is safe: it upserts content and
 * replaces the examples for each curated code.
 *
 * Usage: node scripts/seed-curated.mjs
 */
import { openDb, initSchema } from "./lib/schema.mjs";

/** Reusable named types/values reused across many examples. */
const PATTERNS = [
  {
    id: "user",
    name: "User",
    description: "A person record. The workhorse object for most examples.",
    snippet: `interface User {\n  id: number;\n  name: string;\n  email: string;\n}`,
  },
  {
    id: "point",
    name: "Point",
    description: "A 2D coordinate, used for destructuring and math examples.",
    snippet: `interface Point {\n  x: number;\n  y: number;\n}`,
  },
  {
    id: "todo",
    name: "Todo",
    description: "A todo item, used for arrays, indexing and union examples.",
    snippet: `interface Todo {\n  id: number;\n  text: string;\n  done: boolean;\n}`,
  },
  {
    id: "product",
    name: "Product",
    description: "A catalog product, used for object shape examples.",
    snippet: `interface Product {\n  id: number;\n  title: string;\n  price: number;\n}`,
  },
  {
    id: "primitive",
    name: "Primitives",
    description: "Plain strings, numbers and booleans with no named type.",
    snippet: `const count = 0;\nconst label = "hello";`,
  },
];

/**
 * Curated errors. `broken` should produce the diagnostic; `fixed` should compile.
 * `pattern` is the id of the reusable pattern an example leans on (optional).
 */
const ERRORS = [
  {
    code: 2322,
    rank: 100,
    pattern: "primitive",
    summary:
      "You assigned a value whose type doesn't fit the type that was expected. TypeScript checks that the value on the right matches the declared type on the left, and these two don't line up.",
    fix: "Make the value match the declared type — convert it, fix the literal, or widen the target type if it genuinely should accept more shapes.",
    broken: `let count: number = "five";`,
    fixed: `let count: number = 5;`,
  },
  {
    code: 2339,
    rank: 99,
    pattern: "user",
    summary:
      "You tried to read a property that TypeScript can't find on that type. Either the property name is wrong, or the type doesn't actually include it.",
    fix: "Check the spelling, add the property to the type/object, or narrow the value to a type that has the property.",
    broken: `const user = { id: 1, name: "Ada" };\nconsole.log(user.age);`,
    fixed: `const user = { id: 1, name: "Ada", age: 36 };\nconsole.log(user.age);`,
  },
  {
    code: 2345,
    rank: 98,
    pattern: "primitive",
    summary:
      "You called a function with an argument whose type doesn't match what the parameter expects.",
    fix: "Pass a value of the expected type, or change the parameter type if it should accept what you're passing.",
    broken: `function greet(name: string) {\n  return \`Hi \${name}\`;\n}\n\ngreet(42);`,
    fixed: `function greet(name: string) {\n  return \`Hi \${name}\`;\n}\n\ngreet("Ada");`,
  },
  {
    code: 2304,
    rank: 95,
    pattern: "primitive",
    summary:
      "TypeScript can't find anything with this name in scope. The identifier was never declared, isn't imported, or is out of scope here.",
    fix: "Declare the variable, import it, or fix the typo so the name resolves.",
    broken: `console.log(total);`,
    fixed: `const total = 100;\nconsole.log(total);`,
  },
  {
    code: 2552,
    rank: 90,
    pattern: "primitive",
    summary:
      "Like 'cannot find name', but TypeScript spotted a similarly-spelled identifier nearby and is suggesting it — usually a typo.",
    fix: "Use the suggested name, or declare/import the identifier you actually meant.",
    broken: `const message = "hello";\nconsole.log(mesage);`,
    fixed: `const message = "hello";\nconsole.log(message);`,
  },
  {
    code: 7006,
    rank: 92,
    pattern: "primitive",
    summary:
      "A function parameter has no type annotation, so under strict mode TypeScript refuses to silently treat it as 'any'.",
    fix: "Add an explicit type to the parameter (or let it be inferred from a typed context).",
    broken: `function double(n) {\n  return n * 2;\n}`,
    fixed: `function double(n: number) {\n  return n * 2;\n}`,
  },
  {
    code: 7031,
    rank: 80,
    pattern: "point",
    summary:
      "You destructured an object in a parameter list, but the destructured pieces have no type, so they implicitly become 'any'.",
    fix: "Annotate the whole destructured parameter with the object's type.",
    broken: `function length({ x, y }) {\n  return Math.hypot(x, y);\n}`,
    fixed: `function length({ x, y }: { x: number; y: number }) {\n  return Math.hypot(x, y);\n}`,
  },
  {
    code: 2531,
    rank: 88,
    pattern: "primitive",
    summary:
      "The value might be null, and you used it as if it definitely exists. With strict null checks on, TypeScript forces you to handle the null case.",
    fix: "Guard with a null check, use optional chaining (?.), or assert it's present only when you truly know it is.",
    broken: `function shout(text: string | null) {\n  return text.toUpperCase();\n}`,
    fixed: `function shout(text: string | null) {\n  return text?.toUpperCase() ?? "";\n}`,
  },
  {
    code: 2532,
    rank: 87,
    pattern: "todo",
    summary:
      "The value might be undefined where you used it. Array index access and optional properties commonly produce 'T | undefined'.",
    fix: "Check for undefined first, use optional chaining, or provide a fallback with ??.",
    broken: `const todos: string[] = [];\nconst first = todos[0];\nconsole.log(first.length);`,
    fixed: `const todos: string[] = [];\nconst first = todos[0];\nconsole.log(first?.length ?? 0);`,
  },
  {
    code: 18047,
    rank: 78,
    pattern: "primitive",
    summary:
      "A named value is possibly null at this point. Same idea as 'object is possibly null', but TypeScript names the specific variable.",
    fix: "Narrow the variable with an if-check or optional chaining before using it.",
    broken: `const el = document.getElementById("app");\nel.textContent = "hi";`,
    fixed: `const el = document.getElementById("app");\nif (el) {\n  el.textContent = "hi";\n}`,
  },
  {
    code: 18048,
    rank: 77,
    pattern: "user",
    summary:
      "A named value is possibly undefined here — often an optional property or a Map/lookup result.",
    fix: "Check the value isn't undefined before using it, or supply a default.",
    broken: `function initials(user: { name?: string }) {\n  return user.name.slice(0, 1);\n}`,
    fixed: `function initials(user: { name?: string }) {\n  return user.name?.slice(0, 1) ?? "?";\n}`,
  },
  {
    code: 2554,
    rank: 85,
    pattern: "primitive",
    summary:
      "You called a function with the wrong number of arguments — too few or too many for its signature.",
    fix: "Pass the expected number of arguments, or make extra parameters optional/defaulted in the signature.",
    broken: `function add(a: number, b: number) {\n  return a + b;\n}\n\nadd(1);`,
    fixed: `function add(a: number, b: number) {\n  return a + b;\n}\n\nadd(1, 2);`,
  },
  {
    code: 2349,
    rank: 70,
    pattern: "primitive",
    summary:
      "You tried to call something that isn't a function — its type has no call signature.",
    fix: "Call the right value (maybe you meant a method on it), or fix the type so it's actually callable.",
    broken: `const greeting = "hello";\ngreeting();`,
    fixed: `const greeting = () => "hello";\ngreeting();`,
  },
  {
    code: 2741,
    rank: 84,
    pattern: "user",
    summary:
      "You built an object that's missing a property the target type requires.",
    fix: "Add the missing property, or make it optional in the type if it's genuinely not always needed.",
    broken: `interface User {\n  id: number;\n  name: string;\n}\n\nconst u: User = { id: 1 };`,
    fixed: `interface User {\n  id: number;\n  name: string;\n}\n\nconst u: User = { id: 1, name: "Ada" };`,
  },
  {
    code: 2740,
    rank: 72,
    pattern: "point",
    summary:
      "An object is missing several properties required by the target type — TypeScript lists the first few that are absent.",
    fix: "Provide all required properties, or assign a value that already has the full shape.",
    broken: `interface Point {\n  x: number;\n  y: number;\n}\n\nconst p: Point = {};`,
    fixed: `interface Point {\n  x: number;\n  y: number;\n}\n\nconst p: Point = { x: 0, y: 0 };`,
  },
  {
    code: 2551,
    rank: 75,
    pattern: "user",
    summary:
      "The property doesn't exist on the type, but a very similarly-named one does — usually a typo on a property access.",
    fix: "Use the suggested property name, or add the property to the type if it's missing.",
    broken: `const user = { id: 1, name: "Ada" };\nconsole.log(user.nme);`,
    fixed: `const user = { id: 1, name: "Ada" };\nconsole.log(user.name);`,
  },
  {
    code: 7053,
    rank: 68,
    pattern: "primitive",
    summary:
      "You indexed an object with a dynamic key, but its type has no index signature, so the result would implicitly be 'any'.",
    fix: "Add an index signature, use a Record type, or constrain the key to known property names with keyof.",
    broken: `const scores = { math: 90, science: 88 };\nfunction get(key: string) {\n  return scores[key];\n}`,
    fixed: `const scores = { math: 90, science: 88 };\nfunction get(key: keyof typeof scores) {\n  return scores[key];\n}`,
  },
  {
    code: 2367,
    rank: 60,
    pattern: "primitive",
    summary:
      "You compared two values whose types can never be equal, so the comparison is always false — usually a logic bug.",
    fix: "Compare compatible values, or widen the type if the value really can hold both options.",
    broken: `function check(status: "on" | "off") {\n  return status === "enabled";\n}`,
    fixed: `function check(status: "on" | "off") {\n  return status === "on";\n}`,
  },
  {
    code: 2769,
    rank: 76,
    pattern: "primitive",
    summary:
      "You called an overloaded function, but none of its overload signatures accept the arguments you passed.",
    fix: "Match one of the supported overloads — fix argument types, count, or order to fit a valid signature.",
    broken: `const nums = [1, 2, 3];\nnums.reduce((acc, n) => acc + n, "0");`,
    fixed: `const nums = [1, 2, 3];\nnums.reduce((acc, n) => acc + n, 0);`,
  },
  {
    code: 2300,
    rank: 65,
    pattern: "primitive",
    summary:
      "The same identifier is declared twice in a scope where each name must be unique.",
    fix: "Rename or remove one declaration, or merge them if duplication was accidental.",
    broken: `interface Box {\n  size: number;\n  size: number;\n}`,
    fixed: `interface Box {\n  size: number;\n}`,
  },
  {
    code: 2451,
    rank: 64,
    pattern: "primitive",
    summary:
      "A let/const block-scoped variable is declared more than once in the same block.",
    fix: "Remove the duplicate declaration, or assign to the existing variable instead of re-declaring it.",
    broken: `let total = 1;\nlet total = 2;`,
    fixed: `let total = 1;\ntotal = 2;`,
  },
  {
    code: 2538,
    rank: 55,
    pattern: "primitive",
    summary:
      "You used a value as an index that can't be one — only string, number, symbol (and template types) can index an object.",
    fix: "Use a valid index type, or restructure so you're not indexing with an object/array.",
    broken: `const map: Record<string, number> = {};\nconst key = { id: 1 };\nconsole.log(map[key]);`,
    fixed: `const map: Record<string, number> = {};\nconst key = "user-1";\nconsole.log(map[key]);`,
  },
  {
    code: 2459,
    rank: 50,
    pattern: "primitive",
    summary:
      "You imported a name that exists in the target module but was never exported from it.",
    fix: "Export the declaration from the source module, or import the name that actually is exported.",
    broken: `// @filename: utils.ts\nconst secret = 42;\n// @filename: main.ts\nimport { secret } from "./utils";\nconsole.log(secret);`,
    fixed: `// @filename: utils.ts\nexport const secret = 42;\n// @filename: main.ts\nimport { secret } from "./utils";\nconsole.log(secret);`,
  },
  {
    code: 1005,
    rank: 58,
    pattern: "primitive",
    summary:
      "A syntax error: TypeScript expected a specific token (like ',' or ';') and found something else.",
    fix: "Add the missing token where indicated — often a comma between members or a closing bracket.",
    broken: `const point = {\n  x: 1\n  y: 2\n};`,
    fixed: `const point = {\n  x: 1,\n  y: 2,\n};`,
  },
  {
    code: 2786,
    rank: 62,
    pattern: "primitive",
    summary:
      "In JSX you used something as a component that isn't a valid component type — its return/instance type isn't a renderable element.",
    fix: "Return valid JSX (element, string, null…) from the component, or render a value that is actually a component.",
    broken: `function Badge(): number {\n  return 7;\n}\n\nconst node = <Badge />;`,
    fixed: `function Badge() {\n  return <span>7</span>;\n}\n\nconst node = <Badge />;`,
    lang: "tsx",
  },
];

function main() {
  const db = openDb();
  initSchema(db);

  const upPattern = db.prepare(`
    INSERT INTO patterns (id, name, description, snippet)
    VALUES (@id, @name, @description, @snippet)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      description = excluded.description,
      snippet = excluded.snippet
  `);

  const updErr = db.prepare(`
    UPDATE errors
    SET summary = @summary, fix = @fix, rank = @rank, authored = 1
    WHERE code = @code
  `);
  const delEx = db.prepare(`DELETE FROM examples WHERE error_code = ?`);
  const insEx = db.prepare(`
    INSERT INTO examples (error_code, kind, lang, pattern_id, code, sort)
    VALUES (@error_code, @kind, @lang, @pattern_id, @code, @sort)
  `);

  const tx = db.transaction(() => {
    for (const p of PATTERNS) upPattern.run(p);

    let missing = 0;
    for (const e of ERRORS) {
      const exists = db.prepare("SELECT 1 FROM errors WHERE code = ?").get(e.code);
      if (!exists) {
        console.warn(`! Code ${e.code} not found (run import first). Skipping.`);
        missing++;
        continue;
      }
      updErr.run({ code: e.code, summary: e.summary, fix: e.fix, rank: e.rank });
      delEx.run(e.code);
      const lang = e.lang || "ts";
      insEx.run({
        error_code: e.code,
        kind: "broken",
        lang,
        pattern_id: e.pattern || null,
        code: e.broken,
        sort: 0,
      });
      insEx.run({
        error_code: e.code,
        kind: "fixed",
        lang,
        pattern_id: e.pattern || null,
        code: e.fixed,
        sort: 1,
      });
    }
    return missing;
  });

  tx();

  const authored = db.prepare("SELECT COUNT(*) c FROM errors WHERE authored = 1").get().c;
  console.log(`Seeded ${ERRORS.length} curated errors and ${PATTERNS.length} patterns.`);
  console.log(`Total authored errors: ${authored}.`);
  db.close();
}

main();
