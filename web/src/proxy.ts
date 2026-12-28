import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { visitorHeaders } from "@/server/visitor";

/** Addresses this site never had and only scanners ask for. They get a plain 404 and a line in the security log. */
export function proxy(req: NextRequest, event: NextFetchEvent) {
  event.waitUntil(fetch(`${process.env.INCLO_ADMIN_URL ?? "http://localhost:4320"}/api/inclo/probe`, {
    method: "POST", headers: { "Content-Type": "application/json", ...visitorHeaders(req.headers) },
    body: JSON.stringify({ path: req.nextUrl.pathname.slice(0, 200) }), signal: AbortSignal.timeout(4000),
  }).catch(() => {}));
  return new NextResponse("Not found", { status: 404 });
}

export const config = {
  matcher: ["/((?:\\.env|\\.git|\\.aws|\\.ssh|\\.vscode|wp-|wordpress|xmlrpc|phpmyadmin|pma|adminer|cgi-bin|vendor|actuator).*)", "/(.*\\.(?:php|sql|bak|asp|aspx|jsp|cgi))"],
};
