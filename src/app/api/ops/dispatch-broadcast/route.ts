import { NextRequest, NextResponse } from "next/server";
import { sanityClient } from "@/lib/sanity";
import { renderWeeklyDispatchEmailHtml, type WeeklyDispatchDoc } from "@/lib/weeklyDispatchTemplate";

export const dynamic = "force-dynamic";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet",
};

/**
 * Single-Source-of-Truth Resend Broadcast Executor for Friday 07:00 KST.
 * Invoked by n8n `hMXZfxzRbmfieM0S` right after due `scheduled` Weekly Dispatches publish.
 * Protected by middleware (`x-ops-service-token` / Cloudflare Access).
 */
export async function POST(request: NextRequest) {
  const resendKey = (process.env.RESEND_API_KEY || "").trim();
  const body = await request.json().catch(() => ({}));
  const docIds = Array.isArray(body?.docIds)
    ? body.docIds.map((x: unknown) => String(x || "").trim()).filter((x: string) => x.length >= 4)
    : [];

  if (docIds.length === 0) {
    return NextResponse.json({ ok: true, sent: 0, results: [], note: "No due docIds" }, { status: 200, headers: NO_CACHE_HEADERS });
  }

  if (!resendKey) {
    return NextResponse.json(
      { ok: false, sent: 0, error: "RESEND_API_KEY not configured", docIds },
      { status: 200, headers: NO_CACHE_HEADERS }
    );
  }

  const fromAddr =
    (process.env.RESEND_DISPATCH_FROM || "").trim() ||
    "One Big World Show <brief@onebigworldshow.com>";

  const results: Array<Record<string, any>> = [];

  for (const docId of docIds) {
    const doc = await sanityClient.fetch<WeeklyDispatchDoc | null>(
      `*[_type == "weeklyDispatch" && _id == $id && !(_id in path("drafts.**"))][0] {
        _id, episodeCode, issueNo, lang, status, slug, readTimeMinutes,
        subject, previewText, timelyHook,
        podcastTitle, podcastSummary, podcastUrl,
        featuredEpisodeTitle, featuredEpisodeSummary, youtubeUrl, dossierUrl,
        tierAStats, big4Signals, containsSponsor, sponsorBlock,
        receiptCard, watchlist, scheduledFor, publishedAt, resendBroadcastId
      }`,
      { id: docId },
      { cache: "no-store" }
    );

    if (!doc) {
      results.push({ docId, skipped: true, reason: "not_found" });
      continue;
    }
    if (doc.status === "cancelled") {
      results.push({ docId, skipped: true, reason: "status_cancelled" });
      continue;
    }
    if (doc.resendBroadcastId) {
      results.push({ docId, skipped: true, reason: "already_broadcasted", resendBroadcastId: doc.resendBroadcastId });
      continue;
    }

    const segmentId =
      doc.lang === "en"
        ? (process.env.RESEND_SEGMENT_EN_ID || "").trim()
        : (process.env.RESEND_SEGMENT_KO_ID || "").trim();

    if (!segmentId) {
      results.push({ docId, skipped: true, reason: "missing_resend_segment_id" });
      continue;
    }

    const html = renderWeeklyDispatchEmailHtml(doc, { isTest: false });
    const subject =
      doc.lang === "ko" && doc.containsSponsor && !doc.subject.startsWith("(광고)")
        ? `(광고) ${doc.subject}`
        : doc.subject;

    try {
      const createRes = await fetch("https://api.resend.com/broadcasts", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          segment_id: segmentId,
          from: fromAddr,
          subject,
          html,
          name: `1BWS Weekly Brief ${doc.issueNo || doc.episodeCode || doc._id}`,
        }),
      });
      const created = await createRes.json().catch(() => ({}));
      if (!createRes.ok || !created?.id) {
        results.push({ docId, ok: false, step: "create_broadcast", status: createRes.status, error: created });
        continue;
      }

      const sendRes = await fetch(`https://api.resend.com/broadcasts/${encodeURIComponent(created.id)}/send`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });
      const sentJson = await sendRes.json().catch(() => ({}));
      results.push({
        docId,
        ok: sendRes.ok,
        broadcastId: created.id,
        sendStatus: sendRes.status,
        detail: sentJson,
      });
    } catch (e: any) {
      results.push({ docId, ok: false, error: e?.message || String(e) });
    }
  }

  return NextResponse.json(
    {
      ok: true,
      sent: results.filter((r) => r.ok).length,
      results,
    },
    { status: 200, headers: NO_CACHE_HEADERS }
  );
}
