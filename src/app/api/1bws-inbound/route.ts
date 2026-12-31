import { NextRequest, NextResponse } from "next/server";
import { isSupabaseAdminConfigured, sbInsert, sbPatch, sbSelect } from "@/lib/supabaseAdmin";
import {
  buildDoubleOptInEmailHtml,
  CURRENT_POLICY_VERSION,
  generateOpaqueToken,
  hashIp,
  hashUserAgent,
  isValidEmail,
  normalizeEmail,
  SITE_ORIGIN,
} from "@/lib/memberTokens";

const ALLOWED_DESKS = new Set([
  "tips",
  "careers",
  "guest-host",
  "b2b",
  "media-kit",
  "newsletter",
  "store-waitlist",
]);

const RESPONSE_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "X-Robots-Tag": "noindex, nofollow",
};

type PersonRow = {
  person_id: string;
  status: string;
  preferred_lang: "ko" | "en";
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const desk = String(body?.desk || "").toLowerCase();
    if (!ALLOWED_DESKS.has(desk)) {
      return NextResponse.json(
        { ok: false, error: "Invalid inbound desk" },
        { status: 400, headers: RESPONSE_HEADERS }
      );
    }

    const rawData = body?.data && typeof body.data === "object" ? body.data : {};
    const nowIso = new Date().toISOString();

    // PIPA + Network Act Art. 50 guard on newsletter signups
    if (desk === "newsletter") {
      const email = normalizeEmail(rawData.email);
      if (!isValidEmail(email)) {
        return NextResponse.json(
          { ok: false, error: "Valid email address is required" },
          { status: 400, headers: RESPONSE_HEADERS }
        );
      }
      if (rawData.consentPrivacy !== true) {
        return NextResponse.json(
          { ok: false, error: "Required privacy consent is missing under PIPA" },
          { status: 400, headers: RESPONSE_HEADERS }
        );
      }
      const lang: "ko" | "en" = rawData.lang === "en" ? "en" : "ko";
      const consentMarketing = Boolean(rawData.consentMarketing);
      const source = String(rawData.sourceDossier || rawData.source || "web_newsletter_form").slice(0, 120);
      const utmSource = String(rawData.utmSource || "").slice(0, 80) || null;
      const utmMedium = String(rawData.utmMedium || "").slice(0, 80) || null;
      const utmCampaign = String(rawData.utmCampaign || "").slice(0, 120) || null;

      let supabaseStored = false;
      let personId: string | null = null;
      let alreadyActive = false;
      let verificationEmailSent = false;
      let deliveryChannel = "log-only";

      // 1. Primary SSOT: Supabase Member Core v2 (Seoul ap-northeast-2)
      if (isSupabaseAdminConfigured()) {
        const ipHash = hashIp(request);
        const uaHash = hashUserAgent(request);

        const existingRes = await sbSelect<PersonRow>(
          "people",
          `select=person_id,status,preferred_lang&primary_email=eq.${encodeURIComponent(email)}&deleted_at=is.null&limit=1`
        );
        const existing = existingRes.ok && existingRes.data?.[0] ? existingRes.data[0] : null;

        if (existing) {
          personId = existing.person_id;
          alreadyActive = existing.status === "active";
          // Allow re-subscribing suppressed/unsubscribed user back into pending Double Opt-In
          if (existing.status === "suppressed") {
            await sbPatch("people", `person_id=eq.${encodeURIComponent(personId)}`, {
              status: "pending_verification",
              suppressed_reason: null,
              preferred_lang: lang,
            });
            alreadyActive = false;
          } else if (existing.preferred_lang !== lang) {
            await sbPatch("people", `person_id=eq.${encodeURIComponent(personId)}`, {
              preferred_lang: lang,
            });
          }
        } else {
          const insPerson = await sbInsert<PersonRow>("people", {
            status: "pending_verification",
            brand_origin: "1bws",
            preferred_lang: lang,
            primary_email: email,
          });
          if (insPerson.ok && insPerson.data?.[0]?.person_id) {
            personId = insPerson.data[0].person_id;
            await sbInsert(
              "identities",
              {
                person_id: personId,
                provider: "email",
                provider_subject: email,
                normalized_email: email,
                is_primary: true,
              },
              { upsert: true, onConflict: "provider,provider_subject" }
            );
          } else {
            console.error("[1BWS_SB_PERSON_ERR]", insPerson.status, insPerson.error);
          }
        }

        if (personId) {
          supabaseStored = true;
          deliveryChannel = "supabase";

          // Immutable consent ledger (Korea PIPA & Network Act Art. 50)
          // Note: All objects in a PostgREST bulk insert MUST share identical keys (avoids PGRST102)
          const reconfirmDueIso = new Date(Date.now() + 730 * 24 * 3600 * 1000).toISOString();
          const consentRes = await sbInsert("consent_ledger", [
            {
              person_id: personId,
              brand_id: "1bws",
              channel: "privacy_required",
              opted_in: true,
              policy_version: CURRENT_POLICY_VERSION,
              source,
              ip_hash: ipHash,
              user_agent_hash: uaHash,
              consented_at: nowIso,
              reconfirm_due_at: null,
            },
            {
              person_id: personId,
              brand_id: "1bws",
              channel: "newsletter",
              opted_in: true,
              policy_version: CURRENT_POLICY_VERSION,
              source,
              ip_hash: ipHash,
              user_agent_hash: uaHash,
              consented_at: nowIso,
              reconfirm_due_at: null,
            },
            {
              person_id: personId,
              brand_id: "1bws",
              channel: "promo_marketing",
              opted_in: consentMarketing,
              policy_version: CURRENT_POLICY_VERSION,
              source,
              ip_hash: ipHash,
              user_agent_hash: uaHash,
              consented_at: nowIso,
              reconfirm_due_at: consentMarketing ? reconfirmDueIso : null,
            },
          ]);
          if (!consentRes.ok) {
            console.error("[1BWS_SB_CONSENT_ERR]", consentRes.status, consentRes.error);
            return NextResponse.json(
              { ok: false, error: "Failed to record consent ledger" },
              { status: 500, headers: RESPONSE_HEADERS }
            );
          }

          // Initialize/update attribution profile without overwriting completed demographics
          await sbInsert(
            "member_profiles",
            {
              person_id: personId,
              region_country: lang === "en" ? "INTL" : "KR",
              ...(utmSource ? { utm_source: utmSource } : {}),
              ...(utmMedium ? { utm_medium: utmMedium } : {}),
              ...(utmCampaign ? { utm_campaign: utmCampaign } : {}),
            },
            { upsert: true, onConflict: "person_id" }
          );

          // Issue hashed Double Opt-In + Unsubscribe tokens
          if (!alreadyActive) {
            const doi = generateOpaqueToken();
            const unsub = generateOpaqueToken();
            const expires48h = new Date(Date.now() + 48 * 3600 * 1000).toISOString();
            const expires2y = new Date(Date.now() + 730 * 24 * 3600 * 1000).toISOString();

            await sbInsert("verification_tokens", [
              {
                token_hash: doi.tokenHash,
                person_id: personId,
                purpose: "double_opt_in",
                brand_id: "1bws",
                expires_at: expires48h,
              },
              {
                token_hash: unsub.tokenHash,
                person_id: personId,
                purpose: "unsubscribe",
                brand_id: "1bws",
                expires_at: expires2y,
              },
            ]);

            const resendKey = (process.env.RESEND_API_KEY || "").trim();
            if (resendKey) {
              const verifyUrl = `${SITE_ORIGIN}/api/members/verify?token=${encodeURIComponent(doi.rawToken)}`;
              const unsubUrl = `${SITE_ORIGIN}/api/members/unsubscribe?token=${encodeURIComponent(unsub.rawToken)}`;
              const mail = buildDoubleOptInEmailHtml({ lang, verifyUrl, unsubUrl });
              const fromAddr =
                (process.env.RESEND_TRANSACTIONAL_FROM || "").trim() ||
                (process.env.RESEND_DISPATCH_FROM || "").trim() ||
                "One Big World Show <brief@onebigworldshow.com>";
              try {
                const mRes = await fetch("https://api.resend.com/emails", {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${resendKey}`,
                  },
                  body: JSON.stringify({
                    from: fromAddr,
                    to: [email],
                    subject: mail.subject,
                    html: mail.html,
                    headers: {
                      "List-Unsubscribe": `<${unsubUrl}>`,
                      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
                    },
                  }),
                });
                if (mRes.ok) {
                  verificationEmailSent = true;
                  deliveryChannel = "supabase+resend_doi";
                } else {
                  console.error("[1BWS_DOI_EMAIL_FAIL]", mRes.status, await mRes.text().catch(() => ""));
                }
              } catch (e) {
                console.error("[1BWS_DOI_EMAIL_ERR]", e instanceof Error ? e.message : e);
              }
            }
          } else {
            deliveryChannel = "supabase_already_active";
          }
        }
      }

      // Structured log WITHOUT storing raw email when Supabase holds the canonical record
      console.info(
        "[1BWS_INBOUND_NEWSLETTER]",
        JSON.stringify({
          source: "1bws-portal",
          submittedAt: nowIso,
          lang,
          consentMarketing,
          supabaseStored,
          alreadyActive,
          verificationEmailSent,
          deliveryChannel,
        })
      );

      // Optional non-blocking n8n webhook mirror (pass flags only when Supabase already stores PII)
      const webhookUrl = (process.env.N8N_1BWS_INBOUND_WEBHOOK_URL || "").trim();
      if (webhookUrl) {
        fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            source: "1bws-portal",
            desk: "newsletter",
            submittedAt: nowIso,
            data: supabaseStored
              ? { lang, consentMarketing, consentTimestamp: nowIso, storedInSupabase: true, alreadyActive }
              : { email, lang, consentPrivacy: true, consentMarketing, consentTimestamp: nowIso },
          }),
        }).catch(() => {});
      }

      return NextResponse.json(
        {
          ok: true,
          desk: "newsletter",
          forwarded: supabaseStored || verificationEmailSent,
          deliveryChannel,
          doubleOptInRequired: !alreadyActive,
          verificationEmailSent,
          alreadyActive,
          receivedAt: nowIso,
        },
        { headers: RESPONSE_HEADERS }
      );
    }

    // Non-newsletter desks (tips, careers, guest-host, b2b, media-kit, store-waitlist)
    const payload = {
      source: "1bws-portal",
      desk,
      submittedAt: nowIso,
      data: rawData,
    };
    console.info("[1BWS_INBOUND]", JSON.stringify(payload));

    let forwarded = false;
    let deliveryChannel = "log-only";

    const webhookUrl = (process.env.N8N_1BWS_INBOUND_WEBHOOK_URL || "").trim();
    if (webhookUrl) {
      try {
        const res = await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          forwarded = true;
          deliveryChannel = "n8n";
        } else {
          console.error("[1BWS_INBOUND_WEBHOOK_FAIL]", res.status, await res.text().catch(() => ""));
        }
      } catch (e) {
        console.error("[1BWS_INBOUND_WEBHOOK_ERR]", e instanceof Error ? e.message : e);
      }
    }

    const resendKey = (process.env.RESEND_API_KEY || "").trim();
    if (!forwarded && resendKey) {
      try {
        const mailRes = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${resendKey}`,
          },
          body: JSON.stringify({
            from: (process.env.RESEND_FROM_EMAIL || "").trim() || "1BWS Portal <onboarding@resend.dev>",
            to: ["request@tylerrasch.com"],
            subject: `[1BWS ${desk.toUpperCase()}] New Inbound Submission`,
            text: JSON.stringify(payload, null, 2),
          }),
        });
        if (mailRes.ok) {
          forwarded = true;
          deliveryChannel = "resend";
        }
      } catch (e) {
        console.error("[1BWS_INBOUND_RESEND_ERR]", e instanceof Error ? e.message : e);
      }
    }

    if (webhookUrl && !forwarded) {
      return NextResponse.json(
        {
          ok: false,
          desk,
          forwarded: false,
          deliveryChannel,
          error: "Inbound desk temporarily unavailable. Please email request@tylerrasch.com directly.",
          receivedAt: payload.submittedAt,
        },
        { status: 502, headers: RESPONSE_HEADERS }
      );
    }

    return NextResponse.json(
      { ok: true, desk, forwarded, deliveryChannel, receivedAt: payload.submittedAt },
      { headers: RESPONSE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Invalid request payload" },
      { status: 400, headers: RESPONSE_HEADERS }
    );
  }
}
