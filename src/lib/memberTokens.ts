import crypto from "node:crypto";
import { NextRequest } from "next/server";

export const SITE_ORIGIN = "https://www.onebigworldshow.com";
export const CURRENT_POLICY_VERSION = "2026-12-v1";

export const VALID_AGE_BRACKETS = new Set(["20s", "30s", "40s", "50s", "60s_plus"]);
export const VALID_ROLE_SEGMENTS = new Set([
  "employee",
  "investor",
  "executive",
  "specialist",
  "founder",
  "academic",
  "other",
]);
export const VALID_INTEREST_TAGS = new Set([
  "geopolitics",
  "tech_ai",
  "macro_capital",
  "korea_link",
  "energy_minerals",
  "defense_security",
]);

function getPepper(): string {
  return (
    (process.env.MEMBER_TOKEN_PEPPER || "").trim() ||
    (process.env.N8N_OPS_HMAC_SECRET || "").trim() ||
    "1bws-member-core-dev-fallback-pepper"
  );
}

export function normalizeEmail(raw: unknown): string {
  return String(raw || "").trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return Boolean(email && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
}

export function hashWithPepper(value: string): string {
  return crypto.createHmac("sha256", getPepper()).update(value).digest("hex");
}

export function hashIp(request: NextRequest): string | null {
  const fwd = request.headers.get("x-forwarded-for") || "";
  const ip = (fwd.split(",")[0] || request.headers.get("x-real-ip") || "").trim();
  if (!ip) return null;
  return hashWithPepper(`ip:${ip}`);
}

export function hashUserAgent(request: NextRequest): string | null {
  const ua = (request.headers.get("user-agent") || "").trim();
  if (!ua) return null;
  return hashWithPepper(`ua:${ua.slice(0, 240)}`);
}

export function generateOpaqueToken(): { rawToken: string; tokenHash: string } {
  const rawToken = crypto.randomBytes(24).toString("base64url");
  const tokenHash = hashWithPepper(`tok:${rawToken}`);
  return { rawToken, tokenHash };
}

export function hashToken(rawToken: string): string {
  return hashWithPepper(`tok:${String(rawToken || "").trim()}`);
}

export function hashEmailFallback(email: string): string {
  return hashWithPepper(`email:${normalizeEmail(email)}`);
}

export function escapeHtml(s: string): string {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildDoubleOptInEmailHtml(opts: {
  lang: "ko" | "en";
  verifyUrl: string;
  unsubUrl: string;
}): { subject: string; html: string } {
  const isEn = opts.lang === "en";
  const subject = isEn
    ? "[1BWS] Confirm your subscription to Weekly Intelligence Dispatch"
    : "[원빅월드쇼] 위클리 브리프 구독을 완료해 주세요 (이메일 확인)";

  const html = `<!doctype html>
<html lang="${isEn ? "en" : "ko"}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background-color:#F4F4F4;font-family:-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Malgun Gothic','Segoe UI',sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F4F4F4;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;width:100%;background-color:#FFFFFF;border-radius:12px;overflow:hidden;border:1px solid #E5E7EB;">
          <tr>
            <td style="background-color:#000000;padding:24px 28px;border-bottom:3px solid #00C361;">
              <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:800;letter-spacing:0.14em;color:#00C361;text-transform:uppercase;">ONE BIG WORLD SHOW · 1BWS</div>
              <h1 style="margin:10px 0 0 0;font-size:21px;font-weight:800;color:#FFFFFF;line-height:1.35;">
                ${isEn ? "Confirm your Weekly Brief subscription" : "구독 확인 버튼을 눌러 신청을 완료해 주세요"}
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;color:#111827;font-size:15px;line-height:1.7;">
              <p style="margin:0 0 18px 0;">
                ${
                  isEn
                    ? "Thank you for signing up for the One Big World Show Weekly Intelligence Dispatch (Fridays 08:05 KST). Please verify your email address below to activate delivery and customize your briefing."
                    : "원빅월드쇼(1BWS) 위클리 브리프(매주 금요일 오전 08:05 KST) 구독을 신청해 주셔서 감사합니다. 스팸·허위 가입 방지를 위해 아래 버튼을 눌러 이메일 확인을 마쳐 주세요."
                }
              </p>
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:22px 0;">
                <tr>
                  <td style="border-radius:8px;background-color:#00C361;">
                    <a href="${escapeHtml(opts.verifyUrl)}" target="_blank" style="display:inline-block;padding:13px 24px;font-size:15px;font-weight:800;color:#000000;text-decoration:none;">
                      ${isEn ? "Confirm Email & Customize →" : "이메일 확인하고 구독 완료하기 →"}
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin:18px 0 0 0;font-size:13px;color:#6B7280;line-height:1.6;">
                ${
                  isEn
                    ? "This link expires in 48 hours. If you did not request this subscription, you can safely ignore this email."
                    : "확인 링크는 48시간 동안 유효합니다. 본인이 신청하지 않았다면 이 메일을 무시하셔도 됩니다(별도 구독 처리되지 않습니다)."
                }
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#111318;padding:18px 28px;color:#9CA3AF;font-size:12px;line-height:1.6;">
              <div>Tyler Media · One Big World Show · <a href="${escapeHtml(opts.unsubUrl)}" style="color:#D1D5DB;text-decoration:underline;">${isEn ? "Unsubscribe / Cancel" : "구독 취소"}</a></div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, html };
}

export function verifySvixSignature(
  rawBody: string,
  headers: Headers,
  secret: string
): boolean {
  const cleanSecret = (secret || "").trim();
  if (!cleanSecret) return false;

  const svixId = headers.get("svix-id") || "";
  const svixTimestamp = headers.get("svix-timestamp") || "";
  const svixSignature = headers.get("svix-signature") || "";
  if (!svixId || !svixTimestamp || !svixSignature) return false;

  // Replay guard: reject timestamps skewed > 5 minutes
  const ts = Number(svixTimestamp);
  if (!Number.isFinite(ts) || Math.abs(Date.now() / 1000 - ts) > 300) return false;

  const keyBytes = cleanSecret.startsWith("whsec_")
    ? Buffer.from(cleanSecret.slice(6), "base64")
    : Buffer.from(cleanSecret, "utf8");

  const signedContent = `${svixId}.${svixTimestamp}.${rawBody}`;
  const expected = crypto.createHmac("sha256", keyBytes).update(signedContent).digest("base64");

  const sigParts = svixSignature.split(/\s+/).filter(Boolean);
  for (const part of sigParts) {
    const [version, sig] = part.split(",");
    if (version !== "v1" || !sig) continue;
    const a = Buffer.from(expected, "utf8");
    const b = Buffer.from(sig, "utf8");
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      return true;
    }
  }
  return false;
}
