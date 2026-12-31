import { NextRequest, NextResponse } from "next/server";
import { isSupabaseAdminConfigured, sbInsert, sbPatch, sbSelect } from "@/lib/supabaseAdmin";
import {
  CURRENT_POLICY_VERSION,
  hashEmailFallback,
  normalizeEmail,
  verifySvixSignature,
} from "@/lib/memberTokens";

export const dynamic = "force-dynamic";

const NO_CACHE = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };

const EVENT_MAP: Record<string, string> = {
  "email.sent": "sent",
  "email.delivered": "delivered",
  "email.opened": "opened",
  "email.clicked": "clicked",
  "email.bounced": "bounced",
  "email.complained": "complained",
  "contact.unsubscribed": "unsubscribed",
  "suppression.added": "bounced",
};

export async function POST(request: NextRequest) {
  const webhookSecret = (process.env.RESEND_WEBHOOK_SECRET || "").trim();
  if (!webhookSecret) {
    return NextResponse.json(
      { ok: false, error: "RESEND_WEBHOOK_SECRET not configured" },
      { status: 503, headers: NO_CACHE }
    );
  }

  const rawBody = await request.text();
  if (!verifySvixSignature(rawBody, request.headers, webhookSecret)) {
    return NextResponse.json({ ok: false, error: "Invalid Svix signature" }, { status: 401, headers: NO_CACHE });
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ ok: false, error: "supabase_not_configured" }, { status: 503, headers: NO_CACHE });
  }

  let payload: Record<string, unknown> = {};
  try {
    payload = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400, headers: NO_CACHE });
  }

  const evtType = String(payload.type || "").trim();
  const data = (payload.data && typeof payload.data === "object" ? payload.data : {}) as Record<string, unknown>;
  let mappedType = EVENT_MAP[evtType];
  if (!mappedType && evtType === "contact.updated" && data.unsubscribed === true) {
    mappedType = "unsubscribed";
  }
  if (!mappedType) {
    return NextResponse.json({ ok: true, ignored: evtType }, { headers: NO_CACHE });
  }
  const toField = data.to;
  const email = normalizeEmail(
    Array.isArray(toField) ? toField[0] : data.email || data.recipient || ""
  );
  const occurredAt = String(data.created_at || payload.created_at || new Date().toISOString());
  const msgId = data.email_id ? String(data.email_id) : null;
  const broadcastId = data.broadcast_id ? String(data.broadcast_id) : null;
  const clickObj = data.click && typeof data.click === "object" ? (data.click as Record<string, unknown>) : null;
  const clickedUrl = clickObj?.link ? String(clickObj.link).slice(0, 500) : null;

  let personId: string | null = null;
  if (email) {
    const pRes = await sbSelect<{ person_id: string }>(
      "people",
      `select=person_id&primary_email=eq.${encodeURIComponent(email)}&deleted_at=is.null&limit=1`
    );
    if (pRes.ok && pRes.data?.[0]?.person_id) {
      personId = pRes.data[0].person_id;
    }
  }

  await sbInsert("email_events", {
    person_id: personId,
    email_hash: email ? hashEmailFallback(email) : null,
    provider: "resend",
    provider_message_id: msgId,
    broadcast_id: broadcastId,
    event_type: mappedType,
    clicked_url: clickedUrl,
    occurred_at: occurredAt,
    raw_meta: {
      resendEvent: evtType,
      bounceType:
        data.bounce && typeof data.bounce === "object"
          ? String((data.bounce as Record<string, unknown>).type || "")
          : undefined,
    },
  });

  // Auto-suppress hard bounces, spam complaints, and unsubscribes to protect domain reputation
  if (personId) {
    if (mappedType === "bounced" || mappedType === "complained") {
      const bounceKind =
        data.bounce && typeof data.bounce === "object"
          ? String((data.bounce as Record<string, unknown>).type || "").toLowerCase()
          : "";
      const isHard = mappedType === "complained" || bounceKind === "" || bounceKind.includes("permanent") || bounceKind.includes("hard");
      if (isHard) {
        await sbPatch("people", `person_id=eq.${encodeURIComponent(personId)}`, {
          status: "suppressed",
          suppressed_reason: mappedType === "complained" ? "spam_complaint" : "hard_bounce",
        });
      }
    } else if (mappedType === "unsubscribed") {
      await sbPatch("people", `person_id=eq.${encodeURIComponent(personId)}`, {
        status: "suppressed",
        suppressed_reason: "user_unsubscribed",
      });
      await sbInsert("consent_ledger", [
        {
          person_id: personId,
          brand_id: "1bws",
          channel: "newsletter",
          opted_in: false,
          policy_version: CURRENT_POLICY_VERSION,
          source: "resend_webhook_unsubscribed",
          consented_at: occurredAt,
        },
        {
          person_id: personId,
          brand_id: "1bws",
          channel: "promo_marketing",
          opted_in: false,
          policy_version: CURRENT_POLICY_VERSION,
          source: "resend_webhook_unsubscribed",
          consented_at: occurredAt,
        },
      ]);
    }
  }

  return NextResponse.json({ ok: true, recorded: mappedType, matchedPerson: Boolean(personId) }, { headers: NO_CACHE });
}
