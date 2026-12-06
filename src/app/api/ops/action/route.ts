import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

const ALLOWED_ACTIONS = new Set([
  "trigger_stage25",
  "trigger_dossier_gen",
  "trigger_tracka_pitch",
  "trigger_dispatch_assemble",
  "send_outbox_email",
]);

export async function POST(request: NextRequest) {
  const opsSecret = (process.env.N8N_OPS_HMAC_SECRET || "").trim();
  if (!opsSecret) {
    return NextResponse.json({ ok: false, error: "Server HMAC secret missing" }, { status: 500 });
  }

  const actorEmail = request.headers.get("x-cf-user-email") || "unknown@tylerrasch.com";
  const body = await request.json().catch(() => ({}));
  const action = String(body?.action || "").trim();
  const targetId = String(body?.targetId || "").trim();
  const episodeCode = String(body?.episodeCode || "").trim();

  if (!ALLOWED_ACTIONS.has(action) || targetId.length < 6) {
    return NextResponse.json({ ok: false, error: "Invalid action or targetId" }, { status: 400 });
  }

  if (action === "send_outbox_email") {
    const r = await fetch("https://n8n.tylerrasch.com/webhook/1bws-outbox-send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "1BWS-Ops/1.0",
      },
      body: JSON.stringify({
        pageId: targetId,
        actorEmail,
        approveFromOps: true,
      }),
      cache: "no-store",
    });
    const data = await r.json().catch(() => ({ ok: r.ok }));
    return NextResponse.json(data, {
      status: r.status,
      headers: {
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet",
      },
    });
  }

  const canonical = JSON.stringify({ action, targetId, episodeCode, actorEmail });
  const signature = crypto.createHmac("sha256", opsSecret).update(canonical, "utf8").digest("hex");

  const r = await fetch("https://n8n.tylerrasch.com/webhook/1bws-ops-action", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-ops-signature": signature,
    },
    body: canonical,
    cache: "no-store",
  });

  const data = await r.json().catch(() => ({ ok: r.ok }));
  return NextResponse.json(data, {
    status: r.status,
    headers: {
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet",
    },
  });
}
