import { NextRequest, NextResponse } from "next/server";
import { sanityClient } from "@/lib/sanity";

export const dynamic = "force-dynamic";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet",
};

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = String(searchParams.get("type") || "").trim().toLowerCase();
  const id = String(searchParams.get("id") || "").trim();

  if (!["outbox", "dossier", "dispatch", "press"].includes(type) || id.length < 4 || id.length > 120) {
    return NextResponse.json({ ok: false, error: "Invalid type or id" }, { status: 400, headers: NO_CACHE_HEADERS });
  }

  if (type === "outbox") {
    const opsSecret = (process.env.N8N_OPS_HMAC_SECRET || "").trim();
    if (!opsSecret) {
      return NextResponse.json({ ok: false, error: "Server secret missing" }, { status: 500, headers: NO_CACHE_HEADERS });
    }
    const r = await fetch(`https://n8n.tylerrasch.com/webhook/1bws-ops-draft?id=${encodeURIComponent(id)}`, {
      method: "GET",
      headers: { "x-ops-secret": opsSecret },
      cache: "no-store",
    });
    const data = await r.json().catch(() => ({ ok: false, error: `HTTP ${r.status}` }));
    return NextResponse.json(data, { status: r.status, headers: NO_CACHE_HEADERS });
  }

  if (type === "dossier") {
    const doc = await sanityClient.fetch(
      `*[_type == "dossier" && _id == $id && !(_id in path("drafts.**"))][0] {
        _id, episodeCode, notionPageId, dossierNo, lang, status, discipline, region, date, readTime,
        title, thesis, summary, mechanismSteps, bodySections, mlaCitations,
        reviewToken, previewToken, linkedYoutubeId, publishedAt, reviewNote, _updatedAt
      }`,
      { id },
      { cache: "no-store" }
    );
    if (!doc) {
      return NextResponse.json({ ok: false, error: "리포트를 찾을 수 없습니다." }, { status: 404, headers: NO_CACHE_HEADERS });
    }
    return NextResponse.json({ ok: true, type: "dossier", draft: doc }, { status: 200, headers: NO_CACHE_HEADERS });
  }

  if (type === "press") {
    const doc = await sanityClient.fetch(
      `*[_type == "pressRelease" && _id == $id && !(_id in path("drafts.**"))][0] {
        _id, episodeCode, notionPageId, notionReviewPageId, lang,
        "status": coalesce(status, "published"),
        category, date, slug, title, subtitle, highlights, byline, intro5W1H,
        youtubeUrl, body, boilerplate, reviewToken, reviewNote, _updatedAt
      }`,
      { id },
      { cache: "no-store" }
    );
    if (!doc) {
      return NextResponse.json({ ok: false, error: "보도자료를 찾을 수 없습니다." }, { status: 404, headers: NO_CACHE_HEADERS });
    }
    return NextResponse.json({ ok: true, type: "press", draft: doc }, { status: 200, headers: NO_CACHE_HEADERS });
  }

  const doc = await sanityClient.fetch(
    `*[_type == "weeklyDispatch" && _id == $id && !(_id in path("drafts.**"))][0] {
      _id, episodeCode, issueNo, lang, status, slug, readTimeMinutes,
      subject, previewText, timelyHook,
      podcastTitle, podcastSummary, podcastUrl,
      featuredEpisodeTitle, featuredEpisodeSummary, youtubeUrl, dossierUrl,
      tierAStats, big4Signals, containsSponsor, sponsorBlock,
      receiptCard, watchlist,
      scheduledFor, reviewToken, publishedAt, reviewNote, resendBroadcastId, _updatedAt
    }`,
    { id },
    { cache: "no-store" }
  );
  if (!doc) {
    return NextResponse.json({ ok: false, error: "뉴스레터를 찾을 수 없습니다." }, { status: 404, headers: NO_CACHE_HEADERS });
  }
  return NextResponse.json({ ok: true, type: "dispatch", draft: doc }, { status: 200, headers: NO_CACHE_HEADERS });
}
