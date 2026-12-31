import { NextRequest, NextResponse } from "next/server";
import { isSupabaseAdminConfigured, sbInsert, sbPatch, sbSelect } from "@/lib/supabaseAdmin";
import { generateOpaqueToken, hashToken, SITE_ORIGIN } from "@/lib/memberTokens";

export const dynamic = "force-dynamic";

type TokenRow = {
  token_hash: string;
  person_id: string;
  purpose: string;
  expires_at: string;
  consumed_at: string | null;
};

type PersonRow = {
  person_id: string;
  primary_email: string | null;
  preferred_lang: "ko" | "en";
  status: string;
};

function htmlNotice(title: string, message: string, status = 400) {
  return new NextResponse(
    `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head><body style="margin:0;background:#0A0E14;color:#F4F4F4;font-family:-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo',sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:24px;"><div style="max-width:460px;width:100%;background:#111722;border:1px solid rgba(255,255,255,0.12);border-radius:14px;padding:32px;"><div style="font-family:monospace;font-size:11px;color:#FF7F24;letter-spacing:0.14em;font-weight:700;">ONE BIG WORLD SHOW · 1BWS</div><h1 style="font-size:20px;margin:10px 0 12px;">${title}</h1><p style="font-size:14px;line-height:1.7;color:rgba(244,244,244,0.8);margin:0 0 22px;">${message}</p><a href="${SITE_ORIGIN}/#newsletter-capture" style="display:inline-block;background:#00C361;color:#000;font-weight:800;font-size:14px;padding:11px 18px;border-radius:8px;text-decoration:none;">원빅월드쇼로 돌아가기</a></div></body></html>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } }
  );
}

export async function GET(request: NextRequest) {
  const rawToken = (request.nextUrl.searchParams.get("token") || "").trim();
  if (!rawToken || rawToken.length < 16) {
    return htmlNotice("유효하지 않은 확인 링크입니다", "링크가 손상되었거나 누락되었습니다. 웹사이트에서 다시 구독 신청해 주세요.", 400);
  }
  if (!isSupabaseAdminConfigured()) {
    return htmlNotice("서비스 점검 중", "잠시 후 다시 시도해 주세요.", 503);
  }

  const tokenHash = hashToken(rawToken);
  const tokRes = await sbSelect<TokenRow>(
    "verification_tokens",
    `select=token_hash,person_id,purpose,expires_at,consumed_at&token_hash=eq.${encodeURIComponent(tokenHash)}&purpose=eq.double_opt_in&limit=1`
  );
  const tok = tokRes.ok ? tokRes.data?.[0] : null;
  if (!tok) {
    return htmlNotice("확인 링크를 찾을 수 없습니다", "이미 만료되었거나 잘못된 링크입니다. 웹사이트에서 다시 신청해 주세요.", 404);
  }

  if (new Date(tok.expires_at).getTime() < Date.now() && !tok.consumed_at) {
    return htmlNotice("확인 링크가 만료되었습니다", "보안을 위해 확인 링크는 48시간 동안만 유효합니다. 웹사이트에서 다시 신청해 주세요.", 410);
  }

  const nowIso = new Date().toISOString();
  if (!tok.consumed_at) {
    await sbPatch("verification_tokens", `token_hash=eq.${encodeURIComponent(tokenHash)}`, {
      consumed_at: nowIso,
    });
    await sbPatch("people", `person_id=eq.${encodeURIComponent(tok.person_id)}`, {
      status: "active",
      suppressed_reason: null,
    });
    await sbPatch(
      "identities",
      `person_id=eq.${encodeURIComponent(tok.person_id)}&provider=eq.email`,
      { verified_at: nowIso }
    );
  }

  // Look up person to enroll into Resend verified segment & build welcome survey redirect
  const pRes = await sbSelect<PersonRow>(
    "people",
    `select=person_id,primary_email,preferred_lang,status&person_id=eq.${encodeURIComponent(tok.person_id)}&limit=1`
  );
  const person = pRes.ok ? pRes.data?.[0] : null;
  const lang = person?.preferred_lang === "en" ? "en" : "ko";

  const resendKey = (process.env.RESEND_API_KEY || "").trim();
  if (resendKey && person?.primary_email && !tok.consumed_at) {
    const segId =
      lang === "en"
        ? (process.env.RESEND_SEGMENT_EN_ID || "").trim()
        : (process.env.RESEND_SEGMENT_KO_ID || "").trim();
    const contactBody: Record<string, unknown> = {
      email: person.primary_email,
      unsubscribed: false,
    };
    if (segId) contactBody.segments = [{ id: segId }];
    try {
      const cRes = await fetch("https://api.resend.com/contacts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendKey}`,
        },
        body: JSON.stringify(contactBody),
      });
      if (cRes.ok) {
        const cJson = (await cRes.json().catch(() => ({}))) as { id?: string };
        if (cJson?.id) {
          await sbInsert(
            "identities",
            {
              person_id: person.person_id,
              provider: "resend",
              provider_subject: cJson.id,
              normalized_email: person.primary_email,
              verified_at: nowIso,
            },
            { upsert: true, onConflict: "provider,provider_subject" }
          );
        }
      }
    } catch (e) {
      console.error("[1BWS_VERIFY_RESEND_ERR]", e instanceof Error ? e.message : e);
    }
  }

  // Issue 7-day preference token for optional 15-second demographic profiling
  const pref = generateOpaqueToken();
  await sbInsert("verification_tokens", {
    token_hash: pref.tokenHash,
    person_id: tok.person_id,
    purpose: "manage_preferences",
    brand_id: "1bws",
    expires_at: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(),
  });

  const redirectUrl = `${SITE_ORIGIN}/welcome?pt=${encodeURIComponent(pref.rawToken)}&lang=${lang}`;
  return NextResponse.redirect(redirectUrl, {
    status: 302,
    headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" },
  });
}
