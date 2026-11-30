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

    const payload = {
      source: "1bws-portal",
      desk,
      submittedAt: new Date().toISOString(),
      data: body?.data || {},
    };

    // Structured runtime audit log so inbound leads are always recoverable in Vercel logs
    console.info("[1BWS_INBOUND]", JSON.stringify(payload));

    let forwarded = false;
    let deliveryChannel = "log-only";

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
          deliveryChannel = "n8n";
        } else {
          console.error("[1BWS_INBOUND_WEBHOOK_FAIL]", res.status, await res.text().catch(() => ""));
        }
      } catch (e: any) {
        console.error("[1BWS_INBOUND_WEBHOOK_ERR]", e?.message || e);
      }
    }

    // Optional Resend fallback if configured and webhook did not forward
    const resendKey = process.env.RESEND_API_KEY;
    if (!forwarded && resendKey) {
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

    // If a webhook IS configured but failed, surface a 502 so client shows explicit fallback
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
