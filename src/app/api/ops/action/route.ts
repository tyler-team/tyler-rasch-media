import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

const PIPELINE_ACTIONS = new Set([
  "trigger_stage25",
  "trigger_dossier_gen",
  "trigger_tracka_pitch",
  "trigger_dispatch_assemble",
]);

const OUTBOX_TASK_MUTATIONS = new Set([
  "update_outbox_draft",
  "reject_outbox_draft",
  "update_task_status",
]);

const CONTENT_MUTATIONS = new Set([
  "update_dossier_draft",
  "reject_or_revert_dossier",
  "update_dispatch_draft",
  "reject_or_revert_dispatch",
]);

const ALL_ALLOWED = new Set([
  ...PIPELINE_ACTIONS,
  ...OUTBOX_TASK_MUTATIONS,
  ...CONTENT_MUTATIONS,
  "send_outbox_email",
  "approve_dossier_unlisted",
  "approve_dispatch_schedule",
]);

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet",
};

export async function POST(request: NextRequest) {
  const opsSecret = (process.env.N8N_OPS_HMAC_SECRET || "").trim();
  if (!opsSecret) {
    return NextResponse.json({ ok: false, error: "Server HMAC secret missing" }, { status: 500, headers: NO_CACHE_HEADERS });
  }

  const actorEmail = request.headers.get("x-cf-user-email") || "unknown@tylerrasch.com";
  const body = await request.json().catch(() => ({}));
  const action = String(body?.action || "").trim();
  const targetId = String(body?.targetId || "").trim();
  const episodeCode = String(body?.episodeCode || "").trim();
  const token = String(body?.token || "").trim();
  const payload = body?.payload && typeof body.payload === "object" ? body.payload : {};

  if (!ALL_ALLOWED.has(action) || targetId.length < 4) {
    return NextResponse.json({ ok: false, error: "Invalid action or targetId" }, { status: 400, headers: NO_CACHE_HEADERS });
  }

  // 1. Mode A Outbox Instant Send (with full 6-layer gate in n8n)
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
    return NextResponse.json(data, { status: r.status, headers: NO_CACHE_HEADERS });
  }

  // 2. Dossier Unlisted / Dispatch Schedule Approval Webhooks
  if (action === "approve_dossier_unlisted" || action === "approve_dispatch_schedule") {
    if (token.length < 16) {
      return NextResponse.json({ ok: false, error: "Missing approval token" }, { status: 400, headers: NO_CACHE_HEADERS });
    }
    const webhookPath =
      action === "approve_dossier_unlisted" ? "1bws-dossier-approve" : "1bws-dispatch-schedule";
    const url = `https://n8n.tylerrasch.com/webhook/${webhookPath}?docId=${encodeURIComponent(targetId)}&token=${encodeURIComponent(token)}`;
    const r = await fetch(url, {
      method: "GET",
      headers: { "User-Agent": "1BWS-Ops/1.0" },
      cache: "no-store",
    });
    if (!r.ok) {
      return NextResponse.json(
        { ok: false, error: `Approval webhook returned HTTP ${r.status}` },
        { status: r.status, headers: NO_CACHE_HEADERS }
      );
    }
    return NextResponse.json({ ok: true, action, targetId, actorEmail }, { status: 200, headers: NO_CACHE_HEADERS });
  }

  // 3. HMAC-Signed Outbox / Task Mutations (Notion)
  if (OUTBOX_TASK_MUTATIONS.has(action)) {
    const canonical = JSON.stringify({ action, targetId, actorEmail, payload });
    const signature = crypto.createHmac("sha256", opsSecret).update(canonical, "utf8").digest("hex");
    const r = await fetch("https://n8n.tylerrasch.com/webhook/1bws-ops-outbox-mutate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-ops-signature": signature,
        "User-Agent": "1BWS-Ops/1.0",
      },
      body: canonical,
      cache: "no-store",
    });
    const data = await r.json().catch(() => ({ ok: r.ok }));
    return NextResponse.json(data, { status: r.status, headers: NO_CACHE_HEADERS });
  }

  // 4. HMAC-Signed Dossier / Dispatch Content Mutations (Sanity + Notion Review Hub + MDB)
  if (CONTENT_MUTATIONS.has(action)) {
    const canonical = JSON.stringify({ action, targetId, actorEmail, payload });
    const signature = crypto.createHmac("sha256", opsSecret).update(canonical, "utf8").digest("hex");
    const r = await fetch("https://n8n.tylerrasch.com/webhook/1bws-ops-content-mutate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-ops-signature": signature,
        "User-Agent": "1BWS-Ops/1.0",
      },
      body: canonical,
      cache: "no-store",
    });
    const data = await r.json().catch(() => ({ ok: r.ok }));
    return NextResponse.json(data, { status: r.status, headers: NO_CACHE_HEADERS });
  }

  // 5. HMAC-Signed Pipeline Action Triggers
  const canonical = JSON.stringify({ action, targetId, episodeCode, actorEmail });
  const signature = crypto.createHmac("sha256", opsSecret).update(canonical, "utf8").digest("hex");

  const r = await fetch("https://n8n.tylerrasch.com/webhook/1bws-ops-action", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-ops-signature": signature,
      "User-Agent": "1BWS-Ops/1.0",
    },
    body: canonical,
    cache: "no-store",
  });

  const data = await r.json().catch(() => ({ ok: r.ok }));
  return NextResponse.json(data, { status: r.status, headers: NO_CACHE_HEADERS });
}
