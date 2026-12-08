import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { sanityClient } from "@/lib/sanity";
import { renderWeeklyDispatchEmailHtml, type WeeklyDispatchDoc } from "@/lib/weeklyDispatchTemplate";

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
  "send_dispatch_test",
  "trigger_daily_signal_collect",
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

  // 0A. Trigger Daily Signal Radar Collector on-demand (Flash-Lite token-optimized)
  if (action === "trigger_daily_signal_collect") {
    const r = await fetch("https://n8n.tylerrasch.com/webhook/1bws-daily-signal-collect", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-ops-secret": opsSecret,
        "User-Agent": "1BWS-Ops/1.0",
      },
      body: JSON.stringify({
        actorEmail,
        dryRun: Boolean(payload.dryRun),
      }),
      cache: "no-store",
    });
    const data = await r.json().catch(() => ({ ok: r.ok }));
    return NextResponse.json(data, { status: r.status, headers: NO_CACHE_HEADERS });
  }

  // 0B. Send Internal Test Email of Weekly Dispatch via Resend (exact single-source HTML)
  if (action === "send_dispatch_test") {
    const toEmail = String(payload.toEmail || actorEmail || "").trim().toLowerCase();
    if (!toEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(toEmail)) {
      return NextResponse.json({ ok: false, error: "유효한 테스트 수신 이메일 주소를 입력하세요." }, { status: 400, headers: NO_CACHE_HEADERS });
    }
    const resendKey = (process.env.RESEND_API_KEY || "").trim();
    if (!resendKey) {
      return NextResponse.json({ ok: false, error: "RESEND_API_KEY가 서버에 설정되지 않았습니다." }, { status: 500, headers: NO_CACHE_HEADERS });
    }

    const doc = await sanityClient.fetch<WeeklyDispatchDoc | null>(
      `*[_type == "weeklyDispatch" && _id == $id && !(_id in path("drafts.**"))][0] {
        _id, episodeCode, issueNo, lang, status, slug, readTimeMinutes,
        subject, previewText, timelyHook,
        podcastTitle, podcastSummary, podcastUrl,
        featuredEpisodeTitle, featuredEpisodeSummary, youtubeUrl, dossierUrl,
        tierAStats, big4Signals, containsSponsor, sponsorBlock,
        receiptCard, watchlist, scheduledFor, publishedAt
      }`,
      { id: targetId },
      { cache: "no-store" }
    );
    if (!doc) {
      return NextResponse.json({ ok: false, error: "뉴스레터 문서를 찾을 수 없습니다." }, { status: 404, headers: NO_CACHE_HEADERS });
    }

    const mergedDoc: WeeklyDispatchDoc = {
      ...doc,
      ...(payload.previewDraft && typeof payload.previewDraft === "object" ? payload.previewDraft : {}),
    };
    const html = renderWeeklyDispatchEmailHtml(mergedDoc, { isTest: true });
    const fromAddr =
      (process.env.RESEND_DISPATCH_FROM || "").trim() ||
      "One Big World Show <brief@onebigworldshow.com>";

    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddr,
        to: [toEmail],
        subject: `[테스트] ${mergedDoc.subject || targetId}`,
        html,
      }),
    });
    const resData = await r.json().catch(() => ({}));
    if (!r.ok) {
      return NextResponse.json(
        { ok: false, error: resData?.message || `Resend HTTP ${r.status}` },
        { status: r.status, headers: NO_CACHE_HEADERS }
      );
    }
    return NextResponse.json({ ok: true, toEmail, emailId: resData?.id || null }, { status: 200, headers: NO_CACHE_HEADERS });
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
    if (action === "approve_dispatch_schedule") {
      const existing = await sanityClient.fetch<{ status?: string } | null>(
        `*[_type == "weeklyDispatch" && _id == $id][0]{ status }`,
        { id: targetId },
        { cache: "no-store" }
      );
      if (existing?.status === "published") {
        return NextResponse.json({ ok: false, error: "이미 발행 완료된 뉴스레터는 변경할 수 없습니다." }, { status: 409, headers: NO_CACHE_HEADERS });
      }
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
    if (action === "update_dispatch_draft" || action === "reject_or_revert_dispatch") {
      const existing = await sanityClient.fetch<{ status?: string } | null>(
        `*[_type == "weeklyDispatch" && _id == $id][0]{ status }`,
        { id: targetId },
        { cache: "no-store" }
      );
      if (existing?.status === "published") {
        return NextResponse.json(
          { ok: false, error: "발행 완료(published)된 뉴스레터는 감사 무결성 보호를 위해 수정·반려할 수 없습니다 (HTTP 409)." },
          { status: 409, headers: NO_CACHE_HEADERS }
        );
      }
    }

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

  // 5. HMAC-Signed Pipeline Action Triggers (Stage 2.5 / Dossier Gen / Track A / Neon High Dispatch Assemble)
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
