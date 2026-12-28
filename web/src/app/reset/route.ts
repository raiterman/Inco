import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_URL } from "@/lib/cms";
import { visitorOf } from "@/server/visitor";

export const dynamic = "force-dynamic";

const COOKIE = "inclo_panel";

export async function GET(req: NextRequest) {
  let res: Response;
  try {
    res = await fetch(`${ADMIN_URL}/api/panel/reset`, {
      method: "POST",
      headers: { "X-Visitor": visitorOf(req.headers).ip },
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Admin server cavab vermir. Bir az sonra yenidən yoxlayın." },
      { status: 502 },
    );
  }

  if (!res.ok) {
    return NextResponse.json(
      { success: false, error: "Sıfırlama alınmadı." },
      { status: res.status },
    );
  }

  const secure = (req.headers.get("x-forwarded-proto") ?? req.nextUrl.protocol).startsWith("https");
  const response = new NextResponse(null, {
    status: 303,
    headers: { Location: "/sys-admin", "Cache-Control": "no-store" },
  });
  response.cookies.set(COOKIE, "", {
    httpOnly: true,
    sameSite: "strict",
    path: "/sys-admin",
    maxAge: 0,
    secure,
  });

  return response;
}
