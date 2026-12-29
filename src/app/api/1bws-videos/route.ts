import { NextResponse } from "next/server";
import { BWS_CHANNEL_ID, fetchLatestBwsVideos } from "@/lib/bwsVideos";

export const revalidate = 600; // Auto-refresh every 10 minutes on Vercel CDN

export async function GET() {
  try {
    const items = await fetchLatestBwsVideos(12, { allowFallback: false });

    return NextResponse.json(
      {
        ok: true,
        channelId: BWS_CHANNEL_ID,
        count: items.length,
        fetchedAt: new Date().toISOString(),
        items,
      },
      {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Cache-Control": "public, s-maxage=600, stale-while-revalidate=1800",
          "X-Robots-Tag": "noindex, nofollow",
        },
      }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch YouTube RSS";
    return NextResponse.json(
      { ok: false, error: message, items: [] },
      { status: 500 }
    );
  }
}
