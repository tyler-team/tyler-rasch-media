import { NextRequest, NextResponse } from "next/server";

const ALLOWED_DESKS = new Set([
  "tips",
  "careers",
  "guest-host",
  "b2b",
  "media-kit",
  "newsletter",
  "store-waitlist",
]);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const desk = String(body?.desk || "").toLowerCase();
    if (!ALLOWED_DESKS.has(desk)) {
      return NextResponse.json(
        { ok: false, error: "Invalid inbound desk" },
        { status: 400 }
      );
    }

    const rawData = body?.data && typeof body.data === "object" ? body.data : {};
    const nowIso = new Date().toISOString();

    // PIPA guard on newsletter signups: require valid email & privacy consent when provided
    if (desk === "newsletter") {
      const email = String(rawData.email || "").trim().toLowerCase();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json(
          { ok: false, error: "Valid email address is required" },
          { status: 400 }
        );
      }
      if (rawData.consentPrivacy === false) {
        return NextResponse.json(
          { ok: false, error: "Privacy consent is required under PIPA" },
          { status: 400 }
        );
      }
      rawData.email = email;
      rawData.lang = rawData.lang === "en" ? "en" : "ko";
      rawData.consentPrivacy = rawData.consentPrivacy !== false;
      rawData.consentMarketing = Boolean(rawData.consentMarketing);
      rawData.consentTimestamp = String(rawData.consentTimestamp || nowIso);
    }

    const payload = {
      source: "1bws-portal",
      desk,
      submittedAt: nowIso,
      data: rawData,
    };

    // Structured runtime audit log so inbound leads are always recoverable in Vercel logs
    console.info("[1BWS_INBOUND]", JSON.stringify(payload));

    let forwarded = false;
    let deliveryChannel = "log-only";

    // 1. Direct Resend Global Contacts + Segment enrollment for newsletter subscribers (Module 6)
    const resendKey = process.env.RESEND_API_KEY;
    if (desk === "newsletter" && resendKey) {
      const segId =
        rawData.lang === "en"
          ? process.env.RESEND_SEGMENT_EN_ID
          : process.env.RESEND_SEGMENT_KO_ID;
      try {
        const contactBody: Record<string, any> = {
          email: rawData.email,
          unsubscribed: false,
        };
        if (segId) {
          contactBody.segments = [{ id: segId }];
        }
        const cRes = await fetch("https://api.resend.com/contacts", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${resendKey}`,
          },
          body: JSON.stringify(contactBody),
        });
        if (cRes.ok) {
          forwarded = true;
          deliveryChannel = "resend-contacts";
        } else {
          console.error("[1BWS_RESEND_CONTACT_FAIL]", cRes.status, await cRes.text().catch(() => ""));
        }
      } catch (e: any) {
        console.error("[1BWS_RESEND_CONTACT_ERR]", e?.message || e);
      }
    }

    // 2. Forward to n8n inbound webhook if configured
    const webhookUrl = process.env.N8N_1BWS_INBOUND_WEBHOOK_URL;
    if (webhookUrl) {
      try {
        const res = await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          forwarded = true;
          deliveryChannel = deliveryChannel === "resend-contacts" ? "resend+n8n" : "n8n";
        } else {
          console.error("[1BWS_INBOUND_WEBHOOK_FAIL]", res.status, await res.text().catch(() => ""));
        }
      } catch (e: any) {
        console.error("[1BWS_INBOUND_WEBHOOK_ERR]", e?.message || e);
      }
    }

    // 3. Optional Resend email notification fallback for non-newsletter desks
    if (!forwarded && resendKey && desk !== "newsletter") {
      try {
        const mailRes = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${resendKey}`,
          },
          body: JSON.stringify({
            from: process.env.RESEND_FROM_EMAIL || "1BWS Portal <onboarding@resend.dev>",
            to: ["request@tylerrasch.com"],
            subject: `[1BWS ${desk.toUpperCase()}] New Inbound Submission`,
            text: JSON.stringify(payload, null, 2),
          }),
        });
        if (mailRes.ok) {
          forwarded = true;
          deliveryChannel = "resend";
        }
      } catch (e: any) {
        console.error("[1BWS_INBOUND_RESEND_ERR]", e?.message || e);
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
        {
          status: 502,
          headers: {
            "Access-Control-Allow-Origin": "*",
            "X-Robots-Tag": "noindex, nofollow",
          },
        }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        desk,
        forwarded,
        deliveryChannel,
        receivedAt: payload.submittedAt,
      },
      {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "X-Robots-Tag": "noindex, nofollow",
        },
      }
    );
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || "Invalid request payload" },
      { status: 400 }
    );
  }
}
