import { NextResponse } from "next/server";
import { getAdminCredentials, setAdminSessionCookie, verifyAdminCredentials } from "@/lib/auth";
import { checkRateLimit, getClientIp, resetRateLimit } from "@/lib/rateLimit";

const LOGIN_MAX_ATTEMPTS = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const limit = checkRateLimit("admin_login", ip, LOGIN_MAX_ATTEMPTS, LOGIN_WINDOW_MS);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many login attempts. Please try again in ${Math.ceil(limit.retryAfterSeconds / 60)} minute(s).`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    );
  }

  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    if (!verifyAdminCredentials(email, password)) {
      return NextResponse.json({ error: "Invalid admin email or password." }, { status: 401 });
    }

    resetRateLimit("admin_login", ip);
    const creds = getAdminCredentials();
    const proto = req.headers.get("x-forwarded-proto") || "";
    const isHttps = proto === "https" || req.url.startsWith("https://");
    await setAdminSessionCookie(creds.email, isHttps);
    return NextResponse.json({ ok: true, email: creds.email });
  } catch {
    return NextResponse.json({ error: "Login failed." }, { status: 400 });
  }
}
