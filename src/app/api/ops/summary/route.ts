import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { sanityClient } from "@/lib/sanity";
import deployedDecksManifest from "@/data/deployedDecks.json";

export const dynamic = "force-dynamic";

const VERIFIED_DEPLOYED_DECK_EPS: number[] = Array.isArray(deployedDecksManifest)
  ? deployedDecksManifest.map(Number).filter((n) => Number.isInteger(n) && n > 0)
  : [];

function getDeployedDeckEps(): number[] {
  const eps = new Set<number>(VERIFIED_DEPLOYED_DECK_EPS);
  try {
    const pubDir = path.join(process.cwd(), "public");
    if (fs.existsSync(pubDir)) {
      for (const entry of fs.readdirSync(pubDir)) {
        const m = entry.match(/^1BWS_EP(\d+)$/i);
        if (m) {
          const idxFile = path.join(pubDir, entry, "index.html");
          if (fs.existsSync(idxFile)) {
            eps.add(Number(m[1]));
          }
        }
      }
    }
  } catch {
    // Fallback to verified deployed deck list in serverless bundle
  }
  return Array.from(eps).sort((a, b) => a - b);
}

export async function GET(request: NextRequest) {
  const actorEmail = request.headers.get("x-cf-user-email") || "anonymous";
  const opsSecret = (process.env.N8N_OPS_HMAC_SECRET || "").trim();
  const deployedDeckEps = getDeployedDeckEps();

  const [n8nRes, sanityRes] = await Promise.allSettled([
    (async () => {
      if (!opsSecret) return { ok: false, error: "N8N_OPS_HMAC_SECRET not configured" };
      const r = await fetch("https://n8n.tylerrasch.com/webhook/1bws-ops-summary", {
        method: "GET",
        headers: { "x-ops-secret": opsSecret },
        cache: "no-store",
      });
      if (!r.ok) throw new Error(`n8n ops summary returned ${r.status}`);
      return r.json();
    })(),
    sanityClient.fetch(
      `{
        "dossiers": *[_type == "dossier" && !(_id in path("drafts.**"))] | order(_updatedAt desc)[0...25] { _id, episodeCode, notionPageId, dossierNo, lang, status, title, slug, reviewToken, previewToken, linkedYoutubeId, publishedAt, reviewNote, _updatedAt },
        "dispatches": *[_type == "weeklyDispatch" && !(_id in path("drafts.**"))] | order(_updatedAt desc)[0...25] {
          _id, episodeCode, issueNo, lang, status, subject, slug, reviewToken,
          scheduledFor, publishedAt, youtubeUrl, podcastUrl, dossierUrl,
          containsSponsor, reviewNote, resendBroadcastId, _updatedAt,
          "signalsCount": count(big4Signals),
          "watchlistCount": count(watchlist),
          "hasReceipt": defined(receiptCard.bigNumber)
        },
        "pressReleases": *[_type == "pressRelease" && !(_id in path("drafts.**")) && (site == "1bws" || (!defined(site) && (category == "episode" || defined(episodeCode) || slug.current match "1bws-*" || _id match "pr-1bws-*" || _id match "press-1bws-*" || _id match "press-ep*")))] | order(coalesce(_updatedAt, date) desc)[0...30] {
          _id, episodeCode, notionPageId, lang, site,
          "status": coalesce(status, "published"),
          category, date, title, subtitle, slug, reviewToken, youtubeUrl, reviewNote, _updatedAt
        },
        "pressCount": count(*[_type == "pressRelease" && !(_id in path("drafts.**")) && (!defined(status) || status == "published") && (site == "1bws" || (!defined(site) && (category == "episode" || defined(episodeCode) || slug.current match "1bws-*" || _id match "pr-1bws-*" || _id match "press-1bws-*" || _id match "press-ep*")))])
      }`,
      {},
      { cache: "no-store" }
    ),
  ]);

  const n8nData = n8nRes.status === "fulfilled" ? n8nRes.value : { ok: false, error: String(n8nRes.reason) };
  const sanityData =
    sanityRes.status === "fulfilled"
      ? sanityRes.value
      : { dossiers: [], dispatches: [], pressReleases: [], pressCount: 0, error: String(sanityRes.reason) };

  return NextResponse.json(
    {
      ok: true,
      actorEmail,
      fetchedAt: new Date().toISOString(),
      deployedDeckEps,
      n8n: n8nData,
      sanity: sanityData,
    },
    {
      headers: {
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet",
      },
    }
  );
}
