import { NextRequest, NextResponse } from "next/server";
import { createRemoteJWKSet, jwtVerify } from "jose";

const ALLOWED_TEAM_EMAILS = new Set([
  "youngwooksuh@gmail.com",
  "lee.jeong.eun222@gmail.com",
  "ho2na0105@gmail.com",
  "mls9367@naver.com",
  "hantastic.leee@gmail.com",
]);

function isAllowedTeamEmail(email: string): boolean {
  const clean = email.trim().toLowerCase();
  return clean.endsWith("@tylerrasch.com") || ALLOWED_TEAM_EMAILS.has(clean);
}

let cachedJwksUrl = "";
let cachedJwks: ReturnType<typeof createRemoteJWKSet> | null = null;

function getJwks(teamDomain: string) {
  const clean = teamDomain.replace(/^https?:\/\//, "").replace(/\/+$/, "");
  const url = `https://${clean}/cdn-cgi/access/certs`;
  if (!cachedJwks || cachedJwksUrl !== url) {
    cachedJwksUrl = url;
    cachedJwks = createRemoteJWKSet(new URL(url));
  }
  return cachedJwks;
}

function unauthorizedResponse(reason: string) {
  return new NextResponse(
    JSON.stringify({ ok: false, error: "Unauthorized — Cloudflare Access SSO Required", reason }),
    {
      status: 401,
      headers: {
        "Content-Type": "application/json",
        "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet",
        "Cache-Control": "no-store",
      },
    }
  );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = (request.headers.get("host") || "").toLowerCase();
  const isOpsHost = host.startsWith("ops.onebigworldshow.com");
  const isOpsPath = pathname === "/ops" || pathname.startsWith("/ops/") || pathname.startsWith("/api/ops/");

  if (!isOpsHost && !isOpsPath) {
    return NextResponse.next();
  }

  // Optional automated UAT / internal service bypass using server-only shared secret header
  const opsSecret = (process.env.N8N_OPS_HMAC_SECRET || "").trim();
  const serviceToken = (request.headers.get("x-ops-service-token") || "").trim();
  if (opsSecret && serviceToken && serviceToken === opsSecret) {
    const reqHeaders = new Headers(request.headers);
    reqHeaders.set("x-cf-user-email", "service-uat@tylerrasch.com");
    const res = NextResponse.next({ request: { headers: reqHeaders } });
    res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive, nosnippet");
    return res;
  }

  const cfTeamDomain = (process.env.CF_ACCESS_TEAM_DOMAIN || "").trim();
  const cfAud = (process.env.CF_ACCESS_AUD || "").trim();
  const jwt =
    request.headers.get("cf-access-jwt-assertion")?.trim() ||
    request.cookies.get("CF_Authorization")?.value?.trim() ||
    "";

  if (!cfTeamDomain || !cfAud) {
    return unauthorizedResponse("cf_access_not_configured");
  }
  if (!jwt) {
    return unauthorizedResponse("missing_cf_access_jwt");
  }

  try {
    const jwks = getJwks(cfTeamDomain);
    const { payload } = await jwtVerify(jwt, jwks, {
      audience: cfAud,
    });
    const email = String(payload.email || "").trim().toLowerCase();
    if (!email || !isAllowedTeamEmail(email)) {
      return unauthorizedResponse("email_not_in_team_allowlist");
    }

    const reqHeaders = new Headers(request.headers);
    reqHeaders.set("x-cf-user-email", email);
    const res = NextResponse.next({ request: { headers: reqHeaders } });
    res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive, nosnippet");
    res.headers.set("Cache-Control", "no-store");
    return res;
  } catch {
    return unauthorizedResponse("invalid_cf_access_jwt");
  }
}

export const config = {
  matcher: ["/", "/ops", "/ops/:path*", "/api/ops/:path*"],
};
