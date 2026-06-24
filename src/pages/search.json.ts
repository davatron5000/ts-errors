import type { APIRoute } from "astro";
import { getSearchIndex } from "../lib/db";

export const GET: APIRoute = () => {
  const entries = getSearchIndex().map((e) => ({
    code: e.code,
    ts: e.ts_code,
    slug: e.slug,
    msg: e.message.replace(/\{\d+\}/g, "…"),
    summary: e.summary,
    authored: e.authored,
  }));
  return new Response(JSON.stringify(entries), {
    headers: { "Content-Type": "application/json" },
  });
};
