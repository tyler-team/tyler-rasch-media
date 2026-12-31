import { NextRequest, NextResponse } from "next/server";
import { isSupabaseAdminConfigured, sbInsert, sbPatch, sbSelect } from "@/lib/supabaseAdmin";
import { CURRENT_POLICY_VERSION, hashToken, SITE_ORIGIN } from "@/lib/memberTokens";

export const dynamic = "force-dynamic";

type TokenRow = {
  person_id: string;
  brand_id: string;
  expires_at: string;
};

type PersonRow = {
  person_id: string;
  primary_email: string | null;
  preferred_lang: "ko" | "en";
};

function renderPage(title: string, msg: string, status = 200) {
  return new NextResponse(
    `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head><body style="margin:0;background:#0A0E14;color:#F4F4F4;font-family:-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo',sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:24px;"><div style="max-width:460px;width:100%;background:#111722;border:1px solid rgba(255,255,255,0.12);border-radius:14px;padding:32px;"><div style="font-family:monospace;font-size:11px;color:#00C361;letter-spacing:0.14em;font-weight:700;">ONE BIG WORLD SHOW · 1BWS</div><h1 style="font-size:20px;margin:10px 0 12px;">${title}</h1><p style="font-size:14px;line-height:1.7;color:rgba(244,244,244,0.8);margin:0 0 22px;">${msg}</p><a href="${SITE_ORIGIN}" style="display:inline-block;background:rgba(255,255,255,0.1);color:#fff;font-weight:700;font-size:13px;padding:10px 16px;border-radius:8px;text-decoration:none;">홈으로 돌아가기</a></div></body></html>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } }
  );
}

async function processUnsubscribe(rawToken: string): Promise<{ ok: boolean; status: number; lang: "ko" | "en"; message: string }> {
  if (!rawToken || rawToken.length < 16) {
    return { ok: false, status: 400, lang: "ko", message: "유효하지 않은 수신거부 링크입니다." };
  }
  if (!isSupabaseAdminConfigured()) {
    return { ok: false, status: 503, lang: "ko", message: "일시적 오류가 발생했습니다. request@tylerrasch.com으로 연락해 주세요." };
  }

  const tokenHash = hashToken(rawToken);
  const tokRes = await sbSelect<TokenRow>(
    "verification_tokens",
    `select=person_id,brand_id,expires_at&token_hash=eq.${encodeURIComponent(tokenHash)}&purpose=eq.unsubscribe&limit=1`
  );
  const tok = tokRes.ok ? tokRes.data?.[0] : null;
  if (!tok) {
    return { ok: false, status: 404, lang: "ko", message: "수신거부 토큰을 찾을 수 없습니다." };
  }

  const nowIso = new Date().toISOString();
  const brandId = tok.brand_id || "1bws";

  // Immutable opt-out audit log (KR Network Act Art. 50(7))
  await sbInsert("consent_ledger", [
    {
      person_id: tok.person_id,
      brand_id: brandId,
      channel: "newsletter",
      opted_in: false,
      policy_version: CURRENT_POLICY_VERSION,
      source: "one_click_unsubscribe",
      consented_at: nowIso,
    },
    {
      person_id: tok.person_id,
      brand_id: brandId,
      channel: "promo_marketing",
      opted_in: false,
      policy_version: CURRENT_POLICY_VERSION,
      source: "one_click_unsubscribe",
      consented_at: nowIso,
    },
  ]);

  await sbPatch("people", `person_id=eq.${encodeURIComponent(tok.person_id)}`, {
    status: "suppressed",
    suppressed_reason: "user_unsubscribed",
  });

  await sbInsert("email_events", {
    person_id: tok.person_id,
    provider: "1bws_portal",
    event_type: "unsubscribed",
    occurred_at: nowIso,
    raw_meta: { source: "one_click_unsubscribe" },
  });

  const pRes = await sbSelect<PersonRow>(
    "people",
    `select=person_id,primary_email,preferred_lang&person_id=eq.${encodeURIComponent(tok.person_id)}&limit=1`
  );
  const person = pRes.ok ? pRes.data?.[0] : null;
  const lang = person?.preferred_lang === "en" ? "en" : "ko";

  const resendKey = (process.env.RESEND_API_KEY || "").trim();
  if (resendKey && person?.primary_email) {
    fetch(`https://api.resend.com/contacts/${encodeURIComponent(person.primary_email)}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${resendKey}`,
      },
      body: JSON.stringify({ unsubscribed: true }),
    }).catch(() => {});
  }

  return {
    ok: true,
    status: 200,
    lang,
    message:
      lang === "en"
        ? "You have been unsubscribed from One Big World Show emails. This action has been recorded."
        : "원빅월드쇼 뉴스레터 및 프로모션 메일 수신거부가 즉시 처리·기록되었습니다 (정보통신망법 제50조 제7항).",
  };
}

export async function GET(request: NextRequest) {
  const token = (request.nextUrl.searchParams.get("token") || "").trim();
  const res = await processUnsubscribe(token);
  return renderPage(
    res.ok ? (res.lang === "en" ? "Unsubscribed" : "수신거부 완료") : "수신거부 확인 실패",
    res.message,
    res.status
  );
}

// RFC 8058 One-Click Unsubscribe POST
export async function POST(request: NextRequest) {
  const token = (request.nextUrl.searchParams.get("token") || "").trim();
  const res = await processUnsubscribe(token);
  return NextResponse.json(
    { ok: res.ok, message: res.message },
    { status: res.status, headers: { "Cache-Control": "no-store" } }
  );
}
