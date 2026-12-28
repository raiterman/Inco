import type { NextRequest } from "next/server";
import { ADMIN_URL } from "@/lib/cms";
import { visitorHeaders } from "@/server/visitor";

/** A page was opened. The answer never tells whether it was counted. */
export async function POST(req: NextRequest) {
  const text = await req.text();
  let valid = false;
  try { valid = typeof JSON.parse(text)?.path === "string"; } catch {}
  if (valid && req.headers.get("sec-fetch-site") === "same-origin" && text.length < 2000) {
    await fetch(`${ADMIN_URL}/api/inclo/visit`, {
      method: "POST", body: text, cache: "no-store", signal: AbortSignal.timeout(4000),
      headers: { "Content-Type": "application/json", "User-Agent": req.headers.get("user-agent") ?? "", ...visitorHeaders(req.headers) },
    }).catch(() => {});
  }
  return new Response(null, { status: 204 });
}
